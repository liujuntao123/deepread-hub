---
name: produce-podcast-video
description: >-
  Use this skill when planning, designing, or producing automated cinematic
  documentary podcast videos (Artifact 4) with high-density sliced GPT Image 2.5
  film stills, mid-beat phrase anchors, dynamic cut grammar, global top chapter
  navigation bar, movie-dialogue subtitles, and dynamic BGM muxing in
  deepread-hub.
---

# 产物 4：电影纪录片级播客视频制作流程

基于产物 1~3（领读底本、纪录片单人演播稿、`beatTimings` 时间戳与动态 BGM 混音音轨）自动化生产 1920×1080 电影纪录片级视觉听书成片，支持先出 3 分钟样片（`--variant pilot`）定调，再扩展至整书长片。

## 设计文档与核心模块
- 架构与视觉规范：[video-production-design.md](../../../docs/video-production-design.md)
- 视觉风格圣经：[pipelines/video/styleBible.ts](../../../pipelines/video/styleBible.ts)（主力 `CINEMATIC_DOCUMENTARY_STYLE_BIBLE`）
- 分镜类型与导演卡契约：[pipelines/video/types.ts](../../../pipelines/video/types.ts)
- 顶栏叠层与预览合成：[pipelines/video/remotion/src/PodcastVideo.tsx](../../../pipelines/video/remotion/src/PodcastVideo.tsx)
- 渲染管线与分镜计划：[pipelines/video/render-video.ts](../../../pipelines/video/render-video.ts)、[pipelines/video/plans/index.ts](../../../pipelines/video/plans/index.ts)（切片范例：[amusingPilot.ts](../../../pipelines/video/plans/amusingPilot.ts)、[surfacesPilot.ts](../../../pipelines/video/plans/surfacesPilot.ts)、[xiangtuPilot.ts](../../../pipelines/video/plans/xiangtuPilot.ts)）

## 四阶段作业流

1. **阶段 4A：编排切片分镜计划（`pipelines/video/plans/<slug>{Pilot,Solo}.ts`）**
   - 读取 `content/podcast/soloEpisodes/<camelCaseSlug>Solo.ts` 与对应声线的 `solo[-voice]-fish.timings.json`；确认全书 7 幕 `acts[].title` 均为 **4 字精炼短标题**以匹配顶部透明导航栏，且已通过 `npm run podcast:mix` 备好 `*-bgm.mp3`。
   - 设置 `styleMode: 'cinema-documentary'`、`subtitleStyle: 'cinema'`、`styleBible: CINEMATIC_DOCUMENTARY_STYLE_BIBLE`，按平均 **11–18 秒/镜**的切片密度编排分镜（3 分钟样片 `--variant pilot` 编排 **15–16 镜**）：
     - **结构化导演卡（`shotCard`）**：使用 `sceneAnchor`（统一时代地理锚点）、`shotScale`（交替安排 `establishing` / `medium` / `closeup` / `insert`）、`focalAction`（具体物理动作或器物细节）与 `moodLight`（光影色温）生成画面提示词；空镜或静物必须显式写明 `(strictly no people, no humans)`，严禁画内可读文字与错位衣着。
     - **句中关键词锚点（`startPhrase`）**：在对比翻转或意象跃迁句中指定精确短语，实现说到关键词当拍自动切镜。
     - **四档剪辑语法与三档运镜**：按情绪节奏配置 `transition`（`none` 硬切 / `quickfade` 0.18s 短溶 / `fade` 0.72s 慢溶 / `fadeblack` 0.76s 跌黑）与 `motionIntensity`（`subtle` / `normal` / `dramatic`），并在尾声使用 `reuseExistingFrame: true` + 反向运镜完成首尾视觉回扣。
   - 在 [plans/index.ts](../../../pipelines/video/plans/index.ts) 注册 `SOLO_VIDEO_PLANS_BY_BOOK`（样片键名为 `<slug>:pilot`），构建分镜清单（同步入 Git）：
     ```bash
     npm run video:storyboard -- --book <book-slug> --source solo [--voice male|female] [--variant pilot] --provider fish
     ```

2. **阶段 4B：批量生成 35mm 切片静帧与 100% 全镜音画验收（强制门禁）**
   - 并发调用 `gpt-image-2.5` 生成全套无字电影切片静帧至 `artifacts/<slug>/video/frames/`（按 `promptHash` 自动缓存并跳过 `reuseExistingFrame` 帧）：
     ```bash
     npm run video:image -- --book <book-slug> --source solo [--voice male|female] [--variant pilot] --size 1536x1024 --concurrency 4
     ```
   - **强制 100% 全镜逐帧对照审核（严禁仅抽检少数帧）**：运行全镜审计脚本导出 4×4 全帧总览图（`sheet-*.png`）与逐镜口播/剪辑语法对照表（`manifest.md`）：
     ```bash
     npm run video:audit -- --book <book-slug> --source solo [--voice male|female] [--variant pilot]
     ```
   - 逐一审看全部 `sheet-*.png` 并对照 `manifest.md` 中每镜对应的口播节拍，逐项核查：
     1. **主体与语义一致**：画面表现的对象、事件与人物身份/性别/年龄完全匹配该时段正在朗读的口播内容，避免无意生成真实政要或违和肖像；
     2. **无人物场景零乱入**：静物或空镜提示词中未要求人物时，严禁出现多余人物或违和人像；
     3. **时代地域与着装准确**：历史时代、地域风貌与人物衣着朴素得体、符合史实语境，无错位古装、现代违和着装或意外画内可读文字。
   - 凡发现任何不匹配镜头，必须立即修订分镜计划对应提示词，重建分镜后使用 `--scenes pXX,pYY --force` 批量重刷并再次全帧复验，直至 100% 全部镜头通过：
     ```bash
     npm run video:storyboard -- --book <book-slug> --source solo [--voice male|female] [--variant pilot] --provider fish
     npm run video:image -- --book <book-slug> --source solo [--voice male|female] [--variant pilot] --scenes p10 --force --size 1536x1024 --concurrency 4
     ```

3. **阶段 4C：合成 1080p 电影成片（`npm run video:render -- --bgm`）**
   - 自动渲染透明顶部全局导航栏叠层 PNG，并行执行亚像素三档 Ken Burns 运镜、四档剪辑转场、12–19 字语意边界电影短字幕烧录与动态 BGM 混音封装（样片模式自动附加尾声淡黑与音频渐出）：
     ```bash
     npm run video:render -- --book <book-slug> --source solo [--voice male|female] [--variant pilot] --bgm --workers 4
     ```

4. **阶段 4D：成片时间轴漂移复检与全仓审计**
   - 再次运行 `npm run video:audit -- --book <book-slug> --source solo [--voice male|female] [--variant pilot]` 核查全部切片的累计时间轴偏移（标准 `<= 0.25s`），并通过 `ffprobe` 核对音画时长一致。
   - 执行全仓边界校验：
     ```bash
     npm run lint && npm test && npm run build && npm run workbench:build && npm run audit
     ```
