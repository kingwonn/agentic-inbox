# Harness / Agent — L0 backfill, step 2 report

Run 2026-12-04. Scope: 2022-01-01 → 2026-12-04, L0 raw material only (no knowledge objects, no prose analysis). Everything is unreviewed `origin: backfill` material.

## Outputs

| file | rows | what |
|---|---|---|
| `papers.json` | 198 | seed papers: arXiv id, v1 date, first 5 authors, citations (S2 + OpenAlex), venue, score |
| `papers.md` | top 80 | ranked by `citations / max(age_years, 0.5)` (formula explained in the file) |
| `candidates.csv` | 150 | the timeline to prune: 39 papers, 83 fetched pages, 4 MCP spec revisions, 24 repo first commits. By kind: 76 release, 29 paper, 26 announcement, 12 benchmark, 6 incident, 1 funding, 0 people |
| `candidates_overflow.csv` | 59 | verified rows held back to keep the main list at 150 (next 25 papers by score, 18 lower-priority pages, 16 repos) |
| `raw/` | 252 files, 1.5 MB | slimmed API responses and fetch logs (JSON only; no HTML kept) |

By year in `candidates.csv`: 2022: 6 · 2023: 36 · 2024: 22 · 2025: 64 · 2026: 22. `date_verified=false` on 16 rows (12 secondary-coverage rows, 4 MCP spec revisions).

## How it was built (scripts in `../scripts/`, Node 22, no deps; run with `NODE_USE_ENV_PROXY=1`)

1. `papers.mjs` + `paper_seeds.mjs` — 155 seed titles with arXiv-id hints. Each hint was confirmed against the arXiv API (returned title must contain the expected phrase); unconfirmed hints fall back to an arXiv title search. 21 OpenAlex title-phrase discovery queries (2022+, sorted by citations) added 44 more papers. Citations: one Semantic Scholar batch call (succeeded for all 198) plus one OpenAlex title lookup per paper (6 papers have no OpenAlex match). Dates are arXiv v1 `published`.
2. `events.mjs` + `event_seeds.mjs` — 101 page URLs fetched; date read from the page (`publicationDateText` on openai.com, `article:published_time` / JSON-LD elsewhere, URL path on simonwillison.net). 35 labels that make specific claims were keyword-checked against the page text (all pass after two label fixes). Labels for 2026 pages were replaced by the fetched page title.
3. `github_first_commit.sh` — treeless bare clone of 40 repos, earliest root commit.
4. `build_candidates.mjs` — merge, sort, CSV. The main/overflow split is an editorial list at the top of this script.

Calls: export.arxiv.org ≈ 33, api.openalex.org ≈ 230, api.semanticscholar.org 2 (batch), page fetches ≈ 140, git clones 40.
Wall-clock: papers ≈ 6 min cold (≈ 45 s cached), events ≈ 2 min, clones ≈ 3 min; whole step ≈ 50 min including writing the scripts.

## Host results

| host | result |
|---|---|
| export.arxiv.org, api.openalex.org, openai.com, www.anthropic.com, blog.google, deepmind.google, huggingface.co, simonwillison.net, raw.githubusercontent.com, epoch.ai | OK |
| api.semanticscholar.org | 429 on a single-paper GET during probing; the one batch POST worked. Not relied on beyond that |
| api.github.com, github.com (HTML) | **403 from the session proxy** ("GitHub access to this repository is not enabled"). So no `created_at`, no stars. Git-protocol reads work, hence first-commit dates instead |
| www.latent.space | **refused by proxy** (CONNECT 403). Nothing from Latent Space |
| ai.meta.com | reachable, not used (nothing in scope found worth a row) |
| epoch.ai | reachable, not used (model database is not agent-specific) |
| simonwillison.net `/search/` | returns "No results" to the script; tag pages used instead |
| one 404 | `modelcontextprotocol/.../docs/specification/versioning.mdx` (revisions taken from `docs/docs.json`) |

## Caveats to keep in mind while pruning

- **Repo rows are first commits, not launches.** e.g. `anthropics/claude-code` 2025-02-22 (launch post is 2025-02-24), MCP spec repo 2024-09-24 (announcement 2024-11-25). `microsoft/autogen` history starts 2020 (inherited from FLAML) → unusable, in overflow flagged false.
- **MCP revision rows**: date = revision id; publication day and contents not checked. The 2026-07-28 revision is listed in `docs.json` only.
- **Secondary rows** (simonwillison.net coverage) carry the coverage date, flagged `date_verified=false`.
- `anthropic.com/research/swe-bench-sonnet` reports 2025-01-06, which looks like a re-publication date → overflow, flagged false.
- Anthropic "engineering" posts now resolve under `/research/…`; two `/news/` URLs redirect to `/resources/articles/…`.
- 2026 rows (22) are beyond what I can sanity-check from prior knowledge: title and date come straight from the page, nothing else is asserted.
- Citation counts are Semantic Scholar's as of today; OpenAlex counts differ by up to ±40% per paper (both stored in `papers.json`).
- Discovery-origin papers (44) include some off-centre items (e.g. finance/chemistry multi-agent papers, "A Generalist Agent"); none are in the main CSV unless hand-listed.

## Known gaps (belong on the timeline, could not be verified from an allowed host)

- **Devin / Cognition** launch (Mar 2024) and later Cognition–Windsurf deal; **Cursor / Anysphere** milestones and funding; **Windsurf**; **Replit Agent** and the Replit database-deletion incident; **Manus** launch and acquisition; **Amp**, **Kiro**.
- **Google A2A** announcement (only the repo first commit, 2025-04-08) and its Linux Foundation donation; **Google Antigravity**; ADK launch post.
- **GitHub**: Copilot Workspace, Copilot agent mode / coding agent, Agent HQ (github.blog not allowed; one secondary row for Copilot CLI is in overflow).
- **Microsoft**: AutoGen launch date, Semantic Kernel / Agent Framework, Build 2025 "open agentic web"/NLWeb.
- **LangChain** company founding and funding rounds, LangGraph/LangSmith launch posts; **LlamaIndex** company; **AutoGPT** star surge and funding (no star data).
- **People and funding kinds are nearly empty** (0 people, 1 funding): no reachable source for moves or rounds.
- **METR** time-horizon updates and blog (only the arXiv papers), **Terminal-Bench** launch post, **SWE-bench Pro / OSWorld-Verified** announcements, **Berkeley Function Calling Leaderboard** (no arXiv record found).
- Lilian Weng's "LLM Powered Autonomous Agents" (Jun 2023), Karpathy's original posts, Cognition "Don't build multi-agents", Manus context-engineering post, Chroma "Context rot" report, 12-factor agents — all on hosts outside the allowlist.
- Annual reports (State of AI, AI Index) were not used for cross-checking; neither were awesome-lists.
- Embodied-flavoured agent papers (SayCan, Code as Policies) deliberately left to the embodied domain.
