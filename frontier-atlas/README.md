# Frontier Atlas · 前沿图谱

个人研究知识库：跟踪前沿模型、Harness / Agent、世界模型、具身智能的**格局**（横向）和**来时路**（纵向），在上面形成**判断**（论点、方案）。
Markdown + Git 是唯一的事实来源；AI 只开 PR，人审后合并。

> **暂存说明**：独立仓库 `frontier-atlas` 还没建好（云会话里的 GitHub 集成没有建仓库的权限），现在放在 agentic-inbox 仓库的 `frontier-atlas/` 目录下。
> 在你自己的电脑上运行 `tools/bootstrap-local.sh`，它会建私有仓库、连同提交历史搬过去、装依赖并跑测试。`.github/workflows/` 到那时才会生效。

## 目录

| 目录 | 内容 |
|---|---|
| `signals/` | 原始信号（采集器写入） |
| `entities/` `events/` `topics/` `lineage/` `patterns/` | 知识对象 |
| `theses/` `plans/` `questions/` | 判断层 |
| `briefs/` | 日报、周报、月报、季报 |
| `templates/` `schemas/` | 10 类对象的模板和字段规则 |
| `ops/` | 封存、预过滤日志、标注、改判、判例、规则表、评测参数、运行记录 |
| `collectors/` `tools/` `prompts/` | 采集脚本、校验和工具、作业提示词 |
| `backfill/` | 基础库回填的中间产物（08 文档） |
| `docs/` | 设计文档 01–08、系统图、调研报告 |
| `sources.yaml` `taxonomy.yaml` `watchlist.yaml` `taste.md` | 信源、词表、观察清单、口味说明书 |

## 常用命令

```bash
npm ci
npm test                                  # 校验器自测
npm run validate                          # 校验全部对象；加 --base origin/main 检查封存区只追加
node tools/new.mjs event evt-20230613-function-calling "OpenAI 发布函数调用"
node collectors/run.mjs --since 2026-12-03 --dry-run
```

在 Claude Code 云环境里跑采集要加 `NODE_USE_ENV_PROXY=1`，让 Node 走环境代理；GitHub Actions 里不需要。

## 状态（2026-12-04）

- [x] 目录、10 类模板、JSON Schema、`CLAUDE.md`
- [x] 校验：字段、路径、引用、reviewed 只能人标、论断要有出处、封存区只追加（7 个测试）
- [x] 评测底座：`ops/` 目录、规则表 rules-v1、评测参数 eval-v1、变更记录
- [x] 信源注册表：两份调研清单合成，enabled 34 · trial 89 · watch 39 · retired 2；X 账号 52 个待确认
- [x] 采集器：arXiv 关键词查询（已实测）+ RSS（云环境里多数站点不在网络白名单，要到 GitHub Actions 里实测）
- [x] 回填试点 L0：Harness / Agent 时间轴候选 150 行、论文 198 篇，待审（`backfill/harness/REVIEW.md`）
- [x] 回填试点：150 个事件文件（`origin: backfill`，带 `backfill_row` 对应审阅表编号）、16 个机构实体
- [x] 回填试点：第一张溯源卡 `lin/mcp`（从 ReAct 到 MCP，待你试读；调研日志 `backfill/harness/lineage-mcp-log.md`）
- [ ] 种子内容：4 篇全景、10+ 论点、3 张溯源卡
- [ ] 审阅台接真实数据
