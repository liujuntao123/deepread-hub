---
name: produce-reading
description: >-
  Use this skill when creating a new book's deep reading column (Artifact 1)
  or revising existing reading data in deepread-hub (30秒阅读决策卡 + 深度连载专栏).
---

# 产物 1：图书深度领读专栏制作流程

用于从原书底本生产「30 秒客观阅读决策卡 + 深度连载专栏」数据并入库到公开静态站（`apps/web` + `content/reading`）。

## 前置规范
开始创作前，必须先完整阅读 [book-reading-guide.md](../../../docs/book-reading-guide.md)，严格遵循独立付费专栏主笔立场、观点作绳的线性结构、零背景可读的案例骨架、原著核心机制零遗漏及素净自然的中文表达准则。

## 标准步骤

1. **通读原书底本与全书脉络规划**
   - 确认本地 `artifacts/sources/<book-slug>.md` 存在（仅本地保留，不入 Git）。
   - 通读全书，将核心命题与论证脉络规划为 5–8 篇递进连载专栏，并提炼各篇核心追问、支柱案例与关键原句。

2. **分篇撰写并打磨连载专栏**
   - 在 `artifacts/<book-slug>/podcast/essay/` 下按序号编写独立长文（`01-*.md` … `0N-*.md`）。
   - 逐篇复审，确保每篇结构线性流畅、案例前提与落点完整、观点清晰克制，杜绝营销套话、夸张修饰与脱离主线的旁枝。

3. **撰写 30 秒客观阅读决策卡**
   - 从付费读者立场完成多维 5 分制客观评分（`overallScore` 及各维度 `dimensions`）、一句话大实话定性（`oneLineVerdict`）、核心主张（`coreThesis`）、购书与跳读建议（`buyAdvice`）及理论边界对照（`boundarySummary`）。

4. **编写书目数据模块并注册**
   - 参照 [types.ts](../../../content/reading/types.ts) 的 `BookReadingDataset` 契约，在 `content/reading/books/<book-slug>.ts` 中忠实写入 `decisionCard` 与 `articles`，统一导出 `export const BOOK_DATASET: BookReadingDataset`。
   - 在 [metas.ts](../../../content/reading/metas.ts) 的 `BOOK_CATALOG_METAS` 中登记轻量元数据（保持 `coreThesis`、`oneLineVerdict` 及 `stats` 字数/篇数/总评与 `BOOK_DATASET` 严格同步）。
   - 在 [catalog.ts](../../../content/reading/catalog.ts) 的 `loadBookDataset` 与 [registry.ts](../../../content/reading/registry.ts) 的 `BOOK_DATASETS_BY_SLUG` 中完成注册。
   - 严禁在 `content/reading/` 或 `apps/web/` 中引入任何 `content/podcast/`、`pipelines/` 或 `artifacts/` 引用。

5. **全自动验收**
   - 运行全量类型检查、单元测试、公开站构建与边界审计：
     ```bash
     npm run lint && npm test && npm run build && npm run audit
     ```
   - 确认 `dist/` 仅包含纯静态前端资源（无音视频、无原书底本）。
