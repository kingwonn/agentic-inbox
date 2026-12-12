#!/usr/bin/env node
// 盲区扫描（docs/10-unknown-unknowns.md）：找"不知道自己不知道"的东西。脚本取数，不用 LLM
// 用法：NODE_USE_ENV_PROXY=1 node tools/blindspots.mjs [--today 2026-12-12] [--scan backfill/now-scan] [--out backfill/blindspots]
// 输入：now-scan 的 items.json.gz（近 90 天）和更早一段作为基线；知识库里的事件和实体
// 输出：<out>/<today>.md 报告和 <today>.json 原始结果
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import YAML from 'yaml';
import { ROOT, walk, parseDoc } from './lib.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const TODAY = opt('--today', new Date().toISOString().slice(0, 10));
const SCAN = opt('--scan', 'backfill/now-scan');
const OUT = opt('--out', 'backfill/blindspots');
const days = (d) => (Date.parse(TODAY) - Date.parse(d)) / 864e5;

// 1. 数据
const load = (p) => (existsSync(p) ? JSON.parse(gunzipSync(readFileSync(p))).items : []);
const items = [...load(join(ROOT, SCAN, 'items.json.gz')), ...load(join(ROOT, SCAN, '2026-h1/items.json.gz'))];
const papers = items.filter((i) => i.source === 'hf-daily-papers');
const kb = [...walk('events'), ...walk('entities')].map((f) => parseDoc(f).data);
const kbText = kb.map((d) => `${d.title} ${d.id} ${(d.aliases || []).join(' ')}`).join('\n').toLowerCase();
const known = (s) => kbText.includes(s.toLowerCase());
const cfg = YAML.parse(readFileSync(join(ROOT, 'tools/blindspots.yaml'), 'utf8'));

// 2. 探测器 A：上升最快的词组（近 45 天对比更早的基线，按出现率之比）
const STOP = new Set(cfg.stopwords.split(/\s+/));
const grams = (t) => {
  const w = (t.toLowerCase().match(/[a-z][a-z0-9-]+/g) || []);
  const g = new Set();
  for (let i = 0; i < w.length - 1; i++) if (!STOP.has(w[i]) && !STOP.has(w[i + 1])) g.add(`${w[i]} ${w[i + 1]}`);
  return g;
};
const count = (L) => { const c = new Map(); for (const i of L) for (const g of grams(`${i.title} ${i.summary || ''}`)) c.set(g, (c.get(g) || 0) + 1); return c; };
const recent = papers.filter((i) => days(i.date) <= 45);
const base = papers.filter((i) => days(i.date) > 90);
const cr = count(recent), cb = count(base);
const rising = [...cr].filter(([, v]) => v >= cfg.rising.min_recent)
  .map(([g, v]) => ({ term: g, recent: v, base: cb.get(g) || 0, ratio: +((v / recent.length) / (((cb.get(g) || 0) + 1) / base.length)).toFixed(1) }))
  .filter((r) => r.ratio >= cfg.rising.min_ratio).sort((a, b) => b.ratio - a.ratio).slice(0, 40);

// 3. 探测器 B：热度高、但不属于任何方向的论文（分类之外）
const untagged = papers.filter((i) => !(i.domains || []).length && days(i.date) <= 120)
  .sort((a, b) => (b.heat || 0) - (a.heat || 0)).slice(0, 30)
  .map((i) => ({ date: i.date, heat: i.heat, org: i.org || '', title: i.title, url: i.url, in_kb: known(i.title.split(':')[0]) }));

// 4. 探测器 C：Hugging Face 趋势榜上，知识库里没有的新东西（60 天内创建）
async function hf(kind, n) {
  try {
    const r = await fetch(`https://huggingface.co/api/${kind}?sort=trendingScore&limit=${n}`, { headers: { 'user-agent': 'frontier-atlas-blindspots/0.1' } });
    return r.ok ? r.json() : [];
  } catch { return []; }
}
const trend = {};
for (const k of ['models', 'datasets', 'spaces']) {
  const L = await hf(k, 100);
  trend[k] = L.filter((x) => x.createdAt && days(x.createdAt.slice(0, 10)) <= 60)
    .map((x) => ({ id: x.id, likes: x.likes, created: x.createdAt.slice(0, 10), tag: x.pipeline_tag || '', in_kb: known(x.id.split('/')[1].split('-').slice(0, 2).join('-')) }));
}
// 趋势榜上的现象：同一基座的衍生物数量，以及去对齐、网安类微调
const derivatives = {};
for (const m of trend.models || []) {
  const base = (m.id.match(/qwen\d[\w.]*-\d+b(-a\d+b)?|llama-?\d[\w.]*|gemma-?\d[\w.]*|deepseek-v[\d.]+/i) || [])[0];
  if (base && !m.id.toLowerCase().startsWith(base.toLowerCase())) derivatives[base.toLowerCase()] = (derivatives[base.toLowerCase()] || 0) + 1;
}
const flags = Object.fromEntries(Object.entries(cfg.flag_patterns).map(([k, re]) => [k, (trend.models || []).filter((m) => new RegExp(re, 'i').test(m.id)).map((m) => m.id)]));

// 5. 探测器 D：被频繁引用、但网络或采集够不到的来源
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const allowed = new Set(cfg.reachable_hosts.map((h) => h.replace(/^www\./, '')));
const linked = new Map();
for (const i of items.filter((i) => i.source === 'simonwillison-link')) { const h = host(i.url); if (h) linked.set(h, (linked.get(h) || 0) + 1); }
const unreachable = [...linked].filter(([h]) => ![...allowed].some((a) => h === a || h.endsWith(`.${a}`))).sort((a, b) => b[1] - a[1]).slice(0, 25);

// 6. 探测器 E：横切维度的覆盖（知识库事件按关键词归类，0–1 个就是盲区）
const events = kb.filter((d) => d.type === 'event');
const dims = Object.entries(cfg.dimensions).map(([dim, re]) => {
  const hit = events.filter((e) => new RegExp(re, 'i').test(`${e.title} ${(e.tags || []).join(' ')}`));
  return { dim, events: hit.length, recent: hit.filter((e) => days(e.date) <= 90).length };
}).sort((a, b) => a.events - b.events);

// 7. 输出
mkdirSync(join(ROOT, OUT), { recursive: true });
const res = { today: TODAY, papers: { recent: recent.length, base: base.length }, rising, untagged, trend, derivatives, flags, unreachable, dims };
writeFileSync(join(ROOT, OUT, `${TODAY}.json`), JSON.stringify(res, null, 1));
const md = [`# 盲区扫描 ${TODAY}`, '', '脚本生成，不含判断。每一条都只是"值得看一眼"的线索，要人或 AI 作业跟进核实。', '',
  `## A. 上升最快的词组（近 45 天 ${recent.length} 篇对比 90 天前 ${base.length} 篇）`, '', '| 词组 | 近 45 天 | 基线 | 倍数 |', '|---|---|---|---|',
  ...rising.map((r) => `| ${r.term} | ${r.recent} | ${r.base} | ${r.ratio} |`), '',
  '## B. 热度高、不在四个方向里的论文（近 120 天）', '', ...untagged.map((u) => `- ${u.date} · ${u.heat} 赞 · ${u.org} · [${u.title}](${u.url})${u.in_kb ? '（已在库）' : ''}`), '',
  '## C. Hugging Face 趋势榜上库里没有的新东西（60 天内创建）', '',
  ...['models', 'datasets', 'spaces'].flatMap((k) => [`### ${k}`, '', ...(trend[k] || []).filter((x) => !x.in_kb).slice(0, 25).map((x) => `- ${x.created} · ${x.likes} 赞 · ${x.tag} · https://huggingface.co/${k === 'models' ? '' : k + '/'}${x.id}`), '']),
  `衍生模型数（同一基座被别人微调或量化后上榜的个数）：${Object.entries(derivatives).map(([k, v]) => `${k} ${v}`).join('，') || '无'}`, '',
  ...Object.entries(flags).map(([k, L]) => `- ${k}：${L.length} 个${L.length ? '，如 ' + L.slice(0, 4).join('、') : ''}`), '',
  '## D. 常被引用但够不到的来源（Simon Willison 外链，按次数）', '', ...unreachable.map(([h, n]) => `- ${h}：${n}`), '',
  '## E. 横切维度的覆盖（知识库事件数，0–1 个就是盲区）', '', '| 维度 | 事件 | 其中近 90 天 |', '|---|---|---|', ...dims.map((d) => `| ${d.dim} | ${d.events} | ${d.recent} |`), ''];
writeFileSync(join(ROOT, OUT, `${TODAY}.md`), md.join('\n'));
console.log(`盲区报告：${OUT}/${TODAY}.md（上升词组 ${rising.length}，分类外论文 ${untagged.length}，趋势新条目 ${Object.values(trend).flat().filter((x) => !x.in_kb).length}，够不到的来源 ${unreachable.length}）`);
