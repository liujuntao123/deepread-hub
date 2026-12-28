---
name: produce-podcast-script
description: >-
  Use this skill when writing, editing, validating, or exporting a solo-host
  deep-reading podcast episode script (Artifact 2) with fine-grained beat-level
  rhythm, speed, emphasis, and pause choreography in deepread-hub.
---

# 产物 2：单人精细节拍播客演播稿制作流程

用于基于原书全文与产物 1（深度领读）为指定书目编写 7 幕完整单人深读播客演播稿（支持男声版林舟 / 女声版苏晴双声线合成），经多轮内容质量审核打磨后导出可读 Markdown 至本地产物目录。

## 前置规范
创作前必须先阅读 [podcast-production-spec.md](../../../docs/podcast-production-spec.md)（重点核对第 1–3 节：原著与底本双对照取材、文案内容质量强制复审与多轮迭代门禁、独立闭合语境与案例完整骨架、男/女双声线定位、节拍级微变速、分层停顿与 `[cue:*]` 表现标签）。

## 标准步骤

1. **原著与底本双对照取材**
   - 同时读取 `content/reading/books/<book>.ts` 与原书全文 `artifacts/sources/<book>.md` 的目录及关键章节，完整覆盖全书论证主轴、前言/序言与各核心章节的底层机制、核心概念辨析、Key20 原典金句及认识论边界，避免二次压缩造成学理失血。
   - **独立闭合与机制优先要求**：口播正文面向未读原书的纯听觉听众，严禁出现 `Key20`、`论证地图`、`洞见概览`、`深度领读集`、`页面里` 等外部网页/索引泄漏词；凡进入口播的案例、实验与典故，均需交代情境前提、关键细节与因果落点，优先把篇幅留给原书核心原理与推导过程，杜绝浅层事例串烧。

2. **编写单人节拍演播稿 TS 模块**
   - 参照 [soloTypes.ts](../../../content/podcast/soloTypes.ts) 与标准样本 [amusingSolo.ts](../../../content/podcast/soloEpisodes/amusingSolo.ts)、[xiangtuSolo.ts](../../../content/podcast/soloEpisodes/xiangtuSolo.ts)、[surfacesSolo.ts](../../../content/podcast/soloEpisodes/surfacesSolo.ts)，编写 `content/podcast/soloEpisodes/<camelCaseSlug>Solo.ts`：
     - 固定 7 幕结构（`act-1` ~ `act-7`），每幕 `title` 凝练为 **4 字精炼短标题** 以适配视频顶部全局章节导航栏；全篇净字数控制在 `3500–8500` 字，按原书体量与思想密度合理分配七幕篇幅（常规著作 `5800–7200` 字，大部头或机制密集型著作充分用足 `7200–8450` 字讲透核心内容）。
     - **纪录片开场 30 秒钩子**：前 3 秒清晰定调，紧接以反常识设问、先排他再反转或具象历史现场切入，并在正文中善用生活化体感换算与提前回应反驳强化思想张力。
     - 默认声线通过 [voices.ts](../../../content/podcast/voices.ts) 的 `createSoloHost('male' | 'female', ...)` 生成（统一绑定 Fish Audio `s3-pro-free` 男声林舟与女声苏晴参数，后续合成支持 `--voice male|female|both` 自由输出双版本）。
     - **单句级精细拆分**：每个 `SoloBeat` 控制在 `<= 85` 净汉字（理想 `20–68` 字），全篇不少于 `80` 个节拍（典型 `135–190` 拍），确保几乎每句均可独立控制语速、重音与停顿。
     - **真实人声节奏波浪**：全篇语速动态跨度至少 `12%`、不少于 `8` 档语速级别（叙事铺陈 `+2% ~ +7%`，设问扬起 `+1% ~ +5%`，转折刹车 `-1% ~ -7%`，原典精引 `-6% ~ -11%`）；相邻节拍主动形成快慢与轻重交替。
     - **高频分层句间停顿**：句末 `pauseAfterMs` 均值控制在 `380–780ms`（紧接 `220–320ms`、常规换气 `340–480ms`、设问转折 `500–680ms`、金句回响 `720–980ms`、幕间转场 `1300–1450ms`）。
     - **克制点缀 `[cue:*]` 标签**：在真实情绪转折、重音落脚、反讽轻笑和尾声收束处点缀 `[cue:emphasis]`、`[cue:curious]`、`[cue:serious]`、`[cue:thoughtful]`、`[cue:chuckle]`、`[cue:sigh]`、`[cue:soft]`、`[cue:whisper]` 等合法标签，同时保留大量自然底色句以形成轻重反差。

3. **内容质量强制复审与多轮迭代打磨（必做门禁）**
   - 严禁初稿直接进入语音合成与视频制作，必须在定稿前执行至少两轮独立复审并实质性修改：
     1. **第一轮 · 原著逐章查漏与深度审计**：按章统计演播稿篇幅并与原书目录、全部小节及产物 1 逐项比对，排查以下问题并立即修订补强：
        - 核心概念辨析、关键机制推演或重要学术对手交锋遗漏；
        - 长章或结语被过度压缩成“段子快剪 + 结论标签”，缺少从事例到原理的因果推导；
        - 若核查发现上游产物 1 亦存在机制缺口，先反哺补强 `content/reading/books/<book>.ts` 与 `metas.ts`，再重构演播稿，保证全链路源头一致。
     2. **第二轮 · 纯听觉闭环与中文自然口播精修**：先导出 `solo-script.md`，以未读原书的纯听觉听众视角逐幕逐拍默读：
        - 确认每处案例因果骨架自足、抽象推理无需依赖画面或黑板即可听懂，拆分过密信息句；
        - 保持单人面对面克制叙事（以“你”“咱们”自然连接），不在事实与原典前堆叠评价形容词与情绪预告，逐拍核查过渡语、量词、动宾与比喻搭配，不生造缩略词或陌生表达；
        - 学术英文概念一律译为中文口播（允许极短机构缩写如 `KMBC`），避免长英文单词破坏中文 TTS 韵律。
     3. **定稿锁定**：确认内容零重点遗漏、节奏起伏自然后再锁定文本，严禁未定稿即触发下游音频重录或视频渲染。

4. **注册并导出本地可读稿**
   - 在 [soloRegistry.ts](../../../content/podcast/soloRegistry.ts) 中导出并加入 `SOLO_PODCAST_EPISODES`。
   - 运行导出命令同步生成 `artifacts/<book-slug>/podcast/solo-script.md`：
     ```bash
     npm run podcast:export -- --book <book-slug>
     ```

5. **自动覆盖率、节奏分布与验收校验**
   - [soloScript.test.ts](../../../content/podcast/soloScript.test.ts) 自动校验全书章节覆盖率、节拍数与单拍长度（`<= 85` 字）、语速跨度与档位数、停顿均值、`[cue:*]` 合法性、独立闭合语境及自然口播风格。
   - 执行验收：
     ```bash
     npm run lint && npm test
     ```
