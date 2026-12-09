---
id: product/chatgpt-plugins
type: entity
title: "ChatGPT plugins"
domains: [harness]
tags: []
status: draft
created: 2026-12-06
updated: 2026-12-06
authors: [ai:claude-fable-5-2]
reviewed_by: null
sources:
  - https://openai.com/index/chatgpt-plugins/
  - https://openai.com/index/introducing-gpts/
  - https://github.com/openai/plugins-quickstart/commit/0763ac2bc52f45f3c09f71f6c1a7890b75277dc5
origin: backfill
first_seen: 2026-12-06
kind: product
aliases: ["ChatGPT 插件"]
homepage: https://openai.com/index/chatgpt-plugins/
date: 2023-03-23
org: [org/openai]
---

## 一句话

OpenAI 在 2023-03-23 以 alpha 形式推出的机制：第三方用清单文件和 OpenAPI 描述自己的 API，ChatGPT 在对话中调用[^1]；后来被 GPTs 的 actions 取代，关停日期未核实。

## 关键事实

| 项 | 内容 | 出处 |
|---|---|---|
| 组织 | org/openai | https://openai.com/index/chatgpt-plugins/ |
| 被取代 | OpenAI 的 plugins-quickstart 仓库在 2024-01-30 写明 “Plugins have been superseded by GPTs” | https://github.com/openai/plugins-quickstart/commit/0763ac2bc52f45f3c09f71f6c1a7890b75277dc5 |

## 相关事件

- [[evt-20230323-chatgpt-plugins-announced-browsing-code-interpre]]
- [[evt-20231106-gpts-custom-chatgpts-with-actions-announced]]

## 来时路

[[lin/mcp]]

[^1]: https://openai.com/index/chatgpt-plugins/
