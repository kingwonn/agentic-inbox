---
id: th-008-embodied-brain-plus-policy
type: thesis
title: "具身近期落地靠“前沿模型做大脑 + 专用小策略”，壁垒在数据闭环"
domains: [embodied]
tags: [landscape-2026-12]
status: draft
created: 2026-12-11
updated: 2026-12-11
authors: ["ai:session"]
reviewed_by: null
sources:
  - https://arxiv.org/abs/2610.10528
  - https://arxiv.org/abs/2610.22471
  - https://arxiv.org/abs/2610.25736
  - https://arxiv.org/abs/2611.01560
  - https://arxiv.org/abs/2611.02497
  - https://arxiv.org/abs/2611.21607
  - https://arxiv.org/abs/2611.31201
  - https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/
  - https://deepmind.google/blog/gemini-robotics-er-2-powering-robotics-with-video-understanding-task-orchestration-and-multi-robot-collaboration/
  - https://huggingface.co/blog/MultiverseComputingCAI/ash-a-compact-robot-model
statement: "具身智能近期的落地路径是\"通用前沿模型做高层规划 + 专用小策略做低层控制\"。壁垒在本体适配和部署后的数据闭环，不在机器人基础模型本身。"
horizon: 2027-12-31
confidence: 0.55
confidence_history:
  - {date: 2026-12-11, value: 0.55, reason: 初始判断，依据 2026-12-11 近期扫描}
evidence_for:
  - {ref: evt-20261015-has-gpt-6-astra-achieved-embodied, note: "Astra 评测：System 2 + System 1 闭环昂贵但有效"}
  - {ref: evt-20261102-robocolosseum-evaluating-physical-intelligence-a, note: "RoboColosseum：前沿 agent 与 VLA 打平，跨本体一致性 W=0.24"}
  - {ref: evt-20261123-embo-harness-towards-understanding-frontier-mode, note: "Embo-Harness：前沿模型当策略 83.3%"}
  - {ref: evt-20260730-gemini-robotics-er-2-powering-robotics, note: "Gemini Robotics ER 2 公开提供高层推理 API"}
  - {ref: evt-20261019-learning-from-fleet-experience-collective-experi, note: "车队经验学习：成功率 79.2% 到 98.3%"}
  - {ref: evt-20261101-democratizing-robot-use-agents-a-unified, note: "开放模型加开放 harness 超过 Astra"}
  - {ref: evt-20261204-ash-a-leading-physical-ai-model, note: "端侧压缩 π0.5"}
evidence_against:
  - {ref: evt-20261110-gemini-robotics-2-5-accelerates-real, note: "Gemini Robotics 2.5 端到端，在工厂试点报告 96%（声称）"}
  - {ref: evt-20261116-scalevla-scaling-vision-language-action-models, note: "552B 骨干端到端效果更好"}
  - {ref: evt-20261007-long-wam-scaling-the-context-of, note: "Long-WAM：107 ms 动作块，可在 Jetson 上跑"}
  - {ref: evt-20261102-robocolosseum-evaluating-physical-intelligence-a, note: "G1 人形上没有任何方案完成任务"}
would_change_my_mind: "如果一个端到端模型在 RoboColosseum 类真机评测上跨本体稳定领先（一致性 W 高于 0.6），置信度降到 0.3。"
resolution: open
related: [topic/landscape-2026-12]
indicators:
  - {id: th-008-i1, watch: "真机分布式评测的排名和一致性"}
  - {id: th-008-i2, watch: "高层推理 API 的开放情况"}
  - {id: th-008-i3, watch: "部署后学习的公开数字"}
---

## 论点

具身智能近期的落地路径是"通用前沿模型做高层规划 + 专用小策略做低层控制"。壁垒在本体适配和部署后的数据闭环，不在机器人基础模型本身。

置信度 0.55，到 2027-12-31 检验。

## 为什么现在这么判断

前沿模型当策略已经和专用 VLA 打平，但真机延迟和成本不允许它直接控制底层。开放权重和开放数据在追平，跨本体排名不一致说明本体适配是独立难题。

## 正面证据

- Astra 评测：System 2 + System 1 闭环昂贵但有效[[evt-20261015-has-gpt-6-astra-achieved-embodied]]
- RoboColosseum：前沿 agent 与 VLA 打平，跨本体一致性 W=0.24[[evt-20261102-robocolosseum-evaluating-physical-intelligence-a]]
- Embo-Harness：前沿模型当策略 83.3%[[evt-20261123-embo-harness-towards-understanding-frontier-mode]]
- Gemini Robotics ER 2 公开提供高层推理 API[[evt-20260730-gemini-robotics-er-2-powering-robotics]]
- 车队经验学习：成功率 79.2% 到 98.3%[[evt-20261019-learning-from-fleet-experience-collective-experi]]
- 开放模型加开放 harness 超过 Astra[[evt-20261101-democratizing-robot-use-agents-a-unified]]
- 端侧压缩 π0.5[[evt-20261204-ash-a-leading-physical-ai-model]]

## 反面证据

- Gemini Robotics 2.5 端到端，在工厂试点报告 96%（声称）[[evt-20261110-gemini-robotics-2-5-accelerates-real]]
- 552B 骨干端到端效果更好[[evt-20261116-scalevla-scaling-vision-language-action-models]]
- Long-WAM：107 ms 动作块，可在 Jetson 上跑[[evt-20261007-long-wam-scaling-the-context-of]]
- G1 人形上没有任何方案完成任务[[evt-20261102-robocolosseum-evaluating-physical-intelligence-a]]

## 什么会让我改变看法

如果一个端到端模型在 RoboColosseum 类真机评测上跨本体稳定领先（一致性 W 高于 0.6），置信度降到 0.3。

## 修订记录

- 2026-12-11：初稿（AI 起草，待人审），置信度 0.55，依据 [[topic/landscape-2026-12]]
