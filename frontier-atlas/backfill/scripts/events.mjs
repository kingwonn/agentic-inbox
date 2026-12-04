#!/usr/bin/env node
// L0 backfill, Harness/Agent domain: non-paper events. Fetches every seed URL, extracts the publication
// date from the page itself, and writes <outDir>/raw/events.json. Rows whose page did not load are dropped
// into `failed`; rows whose date could not be extracted keep date=null (date_verified=false).
// usage: NODE_USE_ENV_PROXY=1 node events.mjs <outDir>
import { http, sleep, save, load, unent } from './lib.mjs';
import { EVENTS, MCP_VERSIONING_URLS, HF_DATASETS } from './event_seeds.mjs';
const OUT = process.argv[2]; const RAW = `${OUT}/raw`;
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
function textDate(s) { const m = s.match(/([A-Z][a-z]{2})[a-z]* (\d{1,2}), (20\d\d)/); return m && MON[m[1].toLowerCase()] ? iso(m[3], MON[m[1].toLowerCase()], m[2]) : null; }
function extractDate(url, html) {
  let m;
  if ((m = url.match(/simonwillison\.net\/(20\d\d)\/([A-Z][a-z]{2})\/(\d{1,2})\//))) return [iso(m[1], MON[m[2].toLowerCase()], m[3]), 'url-path'];
  if ((m = html.match(/publicationDateText\\?":\\?"([^"\\]+)/)) && textDate(m[1])) return [textDate(m[1]), 'openai:publicationDateText'];
  if ((m = html.match(/article:published_time["']?\s+content=["']?(20\d\d-\d\d-\d\d)/)) || (m = html.match(/content=["']?(20\d\d-\d\d-\d\d)[^>]{0,40}property=["']?article:published_time/))) return [m[1], 'meta:article:published_time'];
  if ((m = html.match(/"datePublished\\?"\s*:\s*\\?"(20\d\d-\d\d-\d\d)/))) return [m[1], 'jsonld:datePublished'];
  if ((m = html.match(/publishedOn\\?"\s*:\s*\\?"(20\d\d-\d\d-\d\d)/))) return [m[1], 'anthropic:publishedOn'];
  return [null, null];
}
const title = (h) => unent(((h.match(/property=["']?og:title["']?\s+content=["']([^"']+)/) || h.match(/content=["']([^"']+)["']\s+property=["']og:title/) || h.match(/<title[^>]*>([^<]+)/) || [])[1] || '').trim());

const plain = (h) => unent(h.replace(/<[^>]+>/g, ' ')).replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').toLowerCase();
const cache = load(`${RAW}/events.json`, { events: [] });
const done = new Map(cache.events.map((e) => [e.url, e]));
const events = [], failed = [];
for (const [url, kind, label, actors, evidence, opts = {}] of EVENTS) {
  let rec = done.get(url);
  if (rec && opts.check && JSON.stringify(Object.keys(rec.label_check || {})) !== JSON.stringify(opts.check)) rec = null; // seed changed -> refetch
  if (!rec) {
    await sleep(/openai\.com/.test(url) ? 1500 : 600);
    const r = await http(url, { retries: 2 });
    if (!r.ok) { failed.push({ url, label, status: r.status, error: r.error || null }); console.error('FAIL', r.status, r.error || '', url); continue; }
    const [date, method] = extractDate(url, r.text);
    rec = { url, final_url: r.finalUrl, status: r.status, bytes: r.text.length, page_title: title(r.text),
      // case-insensitive presence of the label's claimed keywords in the fetched page (tags stripped)
      label_check: opts.check ? Object.fromEntries(opts.check.map((k) => [k, plain(r.text).includes(k.toLowerCase())])) : undefined, date, date_method: method, fetched: new Date().toISOString() };
  }
  const own = evidence === 'primary';
  events.push({ ...rec, kind, label, actors, evidence, source: new URL(url).hostname,
    date_verified: !!rec.date && (own || !!opts.own), date_precision: 'day',
    note: evidence === 'secondary' ? 'date = date of this secondary post; underlying event may be the same day or a few days earlier' : '' });
}
// MCP spec revisions
const mcp = [];
for (const u of MCP_VERSIONING_URLS) {
  const r = await http(u, { retries: 1 });
  if (!r.ok) { failed.push({ url: u, label: 'MCP spec versioning', status: r.status, error: r.error || null }); continue; }
  const revs = [...new Set([...r.text.matchAll(/\b(20\d\d-\d\d-\d\d)\b/g)].map((m) => m[1]))].sort();
  mcp.push({ url: u, revisions: revs });
}
// HF datasets
const hf = [];
for (const [id, label] of HF_DATASETS) {
  const u = `https://huggingface.co/api/datasets/${id}`; const r = await http(u, { retries: 1 });
  if (!r.ok) { failed.push({ url: u, label, status: r.status, error: r.error || null }); continue; }
  const j = JSON.parse(r.text); hf.push({ url: `https://huggingface.co/datasets/${id}`, api_url: u, label, createdAt: j.createdAt, downloads: j.downloads, likes: j.likes });
}
save(`${RAW}/events.json`, { generated: new Date().toISOString(), events, mcp, hf, failed });
console.log(JSON.stringify({ ok: events.length, label_check_misses: events.filter((e) => e.label_check && Object.values(e.label_check).includes(false)).map((e) => [e.label, e.label_check]), no_date: events.filter((e) => !e.date).map((e) => e.url), failed: failed.map((f) => `${f.status} ${f.url}`), mcp, hf }, null, 1));
