#!/usr/bin/env node
// 采集：arXiv 关键词查询 + sources.yaml 里 enabled/trial 源的 RSS。不用 LLM
// 用法：node collectors/run.mjs [--since 2026-12-03] [--dry-run] [--only arxiv|rss]
import { readFileSync, writeFileSync, mkdirSync, existsSync, appendFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import YAML from 'yaml';
import Parser from 'rss-parser';
import { ROOT, walk } from '../tools/lib.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const DRY = args.includes('--dry-run');
const ONLY = opt('--only', null);
const now = new Date();
const since = new Date(opt('--since', new Date(now - 2 * 864e5).toISOString().slice(0, 10)));
const cfg = YAML.parse(readFileSync(join(ROOT, 'collectors/config.yaml'), 'utf8'));
const registry = YAML.parse(readFileSync(join(ROOT, 'sources.yaml'), 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = 'frontier-atlas-collector/0.1';

export function canonical(url) {
  const u = new URL(url);
  u.hash = '';
  for (const k of [...u.searchParams.keys()]) if (/^(utm_|ref$|source$|fbclid|gclid)/.test(k)) u.searchParams.delete(k);
  u.hostname = u.hostname.replace(/^www\./, '');
  if (u.hostname === 'arxiv.org') u.pathname = u.pathname.replace(/^\/(pdf|html)\//, '/abs/').replace(/v\d+$/, '').replace(/\.pdf$/, '');
  return u.toString().replace(/\/$/, '');
}
const hash8 = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);

// 已有信号（去重用）
const known = new Set();
for (const f of walk('signals')) {
  const m = readFileSync(join(ROOT, f), 'utf8').match(/^canonical_url:\s*"?([^"\n]+)"?/m);
  if (m) known.add(m[1]);
}

const items = [];
const prefiltered = [];
const failures = [];

async function get(url) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { headers: { 'user-agent': UA } });
    if (r.ok) return r.text();
    if (r.status === 429 || r.status >= 500) { await sleep(3000 * 2 ** i); continue; }
    throw new Error(`HTTP ${r.status}`);
  }
  throw new Error('重试后仍失败');
}

async function collectArxiv() {
  const parser = new Parser();
  const jobs = [];
  for (const [domain, qs] of Object.entries(cfg.arxiv.queries)) for (const q of qs) jobs.push({ domain, q: `(${q})`, source: 'arxiv' });
  for (const c of cfg.arxiv.categories) jobs.push({ domain: null, q: `cat:${c}`, source: 'arxiv-category' });
  for (const j of jobs) {
    const url = `https://export.arxiv.org/api/query?search_query=${encodeURIComponent(j.q)}&sortBy=submittedDate&sortOrder=descending&max_results=${cfg.arxiv.max_results_per_query}`;
    try {
      const feed = await parser.parseString(await get(url));
      for (const e of feed.items) {
        const published = new Date(e.pubDate || e.isoDate);
        if (published < since) continue;
        items.push({ source: 'arxiv', sourceId: j.source, tier: 1, url: e.link || e.id, title: e.title?.replace(/\s+/g, ' ').trim(), published, excerpt: (e.contentSnippet || e.summary || '').replace(/\s+/g, ' ').trim(), hint: j.domain, authors: (e.creator ? [e.creator] : []) });
      }
    } catch (err) { failures.push({ source: j.source, url, error: String(err.message) }); }
    await sleep(3500); // arXiv 要求请求间隔 ≥ 3 秒
  }
}

async function collectRss() {
  const parser = new Parser({ timeout: 20000, headers: { 'user-agent': UA } });
  for (const s of registry.sources.filter((s) => ['enabled', 'trial'].includes(s.state) && s.feed_url && s.type !== 'arxiv')) {
    try {
      const feed = await parser.parseString(await get(s.feed_url));
      for (const e of feed.items ?? []) {
        const published = new Date(e.isoDate || e.pubDate || now);
        if (published < since || !e.link) continue;
        items.push({ source: `rss:${s.id}`, sourceId: s.id, tier: s.tier ?? 2, url: e.link, title: (e.title ?? '').replace(/\s+/g, ' ').trim(), published, excerpt: (e.contentSnippet ?? '').replace(/\s+/g, ' ').trim(), hint: null, trial: s.state === 'trial' });
      }
    } catch (err) { failures.push({ source: s.id, url: s.feed_url, error: String(err.message) }); }
  }
}

if (ONLY !== 'rss') await collectArxiv();
if (ONLY !== 'arxiv') await collectRss();

const kw = cfg.prefilter.keywords.map((k) => k.toLowerCase());
const seenNow = new Set();
let written = 0;
for (const it of items) {
  let canon;
  try { canon = canonical(it.url); } catch { continue; }
  if (known.has(canon) || seenNow.has(canon)) continue;
  seenNow.add(canon);
  const firstSeen = now.toISOString();
  if (cfg.prefilter.apply_to.includes(it.sourceId)) {
    const text = `${it.title} ${it.excerpt}`.toLowerCase();
    const hit = kw.find((k) => text.includes(k));
    if (!hit) { prefiltered.push({ url: it.url, title: it.title, source: it.source, first_reported: it.published.toISOString(), first_seen: firstSeen, matched_rule: 'no-keyword' }); continue; }
  }
  const d = it.published.toISOString().slice(0, 10).replaceAll('-', '');
  const id = `sig-${now.toISOString().slice(0, 10).replaceAll('-', '')}-${hash8(canon)}`;
  const fm = {
    id, type: 'signal', title: it.title || canon, domains: it.hint ? [it.hint] : [], tags: [], status: 'draft',
    created: now.toISOString().slice(0, 10), updated: now.toISOString().slice(0, 10), authors: [`collector:${it.sourceId}`], reviewed_by: null, sources: [],
    origin: 'live', first_seen: now.toISOString().slice(0, 10),
    url: it.url, canonical_url: canon, source: it.source, source_tier: [1, 2, 3].includes(it.tier) ? it.tier : 2,
    published: it.published.toISOString(), fetched: firstSeen, raw_excerpt: it.excerpt.slice(0, 1500), state: 'new',
    ...(it.trial ? { tags: ['trial-source'] } : {}),
  };
  void d;
  const rel = `signals/${id.slice(4, 8)}/${id.slice(8, 10)}/${id}.md`;
  if (!DRY) { mkdirSync(dirname(join(ROOT, rel)), { recursive: true }); writeFileSync(join(ROOT, rel), `---\n${YAML.stringify(fm, { lineWidth: 0 })}---\n`); }
  written++;
}
const day = now.toISOString().slice(0, 10);
if (!DRY && prefiltered.length) { mkdirSync(join(ROOT, 'ops/prefilter'), { recursive: true }); appendFileSync(join(ROOT, `ops/prefilter/${day}.jsonl`), prefiltered.map((p) => JSON.stringify(p)).join('\n') + '\n'); }
const run = { job: 'collect', at: now.toISOString(), since: since.toISOString().slice(0, 10), fetched: items.length, new_signals: written, prefiltered: prefiltered.length, failures };
if (!DRY) { mkdirSync(join(ROOT, 'ops/runs'), { recursive: true }); writeFileSync(join(ROOT, `ops/runs/${day}-collect.json`), JSON.stringify(run, null, 2) + '\n'); }
console.log(JSON.stringify({ ...run, failures: failures.length, failed_sources: failures.map((f) => f.source) }, null, 2));
