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

2. **阶段 4B：批量生成 35mm 电影叙事静帧（`npm run video:image`）**
   - 并发调用 `gpt-image-2.5` 生成全套无字电影静帧至 `artifacts/<slug>/video/frames/cinema-XX.png`（按 `promptHash` 自动缓存）：
     ```bash
     npm run video:image -- --book <book-slug> --source solo [--voice male|female] --size 1536x1024 --concurrency 4
     ```
   - 生成完毕后抽检跨幕代表帧，确认整体暗暖胶片色调统一、无意外画内文字或畸变；单镜不满意可加 `--scene cXX --force` 单独重刷。

3. **阶段 4C：合成 1080p 电影成片（`npm run video:render -- --bgm`）**
   - 自动渲染 7 张透明顶部全局导航栏叠层 PNG，并行执行亚像素 Ken Burns 缓推运镜、`0.72s` 平滑叠化、12–19 字语意边界电影短字幕烧录与动态 BGM 混音封装：
     ```bash
     npm run video:render -- --book <book-slug> --source solo [--voice male|female] --bgm --workers 4
     ```

4. **阶段 4D：成片抽帧质检与全仓审计**
   - 使用 `ffprobe` 校验成片音画时长差（`< 0.2s`），抽取跨幕成品帧核对顶部 7 幕导航栏高亮推进、无黑边裁切、字幕可读性与自然断句。
   - 执行全仓边界校验：
     ```bash
     npm run lint && npm test && npm run build && npm run workbench:build && npm run audit
     ```
