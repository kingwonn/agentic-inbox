---
id: concept/mcp
type: entity
title: "Model Context Protocol (MCP)"
domains: [harness]
tags: []
status: draft
created: 2026-12-06
updated: 2026-12-06
authors: [ai:claude-fable-5-2]
reviewed_by: null
sources:
  - https://www.anthropic.com/news/model-context-protocol
  - https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2024-11-05/index.mdx
  - https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation
origin: backfill
first_seen: 2026-12-06
kind: concept
aliases: ["MCP", "Model Context Protocol"]
homepage: null
date: 2024-11-25
---

## 一句话

Anthropic 在 2024-11-25 开源的开放协议，用来把 AI 应用连接到外部数据源和工具；应用作为客户端，数据和工具由 MCP 服务器提供[^1]。

## 关键事实

| 项 | 内容 | 出处 |
|---|---|---|
| 消息格式 | JSON-RPC 2.0；服务器提供 resources、prompts、tools | https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2024-11-05/index.mdx |
| 归属 | 2025-12-09 捐给 Linux Foundation 旗下的 Agentic AI Foundation | https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation |

## 相关事件

- [[evt-20241125-model-context-protocol-mcp-open-sourced]]
- [[evt-20251209-mcp-donated-to-the-linux-foundation]]

## 来时路

[[lin/mcp]]

[^1]: https://www.anthropic.com/news/model-context-protocol
