---
id: th-009-internal-external-gap
type: thesis
title: "实验室内部模型会持续领先对外发布的模型"
domains: [frontier-models, cross]
tags: [landscape-2026-12]
status: draft
created: 2026-12-12
updated: 2026-12-12
authors: ["ai:session"]
reviewed_by: null
sources:
  - https://deepmind.google/blog/gemini-4-argon-our-next-era-of-frontier-intelligence/
  - https://epoch.ai/benchmarks/eci
  - https://github.com/karpathy/autoresearch
  - https://www.anthropic.com/institute/measuring-pace-of-ai-development
  - https://www.anthropic.com/institute/recursive-self-improvement
  - https://www.anthropic.com/news/risk-report-updates
  - https://www.dwarkesh.com/p/no-internal-external-gap
statement: "AI 研发自动化会让实验室内部模型持续领先对外发布的模型（1–3 个月量级），外部能买到的不是最强能力；产品规划要按\"能力会滞后到达\"来做。"
horizon: 2027-12-31
confidence: 0.55
confidence_history:
  - {date: 2026-12-12, value: 0.55, reason: 初始判断，依据 2026-12-12 近期扫描}
evidence_for:
  - {ref: evt-20260917-illuminating-the-frontier-measurements-of-the, note: "Claude 主导 26% 的 AI 研发工作，约 3 万个 agent 同时运行"}
  - {ref: evt-20260604-when-ai-builds-itself-anthropic-institute, note: "Anthropic：截至 2026 年 5 月超过 80% 的合并代码由 Claude 写"}
  - {ref: evt-20261210-updating-the-alignment-and-ai-r, note: "Anthropic 试行新前沿模型用于能力研究前等待 14 天"}
  - {ref: evt-20261201-dario-amodei-essay-we-must-pace, note: "Amodei 文章据转述提议 60–90 天等待期"}
  - {ref: evt-20260306-karpathy-autoresearch, note: "Karpathy autoresearch：单卡过夜自动做训练实验"}
evidence_against:
  - {ref: evt-20261202-dwarkesh-patel-anthropic-openai-should-release, note: "外部有强烈反对内外差距的声音"}
  - {ref: evt-20260930-gemini-4-argon-our-next-era, note: "Google 发布节奏没有放慢，竞争压力会压缩差距"}
  - {ref: evt-20261211-epoch-capabilities-index-eci-snapshot, note: "对外模型之间仍在快速轮换榜首"}
would_change_my_mind: "如果 2027 年主要实验室承诺并执行\"内部模型在 N 天内对外提供\"，或者外部评测显示新发布模型与其内部前代差距很小，置信度降到 0.3。"
resolution: open
related: [topic/landscape-2026-12]
indicators:
  - {id: th-009-i1, watch: "实验室公布的内部研发自动化指标"}
  - {id: th-009-i2, watch: "内部使用到对外发布的间隔"}
  - {id: th-009-i3, watch: "关于等待期的立法或行业承诺"}
---

## 论点

AI 研发自动化会让实验室内部模型持续领先对外发布的模型（1–3 个月量级），外部能买到的不是最强能力；产品规划要按"能力会滞后到达"来做。

置信度 0.55，到 2027-12-31 检验。

## 为什么现在这么判断

Anthropic 公布了研发自动化指数，并在试行新模型内部先用再用于能力研究的等待期；Amodei 的文章据转述提议 60–90 天等待期。放慢主要放慢的是发布，不一定是内部进展。

## 正面证据

- Claude 主导 26% 的 AI 研发工作，约 3 万个 agent 同时运行[[evt-20260917-illuminating-the-frontier-measurements-of-the]]
- Anthropic：截至 2026 年 5 月超过 80% 的合并代码由 Claude 写[[evt-20260604-when-ai-builds-itself-anthropic-institute]]
- Anthropic 试行新前沿模型用于能力研究前等待 14 天[[evt-20261210-updating-the-alignment-and-ai-r]]
- Amodei 文章据转述提议 60–90 天等待期[[evt-20261201-dario-amodei-essay-we-must-pace]]
- Karpathy autoresearch：单卡过夜自动做训练实验[[evt-20260306-karpathy-autoresearch]]

## 反面证据

- 外部有强烈反对内外差距的声音[[evt-20261202-dwarkesh-patel-anthropic-openai-should-release]]
- Google 发布节奏没有放慢，竞争压力会压缩差距[[evt-20260930-gemini-4-argon-our-next-era]]
- 对外模型之间仍在快速轮换榜首[[evt-20261211-epoch-capabilities-index-eci-snapshot]]

## 什么会让我改变看法

如果 2027 年主要实验室承诺并执行"内部模型在 N 天内对外提供"，或者外部评测显示新发布模型与其内部前代差距很小，置信度降到 0.3。

## 修订记录

- 2026-12-12：初稿（AI 起草，待人审），置信度 0.55，依据 [[topic/landscape-2026-12]]
