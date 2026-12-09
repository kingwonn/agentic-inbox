# 调研日志 · lin/mcp（从 ReAct 到 MCP）

日期：2026-12-06　作业：溯源深度调研（02 文档 5.4 节）　模型：claude-fable-5-2　运行记录：`ops/runs/2026-12-06-lineage-mcp.json`

## 搜过和读过什么

实际打开的页面共 47 个（另有 2 个失败），外加 4 个 git 克隆。

| 类别 | 内容 |
|---|---|
| 论文 | arXiv 2205.00445（MRKL）、2210.03629（ReAct）、2302.04761（Toolformer）：摘要页和 PDF 的引言部分 |
| OpenAI | chatgpt-plugins、function-calling-and-other-api-updates、introducing-gpts、new-tools-and-features-in-the-responses-api、introducing-apps-in-chatgpt、agentic-ai-foundation |
| Anthropic | model-context-protocol、3-5-models-and-computer-use、claude-2-1、code-execution-with-mcp、donating-the-model-context-protocol… |
| Google | blog.google 上 2025-05-20 的两篇 I/O 文章 |
| Simon Willison | 2022-09-12、2023-03-23、03-24、04-14、05-19、06-08、06-13、2024-11-25、2025-03-26、04-09、05-26、06-16、08-22、12-09，以及两个标签页（用来找链接） |
| MCP 规范仓库 | raw 页面：2024-11-05 版总览、tools、architecture；2025-03-26 和 2025-06-18 的变更记录；博客里的一周年、治理、加入 AAIF 三篇；docs.json |
| git 历史 | langchain-ai/langchain（最早的提交、2023-03 和 2023-06 的提交）、modelcontextprotocol/modelcontextprotocol（2024-09 至 11 月的提交、标签日期）、openai/plugins-quickstart 和 openai/chatgpt-retrieval-plugin（README 何时写上“被取代”“deprecated”） |
| 网页搜索 | 2 次，只为找链接：plugins 的关停日期、“M×N”说法的出处。结果都指向不在允许名单里的站点，没有打开，也没有引用 |

## 没能核实的

1. **ChatGPT plugins 的关停日期。** 搜索摘要给出的是 2024-03-19 停止新建对话、2024-04-09 全部停用，出处是 OpenAI 帮助中心和社区论坛，两者都打不开。卡片里只写了能核实的部分：2023-11 GPTs 公告、2024-01-30 和 2024-02-07 两个 OpenAI 仓库的 README。
2. **Sam Altman 关于 plugins 没有产品市场契合的原话。** 只有 Willison 转述 Matt Rickard，而原始博文当时就已撤下。标为单一来源（二手）。
3. **“N×M 集成”这个说法的出处和时间。** 发布公告、2024-11-05 版规范、Willison 当天的文章里都没有。搜索摘要说它出自对作者的事后访谈（Latent Space、Pragmatic Engineer），都打不开。卡片没有把它当作当时的说法。
4. **Anthropic 公告里“MCP 由 David Soria Parra 和 Justin Spahr-Summers 创建”这句话是不是发布当天就有。** 页面没有修订记录。旁证是规范仓库 2024 年的合并提交带有 justin/、davidsp/ 分支名。
5. **OpenAI plugins 公告的正文有没有改过。** 页面顶部有后加的“This launch post is outdated”，正文里的 chatgpt.com 域名也说明至少改过链接。引用的那句“open standards will emerge”无法确认是 2023-03-23 的原文，没有存档可比对。
6. **2023-05 的插件数据外泄概念验证和 OpenAI 6 月公告里提到的“a proof-of-concept exploit”是不是同一个。** 公告里的链接目标没有解析出来。
7. **OpenAI Agents SDK 支持 MCP 的确切日期。** 2025-03-26 取自 Willison 转引 @OpenAIDevs 的帖子日期，推文本身打不开。
8. **Claude 工具调用正式可用（2024-05-30）。** 事件 `evt-20240530-claude-tool-use-generally-available` 的来源在 claude.com，不在允许名单内，没有打开，所以卡片没有引用这个节点。
9. **LSP 本身。** `concept/language-server-protocol` 只依据 MCP 规范里的一句描述，微软的 LSP 文档没有打开。
10. **微软、AWS 等接入 MCP 的时间。** 只有 Anthropic 捐赠公告里的列举，没有各家自己的材料。
11. **2025-11-25 和 2026-07-28 两次规范修订的内容。** 变更记录没有读。

## 故意没写的

- **2026 年的事**（Agent Skills 捐给 AAIF、2026-07-28 规范、MCP Apps 等）：`era` 定为 2022–2025，卡片到捐赠为止。
- **A2A、AGENTS.md、Agent Skills** 这些相邻的协议和格式：各自值得单独一张卡，放进来会冲淡主线。
- **WebGPT、SayCan、Auto-GPT、BabyAGI** 等更早或并行的工作：ReAct 论文和 plugins 公告都引了 WebGPT，但任务给定的主线不含它们。这是一个真实的取舍，可能低估了 2021 年浏览类工作的作用。
- **Assistants API、并行函数调用、structured outputs** 这些 2023–2024 年函数调用自身的演进：与“走向协议”这条线关系不大。
- **MCP 一周年文章里各家的贺词**：都是事后的赞誉，不能当证据。
- **`concept/tool-use` 实体**：卡片没有用到，没有建。
- **人物实体**：正文提到了人名，但没有建人物实体，等确定需要再建。

## 自检（5.4 节）

- 事后叙事：一句话定位里的“四步”分期明确标成事后归纳；四条谱系关系里只有 LSP 一条是 `contemporary`，其余三条是 `inferred` 并写了理由。
- 失败路线：plugins、Toolformer 路线、MCP 自己被撤回的批处理和 HTTP+SSE 传输都写了。
- 日期：表里每个日期都对照了事件文件或打开的页面。与事件文件的出入见下。

## 与时间线不一致或值得注意的地方（没有改动 events/）

1. 任务说明把 Toolformer 归在 2022 年，事件文件和 arXiv 都是 2023-02-09。事件文件是对的。
2. MCP 的规范版本号不等于发布日：首个版本叫 2024-11-05，而公开发布是 2024-11-25；仓库里这个标签创建于 2025-01-17。不过四个标了 `date-unverified` 的修订事件（2025-03-26、2025-06-18、2025-11-25、2026-07-28）的同名 git 标签都创建于版本号当天，可以算作一条佐证。
3. 时间线缺两个节点：OpenAI Agents SDK 首次支持 MCP（2025-03-26，早于已有的 2025-05-21 事件），Google 宣布 Gemini API 和 SDK 支持 MCP（2025-05-20）。
4. `evt-20250409-…` 的日期是 Willison 文章的日期，文中说 Elena Cross 的文章发表于“几天前”，Invariant Labs 的披露也更早。事件备注已经说明了这一点。
5. arXiv 摘要页上 Toolformer 写的是“two different search engines”，v1 PDF 的摘要写的是“a search engine”。小差异，不影响结论。
6. MCP 规范仓库的首个提交是 2024-09-24（“Initial import”），说明协议在公开前至少开发了两个月。事件文件没有错，只是 `evt-20241125` 标的是公开日。
