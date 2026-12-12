# Frontier Atlas（前沿图谱）· 规划文档

> 工作代号：**Frontier Atlas**。一个持续追踪前沿模型、Harness / Agent、世界模型、具身智能的个人研究知识库：
> **横轴看格局，纵轴看来路，第三维是判断。**

| 文档 | 内容 |
|---|---|
| **[07-decisions.md](./07-decisions.md)** | **从这里开始：M0 收口。所有待定事项收在一页，答完即可定稿并开始 M1** |
| [01-PRD.md](./01-PRD.md) | 产品需求：背景、目标与指标、用户与场景、范围、非目标、里程碑、风险 |
| [02-system-design.md](./02-system-design.md) | 系统设计：架构、数据模型与目录结构、管道、模型策略（Fable 使用清单）、集成、安全、成本 |
| [03-feature-list.md](./03-feature-list.md) | 详细功能列表：按模块编号，含优先级、阶段、是否需要 Fable、验收标准 |
| [04-cadence-and-distillation.md](./04-cadence-and-distillation.md) | 节律与提炼：调查维度、信息源分级与打分、口味画像、信号与噪声、分析透镜、日/周/月/季/年节律、反馈闭环 |
| [05-evaluation.md](./05-evaluation.md) | 信源与信号的评测：三层真值、分诊封存与规则化打分、后见标注、信号指标、信源记分卡与留一法、组合评测、回测冷启动、分阶段上线 |
| [06-iteration.md](./06-iteration.md) | 迭代机制：信源、信号规则、判定标准三个循环；问题归因与分流、判例库、影子重放与发版、探索预算、口味漂移、护栏 |
| [09-research-guidelines.md](./09-research-guidelines.md) | 调研指引：先看现在再往回追；模型记忆不是来源；按增速排序；时效体检。修订了 08 的回填顺序 |
| [10-unknown-unknowns.md](./10-unknown-unknowns.md) | 盲区扫描：五个和分类无关的探测器（上升词组、分类外热门、趋势榜、够不到的来源、横切维度）；每季度对照外部全景 |
| [08-backfill.md](./08-backfill.md) | 基础库回填方案：四层结构（时间轴骨架、实体、溯源卡、判断），借用结构化数据，脚本优先、批量用 Sonnet、判断用 Fable，成本与审阅时间估算 |
| [research/sources-review.md](./research/sources-review.md) · [research/sources.yaml](./research/sources.yaml) | 信息源调研草稿：100 个候选源的核实情况、口味画像、覆盖矩阵、缺口与开放问题（订阅地址大多未实测） |
| [research/sources-additions-engineering.md](./research/sources-additions-engineering.md) · [research/sources-additions-engineering.yaml](./research/sources-additions-engineering.yaml) | 信源补充（待合入）：AI infra、Harness 工程、AI native 开发三块的 64 个候选源，52 个 X 账号，X 和播客的采集方案；多数只核实到搜索摘要，X 账号名都未在 x.com 上核实 |
| [research/sota-synthesis.md](./research/sota-synthesis.md) | SOTA 调研综合：三份调研（情报与信源可信度、AI 研究追踪与深度研究、知识库与来源追溯）的共同结论、修改清单、可复用的数据源、待拍板决定 |
| [research/sota-apps-commercial.md](./research/sota-apps-commercial.md) · [research/sota-apps-opensource.md](./research/sota-apps-opensource.md) | 横向调研：商业产品（每日简报、AI 阅读器、反馈训练器、监控、预测追踪）与开源 / Claude 生态（资讯聚合、知识库、Claude Code 管道、装成桌面 app）；只核实到搜索摘要 |
| [Figma · 界面原型 v0.1](https://www.figma.com/design/kU0fMGyaGJFpkZ3f2ewcX2) | 8 个界面（今日、简报、论点看板、论点详情、溯源卡、谱系图、时间线、待办队列），可编辑图层，示例数据；谱系图的画布和图例是嵌入图片 |
| [diagrams.md](./diagrams.md) | **系统图（Mermaid，唯一维护的版本）**：两张架构图（采集与写入、阅读与展示）、日管道、溯源调研流程、数据模型、信号与知识对象生命周期、评测数据流、迭代循环；虚线框为待拍板的改动 |
| [FigJam · 系统图 v0.1](https://www.figma.com/board/dmKa1FV0f0HGzO8pZuSuTS) | v0.1 快照，不再维护，以 diagrams.md 为准 |

## 状态

- 版本：v0.1（草案，2026-12-04）
- 阶段：M0 · 设计评审，**尚未开始实现**；待定事项见 [07-decisions.md](./07-decisions.md)

## 本版基于的假设（待你确认）

上一轮的几个开放问题还没有答复，本版先按以下假设展开。改动任何一条，相关章节会随之调整：

| # | 问题 | 本版假设 |
|---|---|---|
| A1 | 用途 | 个人研究与决策为主，产出可执行的"方案"；以后可能分享给小团队 |
| A2 | 深度 | 战略与格局优先，技术细节按需下钻（溯源卡和主题深挖会到论文级别） |
| A3 | 优先方向 | 深挖 **Harness / Agent** 和 **世界模型**；前沿模型和具身智能先做中等深度的跟踪 |
| A4 | 载体 | Markdown + Git 作为唯一事实源，兼容 Obsidian；Web 界面放到后期 |
| A5 | 仓库 | 知识内容放进一个**独立的新仓库**（暂名 `frontier-atlas`）；agentic-inbox 只作为邮件采集入口 |
| A6 | 时间预算 | 每天 10–15 分钟审阅，每周 45 分钟做综合 |
| A7 | 语言 | 正文用中文，术语、引文和标题保留英文原文 |
| A8 | 模型 | 所有 LLM 调用**默认用 Claude Fable 5.2**（`claude-fable-5-2`），不自行降级；完整清单见系统设计第 6 节 |
