#!/usr/bin/env node
// 时效体检：每个领域最近 N 个月的事件数，低于阈值的月份标为缺口（09 文档第 4 节）
// 用法：node tools/coverage.mjs [--months 18] [--min 4] [--today 2026-12-09]
import { walk, parseDoc } from './lib.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const months = +opt('--months', 18), min = +opt('--min', 4);
const today = opt('--today', new Date().toISOString().slice(0, 10));

const keys = [];
let [y, m] = today.split('-').map(Number);
for (let i = 0; i < months; i++) { keys.unshift(`${y}-${String(m).padStart(2, '0')}`); if (--m === 0) { m = 12; y--; } }

const count = {};
let newest = {};
for (const f of walk('events')) {
  const { data } = parseDoc(f);
  if (!data?.date) continue;
  for (const d of data.domains ?? []) {
    (count[d] ??= {})[data.date.slice(0, 7)] = ((count[d] ??= {})[data.date.slice(0, 7)] ?? 0) + 1;
    if (!newest[d] || data.date > newest[d]) newest[d] = data.date;
  }
}
let gaps = 0;
for (const d of Object.keys(count).sort()) {
  const row = keys.map((k) => count[d][k] ?? 0);
  const lag = Math.round((Date.parse(today) - Date.parse(newest[d])) / 864e5);
  console.log(`\n${d}　最新事件 ${newest[d]}（${lag} 天前）`);
  for (const [i, k] of keys.entries()) {
    const n = row[i], low = n < min;
    if (low) gaps++;
    console.log(`${k} ${'█'.repeat(n).padEnd(20)} ${String(n).padStart(2)}${low ? '  ← 缺口' : ''}`);
  }
}
console.log(`\n阈值：每月至少 ${min} 个事件；缺口 ${gaps} 个月`);
process.exit(0);
