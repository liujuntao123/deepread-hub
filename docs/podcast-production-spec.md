# 深度领读集 · 单人双声线播客音频生产规范文档

> 本规范用于指导各书目单人整书深读播客的演播稿创作、男声/女声双版本语音合成与母带质检，确保每一期成品在内容忠实度、听觉自洽性与真人节奏听感上保持稳定一致的水准。

---

## 1. 内容取材与文本自洽规范

### 1.1 底本取材与边界分工

每期整书播客均以目标书目的三份结构化领读底本为幕后依据，忠实传递全书论证脉络与实证细节：

1. **主骨架取材**：以《论证地图》的“起点现场 → 递进追问 → 终点闭环 → 边界对照”作为全集七幕叙事轴线，保持节点之间的因果承转。
2. **章节实证补齐**：结合《洞见概览》吸纳原书序言/前言与各核心章节的关键命题、历史人物、年份与实证数据。
3. **核心金句嵌入**：提取《Key20》收录的高辨识度原典原话，在论证落点处完整念出，并配合明显降速与长留白突出分量。
4. **认识论边界分工**：将“作者明确划定的界线”“书内保留标注的推测”与“当代读者的延伸回看”自然融入讲述者的审慎转折与自问自答，明确区分作者原意与读者引申。

### 1.2 独立闭合语境规范

1. **独立听觉闭合**：演播稿面向纯听觉接收场景构建完整自足的语义体系，所有核心概念、人物身份、史料语境与逻辑转折均在口播内部直接交代闭环。
2. **案例骨架完整**：面向未读过原书的听众讲述，凡进入演播稿的案例、实验、典故或数据对照，均交代清楚情境前提、关键细节与因果落点；在单集时长约束下，优先讲透最具穿透力的核心现场，舍弃只能一笔带过的次要例证。
3. **底本化入原典叙事**：结构化底本仅作幕后取材依据，在正式口播正文中完全转化为原著书名、具体章节与现场案例的自然表达，严禁出现网页栏目名、编号索引或平台提示词。
4. **电影纪录片叙事文体与开场钩子**：
   - 采用单人主讲视角直接面向听众（“你”“咱们”）娓娓道来，借历史现场切入、自然设问、提前替听众反驳与节奏顿挫推进思辨，避免机械问答或夸张自媒体腔。
   - **黄金 30 秒开场结构**：前 3 秒给出简洁定位语（如「二十分钟/三十分钟听完一本书，今天我们听《书名》」），紧接抛出一句反常识设问或“先排他、再反转”的强冲突悬念，并善用生活化体感换算（如把字数折算成高考作文、把时长折算成连续看完几部电影）拉近听众感知。
   - **顶部导航友好幕名**：全书 7 幕的 `acts[].title` 统一凝练为 **4 字精炼短标题**（如 `两种预言`、`媒介隐喻`、`思维之火`、`物理巅峰`），确保视频顶部全局章节导航栏对称清晰且自带悬念张力。

---

## 2. 单人双声线定位与节拍级节奏控制

### 2.1 男声 / 女声双声线标准配置

同一份单人精读演播稿支持按需合成**男声版**与**女声版**两套成品供听众选择，所有声线参数统一维护于 `content/podcast/voices.ts` 的 `CANONICAL_SOLO_VOICES`：

| 版本 | 主播名 | 声线气质与适用风格 | Fish Audio `s3-pro-free` 配置 | Edge TTS 配置 |
| --- | --- | --- | --- | --- |
| **男声版（`male`）** | 林舟 | 温厚清醒、思辨推进感强，适合媒介批评、科学史与宏大议题 | `ec48458814e3409196c795a3a6b32201`（*主讲男声* · `fishRateOffset: -2` · `temperature: 0.82` · `top_p: 0.8`） | `zh-CN-YunjianNeural`（`+2Hz`） |
| **女声版（`female`）** | 苏晴 | 温润清亮、细腻从容，适合人文社科、生活田野与深度反思 | `048222d36be842f199ec8ac71993dce4`（*金* · `fishRateOffset: +2` · `temperature: 0.82` · `top_p: 0.8`） | `zh-CN-XiaoxiaoNeural`（`+0Hz`） |

> 两条声线均**不叠加全局强制高昂基调前缀**，以自然沉稳的日常说话底色承接全篇，确保重音、疑问、轻笑与轻声收束之间具备真实的高低起伏与能量反差。

### 2.2 节拍级（Beat-Level）节奏、语速与停顿规范

演播稿以 `SoloPodcastEpisode → SoloPodcastSegment → SoloBeat[]` 三层结构编排，将节奏控制细化到**单句级节拍**：

1. **短节拍切分**：每个 `SoloBeat` 承载 1 个完整意群或单句，净汉字长度严格控制在 **85 字以内**（理想区间 `20–65 字`），确保几乎每句之间都能独立调节语速、重音与停顿。
2. **七类表达角色与语速波浪**：相邻节拍主动形成快慢与轻重交替，避免连续匀速念稿：
   - `narrative`（叙事铺陈）：`+2% ~ +7%`，明快推进场景与细节列举；
   - `question`（设问扬起）：`+1% ~ +5%`，句末留足 `500–680ms` 思考空隙；
   - `aside`（轻松旁白/反讽）：`+0% ~ +5%`，可配合 `[cue:chuckle]` 增强轻盈感；
   - `pivot`（转折刹车）：`-1% ~ -7%`，在“可结果”“不过”等转折处明显降速；
   - `emphasis`（重音落点）：`-3% ~ -8%`，配合 `[cue:emphasis]` 突出核心判断；
   - `reflection`（沉静留白）：`-3% ~ -6%`，压低能量与温度，预留 `620–800ms` 余韵；
   - `quote`（原典精引）：`-6% ~ -11%`，降速清晰吐字，句末配置 `720–980ms` 落点停顿。
3. **高频分层句间停顿（`pauseAfterMs`）**：
   - 紧接列举 / 快速承接：`220–320ms`
   - 常规句间自然换气：`340–480ms`
   - 设问留白 / 转折前蓄力：`500–680ms`
   - 核心判断 / 原典金句回响：`720–980ms`
   - 幕间转场（Act 切换）：`1300–1450ms`
4. **中文口播自然化与纯中文表达**：拆开多层前置长定语，用符合中文说话习惯的短句表达深层逻辑；优先使用自然生活词，学术英文概念一律译为中文口播（允许极短机构缩写如 `KMBC`），杜绝冗长中英混读破坏 TTS 韵律。

---

## 3. 内联停顿与表现标签语法规范

单节拍文本支持结构化内联标记，由 `content/podcast/soloScript.ts` 解析并分别适配 Fish Audio `s3-pro-free` 与 Edge TTS：

### 3.1 句内停顿标记

| 演播稿内联标记 | 适用场景 | Fish Audio `s3-pro-free` 映射 | Edge TTS 映射 |
| --- | --- | --- | --- |
| `[pause:short]` | 句内微气口、关键词前顿挫 | 保留为内联 `[short pause]` 交由模型自然换气 | 切片后 `ffmpeg` 插入 `350ms` 静音 |
| `[pause:medium]` | 句内较强逻辑切分 | 切片后 `ffmpeg` 插入 `650ms` 确定性静音 | 切片后 `ffmpeg` 插入 `650ms` 确定性静音 |
| `[pause:long]` | 罕见超长段落停顿 | 切片后 `ffmpeg` 插入 `1000ms` 确定性静音 | 切片后 `ffmpeg` 插入 `1000ms` 确定性静音 |

### 3.2 Fish Audio 情感、重音与副语言标签（`[cue:*]`）

| 类别 | 演播稿标记 | Fish Audio 映射 | 适用演播场景 |
| --- | --- | --- | --- |
| **情绪状态** | `[cue:excited]` / `[cue:curious]` / `[cue:confident]` / `[cue:surprised]` / `[cue:serious]` / `[cue:calm]` / `[cue:thoughtful]` / `[cue:empathetic]` / `[cue:frustrated]` | 同名方括号标签 | 真实情绪转折、发问、严肃警示与理性澄清 |
| **声音控制** | `[cue:emphasis]` / `[cue:whisper]` / `[cue:soft]` / `[cue:pitch-up]` | `[emphasis]` / `[whisper]` / `[soft]` / `[pitch up]` | 关键命题重音、贴耳点破、轻柔尾声与悬念扬起 |
| **副语言** | `[cue:chuckle]` / `[cue:laugh]` / `[cue:sigh]` / `[cue:inhale]` / `[cue:tsk]` | `[chuckle]` / `[laughing]` / `[sigh]` / `[inhale]` / `[tsk]` | 反讽轻笑、无力轻叹、重磅论断前吸气起势 |

---

## 4. 语音合成、声学修剪与母带标准

### 4.1 主力引擎：Fish Audio `s3-pro-free`

- **接口端点**：`POST https://api.fish.audio/v1/tts`
- **鉴权与模型头**：`Authorization: Bearer $FISH_API_KEY`、`model: s3-pro-free`
- **逐节拍采样参数**：支持每个节拍独立传入 `prosody.speed`（由 `beat.ratePercent + host.fishRateOffset` 换算并限幅在 `0.75–1.25`）与 `temperature`（叙事/反讽 `0.82–0.86`，金句/严肃判断 `0.73–0.78`）。
- **切片缓存与重试**：单节拍内置最多 4 次指数退避重试与 4 并发受控调度；按 `sha256(version + provider + model + voice + rate + temperature + topP + text)` 缓存至本地 `.cache/podcast/solo/`（`.gitignore`），修改单句后仅重录变更节拍。

### 4.2 备用引擎：Edge TTS

- 通过 `msedge-tts` 免密钥合成 `24kHz / 96kbps / mono` 切片，自动剥离 `[cue:*]` 标签并按 `pauseAfterMs` 插入确定性静音，便于无 API Key 环境离线验收节奏结构。

### 4.3 声学剪辑与广播级母带（`ffmpeg` / `ffprobe`）

1. **保守边缘静音修剪与防咔哒声微淡入淡出**：每个语音切片统一解码为 `24000Hz / 单声道 / pcm_s16le` WAV，采用 `-50dB` 阈值去除随机多余头尾空白（保留 `30ms` 前缓冲与 `45ms` 后缓冲，并加 `10ms` 淡入淡出），确保标定的 `pauseAfterMs` 精准兑现且不剪损轻柔气声。
2. **温和离群响度保护**：统计全片常规节拍 `mean_volume` 中位数；仅当单个节拍偏离中位数超过 `±2.2 dB`（低能量/耳语节拍允许至 `±3.5 dB` 并保留 `-2.2 dB` 轻声落差）时温和回调，兼顾听感平稳与真实强弱动态。
3. **全片母带响度标准化**：拼接后执行 `-af "loudnorm=I=-16:TP=-1.5:LRA=11"`，输出 `128kbps / 24kHz / mono` MP3，原子落盘至 `artifacts/<slug>/podcast/` 并同步生成精确到节拍级的 `*.timings.json`。

### 4.4 非破坏性动态声景混音（`podcast:mix`）

在保留纯净干声母带与 `*.timings.json` 时间轴零漂移的前提下，支持通过独立 FFmpeg 混音引擎（`pipelines/podcast/mix-bgm.ts`）叠加免版税纯器乐动态声景，产出 `*-bgm.mp3`（本地保留）：

1. **声景编排模式**：
   - **`broadcast`（广播级呼吸声景，默认）**：读取演播稿与 `*.timings.json` 自动定位三层音乐进出——片头铺底（`0s` 起托住首段开场后平滑长淡出）、全部幕间换幕过门（每逢 `actId` 切换自动插入 `10.5s` 极简器乐桥段并轮换乐句偏移避免重复）、终章余韵收尾（末段悄然渐入，主讲收尾后延展 `4.2s` 柔和淡出）。
   - **`underscore`（极简微铺底）**：在三层声景基础上叠加极低密度循环器乐底色，适合伴随式收听。
2. **广播级混音链**：
   - 单声道干声采用等幅双声道映射（`pan=stereo|c0=c0|c1=c0`）保证人声响度无衰减；
   - BGM 总线先做人声清晰度频段 EQ 挖坑（高通 `95Hz`、`1.4kHz` `-3.5dB`、`2.8kHz` `-3.0dB`、低通 `9.5kHz`），再由干声驱动 `sidechaincompress` 侧链自动闪避（开口瞬时退让、句间停顿与结尾自然上浮），终混经透明峰值限幅保护输出 `192kbps / 44.1kHz / stereo` MP3。
3. **本地器乐曲库**：按风格目录存放于 `artifacts/bgm/<profile>/{intro,transition,outro}.mp3`（如 `editorial-piano`），统一使用 CC0 / Public Domain 无鼓点纯器乐并由 `.gitignore` 严格隔离于 Git 之外。

---

## 5. 产物命名、CLI 命令与发布质检

### 5.1 固定落盘约定

- `artifacts/<slug>/podcast/solo-script.md`（入 Git）：带角色、语速、停顿与出处锚点的可读演播稿
- `artifacts/<slug>/podcast/solo-male-fish.{mp3,timings.json}`：男声版成品（`.timings.json` 入 Git，`.mp3` 仅本地）
- `artifacts/<slug>/podcast/solo-female-fish.{mp3,timings.json}`：女声版成品（`.timings.json` 入 Git，`.mp3` 仅本地）
- `artifacts/<slug>/podcast/solo-fish.{mp3,timings.json}`：单声线默认成品命名（与指定 `--voice default` 对应）

```bash
# 导出所有书目的可读演播稿（含 solo-script.md）
npm run podcast:export -- --book <book-slug>

# 为同一书目同时合成男声版与女声版（Fish Audio s3-pro-free）
npm run podcast:solo -- --book <book-slug> --voice both --provider fish

# 单独合成男声版或女声版
npm run podcast:solo -- --book <book-slug> --voice male --provider fish
npm run podcast:solo -- --book <book-slug> --voice female --provider fish

# 基于干声与节拍时间戳执行非破坏性动态声景混音（输出 solo-fish-bgm.mp3）
npm run podcast:mix -- --book <book-slug> --mode broadcast --profile editorial-piano
```

### 5.2 交付前必检项

1. **单测与类型全绿**：`npm run lint && npm test` 全部通过（覆盖全书章节推导、节拍 <= 85 字、宽语速动态区间、停顿均值、无外部页面泄漏、无陈词滥调与长英文混读）。
2. **音频异常零容忍**：核查 `*.timings.json` 中每个节拍的语速区间（正常 `2.0–9.5 字/秒`、单拍时长 `>= 0.6s`），确保无截断、无模型幻觉拖尾，且成片 `mean_volume` 处于 `-18 dB ~ -15 dB`、`max_volume <= -1.0 dB`。
3. **边界与 Git 洁净**：运行 `npm run audit && npm run build`，确认公开 Web 站零耦合且 `git status` 不包含 `.mp3`、`.wav`、`.mp4`、`artifacts/sources/` 或 `.cache/`。
