---
id: th-003-tier-down-multi-vendor
type: thesis
title: "产品默认模型应下移一档，并保留多供应商回退"
domains: [frontier-models]
tags: [landscape-2026-12]
status: draft
created: 2026-12-11
updated: 2026-12-12
authors: ["ai:session"]
reviewed_by: null
sources:
  - https://deepmind.google/blog/introducing-gemini-4-hydrogen/
  - https://epoch.ai/benchmarks/eci
  - https://openai.com/index/gpt-6-astra
  - https://openai.com/index/introducing-gpt-6-1-sol
  - https://openai.com/index/introducing-gpt-6-2-astra-sol
  - https://openai.com/index/introducing-gpt-6-sol-and-luna
  - https://openai.com/index/research-acceleration-jagged-frontier
  - https://www.anthropic.com/claude-sonnet-5-5
  - https://www.anthropic.com/news/claude-fable-5-mythos-5
  - https://www.anthropic.com/news/fable-mythos-access
  - https://www.anthropic.com/news/redeploying-fable-5
  - https://www.anthropic.com/news/statement-department-of-war
statement: "对多数产品，默认模型应从旗舰下移到次旗舰（每百万 token $2/$10 档），最难的步骤再路由到旗舰；同时至少接两家供应商做回退。"
horizon: 2027-06-30
confidence: 0.7
confidence_history:
  - {date: 2026-12-11, value: 0.7, reason: 初始判断，依据 2026-12-11 近期扫描}
  - {date: 2026-12-12, value: 0.7, reason: "盲区补充：政策风险不只出口管制，还有用途争议，多供应商的理由更充分；置信度不变"}
evidence_for:
  - {ref: evt-20260929-introducing-gpt-6-1-sol, note: "GPT-6.1 Sol 以 Astra 五分之一价格接近 Astra"}
  - {ref: evt-20260922-introducing-gpt-6-sol-and-luna, note: "Sol/Luna 降价 50%"}
  - {ref: evt-20260928-claude-sonnet-5-5, note: "Sonnet 5.5 $2/$10"}
  - {ref: evt-20261112-introducing-gemini-4-hydrogen, note: "Gemini 4 Hydrogen $1.50/$7.50，1M 上下文"}
  - {ref: evt-20261211-epoch-capabilities-index-eci-snapshot, note: "前三名置信区间重叠"}
  - {ref: evt-20260612-statement-on-the-us-government-directive, note: "Fable 5 因政府指令暂停对外国人提供"}
  - {ref: evt-20260630-redeploying-claude-fable-5, note: "约三周后恢复"}
  - {ref: evt-20260609-claude-fable-5-and-claude-mythos, note: "部分网安和生化请求会被改路由到其他模型"}
  - {ref: evt-20260226-statement-from-dario-amodei-on-our, note: "Anthropic 与国防部在用途限制上公开争议"}
evidence_against:
  - {ref: evt-20260903-gpt-6-astra-a-new-generation, note: "Astra 级旗舰在最难任务上仍有优势（厂商自报）"}
  - {ref: evt-20261118-research-acceleration-the-jagged-frontier, note: "重度 agent 用户仍在大量用旗舰"}
  - {ref: evt-20261117-introducing-gpt-6-2-astra-and, note: "旗舰价格也在降，GPT-6.2 Astra 降 20%，下移的收益在缩小"}
would_change_my_mind: "如果旗舰与次旗舰在 agent 长任务上的差距明显拉大（例如 Terminal-Bench 类评测差 15 分以上且被第三方复现），置信度降到 0.4。"
resolution: open
related: [topic/landscape-2026-12]
indicators:
  - {id: th-003-i1, watch: "Epoch 能力指数上旗舰与次旗舰的差"}
  - {id: th-003-i2, watch: "各家次旗舰价格"}
  - {id: th-003-i3, watch: "出口管制和访问限制事件"}
---

## 论点

对多数产品，默认模型应从旗舰下移到次旗舰（每百万 token $2/$10 档），最难的步骤再路由到旗舰；同时至少接两家供应商做回退。

置信度 0.7，到 2027-06-30 检验。

## 为什么现在这么判断

次旗舰已接近两个月前的旗舰，价格只有几分之一。头部三家在误差内打平，押单家没有能力溢价。可用性风险已经真实发生过。

## 正面证据

- GPT-6.1 Sol 以 Astra 五分之一价格接近 Astra[[evt-20260929-introducing-gpt-6-1-sol]]
- Sol/Luna 降价 50%[[evt-20260922-introducing-gpt-6-sol-and-luna]]
- Sonnet 5.5 $2/$10[[evt-20260928-claude-sonnet-5-5]]
- Gemini 4 Hydrogen $1.50/$7.50，1M 上下文[[evt-20261112-introducing-gemini-4-hydrogen]]
- 前三名置信区间重叠[[evt-20261211-epoch-capabilities-index-eci-snapshot]]
- Fable 5 因政府指令暂停对外国人提供[[evt-20260612-statement-on-the-us-government-directive]]
- 约三周后恢复[[evt-20260630-redeploying-claude-fable-5]]
- 部分网安和生化请求会被改路由到其他模型[[evt-20260609-claude-fable-5-and-claude-mythos]]
- Anthropic 与国防部在用途限制上公开争议[[evt-20260226-statement-from-dario-amodei-on-our]]

## 反面证据

- Astra 级旗舰在最难任务上仍有优势（厂商自报）[[evt-20260903-gpt-6-astra-a-new-generation]]
- 重度 agent 用户仍在大量用旗舰[[evt-20261118-research-acceleration-the-jagged-frontier]]
- 旗舰价格也在降，GPT-6.2 Astra 降 20%，下移的收益在缩小[[evt-20261117-introducing-gpt-6-2-astra-and]]

## 什么会让我改变看法

如果旗舰与次旗舰在 agent 长任务上的差距明显拉大（例如 Terminal-Bench 类评测差 15 分以上且被第三方复现），置信度降到 0.4。

## 修订记录

- 2026-12-11：初稿（AI 起草，待人审），置信度 0.7，依据 [[topic/landscape-2026-12]]
- 2026-12-12：置信度改为 0.7。盲区补充：政策风险不只出口管制，还有用途争议，多供应商的理由更充分；置信度不变
