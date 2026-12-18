# 产物 4：自动化播客视频设计方案（电影纪录片叙事视觉 + 顶部全局导航 + 动态声景封装）

> 本方案以「**35mm 电影纪录片级叙事画面（GPT Image 2.5） + 顶部全局 7 幕透明导航栏 + 亚像素缓推运镜 + 电影短字幕 + 动态声景混音**」作为主力视觉听书生产架构，将产物 1~3 自动化合成为兼具影院级沉浸感与思想深度的 1080p 完整成片。同时保留混合架构图模式（`hybrid-ppt`）作为数据/结构专题的备选方案。

---

## 1. 核心架构：电影纪录片 4 阶段极速流水线

视频时间轴直接由产物 3 产出的节拍级时间戳（`solo-{male,female}-fish.timings.json` 或 `solo-fish.timings.json`）驱动，每一处镜头切换与换幕均落于句间静默呼吸点上：

```mermaid
flowchart LR
    A["产物 1+2+3<br/>领读 + 纪录片演播稿 + beatTimings + BGM混音"] --> B["Stage 4A: 节拍级电影分镜编排<br/>solo[-voice]-storyboard.json (入 Git)"]
    B --> C["Stage 4B: 35mm 电影叙事静帧生成<br/>video/frames/cinema-XX.png (30–38 镜)"]
    B --> D["Stage 4C: Remotion 仅出 7 张透明顶栏叠层<br/>.cache/video/<slug>/solo*/slides/cinema-nav-*.png"]
    C --> E["Stage 4D: 并行 FFmpeg 亚像素运镜 + 叠化 + 电影短字幕 + BGM封装<br/>video/solo[-voice]-final.mp4 (仅本地)"]
    D --> E
```

### 电影纪录片主力规范（`styleMode: 'cinema-documentary'`）

1. **全屏无字电影叙事静帧（`CINEMATIC_DOCUMENTARY_STYLE_BIBLE`）**
   - 统一定义于 `pipelines/video/styleBible.ts`：暗暖胶片纪录片光影（35mm Kodak Vision3 质感、钨丝灯与明暗对比自然窗光、浅景深散景、丰富时代材质），每镜直指当前讲述的历史现场、人物神态或隐喻意象。
   - **严格零画内文字与人物着装纪律**：画面内严禁出现任何文字、标语、涂鸦线条、拼贴边框或 UI 元素；无人物环境或静物分镜必须显式约束零人物出现，有人物出镜时必须严格符合口播所述的历史时代、地理文化、人物身份/性别与朴素得体着装；顶部 `10%` 与底部 `15%` 保持自然暗部余量以衬托导航条与字幕。
   - 全片 20–26 分钟编排 **30–38 个电影分镜**（平均每镜 **35–48 秒**），与节拍起止索引（`startBeatIndex` / `endBeatIndex`）精准绑定。
   - **强制 100% 全镜音画一致性逐帧验收（`npm run video:audit`）**：全部静帧生成完毕后，必须运行 `video:audit` 导出全套 4×4 全帧总览图（`sheet-*.png`）与逐镜口播对照表（`manifest.md`），对 **100% 全部镜头**逐一核验画面主体、人物身份/性别、历史地域、场景契合度与零文字纪律（严禁仅抽检几张跳过）；发现任何偏题或乱入镜，须修正提示词并通过 `--scenes cXX,cYY --force` 定向重刷复检，全部通过后方可进入成片合成。
2. **顶部全局 7 幕透明导航栏（`PodcastVideo.tsx`）**
   - 全片顶部常驻 `64px` 半透明暗黑磨砂导航栏，等宽平分全书 7 幕，每幕采用 **4 字精炼短标题**（如 `两种预言 | 媒介隐喻 | 铅字年代 | 电报冲击 | 新闻宗教 | 政治课堂 | 屏幕时代`）。
   - 当前幕亮白加粗并配底部琥珀金（`#F59E0B`）光条，已过幕与未到幕保持柔和灰白层次；同时在底部叠加 `168px` 极淡渐变暗幕，保障亮部画面下的字幕对比度。
   - 顶栏与底幕作为 **7 张静态透明 PNG** 在 Stage 4D 直接叠压于运镜画面之上，既保证导航栏纹丝不动、又只需 7 秒完成 Stage 1 渲染。
3. **亚像素克制运镜与平滑叠化**
   - 每镜交替施加极克制的 Ken Burns 缓推/缓移运镜（`zoom-in` `1.00→1.06`、`zoom-out` `1.06→1.00`、`pan-right` / `pan-left` `1.065` 水平缓移），先以 `1.2x` 目标分辨率裁剪至标准 16:9（自动裁除生图边缘黑边）再做亚像素插值，丝滑无抖动。
   - 镜间默认施加 **`0.72s` 胶片平滑叠化（Cross-Dissolve）**，由上一镜结束瞬间的精确取景画面平滑淡出至当前运镜画面，消除跳帧感。
4. **电影台词风短气口无标点字幕（`subtitleStyle: 'cinema'`）**
   - 基于 `beatTimings` 按语意虚词/连词边界切分为 **12–19 字**短气口单行字幕，去除句末标点并将句中逗号/顿号转为空格分隔，杜绝跨词硬切。
   - 采用无底框高对比暖白字体（`Noto Sans CJK SC Medium`，`44px` @ 1080p）配深炭黑描边与柔和投影，贴合底部 `MarginV=46`，静默期自动隐藏。

---

## 2. 备选架构：混合知识架构图模式（`styleMode: 'hybrid-ppt'`）

当特定书目或专题需要高密度结构化拆解时，可切换 `styleMode: 'hybrid-ppt'` 与 `subtitleStyle: 'pill'`，调用 `pipelines/video/remotion/src/DiagramSlides.tsx` 提供的 9 类编辑风 HTML+SVG 图表模板（`diagram-comparison` / `diagram-flow` / `diagram-mindmap` / `diagram-matrix` / `diagram-timeline` / `diagram-data` / `diagram-split` / `diagram-visual` / `diagram-quote`）配合底部圆角暗墨悬浮胶囊字幕输出静态切换 PPT 视频。

---

## 3. 数据契约与增量缓存

- **分镜契约（`pipelines/video/types.ts`）**：
  - `VideoStoryboard`（`schemaVersion: '2.0'`）记录 `audioSource`、`audioVoice`、`audioFile`、`timingsFile`、`styleMode`、`subtitleStyle`、`styleBible` 及节拍级 `scenes[]`。
- **三级增量缓存**：
  1. 电影分镜静帧：按 `sha256(styleBible + imagePrompt)` 增量缓存于 `artifacts/<slug>/video/frames/`。
  2. 透明顶栏/母版 PNG：按内容哈希缓存于 `.cache/video/<slug>/solo[-voice]/slides/`。
  3. 并行 FFmpeg 切片：按画面、运镜、叠化与字幕内容哈希缓存于 `.cache/video/<slug>/solo[-voice]/slide-clips/`，改动单镜或单句字幕仅重渲对应片段。

---

## 4. 标准生产命令与 Git 同步边界

```bash
# 1. 构建单人节拍分镜（支持默认声线或显式指定 --voice male|female）
npm run video:storyboard -- --book <book-slug> --source solo --provider fish
npm run video:storyboard -- --book <book-slug> --source solo --voice female --provider fish

# 2. 并发生成全套 35mm 电影叙事分镜静帧（自动读取分镜内 styleBible 并按哈希跳过已生成帧）
npm run video:image -- --book <book-slug> --source solo --size 1536x1024 --concurrency 4
npm run video:image -- --book <book-slug> --source solo --voice female --size 1536x1024 --concurrency 4

# 3. 必检门禁：生成 100% 全帧总览表与逐镜口播对照表并逐镜核验音画一致性（偏差镜用 --scenes cXX,cYY --force 重刷）
npm run video:audit -- --book <book-slug> --source solo [--voice female]

# 4. 渲染完整 1080p 电影纪录片成片（加 --bgm 自动封装动态声景音轨并匹配结尾余韵时长）
npm run video:render -- --book <book-slug> --source solo --bgm --workers 4
npm run video:render -- --book <book-slug> --source solo --voice female --bgm --workers 4
```

- **Git 同步边界**：`artifacts/<slug>/video/solo[-voice]-storyboard.json` 入 Git；`frames/*.png` 与 `*.mp4` 大体积媒体文件由 `.gitignore` 仅本地保留。
