// node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, writeFileSync, mkdirSync, appendFileSync, symlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

function sandbox(files) {
  const dir = mkdtempSync(join(tmpdir(), 'fa-'));
  for (const d of ['tools', 'schemas', 'templates']) cpSync(join(ROOT, d), join(dir, d), { recursive: true });
  cpSync(join(ROOT, 'package.json'), join(dir, 'package.json'));
  symlinkSync(join(ROOT, 'node_modules'), join(dir, 'node_modules'));
  for (const [p, text] of Object.entries(files)) { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), text); }
  return dir;
}
const run = (dir, ...a) => spawnSync('node', ['tools/validate.mjs', ...a], { cwd: dir, encoding: 'utf8' });
const fm = (o, body = '') => `---\n${Object.entries(o).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n')}\n---\n${body}`;
const common = { status: 'draft', created: '2026-12-04', updated: '2026-12-04', authors: ['ai:claude-fable-5-2'], reviewed_by: null, tags: [] };

const ORG = fm({ ...common, id: 'org/openai', type: 'entity', title: 'OpenAI', kind: 'org', domains: ['frontier-models'], sources: ['https://openai.com/'] });
const EVT = fm({ ...common, id: 'evt-20230613-function-calling', type: 'event', title: 'OpenAI 发布函数调用', domains: ['harness'], sources: ['https://openai.com/blog/function-calling-and-other-api-updates'], date: '2023-06-13', date_precision: 'day', kind: 'release', actors: ['org/openai'], claim_type: 'verified', origin: 'backfill', first_seen: '2026-12-04' },
  'Chat Completions 接口加入函数调用[^1]。\n\n[^1]: https://openai.com/blog/function-calling-and-other-api-updates\n');
const SEALED = JSON.stringify({ signal: 'sig-20261204-ab12cd34', source: 'arxiv', url: 'https://arxiv.org/abs/1', first_reported: '2026-12-04T00:00Z', first_seen: '2026-12-04T06:02:00Z', sealed_at: '2026-12-04T06:40:00Z', origin: 'live',
  context: { prompt_version: 'triage-v1', rules_version: 'rules-v1', context_commit: 'abc1234', served_model: 'claude-fable-5-2', batch_id: 'run-20261204-daily' },
  triage: { domains: ['harness'], level: 3, triggered_rules: ['R3-method-with-code'], criteria: [{ rule: 'R3-method-with-code', met: true, reason: '附代码' }], info_credibility: 'likely', evidence_level: 'paper', picked: false } }) + '\n';

test('合法的对象通过', () => {
  const r = run(sandbox({ 'entities/org/openai.md': ORG, 'events/2023/evt-20230613-function-calling.md': EVT, 'ops/sealed/2026-12-04.jsonl': SEALED }));
  assert.equal(r.status, 0, r.stdout);
});

test('引用不存在的对象报错', () => {
  const r = run(sandbox({ 'events/2023/evt-20230613-function-calling.md': EVT }));
  assert.equal(r.status, 1); assert.match(r.stdout, /actors 引用了不存在的对象 org\/openai/);
});

test('有论述没有出处报错（C-4）', () => {
  const body = '这是一段很长的论述，'.repeat(12);
  const r = run(sandbox({ 'entities/org/openai.md': fm({ ...common, id: 'org/openai', type: 'entity', title: 'OpenAI', kind: 'org', domains: ['frontier-models'], sources: [] }, body) }));
  assert.equal(r.status, 1); assert.match(r.stdout, /没有任何出处/);
});

test('reviewed 必须有 reviewed_by', () => {
  const r = run(sandbox({ 'entities/org/openai.md': ORG.replace('"status": "draft"', '').replace('status: "draft"', 'status: "reviewed"') }));
  assert.equal(r.status, 1); assert.match(r.stdout, /reviewed_by/);
});

test('路径必须和 id 一致', () => {
  const r = run(sandbox({ 'entities/org/oai.md': ORG }));
  assert.equal(r.status, 1); assert.match(r.stdout, /路径应为 entities\/org\/openai.md/);
});

test('精选必须 ≥ 4 档', () => {
  const r = run(sandbox({ 'ops/sealed/2026-12-04.jsonl': SEALED.replace('"picked":false', '"picked":true') }));
  assert.equal(r.status, 1); assert.match(r.stdout, /档位应 ≥ 4/);
});

test('封存区只能追加', () => {
  const dir = sandbox({ 'ops/sealed/2026-12-04.jsonl': SEALED });
  const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8' });
  git('init', '-q'); git('-c', 'user.name=t', '-c', 'user.email=t@t', 'add', '-A'); git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'base');
  appendFileSync(join(dir, 'ops/sealed/2026-12-04.jsonl'), SEALED.replace('ab12cd34', 'ab12cd35'));
  assert.equal(run(dir, '--base', 'HEAD').status, 0, '追加应通过');
  writeFileSync(join(dir, 'ops/sealed/2026-12-04.jsonl'), SEALED.replace('"level":3', '"level":2'));
  const r = run(dir, '--base', 'HEAD');
  assert.equal(r.status, 1); assert.match(r.stdout, /已有内容被修改/);
});
