---
id: q-001-weight-space-programming
type: question
title: "让 LLM 直接读写模型权重（weight-space programming）会不会成为新的适配方式？"
domains: [frontier-models, harness]
tags: [blindspot, rising-term]
status: draft
created: 2026-12-12
updated: 2026-12-12
authors: ["ai:session"]
reviewed_by: null
sources:
  - https://arxiv.org/abs/2611.09382
  - https://arxiv.org/abs/2611.22055
  - https://arxiv.org/abs/2611.39858
related: [topic/landscape-2026-12]
what_would_answer_it: "出现一个在主流基准上用权重编辑追平或超过微调、且被第三方复现的结果；或者主要实验室开始讨论或使用它。反过来，两个月内相关论文不再增长就关闭。"
---

## 问题

让 LLM 直接读写模型权重（weight-space programming）会不会成为新的适配方式？

## 目前知道的

2026-11-09 起近一个月本库扫描到 9 篇相关论文，基线期为 0 篇。做法是让推理型 agent 直接检查和修改神经网络参数，代替梯度训练；已有研究在 Qwen3.5 0.8B 和 9B 上跑了 16 条编辑轨迹、7 个基准[^1]。另一篇让三个前沿模型在沙箱里用 10 个标注样本直接写权重，并问是否还需要 Transformer 架构[^2]。也有工作发现编辑后指标上去了、能力没上去[^3]。Hugging Face 趋势榜上出现了专门做这件事的团队和 3B 模型（weightspacelabs/theta-3B，12-04 创建）[^4]。

由盲区扫描的"上升词组"探测器发现（`backfill/blindspots/2026-12-12.md`），截至 2026-12-12。

## 等什么证据

出现一个在主流基准上用权重编辑追平或超过微调、且被第三方复现的结果；或者主要实验室开始讨论或使用它。反过来，两个月内相关论文不再增长就关闭。

[^1]: https://arxiv.org/abs/2611.09382
[^2]: https://arxiv.org/abs/2611.22055
[^3]: https://arxiv.org/abs/2611.39858
[^4]: https://huggingface.co/weightspacelabs/theta-3B
