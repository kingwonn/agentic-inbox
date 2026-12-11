#!/usr/bin/env node
// 现状扫描（09 文档第 3 节）：最近 N 天，脚本取数，不用 LLM
// 用法：NODE_USE_ENV_PROXY=1 node backfill/scripts/now-scan.mjs [--today 2026-12-11] [--days 90] [--out backfill/now-scan]
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const TODAY = opt('--today', new Date().toISOString().slice(0, 10));
const DAYS = +opt('--days', 90);
const OUT = opt('--out', 'backfill/now-scan');
const START = new Date(Date.parse(TODAY) - DAYS * 864e5).toISOString().slice(0, 10);
mkdirSync(join(OUT, 'raw'), { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = [];
async function get(url, { json = false, tries = 4 } = {}) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'frontier-atlas-now-scan/0.1' }, redirect: 'follow' });
      if (r.ok) { log.push([url, r.status]); return json ? r.json() : r.text(); }
      if (r.status === 429 || r.status >= 500) { await sleep(2000 * 2 ** i); continue; }
      log.push([url, r.status]); return null;
    } catch (e) { if (i === tries - 1) { log.push([url, String(e.cause?.code || e.message)]); return null; } await sleep(1500); }
  }
  log.push([url, 'retries-exhausted']); return null;
}
const days = []; for (let t = Date.parse(START); t <= Date.parse(TODAY); t += 864e5) days.push(new Date(t).toISOString().slice(0, 10));
const inWin = (d) => d && d >= START && d <= TODAY;
const MON = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
const isoOf = (s) => { const d = new Date(s); return isNaN(d) ? null : d.toISOString().slice(0, 10); };
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&#x27;|&rsquo;/g, "'").replace(/&quot;|&ldquo;|&rdquo;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

// 领域判断：关键词，只用于初筛
const DOMAIN_KW = {
  harness: /\bagent(s|ic)?\b|tool[- ]?(use|call)|function call|\bmcp\b|model context protocol|harness|context engineering|coding (agent|assistant)|claude code|\bcodex\b|computer[- ]use|browser (agent|use)|\bskills?\b|sandbox|multi-agent|\bswe-?bench\b|terminal-bench|agents? sdk|workflow|prompt injection|\bmemory\b/i,
  'world-models': /world model|video (generation|model)|genie|interactive (environment|world)|model-based (rl|reinforcement)|physical simulation|4d|neural simulat/i,
  embodied: /robot|embodied|humanoid|vision-language-action|\bvla\b|manipulation|locomotion|sim-to-real|gr00t|dexterous/i,
  'frontier-models': /\b(gpt|claude|gemini|llama|qwen|deepseek|mistral|grok|kimi)\b|frontier model|pre-?train|post-?train|reasoning model|scaling|reinforcement learning|\brl\b|inference|long context|tokenizer|mixture of experts|\bmoe\b/i,
};
const domainsOf = (t) => Object.entries(DOMAIN_KW).filter(([, re]) => re.test(t)).map(([d]) => d);

const items = [];
const add = (o) => { if (inWin(o.date)) items.push({ ...o, domains: domainsOf(`${o.title} ${o.summary ?? ''}`) }); };

// 1. Hugging Face Daily Papers：带点赞数，作为热度
async function hf() {
  for (const d of days) {
    const list = await get(`https://huggingface.co/api/daily_papers?date=${d}`, { json: true });
    for (const x of list ?? []) {
      const p = x.paper ?? {};
      add({ source: 'hf-daily-papers', kind: 'paper', date: d, title: strip(p.title ?? x.title ?? ''), url: `https://arxiv.org/abs/${p.id}`, heat: p.upvotes ?? 0, stars: p.githubStars ?? null, org: p.organization?.fullname ?? p.organization?.name ?? null, summary: (p.summary ?? '').slice(0, 600), arxiv: p.id });
    }
    await sleep(250);
  }
}
// 2. RSS / Atom
async function feed(source, url) {
  const xml = await get(url); if (!xml) return;
  for (const m of xml.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/g)) {
    const b = m[0];
    const title = strip((b.match(/<title[^>]*>([\s\S]*?)<\/title>/) ?? [])[1]?.replace(/<!\[CDATA\[|\]\]>/g, '') ?? '');
    const link = (b.match(/<link>([^<]+)<\/link>/) ?? b.match(/<link[^>]*href="([^"]+)"/) ?? [])[1];
    const date = isoOf((b.match(/<(pubDate|published|updated|dc:date)>([^<]+)</) ?? [])[2]);
    const summary = strip(((b.match(/<(description|summary)[^>]*>([\s\S]*?)<\/\1>/) ?? [])[2] ?? '').replace(/<!\[CDATA\[|\]\]>/g, '')).slice(0, 400);
    if (link) add({ source, kind: 'announcement', date, title, url: link.trim(), summary });
  }
}
// 3. Anthropic 列表页：<time>Dec 4, 2026</time> … href="/path" … <h2|h3>标题
async function anthropic(path, source) {
  const h = await get(`https://www.anthropic.com${path}`); if (!h) return;
  const seen = new Set();
  for (const m of h.matchAll(/<time[^>]*>([A-Z][a-z]{2}) (\d{1,2}), (\d{4})<\/time>[\s\S]{0,600}?href="(\/[^"#?]+)"[^>]*>\s*<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/g)) {
    const [, mon, dd, yy, href, t] = m;
    if (seen.has(href)) continue; seen.add(href);
    add({ source, kind: 'announcement', date: `${yy}-${MON[mon]}-${dd.padStart(2, '0')}`, title: strip(t), url: `https://www.anthropic.com${href}` });
  }
}
// 4. Simon Willison：逐日存档页；自己的文章和推荐的外链都记，推荐外链是一手出处
async function willison() {
  for (const d of days) {
    const [y, mo, dd] = d.split('-');
    const mon = Object.keys(MON).find((k) => MON[k] === mo);
    const h = await get(`https://simonwillison.net/${y}/${mon}/${+dd}/`); if (!h) { await sleep(300); continue; }
    for (const m of h.matchAll(/<div class="entry segment"[\s\S]*?<h3><a href="([^"]+)">([\s\S]*?)<\/a><\/h3>/g)) add({ source: 'simonwillison', kind: 'commentary', date: d, title: strip(m[2]), url: new URL(m[1], 'https://simonwillison.net').href });
    for (const m of h.matchAll(/<div class="blogmark segment"[\s\S]*?<strong><a href="([^"]+)">([\s\S]*?)<\/a><\/strong>([\s\S]*?)<\/p>/g)) add({ source: 'simonwillison-link', kind: 'link', date: d, title: strip(m[2]), url: m[1], summary: strip(m[3]).slice(0, 400) });
    await sleep(300);
  }
}
// 5. 发布节奏：npm 上 Claude Code 和 Codex CLI 的版本时间
async function npmCadence() {
  const out = {};
  for (const pkg of ['@anthropic-ai/claude-code', '@openai/codex', '@google/gemini-cli']) {
    const j = await get(`https://registry.npmjs.org/${pkg.replace('/', '%2f')}`, { json: true });
    if (!j?.time) continue;
    const vs = Object.entries(j.time).filter(([v, t]) => !['created', 'modified'].includes(v) && inWin(t.slice(0, 10)) && !/-/.test(v));
    out[pkg] = { releases_in_window: vs.length, first: vs[0]?.[0] ?? null, last: vs.at(-1)?.[0] ?? null, latest_tag: j['dist-tags']?.latest };
  }
  return out;
}

const t0 = Date.now();
await Promise.all([
  hf(),
  willison(),
  feed('openai', 'https://openai.com/news/rss.xml'),
  feed('deepmind', 'https://deepmind.google/blog/rss.xml'),
  feed('google-ai', 'https://blog.google/technology/ai/rss/'),
  feed('hf-blog', 'https://huggingface.co/blog/feed.xml'),
  anthropic('/news', 'anthropic-news'),
  anthropic('/engineering', 'anthropic-engineering'),
  anthropic('/research', 'anthropic-research'),
]);
const cadence = await npmCadence();

// 去重：同一链接只留一条
const byUrl = new Map();
for (const it of items) { const k = it.url.replace(/[?#].*$/, '').replace(/\/$/, ''); if (!byUrl.has(k) || (it.heat ?? 0) > (byUrl.get(k).heat ?? 0)) byUrl.set(k, it); }
const all = [...byUrl.values()].sort((a, b) => a.date.localeCompare(b.date));
writeFileSync(join(OUT, 'items.json'), JSON.stringify({ today: TODAY, start: START, cadence, items: all }, null, 1));
writeFileSync(join(OUT, 'raw', 'fetch-log.json'), JSON.stringify(log));
const bySrc = {}; for (const it of all) bySrc[it.source] = (bySrc[it.source] ?? 0) + 1;
const fails = log.filter(([, s]) => s !== 200);
console.log(JSON.stringify({ window: [START, TODAY], items: all.length, bySource: bySrc, harness: all.filter((x) => x.domains.includes('harness')).length, requests: log.length, failed: fails.length, failedSample: fails.slice(0, 5), cadence, minutes: ((Date.now() - t0) / 6e4).toFixed(1) }, null, 1));
