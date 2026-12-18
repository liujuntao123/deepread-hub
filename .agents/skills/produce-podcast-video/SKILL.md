---
name: produce-podcast-video
description: >-
  Use this skill when planning, designing, or producing automated podcast videos
  (Artifact 4) combining HTML+SVG editorial architecture diagrams, GPT Image 2.5
  hand-drawn scene interludes, and the zero-redundant-frame Remotion + FFmpeg
  compositor in deepread-hub.
---

# 产物 4：自动化播客视频制作流程（HTML+SVG 架构图 + AI 手绘穿插 + 零冗余帧合成）

基于产物 1~3（领读底本、单人精细节拍演播稿、`beatTimings` 时间戳与成品音频）自动化生产 1920×1080 高频静态切换编辑风播客视频。

## 设计文档与数据契约
- 混合架构与视觉规范：[video-production-design.md](../../../docs/video-production-design.md)
- AI 穿插图风格圣经：[pipelines/video/styleBible.ts](../../../pipelines/video/styleBible.ts)
- HTML+SVG 图表组件库：[pipelines/video/remotion/src/DiagramSlides.tsx](../../../pipelines/video/remotion/src/DiagramSlides.tsx)
- 分镜契约与注册入口：[pipelines/video/types.ts](../../../pipelines/video/types.ts)、[pipelines/video/plans/index.ts](../../../pipelines/video/plans/index.ts)（单人混合范例：[amusingSolo.ts](../../../pipelines/video/plans/amusingSolo.ts)）

## 四阶段作业流

1. **阶段 4A：编排高频混合分镜（`solo-storyboard.json`）**
   - 读取 `content/podcast/soloEpisodes/<camelCaseSlug>Solo.ts` 与 `artifacts/<slug>/podcast/solo-fish.timings.json`（或 `solo-{male,female}-fish.timings.json`）。
   - 将整期 20–27 分钟播客按意群与节拍细分为 **45–60 页混合 PPT**（平均每 **25–35 秒**切换一页，起止精确到 `startBeatIndex` / `endBeatIndex`）：
     - **60%–70% 为 HTML+SVG 杂志编辑风知识架构图页**（共 9 类灵活版式：`diagram-comparison` 维度对齐对照、`diagram-flow` 平铺/阶梯因果流、`diagram-mindmap` 放射导图、`diagram-matrix` 网格/Bento 矩阵、`diagram-timeline` 上下交替时间轴、`diagram-data` 环形仪表盘数据卡、`diagram-split` 40/60 非对称跨页、`diagram-visual` 定制矢量概念模型、`diagram-quote` 美术馆海报金句），按需搭配 `paper`/`ivory`/`mist` 画纸质感、`marginNote` 旁注与案例条，避免相邻页视觉重复。
     - **30%–40% 为 AI 手绘场景穿插页**（`ppt-cover` / `ppt-slide` / `ppt-closing`），专攻文字与框图难以展现的具象历史现场、人物神态与讽刺隐喻画面。
     - **克制静态过场**：普通翻页 `transition: 'fade'`（`0.30s`），换幕节点 `transition: 'smoothleft'`（`0.36s`）。
   - 生成并锁定分镜时间轴（同步入 Git）：
     ```bash
     npm run video:storyboard -- --book <book-slug> --source solo --provider fish
     ```

2. **阶段 4B：按需生成 AI 手绘穿插帧（`npm run video:image`）**
   - 仅为配置了 `imageFile` + `imagePrompt` 的穿插场景生成/复用手绘插画（纯 HTML+SVG 架构图页无需调用生图 API）：
     ```bash
     npm run video:image -- --book <book-slug> --size 1536x1024 --concurrency 3
     ```

3. **阶段 4C：静态母版快速出图与目视抽检（`--slides-only`）**
   - 先仅渲染 N 张 1920×1080 静态母版 PNG（约 30–45 秒），目视抽检各类 HTML+SVG 架构图的文字折行、连线对齐、底部字幕安全区与 AI 穿插图的色调一致性：
     ```bash
     npm run video:render -- --book <book-slug> --source solo --slides-only
     ```

4. **阶段 4D：并行 FFmpeg 合成与验收（`npm run video:render`）**
   - 并行合成 `xfade` 静态过场、节拍级圆角暗墨悬浮胶囊字幕与音频封装，输出 `artifacts/<slug>/video/solo-final.mp4`（仅本地保留，`.gitignore`）；追加 `--bgm` 可直接封装动态声景混音版音轨（`*-bgm.mp3`）并自动匹配结尾余韵时长：
     ```bash
     npm run video:render -- --book <book-slug> --source solo
     npm run video:render -- --book <book-slug> --source solo --bgm
     ```
   - 核对成片音画时长差（`< 0.2s`）、抽检过渡帧与字幕安全区，最后运行 `npm run lint && npm test && npm run build && npm run audit` 确认全仓无误。
