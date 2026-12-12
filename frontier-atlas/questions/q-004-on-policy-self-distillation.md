---
id: q-004-on-policy-self-distillation
type: question
title: "在线策略自蒸馏（on-policy self-distillation）会不会取代一部分 RL 后训练，让小团队也能做后训练？"
domains: [frontier-models]
tags: [blindspot, rising-term]
status: draft
created: 2026-12-12
updated: 2026-12-12
authors: ["ai:session"]
reviewed_by: null
sources:
  - https://arxiv.org/abs/2608.06296
  - https://arxiv.org/abs/2604.03128
  - https://arxiv.org/abs/2607.05394
related: [topic/landscape-2026-12]
what_would_answer_it: "出现开放权重模型用这类方法在 agent 或推理基准上追平同规模 RL 后训练的公开对照；或主要实验室的技术报告把它列为主要后训练步骤。"
---

## 问题

在线策略自蒸馏（on-policy self-distillation）会不会取代一部分 RL 后训练，让小团队也能做后训练？

## 目前知道的

2026-03 至 12 月本库扫描的 Hugging Face 每日论文里有 201 篇提到它，是体量最大的方法类主题之一（`backfill/blindspots/2026-12-12.md`）。方向包括不需要外部监督、只靠模型自身一致性的自蒸馏[^1]，把自蒸馏和可验证奖励 RL 结合[^2]，以及用在线策略蒸馏做弱到强泛化[^3]。

由盲区扫描的"上升词组"探测器发现（`backfill/blindspots/2026-12-12.md`），截至 2026-12-12。

## 等什么证据

出现开放权重模型用这类方法在 agent 或推理基准上追平同规模 RL 后训练的公开对照；或主要实验室的技术报告把它列为主要后训练步骤。

[^1]: https://arxiv.org/abs/2608.06296
[^2]: https://arxiv.org/abs/2604.03128
[^3]: https://arxiv.org/abs/2607.05394
