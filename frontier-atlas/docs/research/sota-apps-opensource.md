# 横向调研：开源 / 自托管项目与 Claude 生态

| 项 | 内容 |
|---|---|
| 调研日期 | 2026-12-04（文中星数、状态都是这一天看到的） |
| 范围 | 开源资讯聚合与个性化阅读；个人知识库 + AI；基于 Claude Code / Agent SDK 的资讯管道；Claude artifact 装成桌面 app；个人预测追踪工具 |
| 方法 | 约 20 次网页搜索 + 约 30 次打开原页（GitHub 仓库页、Anthropic 官方文章、帮助中心、Claude Code 文档）；另读了本会话里 artifact 工具自带的运行时说明 |
| 核实程度 | **A = 打开了原页**；**B = 只看到搜索摘要**；**C = 印象，未核实**。每条事实后面都标了 |
| 已知缺口 | `gh api` 在本会话被拒，星数来自 GitHub 网页。网页上读不到"最后提交日期"，所以**活跃度多数只能靠星数、提交数、归档标记间接判断**。dev.to、github.io、fatebook.io 在本会话的网络白名单外，相关内容只有搜索摘要 |
| 不重复的内容 | Karpathy LLM Wiki 模式本身、arxiv-sanity-lite、STORM、GPT Researcher、Open Deep Research、PaperQA2、GraphRAG 类、Simon Willison、Thoughtworks 雷达，见同目录其他报告。Horizon 在 `sota-ai-tracking-and-deep-research.md` 提过，这里只补对比 |

---

## 1. 摘要：最值得借鉴的 8 个做法

| # | 做法 | 出处 | 对应我们的环节 |
|---|---|---|---|
| 1 | **口味画像是一段可读、可手改的文字，攒够 N 条反馈才重写一次**（默认 10 条，带防抖；可关、可重置）。不是每点一次赞就改权重 | Newscope | 信源迭代、标注/反馈 |
| 2 | **AI 的写入先进"待审区"，待审区不进 Git；Git 历史里只有人批过的内容**。每条论断必须带出处，没出处直接报错而不是警告 | Vouch | 知识库、判断层 |
| 3 | **写入前先给"改动计划 + 哈希"，按哈希落盘；人在这期间改过同一篇，写入就停下报冲突** | claude-obsidian | 知识库、app 形态 |
| 4 | **故事聚类加"合并护栏"**：标题相似度之外，还卡时间间隔、标题长度、版本号冲突（防止把 v4.1 和 v4.2 并成一条）。故事分 = 最高单篇分 + log(信源数) | Herald | 采集、日报 |
| 5 | **日报有自己的评测台**：LLM 评委按 5 个维度打分、对比黄金样本做回归、检测质量漂移、分数太低可以拦住不发；每次运行设美元上限 | AI-News-Briefing | 日报、回看打分 |
| 6 | **显式分类器 + 代理只"提议"规则**：按作者/标签/标题/信源设喜欢或不喜欢；MCP 让代理读阅读记录后建议新规则，人来点头 | NewsBlur | 信源迭代 |
| 7 | **先筛完、去重完，再花钱补背景**（背景资料、社区讨论）；每个类别在日报里有占比上限 | Horizon | 日报 |
| 8 | **装成 app 的 artifact 调 Claude 时按"档位"选模型**（quick / default / complex），而不是写死型号；每次调用无记忆、首次要同意、会被限流 | Claude artifact 运行时说明 | app 形态 |

一句话结论：**没有一个开源项目同时做到"故事聚类 + 信源记分 + 从反馈学习 + 日报 + 事后回看"**。各家只做了其中一两块。我们的设计（封存、90 天回看、盲标）在开源里没看到先例，不必去找现成的套。值得抄的是上面这些零件。

---

## 2. 开源的 AI 资讯聚合与个性化阅读

### 2.1 对比表

| 项目 | 星数（2026-12-04） | 许可证 | 故事聚类 | 信源打分 | 从反馈学习 | 日报 |
|---|---|---|---|---|---|---|
| Folo（RSSNext） | 39.4k | AGPL-3.0（图标另有版权） | 没看到 | 没看到 | 没看到 | 有（时间线摘要、定时 AI 任务） |
| Glance | 38.5k | AGPL-3.0 | 无 | 无 | 无 | 无（只是仪表盘） |
| Horizon | 15.7k | MIT | 同主题合并 | 按"画像"给条目打分，不给信源记分 | 没看到 | 有 |
| NewsBlur | 7.7k | MIT | 没看到 | 人工分类器（含信源级） | 人工训练，不是自动学习 | 有（Daily Briefing） |
| auto-news | 915 | MIT | 没看到 | 没看到 | 没看到 | 周报 Top-k |
| feeds.fun | 402 | 页面未写明 | 无 | 用户按标签写规则 | 无 | 无 |
| Newscope（umputun） | 65 | MIT | 没看到 | 没看到 | **有** | 无（输出过滤后的 RSS） |
| DailyDawn | 67 | MIT | 跨源去重 | 没看到 | 无 | 有（中英双语） |
| AI-News-Briefing | 45 | MIT | 无 | 无 | 无人工反馈，有自动评测 | 有 |
| Herald | 4 | MIT | **有** | 信源权重是手写配置 | 无 | 有 |

以上全部为 A（打开了 GitHub 仓库页）。"没看到"指 README 没提，不等于一定没有。

### 2.2 逐个说明

**Folo（原 Follow）**
- 做什么：开源 AI RSS 阅读器，桌面 + 移动端。有时间线摘要、自动翻译和摘要、可定时的 AI 任务（每天或每周写简报，发到聊天或邮箱）、用户自定义规则（过滤、加星、改写、通知）。可以选模型、自带 API key、接 MCP。（A，<https://github.com/RSSNext/Folo>）
- 值得借鉴：**"Actions"规则**——"满足某条件的新条目就加星/静音/摘要"。规则是用户能读懂的，和我们"信号按规则定档"是一个思路，可以参考它的规则粒度。
- 短板：README 里没有打分、聚类、从反馈学习。它是"读得更舒服"，不是"替你挑"。
- 能否复用：不建议。AGPL；是一整套 TypeScript 客户端 + 服务端；能否完整自托管**没查到**（搜索没找到自托管文档，B）。数据不在 Markdown 里。
- 核实：星数、许可证、功能 A；自托管 B（未确认）。

**Horizon（Thysrael/Horizon）**
- 做什么：Python 管道。从 HN、RSS、Reddit、Telegram、X、GitHub、GDELT 等采集；每条信号归到一个"画像"，画像定义打分标准和输出风格；同主题合并；筛完后补背景和社区讨论；输出 Markdown 日报，可发 GitHub Pages、邮件、飞书等。自带一个默认关闭的 GitHub Actions 日常工作流。（A，<https://github.com/Thysrael/Horizon>）
- 值得借鉴：**按画像分流再打分**，以及**每个类别的占比上限**——防止某天一个话题把 10 个名额全占了。我们四个方向（模型、Harness、世界模型、具身）正好可以各设上限。
- 短板：没有反馈回路。打分标准写死在配置里，没人告诉它打得对不对。
- 能否复用：MIT、Python、活跃（15.7k 星，401 次提交）。技术栈和我们最接近。但我们的分诊是 Claude Code 做的，没必要再套一层。**借设计，或者抄它的采集器代码**。
- 核实：A。

**NewsBlur**
- 做什么：老牌 RSS 阅读器，可自托管。核心是"智能训练器"：对作者、标签、标题、信源点喜欢或不喜欢，之后自动高亮或隐藏。新近加了 Ask AI、Daily Briefing，可以用自己的模型（Ollama、OpenRouter 等）；还有 MCP 服务器，代理能读写分类器。（A，<https://github.com/samuelclay/NewsBlur>）
- 值得借鉴：**分类器是显式的、分维度的**（作者/标签/标题/信源各自独立），而且 MCP 让代理"分析阅读习惯、建议训练规则"。这等于把"信源迭代"拆成：人给信号 → 代理提议规则 → 人确认。
- 短板：自托管很重（PostgreSQL + MongoDB + Redis + Celery + Node，可选 Elasticsearch）。README 没提聚类和去重。
- 能否复用：MIT，但栈太重，不适合单人。只借设计。
- 核实：A。

**Newscope（umputun/newscope）**
- 做什么：Go + SQLite 的自托管阅读器。LLM 给每篇文章打 0–10 分并写理由、自动打主题标签。用户点赞或点踩；攒够 10 条（可配）后系统重写一段"偏好摘要"，之后打分都带上它。偏好摘要可以手改、可以关掉学习、可以重置。按主题和最低分输出 RSS。（A，<https://github.com/umputun/newscope>）
- 值得借鉴：见摘要第 1 条。**这是这次找到的最干净的"从反馈学习"实现**。好处：画像是文字，人看得懂、能回滚；批量更新，不会被单次误点带偏。
- 短板：没有聚类、没有日报、没有信源级记分。偏好摘要是模型写的，会不会慢慢写偏、有没有验证，README 没说。
- 能否复用：MIT，但只有 65 星，Go 栈和我们不一样。**借设计**：我们的口味画像就是 Markdown 文件，每攒 N 条反馈让定时任务提一个"画像修改 PR"，人审后合并。
- 核实：A。

**Herald（heurema/herald）**
- 做什么：Claude Code 插件。四步：采集（RSS、HN）→ 入库（URL 规范化、去重、记录跨源提及）→ 聚类 → 生成排好序的 Markdown 简报。状态存 SQLite。（A，<https://github.com/heurema/herald>）
- 值得借鉴：见摘要第 4 条。聚类不用向量，用标题相似度加四道护栏；"代表文章"可以改选，但带迟滞，防止来回跳。打分公式是写明的：文章分 = 信源权重 + 热度项（封顶）+ 关键词密度 + 发布加分；故事分 = 最高文章分 + log(信源数)×0.3 + 动量。**公式透明，事后才好回看哪一项出了错**。
- 短板：只有 4 星、一个人的项目。信源权重手写，不学习。"动量"没定义。
- 能否复用：MIT、纯 Python、依赖少。**聚类那段代码可以直接拿来改**，但别当依赖装。
- 核实：A。

**AI-News-Briefing（hoangsonww）**
- 做什么：每天 8 点由本机定时器（launchd / 任务计划）无界面调用 Claude Code，读 `prompt.md`，搜索 9 个主题，写 Notion 页、Teams/Slack 卡片、Obsidian Markdown。Claude 不可用时依次退到 Codex、Gemini、Copilot。（A，<https://github.com/hoangsonww/AI-News-Briefing>）
- 值得借鉴：见摘要第 5 条。评测台里"事实性"占 0.30，检查每条说法能不能对上引用的来源。另外每次运行带 `--max-budget-usd 2.00`。README 估每天 0.70–1.40 美元。
- 短板：没有人审，没有人工反馈；跨天去重 README 没写；配置说用 sonnet、成本估算按 opus，自相矛盾。
- 能否复用：MIT，45 星。**借评测台的思路**：我们已有 90 天回看，可以再加一个"当天就能跑"的便宜检查（事实能否对上来源、格式是否完整），不合格就不提 PR。
- 核实：A。

**auto-news（finaldie）**
- 做什么：从推特、RSS、YouTube、网页、Reddit 拉内容，LLM 按个人兴趣过滤，Notion 当阅读界面；有每周 Top-k 回顾。（A，<https://github.com/finaldie/auto-news>）
- 值得借鉴：把**个人日记**也当输入源，用来推断"我最近关心什么"。我们可以把自己的论点文件当作分诊的上下文。
- 短板：过滤方法 README 没说清；没有反馈学习；部署靠 Docker / K8s / Helm，对个人偏重；界面绑死 Notion。
- 能否复用：MIT，915 星，但和"Markdown + Git 唯一事实源"冲突。不建议。
- 核实：A；近期是否活跃未确认。

**feeds.fun（Tiendil）**
- 做什么：给每条新闻打标签（LLM 标签器 + 域名 + 原生标签），用户写"按标签加减分"的规则，按分排序。（A，<https://github.com/Tiendil/feeds.fun>）
- 值得借鉴：**标签归一化**（去冠词、把"google-vs-microsoft"拆成两个标签）。标签不归一，规则就会越写越多。
- 短板：规则全靠手写，不学习；没有聚类和日报。
- 能否复用：402 星，许可证页面未写明（需自己看 LICENSE）。只借设计。

**DailyDawn（TangSY）**
- 做什么：GitHub Actions 每天定时，从 7 个源拉 150+ 条信号，去重后留前 60，分 5 个栏目，各栏目"专家"写深度段，"主编"一步写开头和 Top 3，中英双语，提交到公开仓库 `zh/YYYY/YYYY-MM-DD.md`。每天约 18 次 LLM 调用。（A，<https://github.com/TangSY/dailydawn>）
- 值得借鉴：**某个源失败就跳过，不拖垮整次运行**。和我们规模很像（150 条 → 挑少数）。
- 短板：没有评分方法说明，没有反馈，没有人审。
- 能否复用：MIT，67 星。目录结构可参考。

**其他，一句带过**
- **Glance**：38.5k 星，AGPL，Go。只是把 RSS、HN、Reddit 拼成一页的仪表盘，没有 AI。和我们无关。（A，<https://github.com/glanceapp/glance>）
- **Miniflux / FreshRSS 的 AI 插件**：都是"给文章加摘要"的小工具，如 Qetesh/miniflux-ai（约 225 星）、minigist、xExtension-OllamaSummarizer。没有打分和学习。（B）
- **dailyreport（jcodling）**：据搜索摘要，Claude Code 做日报，第二天读取前一天报告里的反馈标记，更新关键词权重。思路和我们"在日报上直接标注"一致，但只看到镜像站摘要，**未核实**。（B）
- **NewsNest**：AlternativeTo 上有条目，说会聚类、用 Claude 打分、"兴趣修改需用户批准"。**找不到仓库，不作数**。（B）

---

## 3. 个人知识库 + AI 的开源项目

### 3.1 对比表

| 项目 | 星数（2026-12-04） | 许可证 | Markdown/Git 为事实源 | AI 写入需人审 | 状态 |
|---|---|---|---|---|---|
| Khoj | 38.3k | AGPL-3.0 | 否（读笔记，自己有数据库） | 未说明 | 云服务据称已于 2026-04 关停（B） |
| claude-obsidian | 16.9k | MIT | 是（Obsidian 库） | 是（计划 + 哈希） | 2026-12-03 有更新 |
| Claudian | 16.2k | MIT | 是 | 行内编辑有逐词 diff | 活跃（下载约 260 万，B） |
| Reor | 8.5k | AGPL-3.0 | 本地 Markdown | — | **2026-03-07 已归档** |
| Obsidian Copilot | 8.1k | AGPL-3.0 | 是 | 部分（"权限由你控制"） | 活跃 |
| Smart Connections | 5.6k | 自定义"源码可见"许可 | 是 | 不写笔记 | 活跃 |
| obsidian-second-brain | 5.6k | MIT | 是 | 后台代理跳过审批 | 2026-12-01 有更新 |
| Vouch | 68 | MIT | 是（YAML + Markdown） | **是（核心设计）** | 2026-08 有更新 |

全部 A（GitHub 仓库页或 topic 页）。

### 3.2 逐个说明

**Vouch（vouchdev/vouch）**
- 做什么：Git 原生知识库。代理通过 MCP 提交"提议"；提议放在被 gitignore 的 `proposed/` 里；人用 `vouch review` 逐条批或拒（拒要写原因）；批过的才变成 `.vouch/` 下的 YAML 论断和 Markdown 页面，随代码提交。另有只追加的审计日志：谁提的、谁批的、引了什么。（A，<https://github.com/vouchdev/vouch>）
- 值得借鉴：见摘要第 2 条。还有三点：① 论断带"字节偏移收据"，能回到原文的具体位置重新验证；② LLM 起草的页面里每个引用标记都要对得上库里的论断，对不上就在送审前丢掉；③ 更正用"取代 / 反驳 / 归档"，旧版本留在历史里。
- 短板：默认"有验证过收据的论断自动通过"，等于有一部分不过人眼，要自己关掉。68 星，很新。审批人身份怎么认证没说。
- 能否复用：MIT、Python，有 CLI 和 MCP。但它面向"代码项目里的知识"，数据格式是它自己的 YAML。**借设计，不引入**。我们用 PR 审核已经实现了"只有批过的进主干"，可以补的是：**论点的每条正反证据必须带出处，缺了就让校验失败**。
- 核实：A。

**claude-obsidian（AgriciDaniel）**
- 做什么：Karpathy LLM Wiki 模式的 Claude Code 插件，社区里星数最高的实现。技能包括：建库、ingest（把 `inbox/` 里的文件变成互相链接的页面，原始来源不动）、query（只读、带引用）、lint（死链、孤页、缺元数据）、有边界的联网研究（需同意）。（A，<https://github.com/AgriciDaniel/claude-obsidian>）
- 值得借鉴：见摘要第 3 条。子代理只交草稿，主代理合并成一个计划，**作为一次事务落盘**。另外"证据弱或互相矛盾时保持可见，不抹平"。
- 短板：写锁只管本机配合的写入方，别的设备和外部编辑器不受约束。原生 Windows 只能预览不能写。
- 能否复用：MIT，很活跃。我们已经有自己的知识库结构，**不必装插件，抄它的写入协议**。
- 核实：A。

**obsidian-second-brain（eugeniughelbur）**
- 做什么：给 Claude Code 等代理当长期记忆的 Obsidian 库。四个定时代理：早上写当日笔记、晚上收尾并"调和矛盾"、周五周回顾、周日健康检查。（A，<https://github.com/eugeniughelbur/obsidian-second-brain>）
- 值得借鉴：**事实带两个时间**——"这件事什么时候为真"和"我什么时候知道的"。这对"追溯来时路"很有用：一条时间线上既能按事件发生排，也能按我们得知的先后排。
- 不该学的：后台代理**明说是跳过审批直接写**；ingest 会"重写已有页面、替换过时事实"，每个来源动 5–15 页。对我们"AI 写入需人审"是反例。
- 能否复用：MIT。只借"双时间"这一点。

**Karpathy LLM Wiki 的其他社区实现**（<https://github.com/topics/karpathy-llm-wiki>，A，共 58 个仓库）
- 多数是几十星的模板。除上面两个，值得一提的只有 `zhurudong/andrej-karpathy-llm-wiki`（34 星，一个最小的 CLAUDE.md 模板）和 `tonydzi/sqlite-graph-memory`（18 星，把 Markdown 双链当图、用 SQLite 做索引的 MCP 服务器——**想要关系图又不想上图数据库时的轻量做法**）。

**Khoj**
- 做什么：自托管的"第二大脑"，能对笔记问答、建自定义代理、**定时自动化**（定期研究、发个人简报）。（A，<https://github.com/khoj-ai/khoj>）
- 值得借鉴：自动化的产出是"个人简报 + 通知"，用自然语言定时。这部分我们用 Claude Code 定时任务已经覆盖。
- 短板 / 风险：据目录站摘要，Khoj Cloud 已于 2026 年 4 月关停，公司重心转向 Pipali（桌面 AI 同事，Apache-2.0）和 Open Paper。（B，未打开官方公告）仓库页没有归档或停更声明（A）。
- 能否复用：AGPL，Python + Django，自带数据库和索引，不是 Markdown 为源。不建议。

**Reor**：本地优先的 AI 笔记应用，**2026-03-07 已归档只读**。不用再看。（A，<https://github.com/reorproject/reor>）

**Obsidian 插件**
- **Smart Connections**：本地嵌入，侧栏显示"和当前笔记相关的笔记"，离线可用。聊天功能已拆到另一个付费插件。许可证是自定义的"源码可见"，不是开源。（A，<https://github.com/brianpetro/obsidian-smart-connections>）值得借鉴：**读一条信号时，旁边自动列出库里相关的旧笔记**——这是"来时路"的入口。可以直接装来用，不用改。
- **Obsidian Copilot**：库内聊天、项目、代理模式（能建文件）。AGPL。（A，<https://github.com/logancyang/obsidian-copilot>）
- **Claudian**：把 Claude Code（及 Codex 等）嵌进 Obsidian，库目录就是代理的工作目录；行内编辑给逐词 diff。MIT。（A，<https://github.com/YishenTu/claudian>）**如果不做桌面 app，这是现成的"在阅读界面里叫 Claude"的办法。**

**Logseq / Tana**：只搜到比较站和 Tana 自家博客。说法是 Logseq 的 Markdown 版进入维护模式，新的数据库版还在 beta；Tana 闭源。（B，来源质量低）都不符合"Markdown + Git 唯一事实源"，没有深挖。

---

## 4. 基于 Claude Code / Agent SDK 的个人研究与资讯管道

**结论先说：没找到一个公开仓库同时做到"GitHub Actions 采集 + Claude Code 定时分诊 + 以 PR 交人审 + Markdown 知识库"。** 零件都有，组合是我们自己的。

### 4.1 官方能力（和我们直接相关）

来源：<https://code.claude.com/docs/en/web-scheduled-tasks.md>（A，2026-12-04 读取；页面注明仍是研究预览，限制可能变）

- **云端定时任务**（原名 routines）= 一段提示词 + 若干仓库 + 若干连接器。触发方式：定时、API、GitHub 事件。
- **最短间隔 1 小时**，更密的 cron 会被拒。
- **可以给每个任务选模型和 effort 档位**。
- 默认推到 `claude/` 前缀的分支；想限制能推哪些分支，用 GitHub 分支保护。
- 用量：和交互会话一样扣订阅额度。另有每小时上限：定时运行 100 次/小时/账号。**官方页面上没有"每天 N 次"的上限**；第三方文章说 Pro 每天 5 次、Max 15 次（B，与当前官方文档对不上，可能是旧数据）。
- **和我们有关的一条**：文档排错一节写着，如果任务所用模型在你的套餐下"需要 usage credits"，claude.ai 可能跳过下一次运行并把任务关掉。小节锚点名是 `fable-and-usage-credits`。**我们的分诊任务用 Fable 5.2，建议去核对这条是否适用**，并给"任务被自动关掉"加个告警。（A：原文如此；是否影响我们的套餐，未核实）
- GitHub 连接掉线超过 72 小时，任务会自动关闭。
- 默认网络是白名单制，采集放在 GitHub Actions、分诊放在定时任务，这个分工是对的。
- 定时任务可以**不经询问发布新的 artifact**（仅自己可见）。但 GitHub Action、Agent SDK、`claude -p` 默认**不能**发布 artifact。（A，<https://code.claude.com/docs/en/artifacts.md>）

### 4.2 公开案例

| 案例 | 做法 | 值得借鉴 | 核实 |
|---|---|---|---|
| AI-News-Briefing | 见 2.2 | 评测台、预算上限 | A |
| Herald | 见 2.2 | 聚类护栏、公式透明 | A |
| claude-obsidian / obsidian-second-brain | 见 3.2 | 事务式写入；双时间 | A |
| anthropics/claude-agent-sdk-demos 的 research-agent | 多代理并行检索的官方演示；README 注明仅供本地开发、不要上生产 | 没有新东西，和已调研的深度研究框架重合 | B |
| DEV 上的"夜间工作流 + create-pull-request" | 用 `peter-evans/create-pull-request` 让夜间任务产出 PR 交人审 | 和我们一样；说明这个模式是常见做法 | B |
| The Rundown 社区帖 | 让 Claude 先"采访"作者，产出一份"口味指南"，再按它筛 RSS | **冷启动口味画像的办法**：先访谈，再用反馈修 | B |
| 某新闻代理的演示（openclawdatabase 转述） | 点赞/点踩调排序；偏好存成可编辑的"加权关键词 + 信源"，可以用对话纠正 | 和 Newscope 同路，再次印证"画像要人能读能改" | B |
| MindStudio 的教程 | 便宜模型做常规分类，只有拿不准的才交给大模型 | 150 条/天时可以省钱 | B |

---

## 5. Claude artifact 装成 app / Claude 桌面应用生态

### 5.1 官方说了什么

来源：
- 官方文章 <https://claude.com/blog/install-as-app>（A）
- 帮助中心 <https://support.claude.com/en/articles/18516354-install-an-artifact-as-an-app>（A）
- Claude Code 文档 <https://code.claude.com/docs/en/artifacts.md>（A）
- 本会话里 artifact 工具返回的运行时说明（运行时契约 0.2.101）。**这不是公开网页**，是工具自带的说明，标为 A*

| 问题 | 答案 | 来源 |
|---|---|---|
| 什么时候上线 | 2026-11-24 起 beta，Mac 和 Windows | 多家报道 B；帮助中心 A |
| 哪些套餐 | Free、Pro、Max、Ultra、Team、Enterprise。Team 默认开但"完全访问"关着；Enterprise 默认关 | A |
| 版本要求 | Claude 桌面版 6.28899.0 或更高 | A |
| 能做什么 | 独立窗口和图标。可选权限五种：通知、全局快捷键、浮在其他窗口之上、菜单栏/托盘项、**完全访问本机**（"运行程序，读、改、删你的文件，不再逐次询问"） | A |
| 权限怎么给 | 每种权限单独点"允许/不允许"。**"允许"只对当前版本有效，每次更新后都要重新问，包括你自己改的** | A |
| 谁能拿到完全访问 | 只有你自己做的 app（Team/Enterprise 是组织内成员做的）。别人参与写过的，通常不给 | A |
| 离线能用吗 | **不能。打开 app 必须联网并登录 Claude 桌面版** | A |
| 怎么更新 | app 就是那个 artifact，artifact 一改 app 就变。没有单独的打包、签名、发版 | A |
| 调 Claude 算谁的额度 | **算你套餐的用量**。"构建 app，以及 app 向 Claude 发的请求，都计入用量上限"。不需要 API key | A |
| 能指定模型吗 | **官方文章和帮助中心都没写**。运行时说明里写了：调用时可传 `modelTier`（quick / default / complex）；也可以写具体型号和 effort，但"只在用户点名时"才这么做，不可用时回退到档位，返回里有 `modelApplied` 告诉你实际用了哪个 | A* |
| 调 Claude 的其他约束 | 每次调用**无记忆**，要把指令、数据、格式都带上；第一次调用会弹同意框；会被限流（要退避，不能循环重试） | A* |
| 页面本身的限制 | 单个 HTML 页面，无后端；CSP 很严：脚本只能从 5 个公共 CDN 加载，`fetch` 只能打自己的源；渲染后不超过 16 MiB | A |
| 数据存哪 | artifact 内容存在 Anthropic 的基础设施上。页面可声明 `db` 能力在页面外存数据。装成 app 后可通过 `desktop` 能力读写本机文件、起进程、开终端 | A / A* |
| 不能装的 | 模板类 artifact（Docs、Slides、Sheets）、旧版 artifact、Cowork 的 live artifact | A |
| 不支持的 | Linux、网页版、手机；HIPAA 组织；零数据保留不覆盖这些 app | A |
| 安全提醒 | Anthropic 不审核 app。**从别的网站加载的代码可以在不重新弹权限的情况下变化** | A |
| 其他已知限制 | macOS 上 Claude 的"电脑使用"看得见 app 但不能点、不能打字。所有者停止分享后，app 起的进程最多约 20 分钟才停 | A |

### 5.2 公开案例

- 官方给了 5 个示例：Wryneck（分层图像编辑器）、Phosphor（文件管理器）、Sift（设文件夹规则，让 Claude 整理文件）、Tern（带 Claude 的终端）、Vitals（菜单栏性能监视）。另有一位工程师的示例合集。都是 artifact 链接，**没有源码仓库**。（A）
- **没找到第三方的实测文章**——没有人公开写"我做了一个读写本地文件的 app，用了两周，遇到这些坑"。搜到的全是发布报道和转述官方文档。功能才出来 10 天。（B）
- 和我们最像的官方示例是 **Sift**（本地文件 + Claude 判断）和 **Vitals**（菜单栏常驻）。

### 5.3 桌面 app 生态里的其他选择

- **Obsidian + Claudian**（MIT，16.2k 星）：阅读用 Obsidian，标注就是改 Markdown，要 Claude 时在侧栏叫。离线能读。缺点是没有专门的"分诊标注"界面。
- **Pipali**（Khoj 团队，Apache-2.0）：桌面 AI 同事，能操作文件、浏览器、应用。只看到目录站摘要（B），没有深挖。

---

## 6. 个人预测和论点追踪的开源工具

| 工具 | 星数（2026-12-04） | 许可证 | 状态 | 说明 |
|---|---|---|---|---|
| Fatebook | 66 | MIT | 在维护（1016 次提交） | 最完整 |
| PredictionBook | 73 | BSD | **2024-01-10 已归档** | 不用看 |
| brierly | 2 | MIT | 很小 | 浏览器内 PWA |
| Themis | 未查 | 未查 | — | 分析预测市场准确度，不是个人工具 |
| predictionscorer / calikit | — | — | — | 只是计分库 |

**Fatebook（Sage-Future）**
- 做什么：快速记录预测、到期提醒、判定为"是 / 否 / 模糊"、给出 Brier 分、相对 Brier 分和校准图。有 Slack 应用、Chrome 扩展、API；社区做了 Obsidian 插件、Emacs 插件、Alfred 工作流，还有一个社区 MCP 服务器（`fatebook-mcp`，能在 Claude Code 里建预测、列未判定的、判定）。
- **是否开源：是**，MIT，<https://github.com/Sage-Future/fatebook>（A）。栈：Next.js + Prisma + PostgreSQL + tRPC。可以 `docker compose up` 本地跑。
- 值得借鉴：① **判定结果有第三个选项"模糊"**——题目问得不好时不硬判，不污染分数；② **相对 Brier 分**（和同一题上其他人比），单人用不上，但提醒我们：绝对 Brier 分受题目难度影响，要有个基线（比如"永远答 50%"或"永远答基础比率"）对照。
- 短板：数据在它的 Postgres 里，不在 Markdown。自托管要跑一整套 Web 栈。
- 能否复用：两条路。A）用官方托管版 + API，当"校准图显示器"，Markdown 里的论点文件仍是事实源，单向同步过去；B）不用它，自己算。**建议 B**：Brier 分和校准表就是几十行脚本，我们本来就有"判定标准"和"复盘"字段。
- 核实：开源、许可证、栈 A；Brier 和校准图来自搜索摘要里的官方 About 页引文 B（fatebook.io 在本会话打不开）。

**brierly（tcballard）**：React + IndexedDB 的小 PWA，算 Brier、对数损失、偏差（声称概率减实际频率）、可靠性图，标出到期未判定的预测。MIT，只有 2 星。（A，<https://github.com/tcballard/brierly>）值得借鉴：**"偏差"这个单一数字**——比校准图更容易一眼看出"我总体是过度自信还是不够自信"。

**没找到的**：以 Markdown / Git 为存储的预测日志工具；把"论点 + 置信度 + 正反证据"和预测计分做在一起的开源工具。搜了两轮都没有。Metaculus 已在 `sota-intel-and-credibility.md` 里调研过，不重复。

---

## 7. 对 Frontier Atlas 的建议

### 7.1 可以直接复用

| 东西 | 怎么用 | 注意 |
|---|---|---|
| Smart Connections（Obsidian 插件） | 直接装。读信号时侧栏看相关旧笔记 | 许可证不是开源，但只是用，不改不分发，没问题。它的索引目录 `.smart-env/` 要加进 `.gitignore` |
| Claudian（Obsidian 插件，MIT） | 如果暂时不做桌面 app，用它在 Obsidian 里叫 Claude Code | 先确认它的权限设置，别让它绕过 PR 直接改知识库 |
| Herald 的聚类代码（MIT） | 把标题相似度 + 四道护栏那段抄进我们的采集或分诊前处理 | 项目太小，抄代码，不要当依赖 |
| Horizon 的采集器（MIT） | 需要新信源类型（Telegram、GDELT 等）时参考或拿来改 | 同上 |
| `peter-evans/create-pull-request` | 如果有步骤要从 GitHub Actions 侧提 PR | 常规做法 |

### 7.2 只借设计

1. **口味画像批量更新**（Newscope）。画像是 Markdown；每攒 N 条"有用/无用/改判"，由定时任务提一个"画像修改 PR"，写清"因为这几条反馈，改了这几句"。人审后合并。不要让单次反馈直接改权重。
2. **冷启动用访谈**（The Rundown 社区帖）。第一版画像让 Claude 问你 10 个问题来写，比空着等反馈快。
3. **证据必须带出处，缺了就校验失败**（Vouch）。给论点文件加一个 CI 检查：每条正反证据都要有链接或指向库内的信号 ID。
4. **写入按"计划 + 哈希"做事务，遇到人改过就停**（claude-obsidian）。桌面 app 或任何本地代理写知识库时都用这个协议。走 PR 的路径 Git 已经替我们做了。
5. **聚类加护栏、打分公式写明每一项**（Herald）。分诊结果封存时，把各项分数一起存下来。90 天回看时才能回答"是哪一项判断错了"。
6. **当天就能跑的便宜质检**（AI-News-Briefing）。日报提 PR 前自动检查：每条说法能对上来源吗、有没有重复前几天的、格式全不全。不过关就不提 PR，只发告警。它和 90 天回看互补：一个查"写得对不对"，一个查"挑得对不对"。
7. **类别占比上限**（Horizon）。10 条里每个方向设上限，防止单一热点刷屏。
8. **事实带两个时间**（obsidian-second-brain）。时间线条目同时记"事情发生的日期"和"我们记录的日期"。
9. **判定加"模糊"选项、Brier 分配基线、另报一个"偏差"数**（Fatebook、brierly）。
10. **规则由代理提议、人确认**（NewsBlur）。我们的"信源和规则迭代"保持这个形状：代理只出建议和依据。

### 7.3 不建议

| 项目 | 原因 |
|---|---|
| Folo | AGPL；重客户端；能否自托管没确认；没有打分和学习；数据不在 Markdown |
| auto-news | 界面绑 Notion，部署偏重，和"Markdown + Git 唯一事实源"冲突 |
| Khoj | AGPL；自带数据库；公司重心据称已转移 |
| Reor | 已归档 |
| NewsBlur 自托管 | 五六个服务，单人维护不划算 |
| PredictionBook | 已归档 |
| 自托管 Fatebook | 为了一张校准图跑一套 Next.js + Postgres，不值 |
| obsidian-second-brain 的后台代理写法 | 跳过审批、重写已有页面，和我们"AI 写入需人审"相反 |
| 任何"每个来源自动改 5–15 个页面"的 ingest | 审不过来；我们已判断不走这条路 |

### 7.4 "做成 Claude 桌面 app"这条路

**可行性：技术上走得通，而且和我们的需求对得上。**
- 官方能力覆盖了我们要的全部：读写本地 Markdown、跑 `git` 命令、通知、菜单栏、调 Claude。
- 不用打包、不用签名、不用 API key。一个人维护的成本很低。
- 调 Claude 可以按档位选模型：标注时的小判断用 quick，追溯"来时路"用 complex。
- 官方示例 Sift（本地文件 + Claude 判断）和我们的"读日报、标注、写回文件"是同一类。

**风险，按影响排序：**

1. **才 beta 10 天，没有第三方实测。** 我们会是最早踩坑的人之一。行为、限制都可能变。
2. **必须联网并登录才能打开。** 飞机上读不了日报。Markdown 文件本身还在，可以退回 Obsidian 读，所以不致命，但 app 不能是唯一入口。
3. **每改一版就重新要一次权限。** 开发期一天改十次就点十次"允许完全访问"。稳定后影响小。
4. **"完全访问"是全有或全无。** 没看到"只允许读写某个文件夹"的选项。app 拿到的是整台机器。所以：**所有脚本内联，不从 CDN 加载任何代码**——官方明说外部加载的代码变了不会重新弹权限。
5. **用量和分诊任务共用同一个套餐额度。** 每天 150 条的分诊已经在扣；app 里再频繁调 Claude 可能互相挤。标注界面的核心路径（读、点有用/无用、改判、写原因）不应该依赖 Claude 调用。
6. **app 本体不在我们的 Git 里。** artifact 存在 Anthropic 的基础设施上。对策：HTML 源文件放仓库，从文件发布；这样 app 丢了能重建，改动有历史。
7. **GitHub Actions 和 `claude -p` 默认不能发布 artifact。** 所以"CI 自动更新 app"走不通，更新要在交互会话或云端定时任务里做。好在 app 读的是本地文件，数据更新靠 `git pull`，不靠重新发布。
8. **调 Claude 是无记忆的。** 每次都要把上下文带全。"来时路"这种长追溯更适合交给 Claude Code 会话或定时任务，app 里只做触发和展示。
9. **不支持 Linux 和手机。** 如果以后想在手机上标注，要另想办法。
10. **零数据保留不覆盖这些 app**；数据经过 Anthropic。个人研究库问题不大，知道就行。

**建议的做法：**

- **先定数据契约，再选界面。** 约定"一条标注 = 往某个 Markdown/JSONL 文件追加一行，然后 git commit"。这样桌面 app、Obsidian、甚至手改文件，三种方式写出来的东西完全一样。app 坏了或被改了规则，不影响任何下游。
- **先做一个最小版本试两周**：打开今天的日报 → 每条点"有用/无用/改判 + 一句原因" → 写文件 → commit。只申请"完全访问"和"通知"两项权限。不调 Claude。
- **两周后再决定要不要加**：每周盲标界面、菜单栏未读数、"追溯这条"按钮（触发 Claude，complex 档）。
- **始终保留 Obsidian 作为离线和兜底入口。** Smart Connections 现在就可以装。
- **记一笔开发体验**：权限重弹的频率、文件读写是否稳定、git 命令是否好用、额度消耗。这本身就是一条值得进知识库的一手信号——目前公开渠道还没有。

---

## 附：主要来源清单

**打开了原页（A）**
- <https://claude.com/blog/install-as-app>
- <https://support.claude.com/en/articles/18516354-install-an-artifact-as-an-app>
- <https://code.claude.com/docs/en/artifacts.md>
- <https://code.claude.com/docs/en/web-scheduled-tasks.md>
- GitHub 仓库页：RSSNext/Folo、Thysrael/Horizon、samuelclay/NewsBlur、umputun/newscope（及其 fork joinserve/newscope）、heurema/herald、hoangsonww/AI-News-Briefing、finaldie/auto-news、Tiendil/feeds.fun、TangSY/dailydawn、glanceapp/glance、khoj-ai/khoj、reorproject/reor、brianpetro/obsidian-smart-connections、logancyang/obsidian-copilot、YishenTu/claudian、AgriciDaniel/claude-obsidian、eugeniughelbur/obsidian-second-brain、vouchdev/vouch、Sage-Future/fatebook、bellroy/predictionbook、tcballard/brierly
- <https://github.com/topics/karpathy-llm-wiki>

**只看到搜索摘要（B）**
- Install as app 的各家报道（androidheadlines、neowin、betanews、testingcatalog 等）
- Khoj Cloud 关停与 Pipali（everydev.ai 等目录站）
- Miniflux / FreshRSS 的 AI 插件列表
- jcodling/dailyreport（镜像站）、NewsNest（AlternativeTo）
- The Rundown 社区帖、openclawdatabase 转述、MindStudio 教程、DEV 上的夜间 PR 工作流
- Fatebook 的 Brier / 校准功能（EA Forum、LessWrong 帖子里的官方介绍）、fatebook-mcp（glama.ai）
- anthropics/claude-agent-sdk-demos 的 research-agent
- Logseq / Tana 现状（比较站）
- 第三方所说的定时任务"每日次数上限"（与官方文档对不上）

**没查到 / 没核实**
- 各仓库的最后提交日期（GitHub 网页抓取结果里没有；`gh api` 被拒）
- Folo 能否完整自托管
- "Fable 需要 usage credits"是否影响我们的套餐（只看到文档里的排错条目和锚点名）
- 装成 app 后的真实使用体验（没有公开实测）
- 以 Markdown / Git 为存储的预测日志开源工具（搜了两轮，没有）
