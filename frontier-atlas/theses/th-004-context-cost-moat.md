---
id: th-004-context-cost-moat
type: thesis
title: "agent 产品的单位成本由上下文和缓存决定"
domains: [harness, frontier-models]
tags: [landscape-2026-12]
status: draft
created: 2026-12-11
updated: 2026-12-12
authors: ["ai:session"]
reviewed_by: null
sources:
  - https://arxiv.org/abs/2610.28577
  - https://blog.google/innovation-and-ai/technology/developers-tools/gemini-api-tool-retrieval/
  - https://deepmind.google/blog/gemini-4-argon-our-next-era-of-frontier-intelligence/
  - https://epoch.ai/publications/the-plunging-price-of-thought
  - https://openai.com/index/introducing-gpt-6-1-sol
  - https://openai.com/index/introducing-gpt-6-sol-and-luna
  - https://www.404media.co/the-tokenpocalypse-is-here-companies-are-scrambling-to-stop-spending-so-much-on-ai/
  - https://www.anthropic.com/claude-haiku-5-5
  - https://www.anthropic.com/claude-opus-5-5
  - https://www.anthropic.com/research/components-of-agent-memory
  - https://www.bloomberg.com/news/articles/2026-06-02/uber-caps-usage-of-ai-tools-like-claude-code-to-cut-costs
statement: "agent 产品的单位成本主要由上下文长度和缓存命中率决定。上下文与缓存工程（记忆、压缩、工具检索）是成本竞争力的来源，比换便宜模型更有效。"
horizon: 2027-06-30
confidence: 0.55
confidence_history:
  - {date: 2026-12-11, value: 0.6, reason: 初始判断，依据 2026-12-11 近期扫描}
  - {date: 2026-12-12, value: 0.55, reason: "盲区补充：Epoch 估计固定能力的成本每季度降约 47%，降价速度削弱了上下文工程的成本优势"}
evidence_for:
  - {ref: evt-20260922-introducing-claude-opus-5-5, note: "Opus 5.5 缓存读价降 60%"}
  - {ref: evt-20260929-introducing-gpt-6-1-sol, note: "GPT-6.1 Sol 缓存输入 $0.10"}
  - {ref: evt-20261007-introducing-claude-haiku-5-5, note: "Haiku 5.5 同时把 Sonnet 5.5 缓存读价减半"}
  - {ref: evt-20261020-cache-engineering-for-agents, note: "Cache Engineering for Agents"}
  - {ref: evt-20261106-the-components-of-agent-memory, note: "agent 记忆的组成"}
  - {ref: evt-20261119-introducing-tool-retrieval-in-the-gemini, note: "Tool Retrieval：按需加载工具定义"}
  - {ref: evt-20260603-uber-caps-usage-of-ai-tools, note: "Uber 限制 Claude Code 用量（转引）"}
  - {ref: evt-20260807-the-tokenpocalypse-is-here-companies-are, note: "Tokenpocalypse：企业压 token 开支（转引）"}
evidence_against:
  - {ref: evt-20260922-introducing-gpt-6-sol-and-luna, note: "整体降价很快，可能让成本优化的紧迫性下降"}
  - {ref: evt-20260930-gemini-4-argon-our-next-era, note: "1M 输出上限，长上下文变便宜后精细管理的回报下降"}
  - {ref: evt-20260922-the-plunging-price-of-thought, note: "固定表现水平的成本每季度降约 47%，约每年 13 倍"}
would_change_my_mind: "如果 2027 上半年主流 agent 的缓存读价降到输入价的 1% 以下，而且企业限用事件消失，置信度降到 0.35。"
resolution: open
related: [topic/landscape-2026-12]
indicators:
  - {id: th-004-i1, watch: "各家缓存读价与输入价之比"}
  - {id: th-004-i2, watch: "企业限用和预算事件"}
  - {id: th-004-i3, watch: "上下文工程类论文的热度"}
---

## 论点

agent 产品的单位成本主要由上下文长度和缓存命中率决定。上下文与缓存工程（记忆、压缩、工具检索）是成本竞争力的来源，比换便宜模型更有效。

置信度 0.55，到 2027-06-30 检验。

## 为什么现在这么判断

各家都在单独降缓存读价，研究侧集中出现缓存、记忆和上下文工程的工作。企业已经开始因为 token 开支限用。

## 正面证据

- Opus 5.5 缓存读价降 60%[[evt-20260922-introducing-claude-opus-5-5]]
- GPT-6.1 Sol 缓存输入 $0.10[[evt-20260929-introducing-gpt-6-1-sol]]
- Haiku 5.5 同时把 Sonnet 5.5 缓存读价减半[[evt-20261007-introducing-claude-haiku-5-5]]
- Cache Engineering for Agents[[evt-20261020-cache-engineering-for-agents]]
- agent 记忆的组成[[evt-20261106-the-components-of-agent-memory]]
- Tool Retrieval：按需加载工具定义[[evt-20261119-introducing-tool-retrieval-in-the-gemini]]
- Uber 限制 Claude Code 用量（转引）[[evt-20260603-uber-caps-usage-of-ai-tools]]
- Tokenpocalypse：企业压 token 开支（转引）[[evt-20260807-the-tokenpocalypse-is-here-companies-are]]

## 反面证据

- 整体降价很快，可能让成本优化的紧迫性下降[[evt-20260922-introducing-gpt-6-sol-and-luna]]
- 1M 输出上限，长上下文变便宜后精细管理的回报下降[[evt-20260930-gemini-4-argon-our-next-era]]
- 固定表现水平的成本每季度降约 47%，约每年 13 倍[[evt-20260922-the-plunging-price-of-thought]]

## 什么会让我改变看法

如果 2027 上半年主流 agent 的缓存读价降到输入价的 1% 以下，而且企业限用事件消失，置信度降到 0.35。

## 修订记录

- 2026-12-11：初稿（AI 起草，待人审），置信度 0.6，依据 [[topic/landscape-2026-12]]
- 2026-12-12：置信度改为 0.55。盲区补充：Epoch 估计固定能力的成本每季度降约 47%，降价速度削弱了上下文工程的成本优势
