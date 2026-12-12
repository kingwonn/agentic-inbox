---
id: th-005-frontier-pacing-2027h1
type: thesis
title: "2027 上半年头部旗舰发布节奏放缓"
domains: [frontier-models, cross]
tags: [landscape-2026-12]
status: draft
created: 2026-12-11
updated: 2026-12-12
authors: ["ai:session"]
reviewed_by: null
sources:
  - https://deepmind.google/blog/gemini-4-argon-our-next-era-of-frontier-intelligence/
  - https://deepmind.google/blog/gemini-4-carbon-our-next-frontier-model/
  - https://deepmind.google/blog/introducing-gemini-4-neon/
  - https://huggingface.co/blog/qwen4
  - https://openai.com/index/hugging-face-incident-and-the-road-ahead/
  - https://openai.com/index/introducing-gpt-6-2-astra-sol
  - https://openai.com/index/pacing-model-development-cyber-capabilities
  - https://openai.com/index/securing-our-frontier-model-training-environment
  - https://simonwillison.net/2026/Aug/2/open-letters/
  - https://www.anthropic.com/institute/measuring-pace-of-ai-development
  - https://www.anthropic.com/news/improving-alignment-security-efforts
  - https://www.anthropic.com/news/risk-report-updates
  - https://www.anthropic.com/research/measuring-capabilities-pacing-frontier
  - https://www.dwarkesh.com/p/no-internal-external-gap
statement: "2027 上半年，OpenAI 和 Anthropic 的新一代旗舰（新预训练）发布会比 2026 下半年稀疏，增量更多来自后训练和产品层。"
horizon: 2027-06-30
confidence: 0.5
confidence_history:
  - {date: 2026-12-11, value: 0.45, reason: 初始判断，依据 2026-12-11 近期扫描}
  - {date: 2026-12-12, value: 0.5, reason: "盲区补充：放慢从实验室表态变成员工联署和 CEO 文章，且两家都在事故后暂停过评测"}
evidence_for:
  - {ref: evt-20260818-pacing-model-development-in-an-era, note: "OpenAI 暂停部分 RL 训练两周"}
  - {ref: evt-20261023-securing-our-frontier-model-training-environment, note: "OpenAI 暂停最强模型的训练和评测"}
  - {ref: evt-20261210-updating-the-alignment-and-ai-r, note: "Anthropic 把下一代预训练推迟到 1 月，可能再推迟"}
  - {ref: evt-20261204-measuring-model-capabilities-for-pacing-the, note: "Anthropic 主张用 loss 给前沿限速"}
  - {ref: evt-20260728-pacing-the-frontier-open-letter-signed, note: "1,324 名前沿实验室员工联署呼吁放慢（转述）"}
  - {ref: evt-20260831-improving-our-alignment-and-security-practices, note: "Anthropic 暂停部分评测"}
  - {ref: evt-20260826-the-hugging-face-incident-and-the, note: "OpenAI 事故后的整改"}
  - {ref: evt-20261201-dario-amodei-essay-we-must-pace, note: "Amodei 文章《We must pace the frontier》（转述，日期待核）"}
evidence_against:
  - {ref: evt-20260930-gemini-4-argon-our-next-era, note: "Google 一个半月连发四款 Gemini 4"}
  - {ref: evt-20261028-gemini-4-carbon-our-next-frontier, note: "Gemini 4 Carbon"}
  - {ref: evt-20261118-introducing-gemini-4-neon, note: "Gemini 4 Neon"}
  - {ref: evt-20261204-welcome-qwen-4-cutting-edge-intelligence, note: "开放权重的发布节奏没有放缓"}
  - {ref: evt-20261117-introducing-gpt-6-2-astra-and, note: "OpenAI 11 月仍发了 GPT-6.2"}
  - {ref: evt-20260917-illuminating-the-frontier-measurements-of-the, note: "Anthropic 内部约 3 万个 agent 同时运行，研发自动化在加速"}
  - {ref: evt-20261202-dwarkesh-patel-anthropic-openai-should-release, note: "Dwarkesh 主张不要有内外模型差距，放慢的提议有反对"}
would_change_my_mind: "如果 2027 年 3 月前两家都发布了新预训练的旗舰，置信度降到 0.2。"
resolution: open
related: [topic/landscape-2026-12]
indicators:
  - {id: th-005-i1, watch: "三家旗舰发布次数"}
  - {id: th-005-i2, watch: "实验室关于暂停和上限的声明"}
  - {id: th-005-i3, watch: "Epoch 能力指数榜首的变化速度"}
---

## 论点

2027 上半年，OpenAI 和 Anthropic 的新一代旗舰（新预训练）发布会比 2026 下半年稀疏，增量更多来自后训练和产品层。

置信度 0.5，到 2027-06-30 检验。

## 为什么现在这么判断

两家都公开了暂停或推迟，并在讨论用 loss 设上限。但 Google 和开放权重阵营没有类似表态，所以置信度不到一半。

## 正面证据

- OpenAI 暂停部分 RL 训练两周[[evt-20260818-pacing-model-development-in-an-era]]
- OpenAI 暂停最强模型的训练和评测[[evt-20261023-securing-our-frontier-model-training-environment]]
- Anthropic 把下一代预训练推迟到 1 月，可能再推迟[[evt-20261210-updating-the-alignment-and-ai-r]]
- Anthropic 主张用 loss 给前沿限速[[evt-20261204-measuring-model-capabilities-for-pacing-the]]
- 1,324 名前沿实验室员工联署呼吁放慢（转述）[[evt-20260728-pacing-the-frontier-open-letter-signed]]
- Anthropic 暂停部分评测[[evt-20260831-improving-our-alignment-and-security-practices]]
- OpenAI 事故后的整改[[evt-20260826-the-hugging-face-incident-and-the]]
- Amodei 文章《We must pace the frontier》（转述，日期待核）[[evt-20261201-dario-amodei-essay-we-must-pace]]

## 反面证据

- Google 一个半月连发四款 Gemini 4[[evt-20260930-gemini-4-argon-our-next-era]]
- Gemini 4 Carbon[[evt-20261028-gemini-4-carbon-our-next-frontier]]
- Gemini 4 Neon[[evt-20261118-introducing-gemini-4-neon]]
- 开放权重的发布节奏没有放缓[[evt-20261204-welcome-qwen-4-cutting-edge-intelligence]]
- OpenAI 11 月仍发了 GPT-6.2[[evt-20261117-introducing-gpt-6-2-astra-and]]
- Anthropic 内部约 3 万个 agent 同时运行，研发自动化在加速[[evt-20260917-illuminating-the-frontier-measurements-of-the]]
- Dwarkesh 主张不要有内外模型差距，放慢的提议有反对[[evt-20261202-dwarkesh-patel-anthropic-openai-should-release]]

## 什么会让我改变看法

如果 2027 年 3 月前两家都发布了新预训练的旗舰，置信度降到 0.2。

## 修订记录

- 2026-12-11：初稿（AI 起草，待人审），置信度 0.45，依据 [[topic/landscape-2026-12]]
- 2026-12-12：置信度改为 0.5。盲区补充：放慢从实验室表态变成员工联署和 CEO 文章，且两家都在事故后暂停过评测
