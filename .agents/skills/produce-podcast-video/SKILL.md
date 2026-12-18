---
name: produce-podcast-video
description: >-
  Use this skill when planning, designing, or producing automated cinematic
  documentary podcast videos (Artifact 4) with GPT Image 2.5 film stills,
  global top chapter navigation bar, subtle Ken Burns motion, movie-dialogue
  subtitles, and dynamic BGM muxing in deepread-hub.
---

# 产物 4：电影纪录片级播客视频制作流程

基于产物 1~3（领读底本、纪录片单人演播稿、`beatTimings` 时间戳与动态 BGM 混音音轨）自动化生产 1920×1080 电影纪录片级视觉听书成片。

## 设计文档与核心模块
- 架构与视觉规范：[video-production-design.md](../../../docs/video-production-design.md)
- 视觉风格圣经：[pipelines/video/styleBible.ts](../../../pipelines/video/styleBible.ts)（主力 `CINEMATIC_DOCUMENTARY_STYLE_BIBLE`）
- 顶栏叠层与预览合成：[pipelines/video/remotion/src/PodcastVideo.tsx](../../../pipelines/video/remotion/src/PodcastVideo.tsx)
- 渲染管线与分镜计划：[pipelines/video/render-video.ts](../../../pipelines/video/render-video.ts)、[pipelines/video/plans/index.ts](../../../pipelines/video/plans/index.ts)（范例：[amusingSolo.ts](../../../pipelines/video/plans/amusingSolo.ts)、[surfacesSolo.ts](../../../pipelines/video/plans/surfacesSolo.ts)）

## 四阶段作业流

1. **阶段 4A：编排电影叙事分镜计划（`pipelines/video/plans/<slug>Solo.ts`）**
   - 读取 `content/podcast/soloEpisodes/<camelCaseSlug>Solo.ts` 与对应声线的 `solo[-voice]-fish.timings.json`。
   - 设置 `styleMode: 'cinema-documentary'`、`subtitleStyle: 'cinema'`、`styleBible: CINEMATIC_DOCUMENTARY_STYLE_BIBLE`，将全片按核心历史现场、人物神态与意象拆分为 **30–38 个电影分镜**（每镜 `35–48s`，起止精确到 `startBeatIndex` / `endBeatIndex`，`layout: 'cinema-frame'`，交替配置 `zoom-in` / `zoom-out` / `pan-left` / `pan-right` 与 `transition: 'fade'`）。
   - 每条 `imagePrompt` 专注描述具象电影场景、时代道具、人物姿态与光影情绪，**严禁在画面中设计任何文字或边框**。
   - 在 [plans/index.ts](../../../pipelines/video/plans/index.ts) 注册 `SOLO_VIDEO_PLANS_BY_BOOK`，生成分镜清单（同步入 Git）：
     ```bash
     npm run video:storyboard -- --book <book-slug> --source solo [--voice male|female] --provider fish
     ```

2. **阶段 4B：批量生成 35mm 电影叙事静帧与 100% 全镜音画验收（强制门禁）**
   - 并发调用 `gpt-image-2.5` 生成全套无字电影静帧至 `artifacts/<slug>/video/frames/cinema-XX.png`（按 `promptHash` 自动缓存）：
     ```bash
     npm run video:image -- --book <book-slug> --source solo [--voice male|female] --size 1536x1024 --concurrency 4
     ```
   - **强制 100% 全镜逐帧对照审核（严禁仅抽检少数帧）**：运行全镜审计脚本导出 4×4 全帧总览图（`sheet-*.png`）与逐镜口播对照表（`manifest.md`）：
     ```bash
     npm run video:audit -- --book <book-slug> --source solo [--voice male|female]
     ```
   - 逐一审看全部 `sheet-*.png` 并对照 `manifest.md` 中每镜对应的口播节拍，逐项核查：
     1. **主体与语义一致**：画面表现的对象、事件与人物身份/性别/年龄完全匹配该时段正在朗读的口播内容；
     2. **无人物场景零乱入**：静物或空镜提示词中未要求人物时，严禁出现多余人物或违和人像；
     3. **时代地域与着装准确**：历史时代、地域风貌与人物衣着朴素得体、符合史实语境，无错位古装、现代违和着装或意外画内文字。
   - 凡发现任何不匹配镜头，必须立即修订 `plans/<slug>Solo.ts` 对应提示词，重建分镜后使用 `--scenes cXX,cYY --force` 批量重刷并再次全帧复验，直至 100% 全部镜头通过：
     ```bash
     npm run video:storyboard -- --book <book-slug> --source solo [--voice male|female] --provider fish
     npm run video:image -- --book <book-slug> --source solo [--voice male|female] --scenes c02,c18 --force --size 1536x1024 --concurrency 4
     ```

3. **阶段 4C：合成 1080p 电影成片（`npm run video:render -- --bgm`）**
   - 自动渲染 7 张透明顶部全局导航栏叠层 PNG，并行执行亚像素 Ken Burns 缓推运镜、`0.72s` 平滑叠化、12–19 字语意边界电影短字幕烧录与动态 BGM 混音封装：
     ```bash
     npm run video:render -- --book <book-slug> --source solo [--voice male|female] --bgm --workers 4
     ```

4. **阶段 4D：成片时间轴漂移复检与全仓审计**
   - 再次运行 `npm run video:audit -- --book <book-slug> --source solo [--voice male|female]` 核查全部切片的累计时间轴偏移（标准 `<= 0.25s`），并抽取跨幕成片帧确认顶部 7 幕导航栏高亮推进、无黑边裁切与字幕可读性。
   - 执行全仓边界校验：
     ```bash
     npm run lint && npm test && npm run build && npm run workbench:build && npm run audit
     ```
