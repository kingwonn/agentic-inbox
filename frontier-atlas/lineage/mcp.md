---
id: lin/mcp
type: lineage
title: "从 ReAct 到 MCP：工具调用的来时路"
domains: [harness]
tags: [tool-use, mcp, function-calling, protocol, prompt-injection]
status: draft
created: 2026-12-06
updated: 2026-12-06
authors: [ai:claude-fable-5-2]
reviewed_by: null
sources:
  - evt-20220501-mrkl-systems-a-modular-neuro-symbolic
  - evt-20221006-react-synergizing-reasoning-and-acting-in
  - evt-20221024-langchain-ai-langchain-first-commit-in
  - evt-20230209-toolformer-language-models-can-teach-themselves
  - evt-20230323-chatgpt-plugins-announced-browsing-code-interpre
  - evt-20230613-function-calling-added-to-the-chat
  - evt-20231106-gpts-custom-chatgpts-with-actions-announced
  - evt-20231121-claude-2-1-200k-context-tool
  - evt-20241022-computer-use-public-beta-with-upgraded
  - evt-20241125-model-context-protocol-mcp-open-sourced
  - evt-20250326-mcp-specification-revision-2025-03-26
  - evt-20250409-mcp-prompt-injection-tool-poisoning-security
  - evt-20250521-responses-api-adds-remote-mcp-server
  - evt-20250526-github-mcp-server-exploited-via-prompt
  - evt-20250618-mcp-specification-revision-2025-06-18
  - evt-20251006-apps-in-chatgpt-and-the-apps
  - evt-20251104-code-execution-with-mcp
  - evt-20251209-mcp-donated-to-the-linux-foundation
  - evt-20251209-openai-co-founds-the-agentic-ai
  - https://arxiv.org/abs/2205.00445
  - https://arxiv.org/abs/2210.03629
  - https://arxiv.org/abs/2302.04761
  - https://openai.com/index/chatgpt-plugins/
  - https://openai.com/index/function-calling-and-other-api-updates/
  - https://www.anthropic.com/news/model-context-protocol
  - https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2024-11-05/index.mdx
  - https://simonwillison.net/2023/Jun/13/function-calling/
  - https://simonwillison.net/2025/Apr/9/mcp-prompt-injection/
origin: backfill
first_seen: 2026-12-06
subject: concept/mcp
era: [2022, 2025]
lineage_links:
  - rel: inspired_by
    target: concept/language-server-protocol
    basis: contemporary
    evidence:
      - https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2024-11-05/index.mdx
      - https://github.com/modelcontextprotocol/modelcontextprotocol/commit/9d3c21d9a9384c080ae7de308a6f8116bbf2c801
    note: "规范原文：MCP takes some inspiration from the Language Server Protocol。这句话在 2024-11-24 的提交里已经存在，早于公开发布"
  - rel: derives_from
    target: concept/function-calling
    basis: inferred
    evidence:
      - https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2024-11-05/server/tools.mdx
      - https://openai.com/index/function-calling-and-other-api-updates/
    note: "推断：MCP 的工具定义（name、description、JSON Schema 的 inputSchema，由模型决定调用）和 2023 年函数调用的形状一致，但没有找到 MCP 作者当时明说「源于函数调用」的材料"
  - rel: derives_from
    target: concept/react-prompting
    basis: inferred
    evidence:
      - https://simonwillison.net/2023/Jun/13/function-calling/
      - https://arxiv.org/abs/2210.03629
    note: "间接关系，经由函数调用。当时有据的只是中间一段：Willison 在 2023-06-13 称函数调用是「ReAct 模式的一种实现，只是模型为它做了微调」。MCP 到 ReAct 这一整段是本卡的推断"
  - rel: replaces
    target: product/chatgpt-plugins
    basis: inferred
    evidence:
      - https://openai.com/index/chatgpt-plugins/
      - https://openai.com/index/introducing-gpts/
      - https://openai.com/index/introducing-apps-in-chatgpt/
    note: "只是生态位上的接替，不是直接替代：plugins 的直接后继是 OpenAI 自己的 GPTs actions（2023-11）。到 2025-10，ChatGPT 的第三方应用才改建在 MCP 上。rel 在枚举里取了最接近的值，请审阅时判断是否保留"
evidence_quality: primary-heavy
---

## 一句话定位

MCP（2024-11-25 开源）把“模型怎样用上外部工具和数据”从各家 API 的私有格式，挪到了应用和工具之间的一层开放协议[^17]。它之前有三步：2022 年靠提示词教模型用工具，2023 年 3 月把工具做成某一个产品里的插件，2023 年 6 月把工具调用微调进模型并写进 API。这个“四步”分期是本卡事后的归纳，当事人当时并没有这样分。

## 当时的困境

每一步要解决的问题并不一样，下面尽量用当时的原话。

- **2022，模型本身的缺口。** [[paper/mrkl]] 列的是：模型拿不到最新信息和私有信息，算术“达不到 1970 年代 HP 计算器的可靠程度”[^1]。[[paper/react]] 针对的是 chain-of-thought 推理不接触外部世界，因而出现幻觉和错误传播[^2]。[[paper/toolformer]] 则说已有做法要么依赖大量人工标注，要么只适用于特定任务[^3]。
- **2023-03，产品只能输出文字。** OpenAI 的说法是语言模型开箱即用时唯一能做的事是输出文本，要真正执行还需要另一个过程[^6]。
- **2023-06，调用不可靠。** 函数调用公告的卖点是“更可靠地”把模型接到外部工具和 API：模型经过微调，能判断何时该调用，并输出符合函数签名的 JSON[^10]。
- **2024-11，集成不可复用。** Anthropic 的说法是每接一个新数据源都要单独做一套实现，真正互联的系统难以扩展[^17]。

## 为什么是那时

- **2022：少样本提示够用了。** ReAct 只用一两个上下文示例就能跑通[^2]，所以不需要训练模型，开源框架三周内就复现了。LangChain 的首个提交在 2022-10-24，两天后加入 ReAct，11 月 5 日加入 MRKL[^4]。
- **2023-03：有了用户和现成的需求。** OpenAI 称 ChatGPT 上线后用户一直在要插件，并且已经有开发者在做类似的东西[^6]。
- **2023-06：模型可以为此专门微调。** gpt-4-0613 和 gpt-3.5-turbo-0613 是和函数调用一起发布的[^10]。
- **2024-11：** Anthropic 自己给的理由是行业在模型能力上投入很大，但模型仍被数据孤岛困住[^17]。推测：还有三个条件，依据都只是时间上的并存，没有当事人的说法。一是工具调用此时已是各家 API 的常规能力（OpenAI 2023-06，Claude 2.1 在 2023-11 推出 beta[^15]），瓶颈从“模型会不会调”转到“谁来写连接器”；二是有了 Claude Desktop 这个能在本机启动服务器进程的宿主[^18]；三是公告里提到 Claude 3.5 Sonnet 很擅长写 MCP 服务器[^17]，写一个连接器的成本下降了。

## 前人的尝试与失败

- **ChatGPT plugins 没有成为标准，后来被取代。** 2023-03 的公告其实已经在谈标准：OpenAI 预期会出现开放标准来统一应用向 AI 暴露接口的方式，并称自己在做一次早期尝试（清单文件加 OpenAPI 描述）[^6]。之后的记录是：2023-05 出现第一个经由插件窃取私人数据的概念验证[^8]；2023-06 有转述称 Sam Altman 说插件还没有找到产品市场契合，原文已撤下，属二手信息[^9]；2023-11 推出 GPTs，其 actions“建立在 plugins beta 的经验上”，旧清单可以迁移[^13]；到 2024-01-30，OpenAI 的 plugins-quickstart 仓库写明插件已被 GPTs 取代[^14]。**关停的具体日期我没能从可打开的页面核实，这里不写。** 推测：它没成为标准，和它只在 ChatGPT 一个宿主里生效、只支持远程 HTTP API 有关；当时只找到一条关于聊天界面不适合插件的评论[^9]，没有更强的证据。
- **Toolformer 式的自监督微调没有成为产品路线，但“把工具调用训进模型”这个想法留了下来**（推测，依据是函数调用同样靠微调[^10]，没有找到两者之间的直接引用）。
- **框架各自的工具抽象。** LangChain 在每一步都当天或次日跟进：2023-03-24 加插件工具，2023-06-13 加函数调用 agent[^12]。推测：每个框架各有一套工具接口，正是 MCP 公告里所说“各做各的连接器”的一部分。
- **MCP 自己也有走了回头路的设计。** 2025-03-26 修订用 Streamable HTTP 替换了最初的 HTTP+SSE 传输，并加入 JSON-RPC 批处理；2025-06-18 修订又把批处理删掉了[^32]。

## 关键节点与人物

| 日期 | 节点 | 出处 |
|---|---|---|
| 2022-05-01 | MRKL：路由器把输入分给计算器、数据库等“专家”模块（AI21 Labs，Karpas 等） | [[evt-20220501-mrkl-systems-a-modular-neuro-symbolic]] [^1] |
| 2022-09-12 | Simon Willison 给“prompt injection”命名，早于下面所有产品 | [^20] |
| 2022-10-06 | ReAct：推理和动作交替生成（Shunyu Yao 等） | [[evt-20221006-react-synergizing-reasoning-and-acting-in]] [^2] |
| 2022-10-24 | LangChain 首个提交（Harrison Chase） | [[evt-20221024-langchain-ai-langchain-first-commit-in]] [^4] |
| 2023-02-09 | Toolformer：模型自学何时调用 API（Schick 等，Meta） | [[evt-20230209-toolformer-language-models-can-teach-themselves]] [^3] |
| 2023-03-23 | ChatGPT plugins 发布（alpha） | [[evt-20230323-chatgpt-plugins-announced-browsing-code-interpre]] [^6] |
| 2023-06-13 | Chat Completions API 加入函数调用 | [[evt-20230613-function-calling-added-to-the-chat]] [^10] |
| 2023-11-06 | GPTs 与 actions，接替 plugins | [[evt-20231106-gpts-custom-chatgpts-with-actions-announced]] [^13] |
| 2023-11-21 | Claude 2.1 推出工具调用（beta） | [[evt-20231121-claude-2-1-200k-context-tool]] [^15] |
| 2024-10-22 | Computer use 公测：不做专用工具，改教模型用电脑 | [[evt-20241022-computer-use-public-beta-with-upgraded]] [^16] |
| 2024-11-25 | MCP 开源（David Soria Parra、Justin Spahr-Summers） | [[evt-20241125-model-context-protocol-mcp-open-sourced]] [^17] |
| 2025-03-26 | OpenAI Agents SDK 支持 MCP（日期取自 Willison 当天的转引）；MCP 规范同日修订（OAuth 2.1 授权） | [[evt-20250326-mcp-specification-revision-2025-03-26]] [^25] [^32] |
| 2025-04-09 | 工具投毒、rug pull 等 MCP 安全问题被集中讨论 | [[evt-20250409-mcp-prompt-injection-tool-poisoning-security]] [^22] |
| 2025-05-20 | Google 宣布 Gemini API 和 SDK 支持 MCP | [^27] |
| 2025-05-21 | Responses API 支持远程 MCP 服务器；OpenAI 加入 MCP 指导委员会 | [[evt-20250521-responses-api-adds-remote-mcp-server]] [^26] |
| 2025-05-26 | GitHub 官方 MCP 服务器被用提示注入攻破 | [[evt-20250526-github-mcp-server-exploited-via-prompt]] [^23] |
| 2025-10-06 | ChatGPT 的 Apps SDK 建在 MCP 上 | [[evt-20251006-apps-in-chatgpt-and-the-apps]] [^28] |
| 2025-12-09 | MCP 捐给 Linux Foundation 旗下新成立的 Agentic AI Foundation | [[evt-20251209-mcp-donated-to-the-linux-foundation]] [[evt-20251209-openai-co-founds-the-agentic-ai]] [^29] [^30] |

## 当时的争议

- **提示注入贯穿始终，至今没有解决。** 这个词在 2022-09 就有了[^20]。2023-04 Willison 警告：ReAct、Auto-GPT、plugins 让模型能触发动作之后，它从趣闻变成了真正危险的漏洞[^21]。OpenAI 在两篇公告里都承认了风险：红队发现插件可被用来做提示注入[^6]，工具输出里的不可信数据可以指使模型做出非预期的动作[^10]。MCP 发布时的规范写明工具等同于任意代码执行，并且协议层面无法强制执行这些安全原则，只能要求宿主取得用户同意[^19]。2025 年的争议是这句话的具体化：工具描述里藏指令、装好之后悄悄改定义[^22]，以及私有数据、不可信内容、对外通信三者同时具备时的数据外泄[^23][^24]。Willison 在 2025-06 的判断仍然是没有百分之百可靠的防法[^24]。
- **插件有没有人用。** 见上文 2023-06 的转述[^9]。
- **上下文成本。** 2025-08 有人估算，仅 GitHub 的 MCP 服务器就定义 93 个工具、占约 55,000 token，并主张让 agent 直接用命令行工具[^33]。Anthropic 在 2025-11 承认工具定义会挤占上下文窗口，提出让模型写代码去调用 MCP[^34]。
- **由谁来管。** 一家公司的协议能否成为公共标准，这个问题先后以 OpenAI 加入指导委员会[^26]和捐给基金会[^29]来回应。
- **关于“N×M 集成”。** 这个说法现在很常见，但在我打开的发布当时的一手材料里没有找到，公告只说每个数据源都要单独实现[^17]。它何时出现、是否出自作者本人，本卡没有核实，不当作当时的说法使用。

## 后来的演化

2025 年是其他实验室接入的一年：3 月 OpenAI 的 Agents SDK[^25]，5 月 Google 的 Gemini API 和 SDK[^27]以及 OpenAI 的 Responses API[^26]，10 月 ChatGPT 的 Apps SDK 直接建在 MCP 上[^28]。规范在 3 月、6 月、11 月各修订一次：前两次的重心是授权和传输[^32]，11 月那次按 Anthropic 的说法加入了异步操作、无状态等特性[^29]，变更记录本卡没有读。2025-12-09，Anthropic 把 MCP 捐给 Linux Foundation 旗下的 Agentic AI Foundation，联合发起方是 Anthropic、Block 和 OpenAI，治理模式不变[^29][^30]。Anthropic 在捐赠公告里声称有一万多个活跃的公开服务器、Python 与 TypeScript SDK 每月 9700 多万次下载[^29]，这是当事方的数字，没有独立来源。

值得记下的一点：Willison 在基金会成立当天说，他最想看到的规范其实是 Chat Completions 那套 JSON API，因为它已经有几十个互不完全兼容的实现[^31]。也就是说，被标准化的是“应用到工具”这一层，“应用到模型”这一层的函数调用格式仍然没有规范。

## 对今天的启示

目前库里还没有论点，下面只作为开放问题提出，不是结论。

1. **差异化落在哪一层？** 协议已经交给中立基金会，三家实验室都接入了。如果要写一条关于 harness 层差异化的论点，MCP 的经历是支持“协议层趋同，差异移到工具检索、代码执行这类用法上”，还是只说明这一层太早商品化？
2. **协议化的工具调用会不会被“直接给模型一台电脑”取代？** Anthropic 在五周内先后发布了两条相反的路线：computer use 不做专用工具[^16]，MCP 则把工具标准化[^17]。2025 年的命令行替代方案[^33]和代码执行方案[^34]都在削弱“每个工具一份定义”的做法。哪些证据能区分这两种走向？
3. **安全假设要不要写进每一条 agent 相关的论点？** 同一类漏洞从 2022 年被命名到 2025 年被实际利用，中间换了三代接口都没有消失。
4. **规律候选（只有一个样本）：** 绑定单一宿主的插件商店没有成为标准，能在本地运行、任何宿主都能接的协议成了标准。提炼成规律之前，至少要和 LSP 以及一个反例对照。
5. **为什么先被标准化的是工具这一侧，而不是模型 API 这一侧？**[^31]

## 来源与可信度

| 论断 | 来源 | 当时 / 事后 / 推断 | 独立来源数 |
|---|---|---|---|
| 三篇论文各自要解决的问题 | 论文原文 [^1][^2][^3] | 当时 | 各 1（一手原文） |
| LangChain 在几天到几周内复现 ReAct、MRKL | git 提交记录 [^4] | 当时 | 1（一手，提交时间由本次克隆读出） |
| plugins 公告里预期会出现开放标准 | OpenAI 公告 [^6] | 当时 | 1（一手；页面顶部有后加的“已过时”提示，正文是否改过未核实） |
| 2023-05 已有经插件外泄数据的概念验证 | Willison 转述 Rehberger [^8]；OpenAI 6 月公告提到一个概念验证 [^10] | 当时 | 2（不能确认两处指的是同一个） |
| Altman 称 plugins 没有产品市场契合 | Willison 转述 Rickard，原文已撤 [^9] | 当时 | 单一来源（二手） |
| plugins 被 GPTs 取代 | OpenAI GPTs 公告 [^13]；OpenAI 仓库 README [^14] | 当时 | 2（同属 OpenAI） |
| plugins 的关停日期 | 未取到可打开的来源 | — | 0，正文未写 |
| 函数调用是微调过的 ReAct | Willison [^11]；OpenAI 公告确认模型经过微调 [^10] | 当时 | 2 |
| MCP 受 LSP 启发 | MCP 规范及 2024-11-24 提交 [^19] | 当时 | 1（一手） |
| MCP 源于函数调用和 ReAct | 本卡推断 | 推断 | 0 |
| MCP 的创建者是 Soria Parra 和 Spahr-Summers | Anthropic 公告 [^17]；规范仓库 2024 年 9–11 月合并提交里的分支名 justin/、davidsp/（克隆 https://github.com/modelcontextprotocol/modelcontextprotocol 读出，只是旁证） | 当时（公告该句是否后加未核实） | 1 强 1 弱（同属项目方） |
| 规范发布时已承认协议层无法强制安全原则 | MCP 规范 [^19] | 当时 | 1（一手） |
| 2025 年 OpenAI、Google 接入 MCP | OpenAI [^26][^28]、Google [^27]、Willison 引 OpenAIDevs [^25]、Anthropic [^29] | 当时 | 3 |
| MCP 捐给 AAIF 及发起方 | Anthropic [^29]、OpenAI [^30]、Willison [^31]、MCP 博客 [^35] | 当时 | 3 |
| 一万多个服务器、每月 9700 万次下载 | Anthropic [^29]、MCP 博客 [^35]（作者是 Anthropic 员工） | 当时 | 单一来源（当事方声称） |
| 2024-11 的三个使能条件 | 本卡推测 | 推断 | 0 |
| “N×M”是当时的说法 | 未找到 | — | 0，未采用 |

[^1]: MRKL Systems，arXiv 2022-05-01，第 1–2 节。https://arxiv.org/abs/2205.00445
[^2]: ReAct，arXiv 2022-10-06，摘要与第 1 节。https://arxiv.org/abs/2210.03629
[^3]: Toolformer，arXiv 2023-02-09，第 1 节。https://arxiv.org/abs/2302.04761
[^4]: LangChain 提交记录：首个提交 2022-10-24；“add react chain” 2022-10-26 https://github.com/langchain-ai/langchain/commit/ce7b14b84381c766ae42a0f71953b2a56c024dbb ；“mrkl” 2022-11-05 https://github.com/langchain-ai/langchain/commit/2456a547de12f5777397b49c88d4418fb3f62a59
[^6]: OpenAI，“ChatGPT plugins”，2023-03-23。https://openai.com/index/chatgpt-plugins/
[^8]: Simon Willison，“Let ChatGPT visit a website and have your email stolen”，2023-05-19。https://simonwillison.net/2023/May/19/chatgpt-prompt-injection/
[^9]: Simon Willison，“ChatGPT Plugins Don't Have PMF”，2023-06-08。https://simonwillison.net/2023/Jun/8/chatgpt-plugins-dont-have-pmf/
[^10]: OpenAI，“Function calling and other API updates”，2023-06-13。https://openai.com/index/function-calling-and-other-api-updates/
[^11]: Simon Willison，2023-06-13：“This is effectively an implementation of the ReAct pattern, with models that have been fine-tuned to execute it.” https://simonwillison.net/2023/Jun/13/function-calling/
[^12]: LangChain 提交记录：“plugin tool” 2023-03-24 https://github.com/langchain-ai/langchain/commit/b83e8265102514d1722b2fb1aad29763c5cad62a ；“add functions agent” 2023-06-13 https://github.com/langchain-ai/langchain/commit/e41f0b341c735a8fa715b56996c47168e8065035
[^13]: OpenAI，“Introducing GPTs”，2023-11-06。https://openai.com/index/introducing-gpts/
[^14]: openai/plugins-quickstart 的 README：“Plugins have been superseded by GPTs”，该句由 2024-01-30 的提交加入 https://github.com/openai/plugins-quickstart/commit/0763ac2bc52f45f3c09f71f6c1a7890b75277dc5 ；openai/chatgpt-retrieval-plugin 的 README 在 2024-02-07 把 plugins 标为 deprecated https://raw.githubusercontent.com/openai/chatgpt-retrieval-plugin/main/README.md
[^15]: Anthropic，“Introducing Claude 2.1”，2023-11-21。https://www.anthropic.com/news/claude-2-1
[^16]: Anthropic，“Introducing computer use, a new Claude 3.5 Sonnet, and Claude 3.5 Haiku”，2024-10-22。https://www.anthropic.com/news/3-5-models-and-computer-use
[^17]: Anthropic，“Introducing the Model Context Protocol”，2024-11-25。https://www.anthropic.com/news/model-context-protocol
[^18]: Simon Willison，“Introducing the Model Context Protocol”，2024-11-25。https://simonwillison.net/2024/Nov/25/model-context-protocol/
[^19]: MCP 规范 2024-11-05 版总览 https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2024-11-05/index.mdx ；相同文字见 2024-11-24 的提交 https://github.com/modelcontextprotocol/modelcontextprotocol/commit/9d3c21d9a9384c080ae7de308a6f8116bbf2c801
[^20]: Simon Willison，“Prompt injection attacks against GPT-3”，2022-09-12。https://simonwillison.net/2022/Sep/12/prompt-injection/
[^21]: Simon Willison，“Prompt injection: What’s the worst that can happen?”，2023-04-14。https://simonwillison.net/2023/Apr/14/worst-that-can-happen/
[^22]: Simon Willison，“Model Context Protocol has prompt injection security problems”，2025-04-09。https://simonwillison.net/2025/Apr/9/mcp-prompt-injection/
[^23]: Simon Willison，“GitHub MCP Exploited”，2025-05-26。https://simonwillison.net/2025/May/26/github-mcp-exploited/
[^24]: Simon Willison，“The lethal trifecta for AI agents”，2025-06-16。https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
[^25]: Simon Willison 引 @OpenAIDevs，2025-03-26。https://simonwillison.net/2025/Mar/26/openaidevs/
[^26]: OpenAI，“New tools and features in the Responses API”，2025-05-21。https://openai.com/index/new-tools-and-features-in-the-responses-api/
[^27]: Google，2025-05-20 的两篇 I/O 文章。https://blog.google/technology/developers/google-ai-developer-updates-io-2025/ ；https://blog.google/technology/google-deepmind/google-gemini-updates-io-2025/
[^28]: OpenAI，“Introducing apps in ChatGPT and the new Apps SDK”，2025-10-06。https://openai.com/index/introducing-apps-in-chatgpt/
[^29]: Anthropic，“Donating the Model Context Protocol and establishing the Agentic AI Foundation”，2025-12-09。https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation
[^30]: OpenAI，“OpenAI co-founds the Agentic AI Foundation under the Linux Foundation”，2025-12-09。https://openai.com/index/agentic-ai-foundation/
[^31]: Simon Willison，“Agentic AI Foundation”，2025-12-09。https://simonwillison.net/2025/Dec/9/agentic-ai-foundation/
[^32]: MCP 规范变更记录：2025-03-26 https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2025-03-26/changelog.mdx ；2025-06-18 https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2025-06-18/changelog.mdx
[^33]: Simon Willison 转述 Geoffrey Huntley，2025-08-22。https://simonwillison.net/2025/Aug/22/too-many-mcps/
[^34]: Anthropic，“Code execution with MCP”，2025-11-04。https://www.anthropic.com/research/code-execution-with-mcp
[^35]: MCP 博客，“MCP joins the Agentic AI Foundation”，2025-12-09。https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/blog/content/posts/2025-12-09-mcp-joins-agentic-ai-foundation.md
