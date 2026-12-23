# 产物 4：自动化播客视频设计方案（分幕精造 + 电影切片叙事 + 全片无损总装）

> 本方案采用「**宏观视觉设定卡锁定 + 按幕精造（每幕 ~3–4 分钟 / 12–16 镜 / 单张 4×4 审片）+ 全片无损总装**」的序列生产架构，以 35mm 电影纪录片高密度切片静帧（GPT Image 2.5）、句中关键词锚点、四档动态剪辑语法、顶部全局 7 幕透明导航栏、电影短字幕与动态声景混音，将产物 1~3 自动化合成为 1080p 纪录片听书成片。同时保留混合架构图模式（`hybrid-ppt`）作为数据/结构专题的备选方案。

---

## 1. 核心生产架构：宏观锁定 → 分幕精造 → 无损总装

整书视频时间轴直接由产物 3 产出的全片统一母带与节拍级时间戳（`solo-{male,female}-fish.timings.json` 或 `solo-fish.timings.json`）驱动，全片 7 幕对应 7 个约 3–4 分钟的独立精造单元，单幕既可独立验收与分发，也可复用共享切片缓存一键无损总装为 20–28 分钟完整长片：

```mermaid
flowchart LR
    A["宏观锁定 (Macro Lock)<br/>全书 7 幕演播稿 + 统一动态 BGM 母带 + continuity.ts 视觉连续性设定卡"] --> B["分幕精造 (Per-Act Craft, act-1..7)<br/>每幕 12–16 镜导演卡 + video:image --act + 单页 4×4 video:audit --act"]
    B --> C["单幕独立成片 (可选分发)<br/>video:render --act act-N --bgm<br/>solo[-voice]-act-N-final.mp4"]
    B --> D["共享切片缓存 + 7 张透明顶栏 PNG<br/>.cache/video/<slug>/solo*/{slides,slide-clips}"]
    D --> E["全片无损总装 (Final Assembly)<br/>video:render --bgm<br/>solo[-voice]-final.mp4 (仅本地)"]
```

### 电影纪录片主力规范（`styleMode: 'cinema-documentary'`）

1. **全书视觉连续性设定卡（`BookContinuityBible`）与模块化分幕计划**
   - 整书分镜拆分为按幕组织的目录结构 `pipelines/video/plans/<book-slug>/`：
     - `continuity.ts`：锁定全片时代地貌（`eraAndGeography`）、胶片光影基调（`paletteAndLighting`）、反复出现的人物外貌与着装（`recurringCharacters`）、跨幕呼应的视觉母题（`recurringMotifs`）与硬性画面禁忌（`wardrobeAndTaboos`）。
     - `act-1.ts` ~ `act-7.ts`：每幕作为一个独立创作与审核单元（覆盖约 **3–4 分钟**，编排 **12–16 个切片镜头**，均长 **11–18 秒/镜**），避免一次性铺开上百镜引发的机械化与同质化。
     - `index.ts`：汇集 `continuity` 与全部 7 幕镜头注册为整书 `BookVideoPlan`，生成单一真源 `artifacts/<slug>/video/solo[-voice]-storyboard.json`。
2. **结构化导演分镜卡（`DirectorShotCard`）与视觉回扣**
   - 统一影调圣经定义于 `pipelines/video/styleBible.ts`（`CINEMATIC_DOCUMENTARY_STYLE_BIBLE`）：35mm Kodak Vision3 纪实胶片质感、自然光影与明暗反差、浅景深散景与真实时代器物肌理。
   - 每镜通过 `shotCard` 四要素合成画面提示词：`sceneAnchor`（共享时代与地理锚点）、`shotScale`（`establishing` 24mm 定场远景 / `medium` 50mm 叙事中景 / `closeup` 85mm 人物或情绪特写 / `insert` 100mm 器物微距）、`focalAction`（具体物理动作或定格瞬间）与 `moodLight`（色温光影情绪）。
   - **跨幕视觉回扣（`reuseExistingFrame: true`）**：可在终章或主题闭环处复用开篇已审核的关键帧并施加相反运镜（如开篇 `zoom-in`、尾声 `zoom-out`），自动跳过重复生图。
   - **严格零画内文字与史实着装纪律**：画面内严禁出现任何可读文字、招牌字母、标语或 UI 边框；空镜与静物提示词必须显式约束无人物（`strictly no people, no humans`）；有人物出镜时必须显式锁定时代、族裔/地域与朴素史实着装（避免古装发髻错位、西方人面孔错位或无意绘制真实政要肖像）；顶部 `10%` 与底部 `15%` 保持自然暗部余量。
3. **句中关键词锚点与四档动态剪辑语法**
   - **句中锚点（`startPhrase`）**：在对比翻转、概念落点或时空跃迁的同一节拍内指定目标短语，管线自动按字位比例反算毫秒级切镜时刻并提前 `0.14s` 落刀，实现「说到即切到」；常规镜间落于句间静默呼吸中点。
   - **四档剪辑转场（`transition`）**：
     - `'none'`（`0s` 硬切）：观点反转、冷暖时空对撞、反问点破与概念强对比。
     - `'quickfade'`（`0.18s` 微短溶）：同一时空内的多机位景别切换与器物插入镜。
     - `'fade'`（`0.72s` 胶片慢溶）：抒情过渡、金句沉思与首尾视觉回扣。
     - `'fadeblack'`（`0.76s` 跌黑呼吸）：跨幕切换、跨年代闪回或核心章节切入前的节奏停顿。
   - **三档亚像素 Ken Burns 运镜（`motion` + `motionIntensity`）**：先以 Lanczos 重采样裁至目标 16:9 并在全精度 `gbrp` 色彩平面下采用 `perspective` 逐帧三次插值（`eval=frame:interpolation=cubic:sense=source`）实现真正浮点亚像素运镜，支持 `zoom-in` / `zoom-out` / `pan-left` / `pan-right` / `static` 与 `subtle`（`4%`）/ `normal`（`6%`）/ `dramatic`（`9%`）三档力度，转场以同公式 `progress=1` 精确衔接上一镜结束瞬间的取景位置。
4. **顶部全局 7 幕透明导航栏、电影短字幕与单幕/整片无缝切换**
   - **顶部导航栏（`PodcastVideo.tsx`）**：全片顶部常驻 `64px` 半透明暗黑磨砂条，等宽平分全书 7 幕。每幕 `acts[].title` 统一采用 **4 字精炼短标题**，当前幕亮白加粗并配琥珀金（`#F59E0B`）底条；底部叠压 `168px` 极淡渐变暗幕，渲染为 7 张静态透明 PNG 叠压在运镜画面之上。
   - **电影台词风短字幕（`subtitleStyle: 'cinema'`）**：基于 `beatTimings` 按语意虚词/连词边界切分为 **12–19 字**单行无标点短字幕（句中逗号/顿号转为空格），采用 `Noto Sans CJK SC Medium`（`44px` @ 1080p）配深炭黑描边与柔和投影，静默期自动隐藏。
   - **单幕预览与总装一致性**：执行 `--act act-N` 时仅切片渲染该幕并自动裁剪对应区间动态 BGM 音轨（附头尾柔和淡入淡出）输出 `solo[-voice]-act-N-final.mp4`；执行全片总装时直接复用全部单幕共享切片缓存，仅自动恢复幕间 `fadeblack` 衔接与不间断全局动态 BGM 音轨，输出完整 `solo[-voice]-final.mp4`。样片模式 `--variant pilot` 亦完整保留用于开篇定调验证。
5. **强制 100% 分幕单页逐帧验收（`npm run video:audit`）**
   - 每完成一幕生图，立即执行 `npm run video:audit -- --book <slug> --source solo --act act-N` 导出该幕专属的 **单张 4×4 全帧总览图**（`.cache/video/<slug>/solo/audit/act-N/sheet-1.png`）与逐镜口播/剪辑语法对照表（`manifest.md`）。
   - 逐镜审看 100% 全部画面，核验主体语义、无人物场景零乱入、时代地域族裔与着装准确、无可读杂字；任何瑕疵立即修订提示词并以 `--scenes aX-YY --force` 定向重刷复检，本幕 100% 通过锁定后再推进下一幕。
   - 全片总装完成后须运行不带 `--act` 的全片 `video:audit`，确认全部镜头切片的累计时间轴偏移 `<= 0.25s`。

---

## 2. 备选架构：混合知识架构图模式（`styleMode: 'hybrid-ppt'`）

当特定书目或专题需要高密度结构化图表拆解时，可切换 `styleMode: 'hybrid-ppt'` 与 `subtitleStyle: 'pill'`，调用 `pipelines/video/remotion/src/DiagramSlides.tsx` 提供的 9 类编辑风 HTML+SVG 模板配合底部圆角暗墨悬浮胶囊字幕输出静态切换视频。

---

## 3. 数据契约与三级增量缓存

- **分镜契约（`pipelines/video/types.ts`）**：
  - `VideoStoryboard`（`schemaVersion: '2.0'`）记录 `variant`、`audioSource`、`audioVoice`、`audioFile`、`timingsFile`、`styleMode`、`subtitleStyle`、`styleBible`、`continuity` 及节拍/句中锚点级 `scenes[]`。
- **三级增量缓存**：
  1. 切片静帧：按 `sha256(styleBible + imagePrompt)` 缓存于 `artifacts/<slug>/video/frames/`，标记 `reuseExistingFrame` 的回扣帧自动跳过生图。
  2. 透明顶栏/母版 PNG：按内容哈希缓存于 `.cache/video/<slug>/solo[-voice][-variant]/slides/`。
  3. 并行 FFmpeg 切片：按画面、运镜力度、转场语法、单幕头尾标记与字幕内容哈希缓存于 `.cache/video/<slug>/solo[-voice][-variant]/slide-clips/`，单幕预览与全片总装共享绝大部分内部切片缓存。

---

## 4. 标准生产命令与 Git 同步边界

```bash
# 1. 构建全书单一真源分镜清单（由 plans/<slug>/act-1..7.ts 汇集；或加 --variant pilot 仅构样片）
npm run video:storyboard -- --book <book-slug> --source solo [--voice male|female] --provider fish

# 2. 按幕并发生成该幕 35mm 切片静帧（每幕 12–16 镜，自动跳过已缓存与 reuseExistingFrame 帧）
npm run video:image -- --book <book-slug> --source solo [--voice male|female] --act act-2 --size 1536x1024 --concurrency 5

# 3. 强制门禁：按幕导出单页 4×4 全帧总览图与逐镜口播对照表并 100% 审看（瑕疵镜定向 --scenes 重刷）
npm run video:audit -- --book <book-slug> --source solo [--voice male|female] --act act-2
npm run video:image -- --book <book-slug> --source solo [--voice male|female] --scenes a2-08 --force --size 1536x1024

# 4. 可选：渲染单幕独立 3–4 分钟成品（solo[-voice]-act-2-final.mp4，用于单幕验收或短视频分发）
npm run video:render -- --book <book-slug> --source solo [--voice male|female] --act act-2 --bgm --workers 4

# 5. 全七幕全部验收锁定后：复用共享切片缓存一键无损总装完整 1080p 长片，并复查全片时间轴漂移
npm run video:render -- --book <book-slug> --source solo [--voice male|female] --bgm --workers 4
npm run video:audit -- --book <book-slug> --source solo [--voice male|female]
```

### 演播稿修订后的增量重制与旧产物清理
- 演播稿文本微调后，先核对 `plans/<slug>/act-*.ts` 中的全部 `startPhrase` 锚点仍与新稿一致，保留 `artifacts/<slug>/video/frames/` 中已审定且仍在分镜清单内的静帧，清理被淘汰的旧版成片、旧分镜、孤立旧帧及 `.cache/video/<slug>/` 过期渲染缓存。
- 完成新音频合成与 BGM 混音后，依次重建 `solo[-voice]-storyboard.json`、执行 `video:render --bgm` 重新总装，并通过 `video:audit`、`ffprobe` 与成片抽帧确认字幕内容、顶部导航高亮与音画时长同步无误。

- **Git 同步边界**：`artifacts/<slug>/video/solo[-voice][-variant]-storyboard.json` 入 Git；`frames/*.png` 与 `*.mp4`（含单幕成品与总装全片）由 `.gitignore` 仅本地保留。
