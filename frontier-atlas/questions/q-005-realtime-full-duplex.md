---
id: q-005-realtime-full-duplex
type: question
title: "实时全双工交互（边听边看边说）会不会成为 agent 的主要界面，并形成独立赛道？"
domains: [harness, cross]
tags: [blindspot, rising-term]
status: draft
created: 2026-12-12
updated: 2026-12-12
authors: ["ai:session"]
reviewed_by: null
sources:
  - https://arxiv.org/abs/2609.13814
  - https://arxiv.org/abs/2606.25041
  - https://arxiv.org/abs/2604.27393
  - https://huggingface.co/CohereLabs/cohere-transcribe-2.0
related: [topic/landscape-2026-12]
what_would_answer_it: "主要实验室的 agent 产品把实时语音或视频作为默认入口；或出现全双工交互在任务完成率上优于文本界面的公开评测。"
---

## 问题

实时全双工交互（边听边看边说）会不会成为 agent 的主要界面，并形成独立赛道？

## 目前知道的

这条在四个方向之外，但热度高：蚂蚁的 Realtime-Venus 用两个 9B 模型做音视频全双工交互[^1]，Wan-Streamer 做端到端实时交互基座[^2]，MiniCPM-o 4.5 做全双工全模态[^3]。趋势榜上同时有 Cohere 的转写模型 2.0、Google 的实时音乐模型和全双工对话数据集[^4]。

由盲区扫描的"上升词组"探测器发现（`backfill/blindspots/2026-12-12.md`），截至 2026-12-12。

## 等什么证据

主要实验室的 agent 产品把实时语音或视频作为默认入口；或出现全双工交互在任务完成率上优于文本界面的公开评测。

[^1]: https://arxiv.org/abs/2609.13814
[^2]: https://arxiv.org/abs/2606.25041
[^3]: https://arxiv.org/abs/2604.27393
[^4]: https://huggingface.co/CohereLabs/cohere-transcribe-2.0
