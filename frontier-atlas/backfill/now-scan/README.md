# 近期扫描（now-scan）

按 `docs/09-research-guidelines.md` 的"现在优先"做的第一次扫描。只用脚本取数，不调模型。

## 怎么跑

```
NODE_USE_ENV_PROXY=1 node backfill/scripts/now-scan.mjs --today 2026-12-11 --days 90
NODE_USE_ENV_PROXY=1 node backfill/scripts/now-scan.mjs --today 2026-09-11 --days 184 --out backfill/now-scan/2026-h1
```

GitHub Actions 里不需要 `NODE_USE_ENV_PROXY`。

## 来源

- Hugging Face 每日论文（逐日，带点赞数）
- Simon Willison 按日归档页（正文条目和外链条目）
- RSS：OpenAI News、Google DeepMind Blog、Google AI Blog、Hugging Face Blog
- Anthropic 的 /news、/engineering、/research 列表页
- npm 发版节奏：`@anthropic-ai/claude-code`、`@openai/codex`、`@google/gemini-cli`

新闻站、X、Reddit、Hacker News 不在网络允许名单内，这次没有覆盖。

## 文件

| 文件 | 内容 |
|---|---|
| `items.json.gz` | 2026-09-12 至 12-11 的全部条目（3,162 条，按关键词打了方向标签） |
| `2026-h1/items.json.gz` | 2026-03-12 至 09-11 的全部条目（5,118 条） |
| `harness_recent.csv` | 人工挑出的 Harness 近 90 天事件（38 行，事件 `backfill_row` 为 N1…） |
| `2026-h1/harness_gapfill.csv` | 补 2026 年时间轴空档的 Harness 事件（50 行，G1…） |
| `arxiv-v1.json` | 入选论文的 arXiv v1 日期 |
| `raw/` | 抓取日志，不提交 |

## 挑选口径和局限

- 挑选是人工判断（AI 作业），不是评分模型。优先：实验室和平台的一手发布 > 点赞高的 Harness 论文 > Willison 转引的外部报道
- `evidence: secondary` 的行来自 Willison 的转引，日期是转引日，`date_verified: false`，需要核对原文
- 客户案例、营销稿没有收
- 世界模型、具身、前沿模型三个方向的条目已经在 `items.json.gz` 里，还没挑
