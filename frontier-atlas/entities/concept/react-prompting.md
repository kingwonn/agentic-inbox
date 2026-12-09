---
id: concept/react-prompting
type: entity
title: "ReAct 提示模式"
domains: [harness]
tags: []
status: draft
created: 2026-12-06
updated: 2026-12-06
authors: [ai:claude-fable-5-2]
reviewed_by: null
sources:
  - https://arxiv.org/abs/2210.03629
  - https://simonwillison.net/2023/Mar/24/datasette-chatgpt-plugin/
origin: backfill
first_seen: 2026-12-06
kind: concept
aliases: ["ReAct pattern", "ReAct"]
homepage: null
date: 2022-10-06
---

## 一句话

用提示词让模型交替输出推理过程和动作，动作的结果作为观察再喂回模型；出自 2022 年的 ReAct 论文[^1]，论文本身见 [[paper/react]]。

## 关键事实

| 项 | 内容 | 出处 |
|---|---|---|
| 示例数量 | 每个任务只用一两个上下文示例 | https://arxiv.org/abs/2210.03629 |

## 相关事件

- [[evt-20221006-react-synergizing-reasoning-and-acting-in]]

## 来时路

[[lin/mcp]]

[^1]: https://arxiv.org/abs/2210.03629
