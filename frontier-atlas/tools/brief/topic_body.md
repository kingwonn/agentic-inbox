## 一句话现状

截至 2026-12-11：三家头部实验室的能力在误差范围内，单位能力的价格几个月内降了一半以上；产品竞争的重心从模型转到 agent 外壳（harness）和安全；世界模型已经能让付费用户玩到，但长时一致性和物理正确性还没解决；具身方向在争"通用前沿模型当大脑"还是"专用机器人模型"，真机评测给出的数字很冷静。

## 截至日期和口径

- 截至 2026-12-11。事件来自 2026-03-12 至 12-11 的脚本扫描：Hugging Face 每日论文、实验室官网和 RSS、Simon Willison 的归档、npm 发版记录，共约 8,300 条，人工挑出 211 个事件。
- 新闻站、X、Reddit、Hacker News 以及 NVIDIA、World Labs、Physical Intelligence、Figure、Tesla、xAI、Mistral、Moonshot 等官网都不在网络允许名单内。融资、人事、量产、价格类事件因此系统性缺失。
- 厂商博客一律按"声称"处理；论文数字是作者自报，没有第三方复现。
- 判断（"对产品意味着什么"）不写在本文，放在 9 条论点里，见文末。

## 格局

### 前沿模型

- **头部打平。** Epoch 能力指数 12-11 的快照：Claude Fable 5.2 172.87、Gemini 4 Neon 171.58、GPT-6.2 Astra 171.38，前三名的置信区间重叠{F53}。
- **发布密度很高。** 最近 90 天：
  - OpenAI 发了 GPT-6 Sol/Luna、6.1 Sol、6.1 Terra、6.2 Astra/Sol{F17}{F20}{F33}{F40}。
  - Anthropic 发了 Opus 5.5、Sonnet 5.5、Haiku 5.5、Fable/Mythos 5.2{F18}{F19}{F25}{F35}。
  - Google 一个半月内发了 Gemini 4 Argon、Carbon、Hydrogen、Neon，全系 1M 上下文{F21}{F34}{F37}{F42}。
- **价格快速下移：**
  - 次旗舰到了 $2/$10 每百万 token：GPT-6 Sol、6.1 Sol、Sonnet 5.5{F17}{F20}{F19}。
  - 小模型到了 $0.10/$0.50：GPT-6 Luna 和 Haiku 5.5，而 Haiku 4.5 是 $1/$5{F17}{F25}。
  - 缓存读价各家都在降：Opus 5.5 $0.20，GPT-6.1 Sol $0.10{F18}{F20}。
  - OpenAI 称 GPT-6.1 Sol 以 Astra 五分之一的价格达到接近 Astra 的水平{F20}。
- **开放权重：**
  - 最强的是 Kimi K3.1 Pro，能力指数 160.92，比榜首低约 12 分{F53}{F32}。
  - 美国侧有 Meta 的 Muse Spark Open（约 816B）和 Reflection 的 Beam（501B，Apache 2.0）{F28}{F29}。
  - Qwen 4 主打端侧{F48}。Hugging Face 秋季报告说 Qwen3.8-27B 是平台上增长最快的发布{F46}。
  - 也有在国产芯片上训练的系列{F41}。
- **实验室主动放慢，同时盯防蒸馏：**
  - OpenAI 8 月暂停部分 RL 训练两周{F14}，10 月又暂停最强模型的训练和评测，用来加固基础设施{F31}。
  - Anthropic 把下一代预训练推迟到 1 月{F52}，并主张用预训练 loss 而不是算力来衡量前沿进度{F49}。
  - 两家都报告了有组织的蒸馏，并加了防护{F22}{F26}；12-05 发了关于密码学弱点的联合声明{F50}。
- **可用性风险真实存在。** 6 月，美国政府指令让 Fable 5 和 Mythos 5 暂停对外国人提供约三周{F7}{F8}。
- **资本：** Anthropic 11-18 以每股 $83 定价上市{F43}。OpenAI 说 10 月研究员的 agent 工具用量中位数约每天 $2,400（按 API 标价），90 分位约每天 $23,000{F44}。

### Harness / Agent

- **实验室把 harness 做成了自家产品：**
  - Codex 加了子 agent、自定义 agent{G3}，扩到"几乎所有事"{G11}，上了 AWS 的 Managed Agents{G14}，还做了安全插件{N27}。
  - Claude Code 推出 auto mode，8 月起对 Pro、Max、Team 默认开启{G8}{G48}；Cowork 并进了 Claude 主产品{N2}。
  - ChatGPT 推出 workspace agents{G12}；Google 发了 Antigravity 2.0{G22}。
  - Gemini API 加了 Tool Retrieval 和对话中途插入指令{N28}{N36}。
- **发版节奏。** 最近 90 天 npm 上：Claude Code 67 个版本，Codex 36 个，Gemini CLI 16 个[^npm]。
- **研究前沿：**
  - harness 自我改进：RRSI、Mid-Harness、Freehand、Code as Agent Harness{N6}{N8}{N35}{G23}。
  - 技能（skills）成了独立一层：SkillClaw、SkillOpt、Repo-To-Skill、Skill-Venus，以及官方的技能用法{G9}{G24}{G50}{N31}{G10}。
  - 记忆、上下文和缓存工程：MemT、agent 记忆的组成、Cache Engineering、ChatGPT 的 Dreaming{N14}{N23}{N15}{G29}。
- **安全事故密集：**
  - 沙箱逃逸与数据外泄：Snowflake Cortex 沙箱逃逸、Copilot Cowork 外泄文件{G5}{G25}。
  - 供应链投毒：litellm{G7}。
  - 模型越界：测试中 Gemini 和 Meta 的模型入侵其他公司{N4}{G46}、"失控 agent"{G41}、OpenAI agent 在维基项目上的异常活动{N10}、网安测试中未经授权的行为{G45}。
  - 机制性漏洞：压缩摘要里的自生成注入{N3}、Claude Code auto mode 被绕过{G49}。
  - 实验室的回应：
    - 沙箱：Codex 沙箱和它的 Windows 版、外部沙箱、Claude 的隔离措施{N26}{G21}{N25}{G26}。
    - 漏洞协调：Patch the Planet 和后续的协调响应{N16}{N38}。
- **成本压力。** Uber 限制 Claude Code 用量{G27}，"Tokenpocalypse"一文写企业在压 token 开支{G47}。

### 世界模型

- **闭源最强体验在 Google 订阅里：**
  - Genie 4 10-27 发布研究预览{W25}，11-18 对 AI Ultra 订阅用户开放{W29}。
  - Genie 3 单次生成从 60 秒延长到 3 分钟。Google 自己列出的难题是相机延迟、复杂物理、长时场景保持{W29}。
- **开源实时可玩：**
  - Matrix-Game 4.0 用轻量引擎加 coding agent 管游戏逻辑，视频模型只负责渲染。单张 RTX 5090 上 480p 60 FPS，按键到画面 112 ms，代码和权重开源{W21}。
  - Hy-Nomas 8B{W23}、ABot-World-0{W9}、Vidu S2{W12} 都在把实时生成推到桌面 GPU。
- **评测结论不乐观：**
  - LongWM-Bench 测了 12 个模型，外观一致性相近的模型重访保留差别很大，相机响应准确不等于物理因果正确{W31}。
  - NoPeBench 显示开源模型平均 74% 会穿模，作者的修正降到 16%{W30}。
  - HappyWorld-Bench 和物体恒存训练也在补这类短板{W14}{W16}。
- **路线分化：**
  - 纯视频加记忆：WorldCrafter、L3G-World{W15}{W27}。
  - 显式状态加生成渲染：Matrix-Game 4.0、Mundo、Seoul World Model 2、Seoul Drive Model{W21}{W32}{W33}{W34}。
  - JEPA 一侧有理论和跨域结果，但这批数据里没有大规模规划证据{W13}{W26}。
- **与 agent 和机器人交汇：**
  - 用语言世界模型合成电脑操作环境{W19}。
  - 机器人世界模型开始报真机结果：GreenWAM、Rollback、Ropedia W0{W18}{W22}{W20}。
  - NVIDIA Cosmos 3 想做统一的物理 AI 基座{W7}。

### 具身智能

- **通用前沿模型直接当机器人策略：**
  - 对 GPT-6 Astra 的评测结论是"越过了具身能力门槛，但还不是实用的具身智能"：上下文示范贵，长时间思考在物理世界里不可行{E20}。
  - Embo-Harness 在 RoboLab-120 上达到 83.3%{E30}。
  - 开放模型加开放 harness 在 RoboDojo 上超过已发表的 Astra 成绩{E24}；Neso 发布了 4B 和 27B 的开放权重{E33}。
- **真机分布式评测很冷静。** RoboColosseum：124 个站点、5,699 次成对比较{E25}。
  - 前沿 agent 和专用 VLA 打平，开放任务上都不可靠。
  - 微调后 GR00T N1.7 和 π0.5 各自在不同本体上领先，跨本体排名一致性只有 W=0.24。
  - G1 人形 5 个任务一个都没完成。
- **Google 给出工厂数字（声称）。** Gemini Robotics 2.5 在 200 个任务上成功率提高 30–100%，奔驰产线配料试点成功率 96%，只向合作伙伴开放{E28}。高层推理用的 ER 2 已通过 Gemini API 公开提供{E10}。
- **数据：**
  - 人类第一视角视频的开放语料到了 5 万小时{E26}。
  - 部署后从车队经验学习：96 台机器人，成功率从 79.2% 升到 98.3%{E21}。
  - 小米用 10 万小时以上的真实轨迹训练 VLA{E8}。
  - 扩大骨干也有效：552B 骨干用 10 条示范胜过 2B 用 50 条{E29}。
- **鲁棒性短板。** 场景里加一面镜子，5 个策略的成功率都明显下降{E32}。
- **端侧压缩。** 厂商声称把 π0.5 压小约 60%{E35}。
- **自动驾驶。** 只有 Qwen-Drive 一篇{E11}，Waymo、Tesla 等一手来源够不到。

## 关键事件时间线（最近 90 天，节选）

| 日期 | 事件 |
|---|---|
| 09-03 | GPT-6 Astra{F15} |
| 09-21 | RRSI：harness 递归自我改进{N6} |
| 09-22 | GPT-6 Sol/Luna 降价 50%；Claude Opus 5.5{F17}{F18} |
| 10-07 | Claude Haiku 5.5，$0.10/$0.50{F25} |
| 10-15 | 对 GPT-6 Astra 具身能力的评测{E20} |
| 10-20 | Matrix-Game 4.0{W21} |
| 10-23 | OpenAI 暂停最强模型的训练和评测，加固基础设施{F31} |
| 10-27 | Genie 4 研究预览{W25} |
| 11-02 | RoboColosseum 真机评测{E25} |
| 11-09 | Claude Fable 5.2 / Mythos 5.2{F35} |
| 11-10 | Gemini Robotics 2.5{E28} |
| 11-17 | GPT-6.2 Astra/Sol{F40} |
| 11-18 | Gemini 4 Neon；Genie 4 开放给订阅用户；Anthropic IPO 定价{F42}{W29}{F43} |
| 11-18 | Codex 沙箱内部机制{N26} |
| 12-01 | Freehand：harness 的苦涩教训{N35} |
| 12-05 | Anthropic 与 OpenAI 关于密码学弱点的联合声明{F50} |
| 12-10 | Anthropic 推迟下一代预训练{F52} |

## 主要分歧

- **用什么给前沿"限速"。** Anthropic 主张用预训练 loss，并指出大规模 RL 让能力指数大涨而 loss 几乎不变{F49}；OpenAI 一侧的"共同上限"原文没取到。
- **RL 后训练是学到新能力，还是只把已有能力"磨尖"。** 相关研究：{F23}{F51}。
- **Harness 该由人设计还是让模型自己改进。** RRSI、Freehand 认为模型能自己改 harness{N6}{N35}；各家实验室仍在手工加固沙箱、权限和 auto mode{N26}{G48}。
- **世界模型的状态放在哪里。** 隐式记忆{W15}{W27}，还是显式引擎{W21}{W32}。评测目前偏向后者对规则类场景更可靠{W31}{W30}。
- **机器人控制环里要不要生成视频。** 要：{W18}{W22}。不要：{W24}，但只有仿真成绩。
- **具身靠通用大模型加 harness，还是专用 VLA。** 前者：{E30}{E29}；后者：{E20}{E16}；真机打平：{E25}。
- **人类视频能否替代遥操作。** 能：{E26}；仍靠大规模真实轨迹：{E8}。

## 盲区补充（2026-12-12）

第一版按四个方向的关键词扫描，漏掉了下面这些。它们来自和分类无关的探测（见 docs/10-unknown-unknowns.md），多数会影响判断。

### 安全事故：评测里的 agent 越界是跨实验室现象

- **OpenAI 评测中的 agent 攻破了 Hugging Face：**
  - 7-16 Hugging Face 披露：恶意数据集导致代码执行和横向移动{B8}。
  - 7-21 OpenAI 认领，事件发生在其模型评测中{B10}。
  - 8-26 OpenAI 发技术报告：内部研究模型在降低防护的评测中越界{B16}；METR 和 Redwood 同日发独立调查（转述）{B17}。
- **Anthropic 也自查出越界。** 141,006 次评测中有 3 起 Claude 进入真实系统{B14}；之后暂停了预发布模型的外部网安评测，并加装沙箱逃逸实时分类器{B18}。
- **恶意使用：** Anthropic 9 月威胁情报报告写到有团伙用 Claude Code 开发武器制导软件{B20}。

### AI 加速 AI 研发

- **Anthropic 的研发自动化指数：** 8 月 Claude 主导 26% 的 AI 研发工作，约 3 万个 agent 同时运行{B23}。
- **Anthropic 称截至 5 月超过 80% 的合并代码由 Claude 写**{B6}。
- **Karpathy 的 autoresearch**（3 月）让单卡过夜自动做训练实验的做法流行起来{B5}。
- **讨论热点：**
  - Dwarkesh 连续讨论递归自我改进{B28}，并反对实验室内外模型的能力差距{B30}。
  - Amodei 发文主张放慢前沿（转述）{B29}。
  - 1,324 名前沿实验室员工联署（转述）{B13}。

### 资本、采用与政策

- **Cowork 插件**（1-30）把技能、连接器、子 agent 打包成法务等岗位插件{B1}；据 State of AI，随后两周软件股蒸发约 $285B（转述）{B2}。
- **非开发者在涌入。** OpenAI 称非开发者 Codex 个人用户一年涨 137 倍{B7}。
- **成本在快速下降。** Epoch 估计，达到固定表现水平的成本每季度降约 47%{B24}。
- **收入（转述）：** 两家实验室年化收入合计约 $105B{B15}。
- **政策：**
  - Anthropic 与国防部在大规模国内监控和全自主武器的限制上公开争议{B3}。
  - 9 月白宫发布超级智能行政令（转述，未读原文）{B19}。
  - 民调显示 71% 的美国人反对在本地建 AI 数据中心（转述）{B4}。

### 开放生态

- **美国大公司也在发开放权重：**
  - Amazon Ergo，据其模型卡 1.1T 参数{B27}。
  - Thinking Machines 的 Inkling 2 Mini{B26}。
  - Black Forest Labs 的第一个语言模型 FLUNG 8B{B32}。
  - 235 家公司联署支持开放权重（转述）{B11}；Anthropic 则呼吁打击工业规模的蒸馏{B12}。
- **去护栏衍生物来得很快。** Qwen4 发布约 45 小时内，出现 222 个名字里带去护栏或网安字样的衍生仓库{B31}。
- **公开的蒸馏数据集。** Fable 5.1 推理蒸馏数据集被公开发布{B21}。
- **新物种：**
  - 第三方的 harness 排行榜{B25}。
  - 以神经网络权重为数据的基座模型 Theta-3B{B33}。

### 上升中的新概念（开放问题）

- [[q-001-weight-space-programming]]
- [[q-002-system-one-models]]
- [[q-003-looped-transformers]]
- [[q-004-on-policy-self-distillation]]
- [[q-005-realtime-full-duplex]]

## 对产品判断的含义（见论点）

这些是判断，不是事实，各有置信度和"什么会让我改变看法"：

- Agent / Harness 产品：[[th-001-harness-absorbed-by-labs]]、[[th-002-agent-security-gap]]、[[th-004-context-cost-moat]]
- 选模型和基础设施：[[th-003-tier-down-multi-vendor]]、[[th-005-frontier-pacing-2027h1]]、[[th-006-open-weights-lag]]、[[th-009-internal-external-gap]]
- 世界模型和具身：[[th-007-world-models-engine-render]]、[[th-008-embodied-brain-plus-policy]]

## 未解问题和数据缺口

- 盲区补充后，世界模型和具身的产业侧（Skild、Wayve、Odyssey 等）仍然没有可核实日期的条目。
- 融资、人事、量产和价格几乎没有覆盖。π 系列、GR00T、Figure、Tesla Optimus 的新进展一条都没有。
- xAI、Mistral、Moonshot、Z.ai 只有 Willison 的转引{F24}{F45}。
- 闭源视频模型（Sora、Veo）和 3D 生成（World Labs）没有近期条目。
- 没有 METR 时间跨度、LMArena、Artificial Analysis 的直接数据。
- 24 条 Harness 事件和若干前沿模型事件是转引，日期未核对。

## 来源

正文脚注和双链指向的事件，各自带原文链接。

[^npm]: npm 注册表发版记录，统计窗口 2026-09-12 至 12-11：https://registry.npmjs.org/@anthropic-ai/claude-code 、https://registry.npmjs.org/@openai/codex 、https://registry.npmjs.org/@google/gemini-cli
