---
id: th-001-harness-absorbed-by-labs
type: thesis
title: "通用 agent 的 harness 层正在被实验室自带产品吃掉"
domains: [harness]
tags: [landscape-2026-12]
status: draft
created: 2026-12-11
updated: 2026-12-12
authors: ["ai:session"]
reviewed_by: null
sources:
  - https://arxiv.org/abs/2612.02442
  - https://blog.google/innovation-and-ai/technology/developers-tools/gemini-api-tool-retrieval/
  - https://claude.com/blog/auto-mode
  - https://claude.com/blog/auto-mode-default-in-claude-code
  - https://claude.com/blog/cowork-is-now-claude
  - https://claude.com/blog/cowork-plugins
  - https://deepmind.google/blog/introducing-google-antigravity-2-0/
  - https://developers.openai.com/codex/subagents
  - https://github.com/xai-org/grok-build
  - https://huggingface.co/spaces/harness-hub/harness-leaderboard
  - https://openai.com/index/how-agents-are-transforming-work/
  - https://openai.com/index/introducing-workspace-agents-in-chatgpt
  - https://openai.com/index/openai-on-aws
  - https://openai.com/index/research-acceleration-jagged-frontier
  - https://www.anthropic.com/engineering/april-23-postmortem
  - https://www.bloomberg.com/news/articles/2026-06-02/uber-caps-usage-of-ai-tools-like-claude-code-to-cut-costs
  - https://www.stateof.ai/
statement: "到 2027 年中，通用编码和办公 agent 的 harness 层（工具调用、子 agent、沙箱、记忆、技能、权限模式）会被头部实验室的自带产品覆盖。独立产品的空间在垂直工作流、企业治理和跨模型编排。"
horizon: 2027-06-30
confidence: 0.6
confidence_history:
  - {date: 2026-12-11, value: 0.6, reason: 初始判断，依据 2026-12-11 近期扫描}
  - {date: 2026-12-12, value: 0.6, reason: "盲区补充：实验室不仅吃 harness，也在吃垂直工作流（Cowork 业务插件），前半句更强、后半句\"空间在垂直工作流\"变弱，总体不变"}
evidence_for:
  - {ref: evt-20260316-use-subagents-and-custom-agents-in, note: "Codex 加入子 agent 和自定义 agent"}
  - {ref: evt-20260324-auto-mode-for-claude-code, note: "Claude Code auto mode"}
  - {ref: evt-20260808-auto-mode-is-now-the-default, note: "auto mode 对 Pro/Max/Team 默认开启"}
  - {ref: evt-20260422-introducing-workspace-agents-in-chatgpt, note: "ChatGPT workspace agents"}
  - {ref: evt-20260428-openai-models-codex-and-managed-agents, note: "Codex 和 Managed Agents 上 AWS"}
  - {ref: evt-20260517-introducing-google-antigravity-2-0, note: "Google Antigravity 2.0"}
  - {ref: evt-20260916-claude-cowork-and-chat-are-now, note: "Cowork 并入 Claude 主产品（转引）"}
  - {ref: evt-20261119-introducing-tool-retrieval-in-the-gemini, note: "Gemini API Tool Retrieval"}
  - {ref: evt-20261118-research-acceleration-the-jagged-frontier, note: "OpenAI 内部 agent 用量中位数约每天 $2,400"}
  - {ref: evt-20260130-customize-cowork-with-plugins, note: "Cowork 插件把技能、连接器、子 agent 打包成法务等岗位插件"}
  - {ref: evt-20260625-how-agents-are-transforming-work, note: "OpenAI 称非开发者 Codex 个人用户一年涨 137 倍"}
  - {ref: evt-20260201-saaspocalypse-software-stocks-lose-nearly-285b, note: "Cowork 业务插件后软件股两周蒸发约 $285B（转述）"}
evidence_against:
  - {ref: evt-20260715-xai-org-grok-build-now-open, note: "xAI 开源 grok-build，开放 harness 仍有供给"}
  - {ref: evt-20260603-uber-caps-usage-of-ai-tools, note: "企业限制单一厂商 agent 的用量，需要第三方成本控制"}
  - {ref: evt-20261201-freehand-the-bitter-lesson-comes-to, note: "Freehand 认为 harness 会被模型能力吞掉，独立和自带 harness 都受影响"}
  - {ref: evt-20260424-an-update-on-recent-claude-code, note: "Claude Code 质量问题报告，自带 harness 也会出问题"}
  - {ref: evt-20261015-harness-hub-harness-leaderboard-hf-space, note: "第三方 harness 排行榜出现，说明\"选哪个 harness\"仍是独立问题"}
  - {ref: evt-20260130-customize-cowork-with-plugins, note: "实验室插件同样进入垂直工作流，独立产品在垂直领域的空间也被挤压（这条削弱的是论点的后半句）"}
would_change_my_mind: "如果 2027 上半年出现一个不属于实验室的通用 agent 产品，在开发者用量上超过 Codex 或 Claude Code 之一，置信度降到 0.3 以下。"
resolution: open
related: [topic/landscape-2026-12]
indicators:
  - {id: th-001-i1, watch: "三家 CLI 和 agent 的发版频率与新功能类别"}
  - {id: th-001-i2, watch: "独立 agent 产品的融资和用户数（目前数据源够不到）"}
  - {id: th-001-i3, watch: "实验室是否开放 harness 给第三方模型"}
---

## 论点

到 2027 年中，通用编码和办公 agent 的 harness 层（工具调用、子 agent、沙箱、记忆、技能、权限模式）会被头部实验室的自带产品覆盖。独立产品的空间在垂直工作流、企业治理和跨模型编排。

置信度 0.6，到 2027-06-30 检验。

## 为什么现在这么判断

实验室在 90 天里把 harness 的各个部件都做成了自家功能，发版节奏远快于独立团队。同时实验室还掌握模型，可以针对自家 harness 做后训练。

## 正面证据

- Codex 加入子 agent 和自定义 agent[[evt-20260316-use-subagents-and-custom-agents-in]]
- Claude Code auto mode[[evt-20260324-auto-mode-for-claude-code]]
- auto mode 对 Pro/Max/Team 默认开启[[evt-20260808-auto-mode-is-now-the-default]]
- ChatGPT workspace agents[[evt-20260422-introducing-workspace-agents-in-chatgpt]]
- Codex 和 Managed Agents 上 AWS[[evt-20260428-openai-models-codex-and-managed-agents]]
- Google Antigravity 2.0[[evt-20260517-introducing-google-antigravity-2-0]]
- Cowork 并入 Claude 主产品（转引）[[evt-20260916-claude-cowork-and-chat-are-now]]
- Gemini API Tool Retrieval[[evt-20261119-introducing-tool-retrieval-in-the-gemini]]
- OpenAI 内部 agent 用量中位数约每天 $2,400[[evt-20261118-research-acceleration-the-jagged-frontier]]
- Cowork 插件把技能、连接器、子 agent 打包成法务等岗位插件[[evt-20260130-customize-cowork-with-plugins]]
- OpenAI 称非开发者 Codex 个人用户一年涨 137 倍[[evt-20260625-how-agents-are-transforming-work]]
- Cowork 业务插件后软件股两周蒸发约 $285B（转述）[[evt-20260201-saaspocalypse-software-stocks-lose-nearly-285b]]

## 反面证据

- xAI 开源 grok-build，开放 harness 仍有供给[[evt-20260715-xai-org-grok-build-now-open]]
- 企业限制单一厂商 agent 的用量，需要第三方成本控制[[evt-20260603-uber-caps-usage-of-ai-tools]]
- Freehand 认为 harness 会被模型能力吞掉，独立和自带 harness 都受影响[[evt-20261201-freehand-the-bitter-lesson-comes-to]]
- Claude Code 质量问题报告，自带 harness 也会出问题[[evt-20260424-an-update-on-recent-claude-code]]
- 第三方 harness 排行榜出现，说明"选哪个 harness"仍是独立问题[[evt-20261015-harness-hub-harness-leaderboard-hf-space]]
- 实验室插件同样进入垂直工作流，独立产品在垂直领域的空间也被挤压（这条削弱的是论点的后半句）[[evt-20260130-customize-cowork-with-plugins]]

## 什么会让我改变看法

如果 2027 上半年出现一个不属于实验室的通用 agent 产品，在开发者用量上超过 Codex 或 Claude Code 之一，置信度降到 0.3 以下。

## 修订记录

- 2026-12-11：初稿（AI 起草，待人审），置信度 0.6，依据 [[topic/landscape-2026-12]]
- 2026-12-12：置信度改为 0.6。盲区补充：实验室不仅吃 harness，也在吃垂直工作流（Cowork 业务插件），前半句更强、后半句"空间在垂直工作流"变弱，总体不变
