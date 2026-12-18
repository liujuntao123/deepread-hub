# 产物 4：自动化播客视频设计方案（HTML+SVG 知识架构图 + AI 手绘场景穿插 + 零冗余帧极速合成）

> 本方案以「**HTML+SVG 矢量架构图 PPT（主力讲理） + GPT Image 2.5 手绘场景插画（形象穿插） + 零冗余帧并行合成引擎**」构建从产物 1~3 到成品播客视频的生产管线，实现高频静态切换、清晰视觉结构、精准节拍字幕同步与分钟级 1080p 高清渲染。

---

## 1. 核心架构：混合双轨 + 零冗余帧 4 阶段流水线

视频时间轴直接由产物 3 产出的节拍级时间戳（`solo-fish.timings.json` / `solo-{male,female}-fish.timings.json`）驱动，每一页切换精准落在句间静默呼吸点上：

```mermaid
flowchart LR
    A["产物 1+2+3<br/>领读 + 单人演播稿 + beatTimings + MP3"] --> B["Stage 4A: 混合分镜编排<br/>solo-storyboard.json (入 Git)"]
    B --> C1["Stage 4B-1: HTML+SVG 知识架构图<br/>DiagramSlides.tsx (主力页 60%–70%)"]
    B --> C2["Stage 4B-2: GPT Image 2.5 手绘场景<br/>video/frames/scene-XX.png (穿插页 30%–40%)"]
    C1 --> D["Stage 4C: Remotion 仅出 N 张静态母版 PNG<br/>.cache/video/<slug>/solo/slides/*.png"]
    C2 --> D
    D --> E["Stage 4D: 并行 FFmpeg 过场动画 + 胶囊字幕 + 混音<br/>video/solo-final.mp4 (仅本地)"]
```

### 双轨分工与切换节奏

1. **HTML+SVG 知识架构图 PPT（约 60%–70%，主力表达逻辑与结构）**
   - 适合承载双栏对比、因果机制流程、放射思维导图、分类矩阵、历史时间轴、大数字实证信息图与原典金句聚焦页。
   - 矢量直出零错字、中文字体锐利、修改即生效，成本几乎为零，天然支持更高频的页面切换。
2. **AI 手绘场景穿插图（约 30%–40%，形象辅助理解具象现场与隐喻）**
   - 沿用 GPT Image 2.5 潦草手绘蜡笔与马克笔编辑信息图风格（`pipelines/video/styleBible.ts`），专攻文字与框图难以具象展现的历史现场、人物神态、讽刺漫画与隐喻场景（如封面、核心历史现场、关键比喻画面、收官尾页）。
3. **高频静态切换 + 克制过场动画**
   - 整书 20–27 分钟视频细分为 **45–60 页混合 PPT**，平均每 **25–35 秒**切换一页新画面，紧贴当前讲述意群推进。
   - 画面本身保持纯粹静态（零晃动干扰阅读），页间仅施加克制的原生 FFmpeg `xfade` 静态过场：普通翻页默认 `fade`（`0.30s`），换幕翻章采用 `smoothleft`（`0.36s`），支持按页配置 `dissolve` 或 `none`。

---

## 2. 统一编辑风视觉语言（让代码图与手绘图浑然一体）

HTML+SVG 架构图与 AI 手绘插画共享同一套纯白纸面与马克笔编辑色盘，页间切换无底色跳变与视觉割裂：

- **画布表面与安全区**：统一 `1920×1080` 编辑画纸基调，支持三种微质地画纸表面（`paper` 纯白点阵 / `ivory` 暖象牙编辑纸 / `mist` 极浅冷灰雾纸），底部严格预留 `134px` 净空字幕安全区；左上角章节徽标、右上角等宽页码与底部章节进度细条在两类页面保持同位，支持按页配置右上角黄便签式旁注（`marginNote`）与深墨底部洞察横幅（`takeaway`）。
- **共享编辑色盘**：深炭墨主色（`#18181B`，用于焦距卡片、左侧建筑色带与洞察横幅）、暖纸卡片底（`#FAF8F4`，配柔和阴影与顶部/左侧色彩引导线）、朱红强调（`#E11D48`）、钴蓝对照（`#2563EB`）、芥末黄荧光标记（`#FEF08A` / `#D97706`）、森绿边界注解（`#15803D`）。
- **九类杂志编辑风 HTML+SVG 图表模板（`pipelines/video/remotion/src/DiagramSlides.tsx`）**：
  1. `diagram-comparison`：维度对齐式双栏对照表（支持按维度逐行水平对齐 `dimensions[]`，中央维度徽标列 + 彩色顶栏 + 底部高亮判词条）
  2. `diagram-flow`：因果/机制流程图（支持 `horizontal` 平铺与 `stepped` 阶梯递增双形态，含 `STEP XX` 编号、终点深墨聚光卡、案例条 `example` 与带标签 SVG 曲线箭头 `arrowLabel`）
  3. `diagram-mindmap`：放射思维导图（多环深墨中心枢纽 + SVG 贝塞尔彩线 + 左右带标签与案例条的立体分支卡）
  4. `diagram-matrix`：灵活矩阵与 Bento 卡片图（支持 `grid` 2/3 列卡片网格与 `bento` 左侧深墨主卡 + 右侧堆叠暖卡非对称布局）
  5. `diagram-timeline`：上下交替式编辑时间轴（沿钴蓝→琥珀→朱红渐变 SVG 主轴上下错落排布卡片，配居中里程碑圆点、末期深墨焦点卡与底部趋势横幅）
  6. `diagram-data`：Bento 数据新闻仪表盘（左侧深墨主指标卡配 SVG 环形仪表盘 + 右侧堆叠横向 SVG 比例条数据卡，亦支持多列 `columns` 变体）
  7. `diagram-split`：40/60 非对称杂志跨页（左侧深墨或暖纸核心论点/大数据主卡配底部标签组 + 右侧带彩标拆解卡片列）
  8. `diagram-visual`：定制矢量概念模型图（内置 `tipping-point` 河流临界点双曲线、`balance-scale` 信息—行动比倾斜天平、`concentric-rings` 同心圆雷达、`dual-converge` 双轨合流四套定制 SVG 概念图，右侧配三段结构化解读卡）
  9. `diagram-quote`：美术馆海报式原典金句页（全出血暖象牙纸面 + 左侧 `268px` 深墨章节竖带与双引号矢量纹样 + 荧光黄关键词高亮 + 朱红手绘下划线 + 底部双栏「原典语境拆解 / 现实延伸回看」注记）
- **抬升式悬浮胶囊字幕**：由单人播客 `beatTimings` 逐节拍精准生成单行字幕（12–24 字），圆角暗墨半透胶囊居中落于底部安全区偏上位置（1080p 下 `centerY = height - 96`），静默自动隐藏。

---

## 3. 数据契约与增量缓存

- **分镜契约（`pipelines/video/types.ts`）**：
  - `VideoStoryboard`（`schemaVersion: '2.0'`）记录 `audioSource: 'solo' | 'dual'`、`audioVoice`、`audioFile`、`timingsFile` 及全部 `scenes[]`。
  - 每个 `VideoStoryboardScene` 支持节拍级起止定位（`startSegmentId` + `startBeatIndex` 至 `endSegmentId` + `endBeatIndex`）、布局类型（`diagram-*` 或 `ppt-cover`/`ppt-slide`/`ppt-closing`）、静态过场（`transition`）、矢量图配置（`diagram`）或 AI 插画（`imageFile` + `imagePrompt`）。
- **零冗余帧三级缓存**：
  1. AI 穿插插画：按 `sha256(styleBible + imagePrompt)` 增量缓存于 `artifacts/<slug>/video/frames/`。
  2. 母版静态页：Remotion `renderStill` 仅为每页渲染 1 张 1920×1080 无字幕母版 PNG（50 页耗时约 40 秒），按内容哈希缓存于 `.cache/video/<slug>/<source>/slides/`。
  3. 并行 FFmpeg 切片：按页哈希缓存于 `.cache/video/<slug>/<source>/slide-clips/`，使用 `-tune stillimage` 压缩，单页改动仅重渲对应页并在数秒内无损重混。

---

## 4. 常用命令与落盘策略

```bash
# 1. 构建单人混合分镜（按单人播客 beatTimings 精准对齐切页点）
npm run video:storyboard -- --book <book-slug> --source solo --provider fish
# 指定男声或女声单人音轨（当存在 solo-male-fish / solo-female-fish 时）
npm run video:storyboard -- --book <book-slug> --source solo --voice female --provider fish

# 2. 按需为分镜中的 AI 穿插页批量生图（纯 HTML+SVG 页自动跳过）
npm run video:image -- --book <book-slug> --size 1536x1024 --concurrency 3

# 3. 快速仅出 1920x1080 静态母版 PNG 供抽检排版
npm run video:render -- --book <book-slug> --source solo --slides-only

# 4. 渲染完整 1080p 混合播客视频成片（输出 artifacts/<slug>/video/solo-final.mp4；加 --bgm 自动混入动态声景音轨）
npm run video:render -- --book <book-slug> --source solo
npm run video:render -- --book <book-slug> --source solo --bgm
```

- **Git 同步边界**：`artifacts/<slug>/video/solo-storyboard.json`（及历史 `storyboard.json`）入 Git；`frames/*.png` 与 `*.mp4` 大体积媒体文件由 `.gitignore` 仅本地保留。
