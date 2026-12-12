---
id: q-002-system-one-models
type: question
title: "\"System One\" 一次前向直接给决策的模型，会不会在低延迟场景（含机器人和交互）替代生成式推理？"
domains: [frontier-models, embodied]
tags: [blindspot, rising-term]
status: draft
created: 2026-12-12
updated: 2026-12-12
authors: ["ai:session"]
reviewed_by: null
sources:
  - https://arxiv.org/abs/2610.18773
  - https://arxiv.org/abs/2611.24738
  - https://arxiv.org/abs/2611.15777
related: [topic/landscape-2026-12]
what_would_answer_it: "在机器人控制或实时交互里出现用 System One 模型取得同等成功率、延迟降一个数量级的结果；或 SO-Arena 之外有独立评测给出可靠性数据。"
---

## 问题

"System One" 一次前向直接给决策的模型，会不会在低延迟场景（含机器人和交互）替代生成式推理？

## 目前知道的

2026-09-22 起本库扫描到 16 篇相关论文，基线期为 0。新加坡国立大学的 Jeva 主张决策模型应对缺省答案敏感、对选项顺序不变、能扩展到更多选项[^1]；Jeveration 把同样的范式用到单次前向生成图像[^2]；已有专门评测 SO-Arena[^3]。

由盲区扫描的"上升词组"探测器发现（`backfill/blindspots/2026-12-12.md`），截至 2026-12-12。

## 等什么证据

在机器人控制或实时交互里出现用 System One 模型取得同等成功率、延迟降一个数量级的结果；或 SO-Arena 之外有独立评测给出可靠性数据。

[^1]: https://arxiv.org/abs/2610.18773
[^2]: https://arxiv.org/abs/2611.24738
[^3]: https://arxiv.org/abs/2611.15777
