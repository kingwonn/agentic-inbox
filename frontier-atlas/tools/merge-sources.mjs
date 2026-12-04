#!/usr/bin/env node
// 把调研产出的两份信源清单合成 sources.yaml（07 文档 B3-5）
// 用法：node tools/merge-sources.mjs <research/sources.yaml> <research/sources-additions-engineering.yaml>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import YAML from 'yaml';
import { ROOT } from './lib.mjs';

const [mainPath, engPath] = process.argv.slice(2);
if (!mainPath || !engPath) { console.error('用法：node tools/merge-sources.mjs <sources.yaml> <sources-additions-engineering.yaml>'); process.exit(2); }
const main = YAML.parse(readFileSync(mainPath, 'utf8'));
const eng = YAML.parse(readFileSync(engPath, 'utf8'));

// 调研用的领域名 → 知识库的领域名；其余值放进 areas
const DOMAIN = { harness: 'harness', 'world-model': 'world-models', frontier: 'frontier-models', embodied: 'embodied' };
function normalise(s, origin) {
  const domains = [...new Set((s.domains ?? []).map((d) => DOMAIN[d]).filter(Boolean))];
  const areas = (s.domains ?? []).filter((d) => !DOMAIN[d]);
  let state;
  switch (s.initial_status) {
    case 'enable':
      // 首批启用：主清单只启用 Harness 方向，工程实践清单的 enable 全部启用；其余 enable 先进试用
      state = origin === 'engineering' || domains.includes('harness') ? 'enabled' : 'trial'; break;
    case 'probation': state = 'trial'; break;
    case 'watch-only': state = 'watch'; break;
    case 'reject': state = 'retired'; break;
    default: state = 'candidate';
  }
  const { initial_status, domains: _d, ...rest } = s;
  return { ...rest, domains: domains.length ? domains : ['cross'], ...(areas.length ? { areas } : {}), state, state_since: '2026-12-04', research_status: initial_status, origin_list: origin };
}

const sources = [...main.sources.map((s) => normalise(s, 'main')), ...eng.sources.map((s) => normalise(s, 'engineering'))];
const seen = new Set();
for (const s of sources) { if (seen.has(s.id)) throw new Error(`信源 id 重复：${s.id}`); seen.add(s.id); }
const x = (eng.x_accounts ?? []).map((a) => ({ ...a, state: 'candidate', note: '账号名待人工在 X 上确认；X 接口（B3-7）批准前不采集' }));

const count = (st) => sources.filter((s) => s.state === st).length;
const header = `# Frontier Atlas · 信息源注册表
# 由 tools/merge-sources.mjs 从调研清单合成（2026-12-04），之后直接改这个文件，改动走 PR 并记 ops/changelog.md
# state：candidate（候选）→ trial（试用 4 周）→ enabled（启用）→ demoted（降级）→ retired（停用）；watch = 不采集，按需查看
# 采集器只抓 state 为 enabled 或 trial、并且 feed_url 不为空的源。feed_verified 不是 direct 的地址，第一次采集时会实测
# 字段含义见调研清单文件头（agentic-inbox: docs/knowledge-base/research/sources.yaml）
# 统计：enabled ${count('enabled')} · trial ${count('trial')} · watch ${count('watch')} · retired ${count('retired')} · X 账号候选 ${x.length}
`;
writeFileSync(join(ROOT, 'sources.yaml'), header + YAML.stringify({ version: 'sources-v1', sources, x_accounts: x }, { lineWidth: 0 }));
console.log({ enabled: count('enabled'), trial: count('trial'), watch: count('watch'), retired: count('retired'), x: x.length });
