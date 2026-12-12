---
id: th-007-world-models-engine-render
type: thesis
title: "需要确定规则的世界模型产品会走“显式状态 + 生成渲染”"
domains: [world-models]
tags: [landscape-2026-12]
status: draft
created: 2026-12-11
updated: 2026-12-11
authors: ["ai:session"]
reviewed_by: null
sources:
  - https://arxiv.org/abs/2609.24984
  - https://arxiv.org/abs/2610.27999
  - https://arxiv.org/abs/2610.40614
  - https://arxiv.org/abs/2611.00859
  - https://arxiv.org/abs/2611.27963
  - https://arxiv.org/abs/2611.36088
  - https://arxiv.org/abs/2611.37932
  - https://arxiv.org/abs/2612.11222
  - https://deepmind.google/blog/genie-4-is-now-available/
statement: "需要确定规则的世界模型产品（游戏、驾驶仿真、机器人训练环境）在未来 12 个月会以\"显式状态或引擎 + 生成式渲染\"为主；纯视频世界模型先在体验、创作类产品里落地。"
horizon: 2027-12-31
confidence: 0.55
confidence_history:
  - {date: 2026-12-11, value: 0.55, reason: 初始判断，依据 2026-12-11 近期扫描}
evidence_for:
  - {ref: evt-20261020-matrix-game-4-0-harnessing-video, note: "Matrix-Game 4.0：引擎管逻辑，视频模型渲染，RTX 5090 上 60 FPS"}
  - {ref: evt-20261127-mundo-towards-customizable-world-models, note: "Mundo：可编辑的对象和物理属性"}
  - {ref: evt-20261207-seoul-drive-model-turning-real-world, note: "Seoul Drive Model：交通仿真驱动"}
  - {ref: evt-20261126-longwm-bench-benchmarking-persistent-and-navigab, note: "LongWM-Bench：重访保留差异大"}
  - {ref: evt-20261120-non-penetrating-world-models, note: "NoPeBench：平均 74% 穿模"}
  - {ref: evt-20261118-genie-4-is-now-available, note: "Google 自己列出复杂物理和长时场景保持是难题"}
evidence_against:
  - {ref: evt-20261118-genie-4-is-now-available, note: "Genie 4 已开放给付费用户，纯生成路线有产品"}
  - {ref: evt-20260921-worldcrafter-consistent-video-world-model-with, note: "WorldCrafter：隐式 3D 记忆提升一致性"}
  - {ref: evt-20261029-l3g-world-real-time-infinite-world, note: "L3G-World：潜空间高斯记忆"}
  - {ref: evt-20261031-wave-forcing-towards-speed-of-light, note: "流式生成吞吐快速上升"}
would_change_my_mind: "如果一个纯视频世界模型在 LongWM-Bench 或 NoPeBench 上达到接近引擎的一致性（例如穿模率低于 5%），置信度降到 0.3。"
resolution: open
related: [topic/landscape-2026-12]
indicators:
  - {id: th-007-i1, watch: "长时一致性和物理评测上的最好成绩"}
  - {id: th-007-i2, watch: "Genie 等是否开放 API"}
  - {id: th-007-i3, watch: "游戏和驾驶仿真里的实际采用"}
---

## 论点

需要确定规则的世界模型产品（游戏、驾驶仿真、机器人训练环境）在未来 12 个月会以"显式状态或引擎 + 生成式渲染"为主；纯视频世界模型先在体验、创作类产品里落地。

置信度 0.55，到 2027-12-31 检验。

## 为什么现在这么判断

长时评测和物理评测显示纯视频模型在重访、碰撞上不可靠，而引擎加渲染的方案已经能在消费级显卡上实时运行。

## 正面证据

- Matrix-Game 4.0：引擎管逻辑，视频模型渲染，RTX 5090 上 60 FPS[[evt-20261020-matrix-game-4-0-harnessing-video]]
- Mundo：可编辑的对象和物理属性[[evt-20261127-mundo-towards-customizable-world-models]]
- Seoul Drive Model：交通仿真驱动[[evt-20261207-seoul-drive-model-turning-real-world]]
- LongWM-Bench：重访保留差异大[[evt-20261126-longwm-bench-benchmarking-persistent-and-navigab]]
- NoPeBench：平均 74% 穿模[[evt-20261120-non-penetrating-world-models]]
- Google 自己列出复杂物理和长时场景保持是难题[[evt-20261118-genie-4-is-now-available]]

## 反面证据

- Genie 4 已开放给付费用户，纯生成路线有产品[[evt-20261118-genie-4-is-now-available]]
- WorldCrafter：隐式 3D 记忆提升一致性[[evt-20260921-worldcrafter-consistent-video-world-model-with]]
- L3G-World：潜空间高斯记忆[[evt-20261029-l3g-world-real-time-infinite-world]]
- 流式生成吞吐快速上升[[evt-20261031-wave-forcing-towards-speed-of-light]]

## 什么会让我改变看法

如果一个纯视频世界模型在 LongWM-Bench 或 NoPeBench 上达到接近引擎的一致性（例如穿模率低于 5%），置信度降到 0.3。

## 修订记录

- 2026-12-11：初稿（AI 起草，待人审），置信度 0.55，依据 [[topic/landscape-2026-12]]
