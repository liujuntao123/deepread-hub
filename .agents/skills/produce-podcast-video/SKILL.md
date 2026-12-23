---
name: produce-podcast-video
description: >-
  Use this skill when planning, designing, or producing automated cinematic
  documentary podcast videos (Artifact 4) using macro continuity locking,
  modular per-act crafting (~3-4 min per act, 1-page 4x4 visual audit),
  mid-beat phrase anchors, dynamic cut grammar, global top chapter navigation
  bar, movie-dialogue subtitles, and lossless full-film assembly in
  deepread-hub.
---

# 产物 4：电影纪录片级播客视频制作流程

基于产物 1~3（领读底本、纪录片单人演播稿、`beatTimings` 时间戳与全片统一动态 BGM 母带），采用「**宏观设定卡锁定 → 按幕精造（每幕 ~3–4 分钟、单张 4×4 审片）→ 全片无损总装**」流程生产 1920×1080 电影纪录片成片。

## 设计文档与核心模块
- 架构与视觉规范：[video-production-design.md](../../../docs/video-production-design.md)
- 视觉风格圣经：[pipelines/video/styleBible.ts](../../../pipelines/video/styleBible.ts)（主力 `CINEMATIC_DOCUMENTARY_STYLE_BIBLE`）
- 分镜类型与连续性契约：[pipelines/video/types.ts](../../../pipelines/video/types.ts)
- 顶栏叠层与预览合成：[pipelines/video/remotion/src/PodcastVideo.tsx](../../../pipelines/video/remotion/src/PodcastVideo.tsx)
- 渲染管线与分幕范例：[pipelines/video/render-video.ts](../../../pipelines/video/render-video.ts)、[pipelines/video/plans/index.ts](../../../pipelines/video/plans/index.ts)（七幕模块化范例：[pipelines/video/plans/xiangtu-zhongguo/index.ts](../../../pipelines/video/plans/xiangtu-zhongguo/index.ts)）

## 四阶段作业流

1. **阶段 4A：宏观锁定与七幕模块化编排（`pipelines/video/plans/<slug>/`）**
   - 读取 `content/podcast/soloEpisodes/<camelCaseSlug>Solo.ts` 与对应声线的 `solo[-voice]-fish.timings.json`；确认全书 7 幕 `acts[].title` 均为 **4 字精炼短标题**以匹配顶部透明导航栏，且已通过 `npm run podcast:mix` 备好全片统一动态 BGM 母带 `*-bgm.mp3`。
   - 新建模块化目录 `pipelines/video/plans/<slug>/`：
     - `continuity.ts`：定义 `BookContinuityBible`，统一锁定全片时代地域、影调光影、核心人物外观衣着、跨幕呼应母题与画面禁忌。
     - `act-1.ts` ~ `act-7.ts`：每幕独立编排 **12–16 镜**（每镜均长 **11–18 秒**），确保单幕既结构精微又恰好装满 **1 张 4×4 审片总览图**：
       - 使用 `shotCard`（`sceneAnchor` + `shotScale` 四级景别交替 + `focalAction` + `moodLight`）；空镜或静物显式注明 `(strictly no people, no humans)`，有人物时显式锁定时代、地域/族裔与朴素衣着，严禁可读杂字。
       - 在关键对比或意象翻转句中指定 `startPhrase` 句中锚点，实现说到即切。
       - 按叙事呼吸配置四档 `transition`（`none` 硬切 / `quickfade` 0.18s 短溶 / `fade` 0.72s 慢溶 / `fadeblack` 0.76s 跌黑，幕首默认 `fadeblack`）与三档 `motionIntensity`（`subtle` / `normal` / `dramatic`），第 7 幕终章使用 `reuseExistingFrame: true` + 反向运镜回扣第 1 幕开篇帧。
     - `index.ts`：汇集 `continuity` 与 7 幕数组并注册到 [plans/index.ts](../../../pipelines/video/plans/index.ts) 的 `SOLO_VIDEO_PLANS_BY_BOOK`，生成单一真源分镜清单（同步入 Git）：
       ```bash
       npm run video:storyboard -- --book <book-slug> --source solo [--voice male|female] --provider fish
       ```

2. **阶段 4B：按幕生图与单页 4×4 强制 100% 逐帧验收（Per-Act Lock）**
   - 逐幕（或按 1–2 幕小波次）并发生成该幕 35mm 切片静帧至 `artifacts/<slug>/video/frames/`（按 `promptHash` 缓存并自动跳过 `reuseExistingFrame` 帧）：
     ```bash
     npm run video:image -- --book <book-slug> --source solo [--voice male|female] --act act-2 --size 1536x1024 --concurrency 5
     ```
   - **强制按幕 100% 逐帧审看（严禁跨多幕堆积后再抽检）**：导出该幕独立 4×4 总览图（`audit/act-N/sheet-1.png`）与逐镜口播/语法对照表（`manifest.md`）：
     ```bash
     npm run video:audit -- --book <book-slug> --source solo [--voice male|female] --act act-2
     ```
   - 对照 `manifest.md` 逐镜核查该幕 100% 画面：
     1. **主体与语义一致**：画面对象、事件、人物身份/性别/年龄与口播完全吻合，无真实政要肖像误绘；
     2. **无人物场景零乱入**：空镜与静物绝无多余人物；
     3. **时代地域族裔与着装准确**：严格符合 `continuity.ts` 设定，无古装发髻错位、族裔错位、现代违和着装或意外可读文字。
   - 发现任何瑕疵立即修订对应 `act-N.ts` 提示词，重建分镜后用 `--scenes aN-XX --force` 定向重刷并复检至本幕 100% 锁定：
     ```bash
     npm run video:storyboard -- --book <book-slug> --source solo [--voice male|female] --provider fish
     npm run video:image -- --book <book-slug> --source solo [--voice male|female] --scenes a4-08,a4-14 --force --size 1536x1024 --concurrency 2
     npm run video:audit -- --book <book-slug> --source solo [--voice male|female] --act act-4
     ```

3. **阶段 4C：单幕独立出片（可选）与全片无损总装**
   - 需要单独验收或按幕分发 3–4 分钟精华片段时，传入 `--act act-N` 输出 `solo[-voice]-act-N-final.mp4`（自动裁剪该幕音频并附加头尾淡入淡出）：
     ```bash
     npm run video:render -- --book <book-slug> --source solo [--voice male|female] --act act-2 --bgm --workers 4
     ```
   - 全七幕全部视觉锁定后，不传 `--act` 执行整片无损总装（自动复用共享切片缓存，输出完整 `solo[-voice]-final.mp4`）：
     ```bash
     npm run video:render -- --book <book-slug> --source solo [--voice male|female] --bgm --workers 4
     ```

4. **阶段 4D：全片时间轴漂移复检、抽帧核对、旧产物清理与全仓边界审计**
   - 演播稿修订后重制视频时，先确认全部 `startPhrase` 锚点有效并保留仍在分镜内的已审定静帧，清理已淘汰的旧版音频/视频、旧分镜、孤立旧帧与过期渲染缓存后再重建分镜并总装。
   - 运行全片 `npm run video:audit -- --book <book-slug> --source solo [--voice male|female]` 核查全部切片累计时间轴偏移（标准 `<= 0.25s`），通过 `ffprobe` 校验音画时长同步，并抽取跨幕成片帧确认顶部 7 幕导航条高亮推进与字幕可读性。
   - 执行全仓校验：
     ```bash
     npm run lint && npm test && npm run build && npm run workbench:build && npm run audit
     ```
