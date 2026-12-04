#!/usr/bin/env node
// L0 backfill, Harness/Agent: merge papers.json + raw/events.json + raw/github_first_commits.jsonl
// into candidates.csv (main list, ~150 rows) and candidates_overflow.csv (verified rows held back to keep the
// main list reviewable). No network. usage: node build_candidates.mjs <outDir>
import { readFileSync } from 'node:fs';
import { save, load, csvCell } from './lib.mjs';
const OUT = process.argv[2]; const RAW = `${OUT}/raw`;
const RANGE = ['2022-01-01', '2026-12-04'];

// --- selection knobs (editorial, not data): what goes to the main list vs overflow
const PAPER_MAIN = ['2201.11903', '2205.00445', '2210.03629', '2302.04761', '2302.12173', '2303.11366', '2303.17651', '2303.17580', '2304.03442', '2305.16291',
  '2305.15334', '2306.06070', '2307.03172', '2307.13854', '2307.16789', '2308.00352', '2308.03688', '2308.08155', '2308.11432', '2309.07864', '2310.04406',
  '2310.06770', '2310.08560', '2311.12983', '2402.01030', '2404.07972', '2405.15793', '2406.12045', '2406.13352', '2407.01502', '2407.16741',
  '2501.09136', '2501.12326', '2503.13657', '2503.14499', '2503.23278', '2507.09089', '2507.13334', '2601.11868'];
const PAPER_OVERFLOW_N = 25; // next best by score
const EVENT_OVERFLOW = [ // fetched + dated, but lower priority or duplicate of another row
  'practices-for-governing-agentic-ai-systems', 'news/developing-computer-use', 'research/claude-think-tool', 'research/agentic-misalignment',
  'our-framework-for-developing-safe-and-trustworthy-agents', 'blog/open-deep-research', 'worst-that-can-happen', '2025/Oct/16/claude-skills',
  'vibe-engineering', 'apple-xcode-claude-agent-sdk', 'acquires-vercept', 'news/claude-opus-4-5', 'news/claude-opus-4-6', 'research/swe-bench-sonnet',
  'github-copilot-cli', 'introducing-workspace-agents-in-chatgpt', 'software-factory', 'funsearch'];
const REPO_MAIN = ['langchain-ai/langchain', 'run-llama/llama_index', 'Significant-Gravitas/AutoGPT', 'yoheinakajima/babyagi', 'microsoft/semantic-kernel', 'Aider-AI/aider',
  'gpt-engineer-org/gpt-engineer', 'geekan/MetaGPT', 'OpenInterpreter/open-interpreter', 'langchain-ai/langgraph', 'crewAIInc/crewAI', 'All-Hands-AI/OpenHands',
  'SWE-agent/SWE-agent', 'cline/cline', 'block/goose', 'openai/swarm', 'browser-use/browser-use', 'anthropics/claude-code', 'sst/opencode', 'openai/codex',
  'google-gemini/gemini-cli', 'a2aproject/A2A', 'openai/agents.md', 'openclaw/openclaw'];
// pages whose own date is known to be a re-publication date rather than the original one
const DATE_SUSPECT = { 'research/swe-bench-sonnet': 'page date looks like a re-publication date; original post believed to be late Oct 2024 (unverified)' };

const main = [], overflow = [];
const row = (o) => ({ date: o.date || '', date_precision: o.date_precision || 'day', kind: o.kind, title: o.title, actors: o.actors, url: o.url, evidence: o.evidence, date_verified: !!o.date_verified, note: o.note || '' });

// papers
const papers = load(`${OUT}/papers.json`).papers;
const BENCH = /bench|arena|\bGAIA\b|OSWorld|Mind2Web|WebShop|AndroidWorld|Leaderboard|TheAgentCompany|TravelPlanner|AgentDojo|Measuring AI Ability/i;
const pRow = (p) => row({ date: p.first_version_date, kind: BENCH.test(p.title) ? 'benchmark' : 'paper', title: p.title,
  actors: p.authors.slice(0, 3).join('; ') + (p.n_authors > 3 ? ' et al.' : ''), url: p.url, evidence: 'primary', date_verified: true,
  note: `arXiv v1 date; citations=${p.citations} (${p.citations_source}), score=${p.score}/yr; venue=${p.venue}` });
const mainSet = new Set(PAPER_MAIN);
const missing = PAPER_MAIN.filter((id) => !papers.find((p) => p.arxiv_id === id));
if (missing.length) console.error('PAPER_MAIN ids not in papers.json:', missing);
papers.filter((p) => mainSet.has(p.arxiv_id)).forEach((p) => main.push(pRow(p)));
papers.filter((p) => !mainSet.has(p.arxiv_id)).slice(0, PAPER_OVERFLOW_N).forEach((p) => overflow.push(pRow(p)));

// page events
const ev = load(`${RAW}/events.json`);
for (const e of ev.events) {
  const suspect = Object.keys(DATE_SUSPECT).find((k) => e.url.includes(k));
  const misses = e.label_check ? Object.entries(e.label_check).filter(([, v]) => !v).map(([k]) => k) : [];
  // labels for 2026 pages were written from the URL slug only -> use the fetched page title instead
  const title = e.date >= '2026-01-01' && e.evidence === 'primary' ? e.page_title : e.label;
  const notes = [e.note, title !== e.page_title ? `page title: "${e.page_title}"` : '', `date from ${e.date_method}`, suspect ? DATE_SUSPECT[suspect] : '', misses.length ? `label keywords NOT found on page: ${misses.join(', ')}` : ''].filter(Boolean).join('; ');
  const r = row({ date: e.date, kind: e.kind, title, actors: e.actors, url: e.final_url || e.url, evidence: e.evidence, date_verified: e.date_verified && !suspect, note: notes });
  (EVENT_OVERFLOW.some((k) => e.url.includes(k)) ? overflow : main).push(r);
}
// MCP spec revisions (revision id = date label in the spec repo; not necessarily the publication day)
for (const m of ev.mcp) for (const rev of m.revisions) {
  if (rev === '2024-11-05') continue; // initial revision, covered by the MCP announcement row
  main.push(row({ date: rev, kind: 'release', title: `MCP specification revision ${rev}`, actors: 'Model Context Protocol project', url: m.url, evidence: 'primary', date_verified: false,
    note: 'date = revision identifier listed in the spec repo docs.json; actual publication day not verified; contents of the revision not read' }));
}
// GitHub first commits
const repos = readFileSync(`${RAW}/github_first_commits.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const repoFail = repos.filter((r) => !r.ok);
for (const r of repos.filter((r) => r.ok)) {
  const d = r.first_commit_date.slice(0, 10);
  const inRange = d >= RANGE[0];
  const rr = row({ date: d, kind: 'release', title: `${r.repo}: first commit in public git history`, actors: r.repo.split('/')[0], url: r.url, evidence: 'primary', date_verified: inRange,
    note: `date = earliest root commit (${r.first_commit_sha.slice(0, 8)}, committer-local date) from a git clone; NOT GitHub created_at or public-launch date; stars unavailable (api.github.com blocked); ${r.commit_count} commits as of 2026-12-04` + (inRange ? '' : '; history predates the project (inherited from an earlier repo) - date unusable') });
  (REPO_MAIN.includes(r.repo) && inRange ? main : overflow).push(rr);
}
const cols = ['date', 'date_precision', 'kind', 'title', 'actors', 'url', 'evidence', 'date_verified', 'note'];
const toCsv = (rows) => [cols.join(','), ...rows.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title)).map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n';
const bad = [...main, ...overflow].filter((r) => !r.url || !r.date || r.date < RANGE[0] && r.date_verified || r.date > RANGE[1]);
if (bad.length) console.error('rows failing sanity checks:', bad.map((r) => r.title));
save(`${OUT}/candidates.csv`, toCsv(main)); save(`${OUT}/candidates_overflow.csv`, toCsv(overflow));
const tally = (rows, k) => rows.reduce((a, r) => ((a[r[k]] = (a[r[k]] || 0) + 1), a), {});
console.log(JSON.stringify({ main: main.length, overflow: overflow.length, by_kind: tally(main, 'kind'), by_year: tally(main.map((r) => ({ y: r.date.slice(0, 4) })), 'y'), evidence: tally(main, 'evidence'), date_verified: tally(main, 'date_verified'), repoFail }, null, 1));
