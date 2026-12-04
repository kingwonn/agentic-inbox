#!/usr/bin/env node
// L0 backfill, Harness/Agent domain: seed papers.
// usage: NODE_USE_ENV_PROXY=1 node papers.mjs <outDir>     (outDir = backfill/harness)
// Pipeline: (1) confirm seeds against the arXiv API (id hint + title check, else title search)
//           (2) OpenAlex discovery queries -> extra arXiv ids  (3) arXiv metadata for those
//           (4) citations: Semantic Scholar batch (1 call, backoff) + OpenAlex title lookup
//           (5) score, write papers.json + papers.md.  All raw responses cached in <outDir>/raw.
import { http, sleep, save, load, norm, unent } from './lib.mjs';
import { SEEDS, DISCOVERY, DISCOVERY_TITLE_RE } from './paper_seeds.mjs';

const OUT = process.argv[2]; if (!OUT) throw new Error('outDir required');
const RAW = `${OUT}/raw`;
const TODAY = new Date('2026-12-04');
const RANGE = ['2022-01-01', '2026-12-04'];
const log = { started: new Date().toISOString(), calls: {}, failures: [], seed_unresolved: [], seed_id_mismatch: [] };
const count = (h) => (log.calls[h] = (log.calls[h] || 0) + 1);

// ---------- arXiv ----------
function parseArxiv(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => {
    const g = (t) => unent((e.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1] || '').replace(/\s+/g, ' ').trim();
    const idv = g('id').replace(/^https?:\/\/arxiv\.org\/abs\//, '');
    return {
      arxiv_id: idv.replace(/v\d+$/, ''), latest_version: (idv.match(/v\d+$/) || [''])[0],
      title: g('title'), first_version_date: g('published').slice(0, 10), updated: g('updated').slice(0, 10),
      authors: [...e.matchAll(/<author>\s*<name>([^<]+)<\/name>/g)].map((m) => unent(m[1])),
      primary_category: (e.match(/<arxiv:primary_category[^>]*term="([^"]+)"/) || [])[1] || '',
      journal_ref: g('arxiv:journal_ref'), doi: g('arxiv:doi'),
    };
  }).filter((p) => p.arxiv_id && p.title && !/^Error$/.test(p.title));
}
let lastArxiv = 0;
async function arxiv(params, cacheKey) {
  const cached = load(`${RAW}/arxiv_${cacheKey}.json`);
  if (cached) return cached;
  const wait = 3200 - (Date.now() - lastArxiv); if (wait > 0) await sleep(wait);
  const r = await http(`https://export.arxiv.org/api/query?${params}`); lastArxiv = Date.now(); count('export.arxiv.org');
  if (!r.ok) { log.failures.push({ host: 'export.arxiv.org', params, status: r.status, error: r.error }); return []; }
  const parsed = parseArxiv(r.text); save(`${RAW}/arxiv_${cacheKey}.json`, parsed); return parsed;
}
const key = (s) => norm(s).replace(/ /g, '_').slice(0, 60);

const papers = new Map(); // arxiv_id -> record
// (1a) batch id lookup
const hinted = SEEDS.filter((s) => s.id);
for (let i = 0; i < hinted.length; i += 40) {
  const chunk = hinted.slice(i, i + 40);
  const res = await arxiv(`id_list=${chunk.map((s) => s.id).join(',')}&max_results=100`, `ids_${i}`);
  const byId = new Map(res.map((p) => [p.arxiv_id, p]));
  for (const s of chunk) {
    const p = byId.get(s.id);
    const ok = p && [s.expect, s.alt].filter(Boolean).some((x) => norm(p.title).includes(norm(x)));
    if (ok) papers.set(p.arxiv_id, { ...p, seed: 'seed', seed_label: s.expect });
    else { log.seed_id_mismatch.push({ hint: s.id, expect: s.expect, got: p?.title || null }); s.id = null; }
  }
}
// (1b) title search for the rest
for (const s of SEEDS.filter((s) => !s.id)) {
  const q = s.expect.replace(/[^\p{L}\p{N}\- ]/gu, ' ').replace(/\s+/g, ' ').trim();
  const res = await arxiv(`search_query=${encodeURIComponent(`ti:"${q}"`)}&max_results=8&sortBy=submittedDate&sortOrder=ascending`, `ti_${key(q)}`);
  const hits = res.filter((p) => norm(p.title).includes(norm(s.expect)));
  // earliest submission whose title contains the expected phrase
  const p = hits.sort((a, b) => a.first_version_date.localeCompare(b.first_version_date))[0];
  if (p) { if (!papers.has(p.arxiv_id)) papers.set(p.arxiv_id, { ...p, seed: 'seed-title-search', seed_label: s.expect }); }
  else log.seed_unresolved.push({ expect: s.expect, candidates: res.map((x) => x.title).slice(0, 3) });
}

// ---------- OpenAlex ----------
async function openalex(path, cacheKey) {
  const cached = load(`${RAW}/openalex_${cacheKey}.json`);
  if (cached) return cached;
  await sleep(250);
  const r = await http(`https://api.openalex.org/${path}`, { backoff: 2000 }); count('api.openalex.org');
  if (!r.ok) { log.failures.push({ host: 'api.openalex.org', path, status: r.status, error: r.error }); return null; }
  const j = JSON.parse(r.text);
  const slim = { meta: { count: j.meta?.count }, results: (j.results || []).map((w) => ({
    id: w.id, title: w.title, cited_by_count: w.cited_by_count, publication_date: w.publication_date, doi: w.doi, type: w.type,
    venue: w.primary_location?.source?.display_name || null,
    arxiv: [w.doi, ...(w.locations || []).flatMap((l) => [l.landing_page_url, l.pdf_url])].filter(Boolean)
      .map((u) => (u.match(/arxiv\.(?:org\/(?:abs|pdf)\/|)(\d{4}\.\d{4,5})/i) || [])[1]).find(Boolean) || null,
  })) };
  save(`${RAW}/openalex_${cacheKey}.json`, slim); return slim;
}
const SEL = 'select=id,title,cited_by_count,publication_date,doi,type,primary_location,locations';
// (2) discovery
const disc = new Map();
for (const q of DISCOVERY) {
  const j = await openalex(`works?filter=title.search:${encodeURIComponent(`"${q}"`)},from_publication_date:${RANGE[0]}&sort=cited_by_count:desc&per-page=40&${SEL}`, `disct_${key(q)}`);
  for (const w of j?.results || []) {
    if (!w.arxiv || papers.has(w.arxiv) || !DISCOVERY_TITLE_RE.test(w.title || '')) continue;
    const prev = disc.get(w.arxiv);
    if (!prev || prev.cited_by_count < w.cited_by_count) disc.set(w.arxiv, { ...w, query: q });
  }
}
const discTop = [...disc.values()].sort((a, b) => b.cited_by_count - a.cited_by_count).slice(0, 45);
log.discovery = { candidates_with_arxiv_id: disc.size, kept_top: discTop.length };
// (3) arXiv metadata for discovery hits
for (let i = 0; i < discTop.length; i += 40) {
  const chunk = discTop.slice(i, i + 40);
  const res = await arxiv(`id_list=${chunk.map((w) => w.arxiv).join(',')}&max_results=100`, `disc_ids_${i}`);
  for (const p of res) {
    const w = chunk.find((x) => x.arxiv === p.arxiv_id);
    // guard against OpenAlex mis-linking: titles must agree
    if (w && norm(p.title).slice(0, 30) === norm(w.title).slice(0, 30) && !papers.has(p.arxiv_id))
      papers.set(p.arxiv_id, { ...p, seed: 'openalex-discovery', seed_label: w.query });
  }
}
// range filter
for (const [id, p] of papers) if (p.first_version_date < RANGE[0] || p.first_version_date > RANGE[1]) { papers.delete(id); (log.out_of_range ||= []).push({ id, title: p.title, date: p.first_version_date }); }

// (4a) Semantic Scholar batch
const ids = [...papers.keys()];
let s2 = load(`${RAW}/s2_batch.json`);
if (!s2) {
  await sleep(3000);
  const r = await http('https://api.semanticscholar.org/graph/v1/paper/batch?fields=title,citationCount,influentialCitationCount,venue,publicationDate,externalIds', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ids: ids.map((i) => `ARXIV:${i}`) }), retries: 5, backoff: 5000,
  }); count('api.semanticscholar.org');
  if (r.ok) { s2 = JSON.parse(r.text).map((x) => x && ({ arxiv: x.externalIds?.ArXiv, title: x.title, citationCount: x.citationCount, influentialCitationCount: x.influentialCitationCount, venue: x.venue, doi: x.externalIds?.DOI, paperId: x.paperId })); save(`${RAW}/s2_batch.json`, s2); }
  else log.failures.push({ host: 'api.semanticscholar.org', status: r.status, error: r.error || r.text.slice(0, 120), note: 'batch call failed after backoff; citations fall back to OpenAlex only' });
}
const s2by = new Map(); (s2 || []).forEach((x, i) => x && s2by.set(ids[i], x));

// (4b) OpenAlex per-title lookup (citations are often split across preprint/published records: take the max record)
for (const p of papers.values()) {
  const t = p.title.replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
  const j = await openalex(`works?filter=title.search:${encodeURIComponent(`"${t}"`)}&sort=cited_by_count:desc&per-page=10&${SEL}`, `t_${p.arxiv_id}`);
  const hits = (j?.results || []).filter((w) => norm(w.title) === norm(p.title) || w.arxiv === p.arxiv_id);
  const best = hits[0];
  p.openalex = best ? { id: best.id, cited_by_count: best.cited_by_count, venue: best.venue, doi: best.doi, records_matched: hits.length, cited_by_sum: hits.reduce((a, w) => a + (w.cited_by_count || 0), 0) } : null;
  const s = s2by.get(p.arxiv_id);
  p.semantic_scholar = s ? { paperId: s.paperId, citationCount: s.citationCount, influentialCitationCount: s.influentialCitationCount, venue: s.venue } : null;
}

// (5) score + output
const out = [...papers.values()].map((p) => {
  const cS2 = p.semantic_scholar?.citationCount ?? null, cOA = p.openalex?.cited_by_count ?? null;
  const citations = cS2 ?? cOA;
  const age = Math.max((TODAY - new Date(p.first_version_date)) / (365.25 * 864e5), 0.5);
  const venue = p.journal_ref || p.semantic_scholar?.venue || (p.openalex?.venue && !/arxiv/i.test(p.openalex.venue) ? p.openalex.venue : '') || 'arXiv';
  return {
    arxiv_id: p.arxiv_id, title: p.title, first_version_date: p.first_version_date,
    authors: p.authors.slice(0, 5), n_authors: p.authors.length,
    citations, citations_source: cS2 != null ? 'semantic_scholar' : cOA != null ? 'openalex' : null,
    citations_semantic_scholar: cS2, citations_openalex: cOA, influential_citations: p.semantic_scholar?.influentialCitationCount ?? null,
    venue, primary_category: p.primary_category, url: `https://arxiv.org/abs/${p.arxiv_id}`,
    doi: p.doi || p.openalex?.doi || `10.48550/arXiv.${p.arxiv_id}`, openalex_id: p.openalex?.id || null,
    age_years: +age.toFixed(2), score: citations != null ? +(citations / age).toFixed(1) : null,
    origin: p.seed, seed_label: p.seed_label,
  };
}).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
log.finished = new Date().toISOString();
log.counts = { papers: out.length, seed: out.filter((p) => p.origin.startsWith('seed')).length, discovery: out.filter((p) => p.origin === 'openalex-discovery').length, no_citation_count: out.filter((p) => p.citations == null).length };
save(`${OUT}/papers.json`, { generated: log.finished, domain: 'harness-agent', range: RANGE, score_formula: 'citations / max(age_years, 0.5); citations = Semantic Scholar citationCount if available else OpenAlex cited_by_count (max single record); age from arXiv v1 date to 2026-12-04', papers: out });
save(`${RAW}/papers_run_log.json`, log);

const md = [`# Harness / Agent — seed papers (L0 raw material, script output)`, '',
  `Generated ${log.finished} by \`scripts/papers.mjs\`. ${out.length} papers in papers.json; top ${Math.min(80, out.length)} shown.`, '',
  '**Score** = `citations / max(age_years, 0.5)` (citations per year since first arXiv version, floored at half a year so brand-new papers do not explode).',
  '`citations` = Semantic Scholar `citationCount` when the batch call succeeded, otherwise the largest single OpenAlex record with the same title (OpenAlex often splits preprint and published versions, so its numbers are lower bounds). `date` = arXiv v1 `published`, not the venue date. Counts are as of the generation date and unreviewed.', '',
  '| # | score | cites | src | date | arXiv | title | first authors | venue |', '|---|---|---|---|---|---|---|---|---|',
  ...out.slice(0, 80).map((p, i) => `| ${i + 1} | ${p.score ?? ''} | ${p.citations ?? ''} | ${p.citations_source === 'semantic_scholar' ? 'S2' : p.citations_source === 'openalex' ? 'OA' : ''} | ${p.first_version_date} | [${p.arxiv_id}](${p.url}) | ${p.title.replace(/\|/g, '/')} | ${p.authors.slice(0, 3).join(', ')}${p.n_authors > 3 ? ' et al.' : ''} | ${(p.venue || '').replace(/\|/g, '/').slice(0, 40)} |`), ''].join('\n');
save(`${OUT}/papers.md`, md);
console.log(JSON.stringify({ counts: log.counts, calls: log.calls, failures: log.failures.length, mismatch: log.seed_id_mismatch, unresolved: log.seed_unresolved, discovery: log.discovery }, null, 1));
