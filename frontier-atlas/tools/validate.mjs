#!/usr/bin/env node
// 仓库校验（02 文档 validate.yml；05 文档 3.1 节；07 文档 C-4）
// 用法：node tools/validate.mjs [--base <git ref>]
//   --base 给出时，检查 ops/sealed/ 只追加（相对该提交）
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, CONTENT_DIRS, walk, parseDoc, loadAjv, schemaUrl, expectedPath, collectRefs, wikilinks, stripAnchor } from './lib.mjs';

const args = process.argv.slice(2);
const base = args.includes('--base') ? args[args.indexOf('--base') + 1] : process.env.BASE_REF || null;
const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);

const ajv = loadAjv();
const docs = [];

// 1. frontmatter 与 schema
for (const dir of CONTENT_DIRS) {
  for (const file of walk(dir)) {
    const doc = parseDoc(file);
    if (doc.error) { err(file, doc.error); continue; }
    const d = doc.data;
    const validate = ajv.getSchema(schemaUrl(d.type));
    if (!validate) { err(file, `未知的 type: ${d.type}`); continue; }
    if (!validate(d)) for (const e of validate.errors) err(file, `字段 ${e.instancePath || '(根)'} ${e.message}${e.params?.allowedValues ? '：' + e.params.allowedValues.join(' | ') : ''}`);
    const want = expectedPath(d);
    if (want && want !== file) err(file, `路径应为 ${want}（由 id 推出）`);
    docs.push({ file, d, body: doc.body });
  }
}

// 2. id 唯一
const byId = new Map();
for (const x of docs) {
  if (byId.has(x.d.id)) err(x.file, `id 重复，已在 ${byId.get(x.d.id).file}`);
  else byId.set(x.d.id, x);
}

// 3. 引用必须存在
for (const x of docs) {
  for (const [field, ref] of collectRefs(x.d)) {
    if (!byId.has(stripAnchor(ref))) err(x.file, `${field} 引用了不存在的对象 ${ref}`);
  }
  for (const link of wikilinks(x.body)) if (!byId.has(link)) err(x.file, `正文双链 [[${link}]] 指向不存在的对象`);
}

// 4. 状态：reviewed 只能由人标记
for (const x of docs) {
  if (x.d.status === 'reviewed' && !x.d.reviewed_by) err(x.file, 'status 为 reviewed 时必须填 reviewed_by（human:…）');
  if (x.d.updated && x.d.created && x.d.updated < x.d.created) err(x.file, 'updated 早于 created');
}

// 5. 论断必须有出处（C-4）
const NEEDS_CITATION = new Set(['event', 'topic', 'lineage', 'pattern', 'entity']);
const LINEAGE_SECTIONS = ['一句话定位', '当时的困境', '为什么是那时', '前人的尝试与失败', '关键节点与人物', '当时的争议', '后来的演化', '对今天的启示', '来源与可信度'];
for (const x of docs) {
  const body = x.body;
  const refs = new Set([...body.matchAll(/\[\^([^\]]+)\](?!:)/g)].map((m) => m[1]));
  const defs = new Map([...body.matchAll(/^\[\^([^\]]+)\]:\s*(.+)$/gm)].map((m) => [m[1], m[2]]));
  for (const r of refs) if (!defs.has(r)) err(x.file, `脚注 [^${r}] 没有定义`);
  for (const [k, v] of defs) if (!/https?:\/\/|\[\[[^\]]+\]\]/.test(v)) err(x.file, `脚注 [^${k}] 里没有链接或 [[对象]]`);
  const prose = body.replace(/^#.*$/gm, '').replace(/^\|.*$/gm, '').replace(/^\[\^.*$/gm, '').trim();
  const cited = refs.size > 0 || wikilinks(body).length > 0 || /https?:\/\//.test(body);
  if (NEEDS_CITATION.has(x.d.type) && prose.length > 80 && !cited) err(x.file, '正文有论述但没有任何出处（脚注、[[对象]] 或链接）');
  if (x.d.type === 'lineage') {
    for (const s of LINEAGE_SECTIONS) if (!new RegExp(`^##\\s+${s}\\s*$`, 'm').test(body)) err(x.file, `溯源卡缺少栏目「${s}」`);
  }
  if (x.d.origin === 'backfill' && !x.d.first_seen) warn(x.file, '回填条目建议填 first_seen（回填日期）');
}

// 6. ops 下的 jsonl
const JSONL = { 'ops/sealed': 'sealed', 'ops/prefilter': 'prefilter', 'ops/labels': 'label', 'ops/overrides': 'override' };
for (const [dir, schema] of Object.entries(JSONL)) {
  const v = ajv.getSchema(schemaUrl(schema));
  for (const file of walk(dir, '.jsonl')) {
    readFileSync(join(ROOT, file), 'utf8').split('\n').forEach((line, i) => {
      if (!line.trim()) return;
      let rec;
      try { rec = JSON.parse(line); } catch { return err(`${file}:${i + 1}`, '不是合法 JSON'); }
      if (!v(rec)) for (const e of v.errors) err(`${file}:${i + 1}`, `${e.instancePath || '(根)'} ${e.message}`);
      if (schema === 'sealed' && rec.triage && rec.triage.picked && rec.triage.level < 4) err(`${file}:${i + 1}`, '进精选的信号档位应 ≥ 4');
    });
  }
}

// 7. 封存区只追加（相对 base）
if (base) {
  const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const prefix = git('rev-parse', '--show-prefix').trim();
  let listed = '';
  try { listed = git('ls-tree', '-r', '--name-only', base, '--', `${prefix}ops/sealed/`); } catch (e) { err('ops/sealed', `无法读取基线 ${base}：${e.message.split('\n')[0]}`); }
  for (const p of listed.split('\n').filter((s) => s.endsWith('.jsonl'))) {
    const rel = p.slice(prefix.length);
    const before = git('show', `${base}:${p}`);
    if (!existsSync(join(ROOT, rel))) { err(rel, '封存文件被删除（封存区只能追加）'); continue; }
    const now = readFileSync(join(ROOT, rel), 'utf8');
    if (!now.startsWith(before)) err(rel, '封存文件的已有内容被修改（封存区只能追加；改判请写 ops/overrides/）');
  }
} else {
  warnings.push('未给 --base，跳过「封存区只追加」检查');
}

for (const w of warnings) console.log(`警告  ${w}`);
for (const e of errors) console.log(`错误  ${e}`);
console.log(`\n${docs.length} 个对象，${errors.length} 个错误，${warnings.length} 个警告`);
process.exit(errors.length ? 1 : 0);
