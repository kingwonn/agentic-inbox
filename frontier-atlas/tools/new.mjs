#!/usr/bin/env node
// 按模板新建对象：node tools/new.mjs <type> <id> "<title>" [--author ai:claude-fable-5-2]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ROOT, TYPES, expectedPath } from './lib.mjs';

const [type, id, title, ...rest] = process.argv.slice(2);
if (!TYPES.includes(type) || !id || !title) {
  console.error(`用法：node tools/new.mjs <${TYPES.join('|')}> <id> "<标题>" [--author human:you]`);
  process.exit(2);
}
const author = rest.includes('--author') ? rest[rest.indexOf('--author') + 1] : 'ai:claude-fable-5-2';
const path = expectedPath({ type, id });
if (!path) { console.error(`id 不符合 ${type} 的命名规则`); process.exit(2); }
const abs = join(ROOT, path);
if (existsSync(abs)) { console.error(`已存在：${path}`); process.exit(1); }
const today = new Date().toISOString().slice(0, 10);
const text = readFileSync(join(ROOT, 'templates', `${type}.md`), 'utf8')
  .replaceAll('__ID__', id).replaceAll('__TITLE__', JSON.stringify(title))
  .replaceAll('__DATE__', today).replaceAll('__NOW__', new Date().toISOString())
  .replaceAll('__HORIZON__', `${+today.slice(0, 4) + 1}${today.slice(4)}`).replaceAll('__AUTHOR__', author).replaceAll('__KIND__', id.split('/')[0])
  .replaceAll('__SUBJECT__', 'concept/todo').replaceAll('__URL__', 'https://example.invalid/');
mkdirSync(dirname(abs), { recursive: true });
writeFileSync(abs, text);
console.log(path);
