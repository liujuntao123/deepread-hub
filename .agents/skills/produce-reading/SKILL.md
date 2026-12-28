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
   - 通读全书，吃透核心命题、底层机制与关键案例，按递进的思想线索规划连载篇目（通常 5–8 篇）。

2. **分篇撰写并打磨连载专栏**
   - 在 `artifacts/<book-slug>/essay/` 下按序号编写独立长文（`01-*.md` … `0N-*.md`）。
   - 逐篇推敲：围绕「这篇内容是否真的配得上读者付费与花时间」审视观点深度、推进张力、论证自足度与当代中文转译质感。

3. **撰写 30 秒客观阅读决策卡**
   - 跳出原书滤镜，站在付费读者立场完成多维 5 分制客观评分（`overallScore` 及各维度 `dimensions`）、一句话直白定性（`oneLineVerdict`）、核心主张（`coreThesis`）、购书与跳读建议（`buyAdvice`）及理论边界对照（`boundarySummary`）。

4. **编写书目数据模块并注册**
   - 参照 [types.ts](../../../content/reading/types.ts) 的 `BookReadingDataset` 契约，在 `content/reading/books/<book-slug>.ts` 中写入 `decisionCard` 与 `articles`，统一导出 `export const BOOK_DATASET: BookReadingDataset`。
   - 在 [metas.ts](../../../content/reading/metas.ts) 的 `BOOK_CATALOG_METAS` 中登记轻量元数据（保持 `coreThesis`、`oneLineVerdict` 及 `stats` 字数/篇数/总评与 `BOOK_DATASET` 严格同步）。
   - 在 [catalog.ts](../../../content/reading/catalog.ts) 的 `loadBookDataset` 与 [registry.ts](../../../content/reading/registry.ts) 的 `BOOK_DATASETS_BY_SLUG` 中完成注册。

5. **全自动验收**
   - 运行类型检查、单元测试、静态站构建与边界审计：
     ```bash
     npm run lint && npm test && npm run build && npm run audit
     ```
   - 确认 `dist/` 仅包含纯静态前端资源，且 `artifacts/sources/` 未进入 Git 跟踪。
