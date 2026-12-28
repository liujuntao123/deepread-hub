# deepread-hub 项目协作与架构边界约束

本仓库包含严格隔离的三层职责，所有开发、内容生产与文档修订必须遵守以下边界：

1. **公开 Web 静态站（`apps/web/` + `content/reading/`）**
   - 仅承载 **产物 1（深度领读专栏：30 秒客观阅读决策卡 + 线性连载长文）**，构建输出到 `dist/`。
   - **禁止**引入 `content/podcast/`、`pipelines/` 或 `artifacts/` 中的任何代码、文案或媒体文件。
   - **禁止**将电子书原稿或播客音频放入 `apps/web/public/`。
2. **本地制作工作台（`apps/workbench/`）**
   - 仅用于本地 `127.0.0.1:3001` 检视产物状态与单人播客/视频试看（`npm run workbench`），静态挂载本地固定目录 `artifacts/`。
   - 不与公开 Web 站耦合，不对外部署。
3. **本地生产管线、规范文档与产物（`pipelines/`、`docs/`、`artifacts/`、`.agents/skills/`）**
   - 每本书以统一的 `bookSlug` 关联四阶段产物：
     - 输入源：`artifacts/sources/<slug>.md`（仅本地，`.gitignore`）
     - 产物 1：`content/reading/books/<slug>.ts`（入 Git，公开 Web 展示，配合 `artifacts/<slug>/podcast/essay/` 连载源稿）
     - 产物 2：`content/podcast/soloEpisodes/<camelCaseSlug>Solo.ts` + `artifacts/<slug>/podcast/solo-script.md`（入 Git）
     - 产物 3：`artifacts/<slug>/podcast/solo-{male,female}-{fish,edge}.timings.json`（及默认 `solo-fish.timings.json`，入 Git）+ 对应 `*.mp3` / `*-bgm.mp3`（仅本地，`.gitignore`），默认主模型为 Fish Audio `s3-pro-free`，保留男声（林舟）与女声（苏晴）双版本供选择，支持 `podcast:mix` 叠加本地 `artifacts/bgm/` 免版税动态声景
     - 产物 4：`artifacts/<slug>/video/solo[-voice][-variant]-storyboard.json`（入 Git）+ `frames/*.png` / `solo[-voice][-act-N|-variant]-final.mp4`（仅本地，`.gitignore`），默认采用「宏观视觉设定卡（`continuity.ts`）+ 分幕精造（`act-1..7.ts`，每幕 ~3–4 分钟 / 单页 4×4 `video:audit --act` 100% 逐帧核验）+ 共享切片缓存无损总装」电影纪录片架构
4. **文档修订准则**
   - 修订项目规范、技能说明与协作文档时，先明确修订意图，再输出完整新版：
     - **守界**：讨论过程中的解释说明与举例仅作理解用途，正文保持纯规范表达，不含修订理由、元评论或旧版痕迹。
     - **转译**：定位需调整的章节或方向后，以目标文档自身的正面规范语言重写，直接融入原有语体结构。
     - **重建**：以旧版为诊断参考，直接重塑完整自洽的新版全文，不在正文保留修补痕迹或变更记录。
5. **验证命令**
   - 每次改动后必须保证 `npm run lint`、`npm test`、`npm run build` 全部通过；提交前确认 `git status` 不包含 `.mp3`、`.wav`、`.ogg`、`.mp4`、`artifacts/sources/`、`artifacts/bgm/` 或 `video/frames/`。
