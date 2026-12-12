---
id: q-003-looped-transformers
type: question
title: "循环（共享权重）Transformer 会不会成为下一代模型的主流架构选择？"
domains: [frontier-models]
tags: [blindspot, rising-term]
status: draft
created: 2026-12-12
updated: 2026-12-12
authors: ["ai:session"]
reviewed_by: null
sources:
  - https://arxiv.org/abs/2611.34923
  - https://arxiv.org/abs/2609.01343
  - https://arxiv.org/abs/2612.03907
  - https://huggingface.co/spaces/dlouapre/looped-transformers
related: [topic/landscape-2026-12]
what_would_answer_it: "一个头部实验室的旗舰模型公开采用循环架构；或者同算力对照实验显示收益主要来自额外计算而非架构本身（这会降低它的意义）。"
---

## 问题

循环（共享权重）Transformer 会不会成为下一代模型的主流架构选择？

## 目前知道的

论文从 4 月开始出现，近 45 天在本库扫描中的出现率是基线的约 4 倍。字节 Seed 发了 MoE 循环 Transformer 的扩展规律和 Mixture-of-Loops[^1][^2]；Recurloop 在固定参数下做深度和跨 token 的循环[^3]。Z.ai 的 GLM-5.4 据转引是其第一个循环架构模型（[[evt-20261123-glm-5-4-toward-generalized-coding]]）。Hugging Face 上有人把 Qwen4 改成循环版本并做对比评测[^4]。

由盲区扫描的"上升词组"探测器发现（`backfill/blindspots/2026-12-12.md`），截至 2026-12-12。

## 等什么证据

一个头部实验室的旗舰模型公开采用循环架构；或者同算力对照实验显示收益主要来自额外计算而非架构本身（这会降低它的意义）。

[^1]: https://arxiv.org/abs/2609.01343
[^2]: https://arxiv.org/abs/2611.34923
[^3]: https://arxiv.org/abs/2612.03907
[^4]: https://huggingface.co/spaces/dlouapre/looped-transformers
