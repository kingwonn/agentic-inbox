---
id: th-006-open-weights-lag
type: thesis
title: "开放权重落后闭源约半年，差距不会明显扩大"
domains: [frontier-models]
tags: [landscape-2026-12]
status: draft
created: 2026-12-11
updated: 2026-12-11
authors: ["ai:session"]
reviewed_by: null
sources:
  - https://epoch.ai/benchmarks/eci
  - https://huggingface.co/blog/huggingface/state-of-os-hf-fall-2026
  - https://huggingface.co/blog/meta-muse-spark-open
  - https://huggingface.co/blog/qwen4
  - https://huggingface.co/blog/reflection-beam
  - https://openai.com/index/disrupting-a-coordinated-model-distillation-campaign
  - https://www.anthropic.com/news/distillation-defenses
  - https://www.anthropic.com/news/fable-mythos-access
  - https://www.kimi.ai/blog/kimi-k3-1-pro
statement: "开放权重模型落后闭源榜首约半年（能力指数约 10–12 分），到 2027 年中差距不会明显扩大。"
horizon: 2027-06-30
confidence: 0.55
confidence_history:
  - {date: 2026-12-11, value: 0.55, reason: 初始判断，依据 2026-12-11 近期扫描}
evidence_for:
  - {ref: evt-20261211-epoch-capabilities-index-eci-snapshot, note: "Kimi K3.1 Pro 160.92，榜首 172.87"}
  - {ref: evt-20261023-introducing-kimi-k3-1-pro, note: "Kimi K3.1 Pro 承诺并上传了权重"}
  - {ref: evt-20261015-welcome-muse-spark-open-open-weight, note: "Muse Spark Open 约 816B"}
  - {ref: evt-20261016-welcome-beam-a-501b-open-model, note: "Beam 501B Apache 2.0"}
  - {ref: evt-20261130-state-of-open-source-on-hugging, note: "Qwen3.8-27B 是 HF 上增长最快的发布"}
  - {ref: evt-20261204-welcome-qwen-4-cutting-edge-intelligence, note: "Qwen 4 端侧"}
evidence_against:
  - {ref: evt-20260930-disrupting-a-coordinated-model-distillation-camp, note: "OpenAI 打击有组织的蒸馏"}
  - {ref: evt-20261012-strengthening-our-defenses-against-distillation, note: "Anthropic 称蒸馏获取量降 90–99%"}
  - {ref: evt-20260612-statement-on-the-us-government-directive, note: "出口管制可能扩大到更多模型和地区"}
would_change_my_mind: "如果 2027 年中最强开放权重与闭源榜首的能力指数差扩大到 18 分以上，置信度降到 0.25。"
resolution: open
related: [topic/landscape-2026-12]
indicators:
  - {id: th-006-i1, watch: "Epoch 能力指数：开放权重最高分与榜首之差"}
  - {id: th-006-i2, watch: "蒸馏防护和出口管制事件"}
  - {id: th-006-i3, watch: "中国实验室开放权重发布频率"}
---

## 论点

开放权重模型落后闭源榜首约半年（能力指数约 10–12 分），到 2027 年中差距不会明显扩大。

置信度 0.55，到 2027-06-30 检验。

## 为什么现在这么判断

现在最强开放权重的分数大约等于 4 月闭源模型的水平。中美两边都有持续的大模型开放发布。

## 正面证据

- Kimi K3.1 Pro 160.92，榜首 172.87[[evt-20261211-epoch-capabilities-index-eci-snapshot]]
- Kimi K3.1 Pro 承诺并上传了权重[[evt-20261023-introducing-kimi-k3-1-pro]]
- Muse Spark Open 约 816B[[evt-20261015-welcome-muse-spark-open-open-weight]]
- Beam 501B Apache 2.0[[evt-20261016-welcome-beam-a-501b-open-model]]
- Qwen3.8-27B 是 HF 上增长最快的发布[[evt-20261130-state-of-open-source-on-hugging]]
- Qwen 4 端侧[[evt-20261204-welcome-qwen-4-cutting-edge-intelligence]]

## 反面证据

- OpenAI 打击有组织的蒸馏[[evt-20260930-disrupting-a-coordinated-model-distillation-camp]]
- Anthropic 称蒸馏获取量降 90–99%[[evt-20261012-strengthening-our-defenses-against-distillation]]
- 出口管制可能扩大到更多模型和地区[[evt-20260612-statement-on-the-us-government-directive]]

## 什么会让我改变看法

如果 2027 年中最强开放权重与闭源榜首的能力指数差扩大到 18 分以上，置信度降到 0.25。

## 修订记录

- 2026-12-11：初稿（AI 起草，待人审），依据 [[topic/landscape-2026-12]]
