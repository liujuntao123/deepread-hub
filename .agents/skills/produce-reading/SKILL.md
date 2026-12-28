---
name: produce-reading
description: >-
  Use this skill when creating a new book's deep analysis column (30秒阅读决策卡 +
  深度连载专栏) or revising existing reading data in deepread-hub.
---

# 图书深度解读专栏制作流程

用于从原书底本创作「30 秒客观阅读决策卡 + 深度连载专栏」并入库到公开静态站（`apps/web` + `content/reading`）。

## 前置规范
开始创作前，先阅读 [book-reading-guide.md](../../../docs/book-reading-guide.md)，以「知识付费专栏级别的真实认知回报」为核心标尺开展写作与审校。

## 标准步骤

1. **通读原书底本与全书脉络规划**
   - 确认本地 `artifacts/sources/<book-slug>.md` 存在（仅本地保留，不入 Git）。
   - 完整通读原书，吃透核心命题、底层机制、关键案例数据及其理论边界，围绕递进的谜题线索规划连载篇目（通常 5–8 篇），确保每篇拥有清晰聚焦的单一追问。

2. **分篇撰写并审校打磨连载专栏**
   - 在 `artifacts/<book-slug>/essay/` 下按序号编写独立长文（`01-*.md` … `0N-*.md`）。
   - 写作过程坚持谜题切入、沙漏式收放、“问题—观点—理由—证据”的清晰骨架与透明澄澈的当代中文表达；原书关键实验、历史现场与引文均对照底本核验准确。
   - 逐篇执行交付前审校：排查平淡复述、抽象大词空转、隐含前提漏洞、翻译腔或学术腔及过长臃肿段落，确保每篇均具备独立主笔洞见与顺畅的阅读流动感。

3. **撰写 30 秒客观阅读决策卡**
   - 跳出原书滤镜，站在付费读者立场完成多维 5 分制客观评分（`overallScore` 及各维度 `dimensions`）、一句话直白定性（`oneLineVerdict`）、核心主张（`coreThesis`）、购书与跳读建议（`buyAdvice`）及理论边界对照（`boundarySummary`）。

4. **编写书目数据模块并注册**
   - 参照 [types.ts](../../../content/reading/types.ts) 的 `BookReadingDataset` 契约，在 `content/reading/books/<book-slug>.ts` 中写入 `decisionCard` 与 `articles`，统一导出 `export const BOOK_DATASET: BookReadingDataset`。
   - 保持 `blocks` 纯净无原始 Markdown 标题残留，精准保留 `paragraph`、`quote`（含合理 `attribution`）与 `list` 结构。
   - 在 [metas.ts](../../../content/reading/metas.ts) 的 `BOOK_CATALOG_METAS` 中登记轻量元数据（保持 `coreThesis`、`oneLineVerdict` 及 `stats` 字数/篇数/总评与 `BOOK_DATASET` 严格同步）。
   - 在 [catalog.ts](../../../content/reading/catalog.ts) 的 `loadBookDataset` 与 [registry.ts](../../../content/reading/registry.ts) 的 `BOOK_DATASETS_BY_SLUG` 中完成注册。

5. **全自动验收**
   - 运行类型检查、单元测试、静态站构建与边界审计：
     ```bash
     npm run lint && npm test && npm run build && npm run audit
     ```
   - 确认 `dist/` 仅包含纯静态前端资源，且 `artifacts/sources/` 未进入 Git 跟踪。
