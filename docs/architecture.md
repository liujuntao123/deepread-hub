# deepread-hub 架构说明与工作流总览

## 1. 目录职责划分

| 目录 / 文件 | 职责定位 | 运行形态 | Git 同步 |
| :--- | :--- | :--- | :---: |
| `apps/web/` | 公开领读专栏 Web 站（仅展示产物 1：30 秒阅读决策卡 + 深度连载专栏） | 纯静态站 (`dist/`) | ✅ |
| `apps/workbench/` | 本地制作工作台（检视产物 1~4 + 单人播客与视频预览） | 仅本地静态站 (`127.0.0.1:3001`) | ✅ |
| `content/reading/` | 产物 1：专栏数据（`books/<slug>.ts` 统一导出 `BOOK_DATASET`）、单一真源元数据（`metas.ts`）、懒加载目录（`catalog.ts`）、过滤与全量自检单测 | 被 `apps/web` 与工作台引用 | ✅ |
| `content/podcast/` | 产物 2：单人精细节拍演播稿（`soloEpisodes/`、`soloRegistry.ts`、`soloScript.ts`）、统一男/女声线配置（`voices.ts`）及校验单测 | 仅被工作台与管线引用 | ✅ |
| `pipelines/podcast/` | 产物 2 → 3：Fish Audio `s3-pro-free` / Edge TTS 单人男声与女声合成、边缘静音修剪、母带响度、动态 BGM 混音（`mix-bgm.ts`）与 MD 导出 | 本地 CLI 脚本 | ✅ |
| `pipelines/video/` | 产物 4：宏观视觉设定卡 + 七幕分幕精造（`plans/<slug>/{continuity,act-1..7,index}.ts`）+ GPT Image 2.5 切片静帧 + 句中锚点 + 四档剪辑语法 + Remotion 顶栏 / FFmpeg 共享缓存总装与 100% 分幕审片管线 | 本地 CLI 脚本 | ✅ |
| `artifacts/` | 本地固定产物目录（按书目聚合，工作台直接静态挂载） | 本地文件系统 | 文本/JSON ✅；音视频/原稿/生图/BGM ❌ |
| `docs/` | 创作规范、生产规则与设计文档 | 本地参考文档 | ✅ |
| `.agents/skills/` | 项目级 Agent Skills（覆盖 4 阶段产物制作与盘点） | Antigravity 自动发现 | ✅ |

## 2. 固定产物目录规范（`artifacts/`）

```text
artifacts/
├── sources/                                                # 【仅本地】原书底本 Markdown (<slug>.md)
├── bgm/                                                    # 【仅本地】本地 BGM 声景曲库（默认 podcast-lofi/ 10 首曲库池，另含 editorial-piano/）
└── <book-slug>/
    ├── podcast/
    │   ├── essay/                                          # 【入 Git】连载专栏 Markdown 稿件（01-*.md .. 0N-*.md）
    │   ├── solo-script.md                                  # 【入 Git】产物 2 单人节拍演播稿可读导出
    │   ├── solo-male-fish.timings.json                     # 【入 Git】产物 3 男声版（林舟）节拍级时间戳
    │   ├── solo-female-fish.timings.json                   # 【入 Git】产物 3 女声版（苏晴）节拍级时间戳
    │   ├── solo-fish.timings.json                          # 【入 Git】单声线默认节拍级时间戳
    │   └── solo[-voice]-fish[-bgm].mp3                     # 【仅本地】产物 3 干声与动态 BGM 混音音频
    └── video/
        ├── solo[-voice][-variant]-storyboard.json          # 【入 Git】电影分镜时间轴、视觉设定卡与剪辑语法清单
        ├── frames/                                         # 【仅本地】GPT Image 2.5 电影切片静帧
        └── solo[-voice][-act-N|-variant]-final.mp4         # 【仅本地】1080p 单幕成品、样片与全七幕总装成片
```

## 3. 常用命令速查

```bash
# 公开领读静态站（仅产物 1）
npm run dev                  # http://localhost:3000
npm run build                # 构建纯静态产物至 dist/（< 1 MB）
npm run preview              # 预览 dist/

# 本地产物制作工作台（仅绑定 127.0.0.1，直接挂载 artifacts/）
npm run workbench            # http://127.0.0.1:3001
npm run workbench:build      # 校验工作台前端打包（不复制大体积媒体文件）

# 本地单人双声线播客生产与动态 BGM 混音（Fish Audio s3-pro-free / Edge TTS）
npm run podcast:export -- --book <slug>                                              # 导出单本书可读演播稿
npm run podcast:solo -- --book <slug> --voice both --provider fish                   # 同时合成男声版与女声版
npm run podcast:mix -- --book <slug> [--voice female] --provider fish                # 叠加本地动态 BGM 声景（默认 podcast-lofi 曲库）

# 电影纪录片分幕精造、单页 4×4 审片与全片无损总装
npm run video:storyboard -- --book <slug> --source solo [--voice female] --provider fish
npm run video:image -- --book <slug> --source solo [--voice female] --act act-2 --size 1536x1024 --concurrency 5
npm run video:audit -- --book <slug> --source solo [--voice female] --act act-2
npm run video:render -- --book <slug> --source solo [--voice female] --act act-2 --bgm --workers 4   # 单幕独立版
npm run video:render -- --book <slug> --source solo [--voice female] --bgm --workers 4               # 全片无损总装
npm run video:audit -- --book <slug> --source solo [--voice female]                                  # 全片漂移复核

# 质量校验与审计
npm run audit                # 一键输出全书目产物 1~4 矩阵、公开站隔离与 Git 边界检查
npm run lint                 # TypeScript 全仓零报错检查
npm test                     # 运行领读专栏与单人播客全部单元测试
```

## 4. 项目级 Skills 一览

- `produce-reading`：产物 1（30 秒阅读决策卡 + 深度连载专栏）创作、入库与单测验收
- `produce-podcast-script`：产物 2（单人精细节拍播客演播稿）创作、自洽校验与导出
- `produce-podcast-audio`：产物 3（男声 / 女声双版本单人播客音频与动态 BGM 混音）离线合成与质检
- `produce-podcast-video`：产物 4（宏观设定卡锁定、分幕精造单页 4×4 审片、单幕独立出片与全片无损总装）自动化视频生产流程
- `audit-artifacts`：全书目产物 1~4 盘点、单测/构建体检与 Git 忽略校验
