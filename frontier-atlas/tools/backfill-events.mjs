#!/usr/bin/env node
// 把回填候选表转成事件文件（不用 LLM）。之后按审阅结果删改
// 用法：node tools/backfill-events.mjs backfill/harness/candidates.csv harness [--first-seen 2026-12-06] [--row-prefix N] [--tag now-scan]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import YAML from 'yaml';
import { ROOT } from './lib.mjs';

const [csvPath, domain, ...rest] = process.argv.slice(2);
if (!csvPath || !domain) { console.error('用法：node tools/backfill-events.mjs <candidates.csv> <domain> [--first-seen YYYY-MM-DD]'); process.exit(2); }
const firstSeen = rest.includes('--first-seen') ? rest[rest.indexOf('--first-seen') + 1] : new Date().toISOString().slice(0, 10);
const rowPrefix = rest.includes('--row-prefix') ? rest[rest.indexOf('--row-prefix') + 1] : '';
const extraTag = rest.includes('--tag') ? rest[rest.indexOf('--tag') + 1] : null;

function parseCsv(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else if (c !== '\r') f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

// 链接 → 机构（只映射机构，个人项目不猜）
const ORGS = {
  'openai': ['OpenAI', 'https://openai.com/'], 'anthropic': ['Anthropic', 'https://www.anthropic.com/'], 'google': ['Google', 'https://deepmind.google/'],
  'langchain': ['LangChain', 'https://github.com/langchain-ai'], 'llamaindex': ['LlamaIndex', 'https://github.com/run-llama'], 'microsoft': ['Microsoft', 'https://github.com/microsoft'],
  'significant-gravitas': ['Significant Gravitas（AutoGPT）', 'https://github.com/Significant-Gravitas'], 'block': ['Block', 'https://github.com/block'], 'crewai': ['CrewAI', 'https://github.com/crewAIInc'],
  'all-hands-ai': ['All Hands AI（OpenHands）', 'https://github.com/All-Hands-AI'], 'browser-use': ['Browser Use', 'https://github.com/browser-use'], 'hugging-face': ['Hugging Face', 'https://huggingface.co/'],
  'sst': ['SST', 'https://github.com/sst'], 'cline': ['Cline', 'https://github.com/cline'], 'open-interpreter': ['Open Interpreter', 'https://github.com/OpenInterpreter'], 'gpt-engineer': ['GPT Engineer', 'https://github.com/gpt-engineer-org'],
};
const HOST = { 'openai.com': 'openai', 'www.anthropic.com': 'anthropic', 'claude.com': 'anthropic', 'blog.google': 'google', 'deepmind.google': 'google', 'huggingface.co': 'hugging-face' };
const GH = { openai: 'openai', anthropics: 'anthropic', 'google-gemini': 'google', a2aproject: 'google', 'langchain-ai': 'langchain', 'run-llama': 'llamaindex', microsoft: 'microsoft', 'Significant-Gravitas': 'significant-gravitas', block: 'block', crewAIInc: 'crewai', 'All-Hands-AI': 'all-hands-ai', 'browser-use': 'browser-use', sst: 'sst', cline: 'cline', OpenInterpreter: 'open-interpreter', 'gpt-engineer-org': 'gpt-engineer' };
function orgOf(url) {
  const u = new URL(url);
  if (u.hostname === 'github.com') return GH[u.pathname.split('/')[1]] ?? null;
  return HOST[u.hostname] ?? null;
}
const slug = (s) => s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').filter(Boolean).slice(0, 6).join('-').slice(0, 48).replace(/-$/, '') || 'event';

const rows = parseCsv(readFileSync(join(ROOT, csvPath), 'utf8'));
const used = new Set();
const orgsUsed = new Set();
let n = 0;
rows.forEach((r, i) => {
  const d = r.date.replace(/-/g, '');
  let id = `evt-${d}-${slug(r.title)}`;
  for (let k = 2; used.has(id); k++) id = `evt-${d}-${slug(r.title)}-${k}`;
  used.add(id);
  const org = orgOf(r.url);
  if (org) orgsUsed.add(org);
  const verified = r.date_verified === 'true';
  const fm = {
    id, type: 'event', title: r.title, domains: [domain], tags: [...(verified ? [] : ['date-unverified']), ...(extraTag ? [extraTag] : [])], status: 'draft',
    created: firstSeen, updated: firstSeen, authors: ['collector:backfill'], reviewed_by: null, sources: [r.url],
    origin: 'backfill', first_seen: firstSeen, backfill_row: rowPrefix ? `${rowPrefix}${i + 1}` : i + 1,
    date: r.date, date_precision: r.date_precision || 'day', kind: r.kind,
    actors: org ? [`org/${org}`] : [], subjects: [],
    claim_type: r.evidence === 'primary' && verified && ['paper', 'benchmark'].includes(r.kind) ? 'verified' : 'claim',
  };
  const people = r.actors && !org ? `\n\n相关的人或团队：${r.actors}。` : '';
  const note = r.note ? `\n\n## 回填备注\n\n${r.note}${verified ? '' : '（日期未核实）'}` : '';
  const body = `\n## 发生了什么\n\n${r.title}[^1]${people}${note}\n\n[^1]: ${r.url}\n`;
  const path = join(ROOT, 'events', r.date.slice(0, 4), `${id}.md`);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `---\n${YAML.stringify(fm, { lineWidth: 0 })}---\n${body}`);
  n++;
});
for (const o of orgsUsed) {
  const path = join(ROOT, 'entities', 'org', `${o}.md`);
  if (existsSync(path)) continue;
  const [name, home] = ORGS[o];
  const fm = { id: `org/${o}`, type: 'entity', title: name, domains: [domain], tags: [], status: 'draft', created: firstSeen, updated: firstSeen,
    authors: ['collector:backfill'], reviewed_by: null, sources: [home], origin: 'backfill', first_seen: firstSeen, kind: 'org', aliases: [], homepage: home, date: null };
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `---\n${YAML.stringify(fm, { lineWidth: 0 })}---\n`);
}
console.log(`事件 ${n} 个，机构 ${orgsUsed.size} 个`);
