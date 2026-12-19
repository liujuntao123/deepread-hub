# 产物 4：自动化播客视频设计方案（电影纪录片切片叙事 + 句中锚点 + 动态剪辑语法）

> 本方案以「**35mm 电影纪录片高密度切片分镜（GPT Image 2.5） + 句中关键词锚点 + 四档动态剪辑语法 + 顶部全局 7 幕透明导航栏 + 电影短字幕 + 动态声景封装**」作为主力视觉听书生产架构，将产物 1~3 自动化合成为兼具影院叙事张力与思想深度的 1080p 成片。同时保留混合架构图模式（`hybrid-ppt`）作为数据/结构专题的备选方案。

---

## 1. 核心架构：电影纪录片 4 阶段极速流水线

视频时间轴直接由产物 3 产出的节拍级时间戳（`solo-{male,female}-fish.timings.json` 或 `solo-fish.timings.json`）驱动，并支持基于字位比例的句中关键词锚点切镜，使每一处视觉转场与口播重音精确同频：

```mermaid
flowchart LR
    A["产物 1+2+3<br/>领读 + 纪录片演播稿 + beatTimings + BGM混音"] --> B["Stage 4A: 切片导演卡与锚点编排<br/>solo[-voice][-variant]-storyboard.json (入 Git)"]
    B --> C["Stage 4B: 35mm 切片静帧生成 + 100% 逐帧验收<br/>video/frames/*.png + video:audit"]
    B --> D["Stage 4C: Remotion 仅出 7 张透明顶栏叠层<br/>.cache/video/<slug>/solo*/slides/cinema-nav-*.png"]
    C --> E["Stage 4D: 并行 FFmpeg 运镜 + 四档剪辑 + 电影字幕 + BGM封装<br/>video/solo[-voice][-variant]-final.mp4 (仅本地)"]
    D --> E
```

### 电影纪录片主力规范（`styleMode: 'cinema-documentary'`）

1. **高密度镜头切片与导演分镜卡（`DirectorShotCard`）**
   - 统一影调圣经定义于 `pipelines/video/styleBible.ts`（`CINEMATIC_DOCUMENTARY_STYLE_BIBLE`）：35mm Kodak Vision3 纪实胶片质感、自然光影与明暗反差、浅景深散景与真实时代器物肌理。
   - **切片节奏标准**：单个镜头平均保持 **11–18 秒**（3 分钟开篇样片 `--variant pilot` 编排 **15–16 镜**；整书长片按叙事段落推进），以「场景群组 + 景别交替」替代单张长镜头停留。
   - **四级景别结构化提示词（`shotCard`）**：每镜通过 `sceneAnchor`（共享时空与地理锚点）、`shotScale`（`establishing` 24mm 定场远景 / `medium` 50mm 叙事中景 / `closeup` 85mm 人物或情绪特写 / `insert` 100mm 器物微距）、`focalAction`（具体物理动作或定格瞬间）与 `moodLight`（色温光影情绪）自动合成画面提示词。
   - **视觉回扣（`reuseExistingFrame: true`）**：可在幕末或主题首尾呼应处复用既有已审核的高质量关键帧，并施加相反方向的运镜（如开篇 `zoom-in`、尾声 `zoom-out`），自动跳过重绘并强化电影结构闭环。
   - **严格零画内文字与史实着装纪律**：画面内严禁出现任何可读文字、招牌字母、涂鸦或 UI 边框；空镜与静物提示词必须显式约束无人物（`strictly no people, no humans`）；有人物出镜时必须符合口播所述的历史年代、地域文化、人物身份/性别与朴素得体着装，并避免无意绘制真实政要肖像；顶部 `10%` 与底部 `15%` 保持自然暗部余量。
2. **句中关键词锚点与四档动态剪辑语法**
   - **句中锚点（`startPhrase`）**：在对比翻转、概念落点或时空跃迁的同一节拍内，指定目标短语 `startPhrase`，管线自动按字位比例反算毫秒级切镜时刻并提前 `0.14s` 落刀，实现「说到即切到」的精准音画咬合；常规镜间则自动落于句间静默呼吸中点。
   - **四档剪辑转场（`transition`）**：
     - `'none'`（`0s` 硬切）：用于观点反转、冷暖时空对撞、反问点破与概念强对比。
     - `'quickfade'`（`0.18s` 微短溶）：用于同一时空内的多机位景别切换与器物插入镜。
     - `'fade'`（`0.72s` 胶片慢溶）：用于抒情过渡、金句沉思与首尾视觉回扣。
     - `'fadeblack'`（`0.76s` 跌黑呼吸）：用于跨年代历史闪回或核心章节切入前的节奏停顿。
   - **三档亚像素 Ken Burns 运镜（`motion` + `motionIntensity`）**：先以 `1.2x` 目标分辨率裁至标准 16:9（自动裁除边缘黑边）再做亚像素插值；支持 `zoom-in` / `zoom-out` / `pan-left` / `pan-right` / `static` 与 `subtle`（`4%`）/ `normal`（`6%`）/ `dramatic`（`9%`）三档力度，转场均精确衔接上一镜结束瞬间的取景位置。
3. **顶部全局 7 幕透明导航栏与电影短字幕**
   - **顶部导航栏（`PodcastVideo.tsx`）**：全片顶部常驻 `64px` 半透明暗黑磨砂条，等宽平分全书 7 幕。每幕 `acts[].title` 统一采用 **4 字精炼短标题**，当前幕亮白加粗并配琥珀金（`#F59E0B`）底条；底部叠压 `168px` 极淡渐变暗幕。顶栏与底幕仅渲染为 7 张静态透明 PNG 叠压在运镜画面之上。
   - **电影台词风短字幕（`subtitleStyle: 'cinema'`）**：基于 `beatTimings` 按语意虚词/连词边界切分为 **12–19 字**单行无标点短字幕（句中逗号/顿号转为空格），采用 `Noto Sans CJK SC Medium`（`44px` @ 1080p）配深炭黑描边与柔和投影，静默期自动隐藏。
   - **样片收束（`--variant pilot`）**：支持在不改动整书正式成片的前提下独立输出 3 分钟样片（`solo[-voice]-pilot-final.mp4`），尾声自动施加 `1.2s` 画面淡黑与 `2.2s` 音频平滑渐出。
4. **强制 100% 全镜音画一致性逐帧验收（`npm run video:audit`）**
   - 全部静帧生成完毕后，必须运行 `video:audit` 导出 4×4 全帧总览图（`sheet-*.png`）与逐镜口播及剪辑语法对照表（`manifest.md`）。
   - 对 **100% 全部镜头**逐一审看并核验：主体语义一致、无人物场景零乱入、时代地域与着装准确、无可读杂字；发现任何瑕疵必须修正提示词后通过 `--scenes pXX,pYY --force` 定向重刷并复验通过，方可进入成片合成。
   - 渲染完成后须再次运行 `video:audit` 核验全部切片的累计时间轴偏移（标准 `<= 0.25s`）。

---

## 2. 备选架构：混合知识架构图模式（`styleMode: 'hybrid-ppt'`）

当特定书目或专题需要高密度结构化图表拆解时，可切换 `styleMode: 'hybrid-ppt'` 与 `subtitleStyle: 'pill'`，调用 `pipelines/video/remotion/src/DiagramSlides.tsx` 提供的 9 类编辑风 HTML+SVG 模板配合底部圆角暗墨悬浮胶囊字幕输出静态切换视频。

---

## 3. 数据契约与三级增量缓存

- **分镜契约（`pipelines/video/types.ts`）**：
  - `VideoStoryboard`（`schemaVersion: '2.0'`）记录 `variant`、`audioSource`、`audioVoice`、`audioFile`、`timingsFile`、`styleMode`、`subtitleStyle`、`styleBible` 及节拍/句中锚点级 `scenes[]`。
- **三级增量缓存**：
  1. 切片静帧：按 `sha256(styleBible + imagePrompt)` 缓存于 `artifacts/<slug>/video/frames/`，标记 `reuseExistingFrame` 的回扣帧自动跳过生图。
  2. 透明顶栏/母版 PNG：按内容哈希缓存于 `.cache/video/<slug>/solo[-voice][-variant]/slides/`。
  3. 并行 FFmpeg 切片：按画面、运镜力度、转场语法与字幕内容哈希缓存于 `.cache/video/<slug>/solo[-voice][-variant]/slide-clips/`，改动单镜或单句字幕仅重渲对应片段。

---

## 4. 标准生产命令与 Git 同步边界

```bash
# 1. 构建单人切片分镜（整书或 --variant pilot 3 分钟样片；支持 --voice male|female）
npm run video:storyboard -- --book <book-slug> --source solo [--voice male|female] [--variant pilot] --provider fish

# 2. 并发生成 35mm 电影切片静帧（自动跳过已缓存帧与 reuseExistingFrame 回扣帧）
npm run video:image -- --book <book-slug> --source solo [--voice male|female] [--variant pilot] --size 1536x1024 --concurrency 4

# 3. 强制门禁：导出 100% 全帧总览图与逐镜口播/语法对照表并逐镜核验（瑕疵镜用 --scenes pXX --force 重刷）
npm run video:audit -- --book <book-slug> --source solo [--voice male|female] [--variant pilot]

# 4. 渲染 1080p 电影成片（加 --bgm 自动封装动态声景音轨，样片模式自动截断并淡出）
npm run video:render -- --book <book-slug> --source solo [--voice male|female] [--variant pilot] --bgm --workers 4

# 5. 成片后复检累计时间轴漂移（标准 <= 0.25s）
npm run video:audit -- --book <book-slug> --source solo [--voice male|female] [--variant pilot]
```

- **Git 同步边界**：`artifacts/<slug>/video/solo[-voice][-variant]-storyboard.json` 入 Git；`frames/*.png` 与 `*.mp4` 大体积媒体文件由 `.gitignore` 仅本地保留。
