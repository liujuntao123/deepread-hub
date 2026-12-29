# deepread-hub 项目协作与架构边界约束

本仓库专注于**深度解读（图书深度解读专栏）**的创作与多端公开阅读发布，所有开发、内容生产与文档修订必须遵守以下边界：

1. **项目定位与职责边界**
   - 仅承载图书深度解读专栏（30 秒客观阅读决策卡 + 深度连载专栏）及共享内容源的多端阅读客户端：
     - 公开 Web 静态站：`apps/web/` + `content/reading/`，构建输出到 `dist/`。
     - 微信小程序端：`apps/miniprogram/`（Taro 4 + React + TypeScript），直接复用 `content/reading/` 随包构建，产物输出到 `apps/miniprogram/dist/`（`.gitignore`）。
   - **禁止**在本仓库引入口播脚本、TTS 音频、播客视频生产管线或音视频大文件；口播及相关衍生制作归属独立项目 `deepread-podcast`。
   - **禁止**将电子书原稿或本地原书底本放入 `apps/web/public/` 或 `apps/miniprogram/`；**禁止**将真实小程序上传私钥或 `project.private.config.json` 提交入库。
2. **目录与产物约定**
   - 每本书以统一的 `bookSlug` 组织：
     - 原书底本：`artifacts/sources/<slug>.md`（仅本地，`.gitignore`）
     - 连载源稿：`artifacts/<slug>/essay/01-*.md` … `0N-*.md`（入 Git）
     - 专栏数据模块：`content/reading/books/<slug>.ts`（入 Git，统一导出 `BOOK_DATASET`，并同步注册至 `metas.ts`、`catalog.ts`、`registry.ts`；Web 与小程序双端自动共享该单一事实源）
3. **写作方法论准则**
   - 创作前遵循 [book-reading-guide.md](docs/book-reading-guide.md)，以「对得起付费读者的认知回报」为最高标尺，追求独立主笔判断、自然递进的结构张力、自足的论证现场与有质感的当代中文转译。
4. **文档修订准则**
   - 修订项目规范、技能说明与协作文档时，先明确修订意图，再输出完整新版：
     - **守界**：讨论过程中的解释说明与举例仅作理解用途，正文保持纯规范表达，不含修订理由、元评论或旧版痕迹。
     - **转译**：定位需调整的章节或方向后，以目标文档自身的正面规范语言重写，直接融入原有语体结构。
     - **重建**：以旧版为诊断参考，直接重塑完整自洽的新版全文，不在正文保留修补痕迹或变更记录。
5. **验证命令**
   - 每次改动后必须保证 `npm run lint`、`npm test`、`npm run build`、`npm run audit` 全部通过；涉及小程序改动时同步通过 `npm run mp:lint` 与 `npm run mp:build`。提交前确认 `git status` 不包含 `artifacts/sources/`、`project.private.config.json`、私钥文件或任何未忽略的本地临时文件。
