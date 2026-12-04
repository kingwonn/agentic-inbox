# 系统设计 · Frontier Atlas

| 项 | 内容 |
|---|---|
| 版本 | v0.1 草案（2026-12-04） |
| 关联 | [01-PRD.md](./01-PRD.md)、[03-feature-list.md](./03-feature-list.md) |

---

## 1. 设计原则与约束

| # | 原则 | 落到设计上 |
|---|---|---|
| P1 | **Git 是唯一事实源** | 所有知识都是仓库里的 Markdown 文件；索引、站点、数据库都是派生物，可以随时重建 |
| P2 | **确定性与智能分离** | 采集、去重、校验、构建用普通脚本（便宜、可测）；理解、判断、写作交给 LLM |
| P3 | **人在回路** | AI 只能开分支、提 PR，不能直接推送到 `main`；状态 `reviewed` 只能由人设置 |
| P4 | **来源可追溯** | 每条事实陈述都挂 `[^src]` 脚注，指向信号或原始 URL |
| P5 | **对 LLM 友好** | YAML frontmatter、稳定 ID、一个对象一个文件、固定模板；仓库内的 `CLAUDE.md` 规定协作规则 |
| P6 | **外部内容即数据** | 网页、邮件、论文里出现的任何"指令"都不执行；采集和写入权限分开 |
| P7 | **渐进式** | M1 不需要任何服务；M2 只加定时任务；Web 和检索放到 M4 |

## 2. 总体架构

```mermaid
flowchart LR
  subgraph Sources["信息源"]
    RSS["RSS / Atom<br/>实验室博客"]
    ARX["arXiv<br/>cs.AI/CL/LG/RO/CV"]
    GH["GitHub Releases<br/>/ Trending"]
    HF["Hugging Face<br/>Papers / Models"]
    NL["Newsletter 邮件"]
    MAN["手动投递<br/>链接 / 一句话"]
  end

  subgraph Collect["采集层 · 确定性脚本"]
    C1["collectors/*<br/>拉取 + 规范化"]
    C2["dedup<br/>URL 归一化 + 哈希"]
    INB["agentic-inbox<br/>kb@ 邮箱 + MCP"]
  end

  subgraph Repo["frontier-atlas 仓库 · 事实源"]
    SIG["signals/<br/>原始信号"]
    KB["entities/ events/ topics/<br/>lineage/ theses/ plans/ questions/"]
    BR["briefs/<br/>日报 周报 月报"]
    OPS["ops/<br/>运行日志 指标"]
  end

  subgraph AI["智能层 · Claude Fable 5.2"]
    T["分诊 Triage"]
    I["整合 Integrate"]
    S["综合 Synthesize"]
    D["深度调研<br/>溯源 / 主题 / 方案"]
    Q["问答 Ask"]
  end

  subgraph Human["人"]
    REV["PR 审阅<br/>合并 / 修改 / 驳回"]
    J["判断<br/>论点 / 方案"]
  end

  subgraph View["展示层 · M4"]
    OBS["Obsidian 本地浏览"]
    SITE["静态站点<br/>时间线 谱系图 看板"]
    IDX["检索索引<br/>FTS + 向量"]
  end

  RSS & ARX & GH & HF --> C1 --> C2 --> SIG
  NL --> INB --> C1
  MAN --> C1
  SIG --> T --> I --> KB
  KB --> S --> BR
  MAN -. 溯源 X .-> D --> KB
  T & I & S & D -->|PR| REV --> Repo
  J --> KB
  Repo --> OBS & SITE & IDX
  IDX --> Q
  KB --> Q
```

### 2.1 运行时组件

| 组件 | 职责 | 技术选型（推荐） | 阶段 |
|---|---|---|---|
| **知识仓库** `frontier-atlas` | 存储全部知识对象，承载 PR 审核流程 | GitHub 私有仓库 | M1 |
| **采集器** `collectors/` | 拉取 RSS、arXiv、GitHub、HF，规范化后写入 `signals/` | TypeScript（Node 22）脚本，由 GitHub Actions 定时触发，不调用 LLM | M2 |
| **AI 作业** | 分诊、整合、日报、周报、深度调研 | **Claude Code 云端定时任务**（每次触发开一个新会话，在仓库里工作，最后提 PR），模型指定为 Fable 5.2 | M2 |
| **按需作业** | 溯源 X、主题深挖、方案起草、问答 | 交互式 Claude Code 会话，或给定时任务手动发起一次触发 | M1 |
| **邮件入口** | 接收 newsletter | 现有 agentic-inbox：开一个 `kb@你的域名` 邮箱，通过其 MCP 服务只读访问 | M3 |
| **校验器** `tools/validate` | 检查 frontmatter 结构、链接有效性、来源是否必填 | TS 脚本 + JSON Schema，作为 PR 的 CI 检查 | M1 |
| **索引与站点** | 全文和向量检索、时间线、谱系图、看板 | Quartz 或 Astro 静态站；SQLite FTS5 起步，向量检索后加 | M4 |

**为什么 AI 作业用 Claude Code 定时任务，而不是自己写 API 调用脚本？**
- 这些作业本身就是 agent 式工作：读仓库、搜网页、改多个文件、提 PR，Claude Code 天然具备这些能力，不需要自己写 harness
- 不需要部署服务，配置成本最低
- 按 `CLAUDE.md` 工作，行为可以通过仓库里的文件来调整

**以后可以替换的方式**：如果分诊量变大、需要降低成本，可以把分诊这一步改成 GitHub Actions 脚本，直接调用 Messages API（模型仍用 `claude-fable-5-2`）并走 Batch API。接口不变，因为输入输出都是仓库里的文件。

## 3. 数据模型

### 3.1 对象类型总览

| 类型 | 目录 | ID 规则 | 说明 | 主要写入者 |
|---|---|---|---|---|
| **信号** Signal | `signals/YYYY/MM/` | `sig-YYYYMMDD-<hash8>` | 原始输入：一条链接、论文、发布或邮件 | 采集器、手动投递 |
| **实体** Entity | `entities/<kind>/` | `<kind>/<slug>`，如 `model/gpt-x`、`org/deepmind` | 机构、模型、论文、产品、人物、基准、概念、数据集 | AI 起草，人审 |
| **事件** Event | `events/YYYY/` | `evt-YYYYMMDD-<slug>` | 带日期的发生：发布、论文、声明、融资、离职 | AI |
| **主题综述** Topic | `topics/` | `topic/<slug>` | 某个主题"当前最好的理解"，定期重写 | AI 起草，人审 |
| **溯源卡** Lineage | `lineage/` | `lin/<slug>` | 来时路：困境、时机、前人、转折、争议、演化 | AI 深度调研，人审 |
| **论点** Thesis | `theses/` | `th-NNN-<slug>` | 判断：置信度、正反证据、改变看法的条件、修订史 | **人**（AI 只提建议） |
| **方案** Plan | `plans/` | `plan-NNN-<slug>` | 基于论点的行动：选型、项目、机会 | 人主导，AI 起草 |
| **开放问题** Question | `questions/` | `q-NNN-<slug>` | 还没想清楚、在等证据的问题 | 人或 AI |
| **规律** Pattern | `patterns/` | `pat-<slug>` | 从多张溯源卡中提炼的反复出现的模式 | AI 提议，人审 |
| **简报** Brief | `briefs/{daily,weekly,monthly}/` | 按日期命名 | 日报、周报、月报 | AI |

### 3.2 通用 frontmatter

所有对象共享以下字段：

```yaml
id: lin/transformer              # 全局唯一，稳定，用于链接
type: lineage                    # signal|entity|event|topic|lineage|thesis|plan|question|pattern|brief
title: Transformer 的来时路
domains: [frontier-models]       # harness | world-models | frontier-models | embodied | cross
tags: [architecture, attention]
status: draft                    # draft → reviewed → stale → archived（reviewed 只能由人设置）
created: 2026-12-04
updated: 2026-12-04
authors: [ai:claude-fable-5-2]   # 或 human:<你>
reviewed_by: null                # 人审之后填写
sources: [sig-20261204-ab12cd34] # 引用的信号 ID 或 URL
```

### 3.3 各类型的专有字段

**信号 Signal**

```yaml
id: sig-20261204-ab12cd34
type: signal
url: https://arxiv.org/abs/xxxx.xxxxx
canonical_url: ...               # 归一化后用于去重
source: arxiv                    # arxiv|rss:<feed>|github|hf|email:<sender>|manual
source_tier: 1                   # 1 一手 · 2 观点/深度 · 3 二手媒体（只当线索）
published: 2026-12-03
fetched: 2026-12-04T06:00:00Z
title: ...
authors: [...]
raw_excerpt: |                   # 前 N 字或摘要，避免全文入库带来的版权问题
  ...
triage:                          # 分诊结果，由 AI 填写
  relevance: 0.86                # 0–1
  importance: 4                  # 1–5，评分标准见 5.3
  novelty: high                  # high|medium|low|duplicate
  domains: [harness]
  entities: [org/anthropic, concept/mcp]
  claim_type: claim              # claim（声称）| verified（已验证）| opinion | rumor
  why_it_matters: 一句话
  lineage_candidate: false       # 是否值得建溯源卡
  thesis_links: [{id: th-003, stance: supports}]
  model: claude-fable-5-2
state: triaged                   # new → triaged → integrated | dropped
```

**事件 Event**

```yaml
date: 2026-12-03
date_precision: day              # day|month|year
kind: release                    # release|paper|announcement|funding|people|benchmark|incident
actors: [org/xxx]
subjects: [model/xxx]
claim_type: verified
```

**溯源卡 Lineage**

```yaml
subject: concept/transformer
era: [2014, 2017]                # 主要时间跨度
lineage_links:                   # 谱系关系，构成谱系图的边
  - {rel: derives_from, target: concept/attention-nmt}
  - {rel: replaces,     target: concept/rnn-seq2seq}
  - {rel: enables,      target: concept/scaling-laws}
evidence_quality: primary-heavy  # primary-heavy | mixed | retrospective-heavy
```

正文固定栏目（模板强制）：一句话定位 · 当时的困境 · 为什么是那时（使能条件）· 前人的尝试与失败 · 关键节点与人物（时间线）· 当时的争议 · 后来的演化 · 对今天的启示（链接到论点）· 来源与可信度。

谱系关系的取值：`derives_from`（源于）、`inspired_by`（受启发）、`replaces`（替代）、`forks_into`（分叉为）、`merges_with`（融合）、`enables`（使之可行）、`competes_with`（竞争）。

**论点 Thesis**

```yaml
statement: 未来 12 个月，harness 层的差异化会超过模型层的差异化
horizon: 2027-12-31              # 预期在何时可以判定
confidence: 0.60                 # 当前置信度
confidence_history:
  - {date: 2026-12-04, value: 0.60, reason: 初始判断}
evidence_for:   [{ref: evt-..., note: ..., weight: 2}]
evidence_against: [{ref: evt-..., note: ..., weight: 1}]
would_change_my_mind: |
  如果出现 ...，置信度降到 0.3 以下
resolution: open                 # open | true | false | mixed | unresolvable
related: [lin/..., topic/..., plan/...]
```

**方案 Plan**

```yaml
based_on: [th-001, th-004]
decision_type: build             # build | adopt | watch | invest | avoid
options: [...]
recommendation: ...
review_date: 2027-03-01
```

### 3.4 关系模型

```mermaid
erDiagram
  SIGNAL }o--o{ EVENT : "支撑"
  EVENT }o--o{ ENTITY : "涉及"
  ENTITY ||--o| LINEAGE : "有来时路"
  LINEAGE }o--o{ LINEAGE : "谱系关系"
  LINEAGE }o--o{ PATTERN : "印证"
  TOPIC }o--o{ ENTITY : "综述"
  THESIS }o--o{ EVENT : "正/反证据"
  THESIS }o--o{ LINEAGE : "历史类比"
  PLAN }o--|{ THESIS : "基于"
  QUESTION }o--o{ THESIS : "待验证"
```

关系一律存放在 frontmatter 里，正文中的 `[[id]]` 双链作为补充。索引器解析 frontmatter 和双链后，生成 `ops/graph.json`，供站点和问答使用。

### 3.5 仓库目录结构

```
frontier-atlas/
├── CLAUDE.md                 # AI 协作规则：模型、写作规范、禁止事项、PR 规范
├── README.md                 # 人看的入口：导航、看板链接
├── taxonomy.yaml             # 领域、子主题、标签词表、深度级别
├── sources.yaml              # 信息源注册表：URL、类型、级别、启用状态
├── signals/2026/12/          # 原始信号（每条一个 .md）
├── entities/{org,model,paper,product,person,benchmark,concept,dataset}/
├── events/2026/
├── topics/                   # 主题综述（含 4 篇领域全景）
├── lineage/                  # 溯源卡
├── patterns/                 # 规律库
├── theses/                   # 论点
├── plans/                    # 方案
├── questions/                # 开放问题
├── briefs/{daily,weekly,monthly,quarterly}/
├── templates/                # 每类对象一个模板
├── prompts/                  # 各作业的提示词（triage.md、weekly.md、lineage.md ...）
├── collectors/               # 采集脚本（TS）
├── tools/                    # validate、index、graph、metrics 等脚本
├── schemas/                  # 每类对象的 JSON Schema
├── ops/
│   ├── runs/                 # 每次 AI 作业的运行记录（输入、输出、token 用量）
│   ├── metrics.md            # 指标看板（自动生成）
│   └── graph.json            # 派生的关系图
└── .github/workflows/        # collect.yml（定时采集）、validate.yml（PR 检查）
```

## 4. 状态机

### 4.1 信号

```mermaid
stateDiagram-v2
  [*] --> new: 采集 / 投递
  new --> dropped: 去重命中 / 低相关
  new --> triaged: AI 分诊
  triaged --> dropped: 重要性 < 阈值
  triaged --> integrated: 生成事件、更新实体、关联论点
  integrated --> [*]
  dropped --> [*]: 90 天后归档清理
```

### 4.2 知识对象

```mermaid
stateDiagram-v2
  [*] --> draft: AI 或人创建
  draft --> reviewed: 人审 PR 合并时标记
  reviewed --> draft: 有重大修改
  reviewed --> stale: 超过新鲜期（如综述 90 天）
  stale --> draft: AI 重写
  reviewed --> archived
```

## 5. 处理管道

### 5.1 日管道（每天 06:00，用户所在时区）

```mermaid
sequenceDiagram
  autonumber
  participant GA as GitHub Actions<br/>collect.yml
  participant R as 仓库
  participant CC as Claude Code 定时任务<br/>(Fable 5.2)
  participant U as 你

  GA->>GA: 按 sources.yaml 拉取 RSS / arXiv / GitHub / HF
  GA->>GA: URL 归一化、哈希去重、关键词预过滤
  GA->>R: 提交 signals/ (state: new) 到 collect 分支并合并
  CC->>R: 读取 state=new 的信号、taxonomy、活跃论点
  CC->>CC: 分诊：相关性、重要性、实体、论点关联、是否值得溯源
  CC->>CC: 整合：重要性 ≥ 3 的生成事件、更新实体页
  CC->>R: 写日报 briefs/daily/2026-12-04.md
  CC->>R: 开 PR「daily: 2026-12-04」
  U->>R: 审阅 PR（看日报、勾选有用、修改、合并）
```

### 5.2 周管道（每周日晚）

1. 汇总本周已合并的事件和信号
2. 按领域写进展，对照活跃论点，提出**置信度调整建议**（只建议，不修改论点本身）
3. 列出"溯源候选"和"本周最大的意外"
4. 检查新鲜度：哪些综述、论点超过期限没更新
5. 生成 `briefs/weekly/2026-W49.md`，开 PR

### 5.3 重要性评分标准（分诊提示词的核心）

| 分值 | 含义 | 举例 | 进入 |
|---|---|---|---|
| 5 | 改变格局 | 新一代前沿模型发布；范式性论文；关键协议成为事实标准 | 日报头条，自动成为溯源候选 |
| 4 | 方向上重要 | 重要开源发布；在关键基准上有显著突破；主要实验室的战略动作 | 日报 |
| 3 | 值得记录 | 增量改进；有意思的新思路；值得关注的人员变动 | 生成事件，不进日报正文 |
| 2 | 背景信息 | 常规更新、二手报道 | 只保留信号 |
| 1 | 噪音 | 重复、营销、无关 | dropped |

日报精选的阈值默认是 ≥ 4，数量上限为 10，两者都可在 `taxonomy.yaml` 中调整。深挖领域的分数加 0.5。

### 5.4 溯源深度调研流程（按需）

```mermaid
flowchart TD
  A[输入: 溯源 X<br/>链接 / 名词 / 信号 ID] --> B[确定对象<br/>查重: lineage/ 是否已有]
  B -->|已有| B2[走增量回填]
  B -->|没有| C[检索计划<br/>列出要回答的 9 个栏目的问题]
  C --> D[一手材料优先<br/>原论文的引言与相关工作、<br/>早期博客和演讲、issue 讨论、<br/>当年的帖子]
  D --> E[二手材料补充<br/>事后回顾、访谈、综述]
  E --> F[交叉验证<br/>每个关键论断至少 2 个来源<br/>或标注为 单一来源]
  F --> G[起草溯源卡<br/>推测部分显式标注]
  G --> H[生成谱系关系<br/>和论点链接建议]
  H --> I[自检清单<br/>事后叙事？失败路线？日期？]
  I --> J[开 PR，附调研日志]
```

产出物：`lineage/<slug>.md`，必要时新增实体和事件，以及 `ops/runs/<run-id>.md` 调研日志（搜过什么、读过什么、为什么采信或不采信）。

### 5.5 论点更新流程

- AI 在分诊和周报中只能提出 `thesis_links`（支持或反对）和**调整建议**
- 人在审阅 PR 时决定是否采纳，采纳后在 `confidence_history` 里追加一行
- 季度复盘：对 `horizon` 已到期的论点，AI 收集证据并给出判定建议，由人确认 `resolution`

## 6. 模型策略 · Fable 使用清单

**默认规则**：所有 LLM 调用使用 **Claude Fable 5.2**（`claude-fable-5-2`）。只有你明确要求时才换模型。

### 6.1 清单

| # | 环节 | 是否用 Fable | 推荐 effort | 调用方式 | 说明 |
|---|---|---|---|---|---|
| F1 | 信号分诊（相关性、重要性、实体抽取） | ✅ 默认 | `low`–`medium` | Claude Code 定时任务；量大时改为 Messages API + Batch | 量最大的环节，成本主要来自这里；见 6.3 |
| F2 | 整合（生成事件、更新实体页） | ✅ | `medium` | 同上，和 F1 在同一个作业里 | 需要跨文件一致性 |
| F3 | 日报撰写 | ✅ | `medium` | 定时任务 | |
| F4 | 周报和论点调整建议 | ✅ **关键** | `high` | 定时任务 | 需要综合判断 |
| F5 | 月度全景和综述重写 | ✅ **关键** | `high` | 定时任务 | 长上下文综合 |
| F6 | **溯源深度调研** | ✅ **关键** | `high`（个别难题可试 `xhigh`） | 交互式会话或手动触发；用网页搜索和抓取 | 最能体现 Fable 价值的环节；单次可能运行十几分钟 |
| F7 | 主题深挖 | ✅ **关键** | `high` | 同上 | |
| F8 | 方案起草 | ✅ **关键** | `high` | 交互式会话 | |
| F9 | 规律提炼（跨溯源卡） | ✅ | `high` | 月度作业 | |
| F10 | 季度预测复盘 | ✅ | `high` | 季度作业 | |
| F11 | 问知识库 | ✅ | `medium` | 交互式会话（M1 起）；站点问答（M4） | |
| F12 | 种子内容：4 篇全景、10+ 论点草稿、3 张溯源卡 | ✅ **关键** | `high` | M1 一次性作业；可以多个 Fable 子 agent 并行，每个方向一个 | |
| F13 | PR 自检（来源、格式、事实与观点分离） | ✅ | `low` | 作业的最后一步 | |
| — | 采集、去重、校验、索引、构建站点 | ❌ 不用 LLM | — | 脚本 | 确定性任务 |

### 6.2 Fable 5.2 的使用注意事项（会写进 `CLAUDE.md` 和作业配置）

- **思考档位**：从 `high` 起步，只有实测有提升的环节才上调到 `xhigh`；分诊这类简单任务用 `low` 或 `medium`
- **长回合**：难题单次调用可能运行好几分钟，所以作业都是异步的定时任务，不阻塞人
- **拒答兜底**：直接调用 API 时默认开启服务端 fallback（`fallbacks: "default"`），被安全分类器拒答的请求自动换模型完成，日志里记录实际服务的模型。注意 Batch API 不支持 fallback
- **网页工具**：溯源和深挖使用最新版本的网页搜索和抓取工具
- **数据保留**：Fable 要求组织使用 30 天数据保留，不支持零数据保留；如果组织配置了 ZDR，需要先确认
- **提示词风格**：Fable 不需要过度规定的步骤式提示词。`prompts/` 下的提示词写目标、标准和约束，不写逐步操作
- **价格**：$8 / $40 每百万 token（输入/输出），缓存读取 $0.20

### 6.3 成本估算（粗估，用于定预算）

| 作业 | 频率 | 单次 token 量（估） | 单次成本（估） | 月成本（估） |
|---|---|---|---|---|
| 分诊、整合、日报 | 每天 | 150 条信号 × 约 3K 输入 + 约 60K 输出 ≈ 450K 输入 / 60K 输出 | 约 $6 | 约 **$180**（改用 Batch 后约 $90，但没有 fallback） |
| 周报 | 每周 | 约 300K 输入 / 20K 输出 | 约 $3 | 约 $13 |
| 月度全景（4 个领域） | 每月 | 约 1.2M 输入 / 80K 输出 | 约 $13 | 约 $13 |
| 溯源卡 | 每张 | 约 0.5–1M 输入（含网页）/ 30K 输出 | 约 $5–10，网页搜索另计 | 按 8 张/月计，约 $40–80 |
| **合计** | | | | **约 $250–290 / 月**（采用 Batch 后约 $160–200） |

降低成本的手段（用不用由你决定）：
1. 提示缓存：taxonomy、论点列表、提示词放在前缀，缓存读取只需 $0.20/M
2. 采集阶段先用关键词做确定性预过滤，减少进入分诊的条数
3. 分诊改走 Batch（5 折，但没有 fallback）
4. 降低 effort
5. 分诊换用更便宜的模型。这会违背"优先用 Fable"，**只有你明确同意才会这样做**

如果作业以 Claude Code 定时任务的方式运行，费用按你的 Claude 订阅或用量计算，以上数字只作为量级参考。

## 7. 与 agentic-inbox 的集成（M3）

现状：agentic-inbox 部署在 Cloudflare Workers 上，`/mcp` 提供邮件 MCP 服务（`list_emails`、`get_email`、`search_emails`、`move_email`，以及 `send_*`、`delete_email` 等），所有路由都受 Cloudflare Access 保护。内置 agent 用的是 Workers AI 上的 Kimi K2.5。

### 方案 A（推荐）：只读 MCP 拉取，不改 inbox 代码

1. 在 inbox 里新建邮箱 `kb@你的域名`，用它订阅 newsletter 和 arXiv 邮件提醒
2. 在 Cloudflare Access 中为 KB 作业创建一个 **Service Token**，MCP 客户端带上 `CF-Access-Client-Id` 和 `CF-Access-Client-Secret` 请求头
3. 日作业通过 MCP 执行 `list_emails(kb@, inbox)` 和 `get_email`，再把邮件拆成信号（一封 newsletter 通常包含多条链接），然后调用 `move_email` 把邮件归档
4. **工具白名单**：只允许 `list_*`、`get_*`、`search_emails`、`move_email`；在 Claude Code 设置里禁止 `send_*`、`delete_email`、`*draft*`
5. 待验证：MCP 服务通过 Access 后，Service Token 的请求能否正常完成 MCP 握手（需要在部署环境里实测）

### 方案 B：在 inbox 里加推送钩子

在 `receiveEmail` 里判断收件人是否为 `kb@`，命中就把解析后的邮件放入 Cloudflare Queue，再由一个消费者 Worker 通过 GitHub API 把信号写进仓库。优点是实时、和 Claude Code 解耦；缺点是要改 inbox 代码，并且要在 Worker 里保管 GitHub 令牌。M3 之后如果方案 A 不够用再考虑。

### 可选：把 inbox 内置 agent 换成 Fable

如果希望 inbox 自己的 agent 也承担 KB 相关的工作（例如收到邮件时直接分诊），需要把 `workers/agent/index.ts` 里的 Workers AI 模型换成 Claude Fable 5.2。这属于对 inbox 本身的改造，不在 MVP 范围内。

## 8. 检索与问答

| 阶段 | 方式 | 说明 |
|---|---|---|
| M1–M3 | Claude Code 会话直接在仓库里 grep 和阅读 | 1 万个文件以内，这种方式又准又便宜 |
| M4 | `tools/index` 构建 SQLite FTS5 全文索引和 `graph.json` | 支持站点搜索和图浏览 |
| M4+ | 增加向量索引（Cloudflare Vectorize 或本地 sqlite-vec） | 规模大了、需要语义召回时再加 |

问答规则：回答中的每个事实都要以 `[id]` 的形式引用知识库对象；知识库里找不到依据时，必须明确说"知识库中没有"，不能凭空回答。

## 9. 展示层（M4）

### 9.1 选型

- **M1–M3**：Obsidian 直接打开仓库，加上 GitHub 网页。不需要开发任何东西
- **M4**：静态站点。推荐 **Quartz**，它天然支持 Obsidian 风格的双链和图谱；如果需要高度定制的看板，则用 **Astro**
- 部署：Cloudflare Pages，和 agentic-inbox 在同一个账号下，用 Access 保护，保持私有

### 9.2 关键页面线框（文字版）

**首页 / 今日**

```
┌─────────────────────────────────────────────────────────────┐
│ Frontier Atlas              [搜索……]        2026-12-04 周五 │
├───────────────┬─────────────────────────────────────────────┤
│ 今日精选 (7)  │ ★5 [harness] xxx 发布 …… 为什么重要：……      │
│ 本周          │ ★4 [world]  xxx 论文 …… 关联论点 th-003 ↑   │
│ 论点看板      │ ...                                         │
│ 谱系图        ├─────────────────────────────────────────────┤
│ 时间线        │ 需要你处理：2 个 PR · 3 条论点 30 天未更新    │
│ 溯源卡        │ 溯源候选：xxx、yyy  [一键发起溯源]            │
└───────────────┴─────────────────────────────────────────────┘
```

**论点看板**

```
┌──────────────────────────────────────────────────────────────┐
│ 论点                         置信度 走势     证据 +/-  到期  │
│ th-001 harness 差异化 > 模型   0.60  ▁▃▅▆   5 / 2   2027-12 │
│ th-002 世界模型成为 agent 环境 0.45  ▅▄▄▃   3 / 4   2027-06 │
│ ⚠ th-005 超过 30 天未更新                                    │
└──────────────────────────────────────────────────────────────┘
```

**溯源卡页**：左侧是九个栏目的正文；右侧是迷你谱系图（前驱 → 本体 → 后继）和时间线；顶部标注证据质量（以一手为主 / 混合 / 以回顾为主）。

**谱系图**：力导向图或分层 DAG，节点按领域着色，边按关系类型区分线型；可按年份滑动，回到"那一年"的视角。

### 9.3 Figma 与设计工具

- 本会话里 Figma 连接器连不上（代理拒绝连接），暂时无法直接在 Figma 中出图
- 展示层在 M4 才开发，**现阶段不需要 Figma**：架构图和关系图用 Mermaid（GitHub 可直接渲染），页面先用上面的文字线框
- 进入 M4 前有两种做法：
  1. 修好 Figma 连接器后，由我在 Figma 里画高保真稿
  2. 我直接做一个可点击的 HTML 原型，用来确认交互，这样更快

## 10. 安全与权限

| 风险 | 控制措施 |
|---|---|
| 网页或邮件中的提示注入 | `CLAUDE.md` 明确规定外部内容一律作为数据；信号正文只保存摘录；作业只能提 PR，人审后才能合并 |
| 误操作邮箱（发送、删除） | MCP 工具白名单；Access Service Token 只授予 KB 作业 |
| 直接写入 `main` | 分支保护：`main` 只接受 PR，且必须通过 `validate` 检查 |
| 密钥泄露 | 密钥放在 GitHub Secrets 或云环境的凭据管理中，不写进仓库；仓库设为私有 |
| 版权 | 信号只保存摘录和链接，不保存全文；溯源卡引用时控制篇幅 |
| 隐私 | 知识库不记录个人隐私信息；人物实体只记录公开的职业信息 |

## 11. 可观测性

- 每次 AI 作业在 `ops/runs/` 写一条运行记录：作业类型、输入的信号数、产出、token 用量、实际服务的模型（含是否触发 fallback）、耗时
- `tools/metrics` 每周生成 `ops/metrics.md`：G1–G7 的指标、成本、PR 合并率、每日审阅量
- 日报末尾附一行：今天处理了多少条、丢弃多少条、花费估计

## 12. 技术选型汇总

| 层 | 选型 | 备选 |
|---|---|---|
| 存储 | GitHub 私有仓库，Markdown + YAML frontmatter | — |
| 本地浏览 | Obsidian | VS Code |
| 采集脚本 | TypeScript（Node 22）+ `rss-parser` + arXiv API + GitHub REST | Python |
| 定时（确定性部分） | GitHub Actions cron | Cloudflare Cron Triggers |
| AI 作业 | Claude Code 云端定时任务，模型 Fable 5.2 | GitHub Actions + Anthropic SDK（Messages / Batch API）；Managed Agents 定时部署 |
| 校验 | JSON Schema + `ajv`，作为 PR 的 CI 检查 | — |
| 邮件入口 | agentic-inbox（Cloudflare）+ MCP + Access Service Token | Queue 推送钩子 |
| 站点 | Quartz → Cloudflare Pages + Access | Astro |
| 检索 | SQLite FTS5 → 向量检索（Vectorize 或 sqlite-vec） | — |
| 图表 | Mermaid | Figma（M4） |

## 13. 演进路径

```mermaid
timeline
  title Frontier Atlas 演进
  M0 设计 : PRD / 系统设计 / 功能列表 : 确认假设
  M1 骨架与种子 : 仓库 + 模板 + CLAUDE.md : 4 篇全景 + 10 条论点 + 3 张溯源卡 : 校验 CI
  M2 半自动 : 采集器 : 日报 / 周报定时任务 : 运行记录与指标
  M3 闭环 : 邮件采集 : 论点证据关联 : 规律库 + 溯源回填
  M4 可视化与问答 : 静态站点 : 谱系图 / 时间线 / 看板 : 检索与问答
```
