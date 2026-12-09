---
id: concept/function-calling
type: entity
title: "Function calling（原生函数调用）"
domains: [harness]
tags: []
status: draft
created: 2026-12-06
updated: 2026-12-06
authors: [ai:claude-fable-5-2]
reviewed_by: null
sources:
  - https://openai.com/index/function-calling-and-other-api-updates/
  - https://simonwillison.net/2023/Jun/13/function-calling/
origin: backfill
first_seen: 2026-12-06
kind: concept
aliases: ["function calling", "tool calling", "函数调用"]
homepage: null
date: 2023-06-13
---

## 一句话

开发者用 JSON Schema 向模型描述函数，经过微调的模型自行判断是否调用，并输出符合函数签名的 JSON 参数；OpenAI 在 2023-06-13 把它加入 Chat Completions API[^1]。

## 关键事实

| 项 | 内容 | 出处 |
|---|---|---|
| 首批模型 | gpt-4-0613、gpt-3.5-turbo-0613 | https://openai.com/index/function-calling-and-other-api-updates/ |

## 相关事件

- [[evt-20230613-function-calling-added-to-the-chat]]
- [[evt-20231121-claude-2-1-200k-context-tool]]

## 来时路

[[lin/mcp]]

[^1]: https://openai.com/index/function-calling-and-other-api-updates/
