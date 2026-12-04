// 公共函数：读 frontmatter、遍历内容目录、加载 schema
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const CONTENT_DIRS = ['signals', 'entities', 'events', 'topics', 'lineage', 'patterns', 'theses', 'plans', 'questions', 'briefs'];
export const TYPES = ['signal', 'entity', 'event', 'topic', 'lineage', 'thesis', 'plan', 'question', 'pattern', 'brief'];

export function walk(dir, ext = '.md') {
  const abs = join(ROOT, dir);
  if (!existsSync(abs)) return [];
  const out = [];
  for (const name of readdirSync(abs)) {
    if (name.startsWith('.')) continue;
    const p = join(abs, name);
    if (statSync(p).isDirectory()) out.push(...walk(join(dir, name), ext));
    else if (name.endsWith(ext) && name !== 'README.md') out.push(relative(ROOT, p).split(sep).join('/'));
  }
  return out.sort();
}

export function parseDoc(rel) {
  const text = readFileSync(join(ROOT, rel), 'utf8');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { error: '缺少 frontmatter（文件必须以 --- 开头）' };
  try {
    const data = YAML.parse(m[1], { schema: 'core' }) ?? {};
    return { data, body: m[2].replace(/<!--[\s\S]*?-->/g, '') };
  } catch (e) {
    return { error: `frontmatter 不是合法 YAML：${e.message.split('\n')[0]}` };
  }
}

export function loadAjv() {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);
  for (const f of readdirSync(join(ROOT, 'schemas'))) {
    if (f.endsWith('.schema.json')) ajv.addSchema(JSON.parse(readFileSync(join(ROOT, 'schemas', f), 'utf8')));
  }
  return ajv;
}
export const schemaUrl = (name) => `https://frontier-atlas/schemas/${name}.schema.json`;

// 期望的文件路径，由 id 推出
export function expectedPath(d) {
  const id = String(d.id ?? '');
  switch (d.type) {
    case 'signal': { const m = id.match(/^sig-(\d{4})(\d{2})/); return m && `signals/${m[1]}/${m[2]}/${id}.md`; }
    case 'entity': return `entities/${id}.md`;
    case 'event': { const m = id.match(/^evt-(\d{4})/); return m && `events/${m[1]}/${id}.md`; }
    case 'topic': return `topics/${id.replace(/^topic\//, '')}.md`;
    case 'lineage': return `lineage/${id.replace(/^lin\//, '')}.md`;
    case 'thesis': return `theses/${id}.md`;
    case 'plan': return `plans/${id}.md`;
    case 'question': return `questions/${id}.md`;
    case 'pattern': return `patterns/${id}.md`;
    case 'brief': return `briefs/${id.replace(/^brief\//, '')}.md`;
    default: return null;
  }
}

export const OBJECT_ID = /^(sig-\d{8}-[0-9a-f]{8}|(org|model|paper|product|person|benchmark|concept|dataset)\/[a-z0-9][a-z0-9-]*|evt-\d{8}-[a-z0-9-]+|topic\/[a-z0-9-]+|lin\/[a-z0-9-]+|th-\d{3}-[a-z0-9-]+|plan-\d{3}-[a-z0-9-]+|q-\d{3}-[a-z0-9-]+|pat-[a-z0-9-]+)(#[a-z0-9-]+)?$/;
export const isUrl = (s) => typeof s === 'string' && /^https?:\/\//.test(s);
export const stripAnchor = (s) => s.replace(/#.*$/, '');

// 从 frontmatter 收集所有指向其他对象的引用：[字段, 目标]
export function collectRefs(d) {
  const refs = [];
  const add = (field, v) => { if (typeof v === 'string' && !isUrl(v)) refs.push([field, v]); };
  for (const f of ['sources', 'actors', 'subjects', 'related', 'based_on', 'instances', 'counterexamples', 'picks', 'org']) {
    for (const v of d[f] ?? []) add(f, v);
  }
  add('subject', d.subject);
  for (const l of d.lineage_links ?? []) { add('lineage_links.target', l?.target); for (const e of l?.evidence ?? []) add('lineage_links.evidence', e); }
  for (const f of ['evidence_for', 'evidence_against']) for (const e of d[f] ?? []) add(f, e?.ref);
  return refs;
}

export function wikilinks(body) {
  return [...body.matchAll(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/g)].map((m) => m[1].trim());
}
