// Shared helpers for backfill scripts. Node 22, no deps.
// Run with NODE_USE_ENV_PROXY=1 so built-in fetch honours HTTPS_PROXY.
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const UA = 'Mozilla/5.0 (compatible; backfill-script/0.1)';

// GET/POST with retry + exponential backoff. Returns {ok,status,text,error}.
export async function http(url, { method = 'GET', body, headers = {}, retries = 4, backoff = 3000, timeout = 45000 } = {}) {
  let last = {};
  for (let i = 0; i <= retries; i++) {
    try {
      const r = await fetch(url, { method, body, headers: { 'user-agent': UA, ...headers }, signal: AbortSignal.timeout(timeout), redirect: 'follow' });
      const text = await r.text();
      last = { ok: r.ok, status: r.status, text, finalUrl: r.url };
      if (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429)) return last;
    } catch (e) {
      last = { ok: false, status: 0, text: '', error: String(e.cause?.code || e.cause?.message || e.message) };
      if (/403|ENOTFOUND|tunnel/i.test(last.error)) return last; // proxy refusal: do not retry
    }
    if (i < retries) await sleep(backoff * 2 ** i);
  }
  return last;
}
export function save(path, data) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, typeof data === 'string' ? data : JSON.stringify(data, null, 1));
}
export function load(path, dflt = null) { return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : dflt; }
export const norm = (s) => (s || '').toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
export const csvCell = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
export const unent = (s) => (s || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
