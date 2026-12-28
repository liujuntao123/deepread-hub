# deepread-hub 架构说明与工作流总览

`deepread-hub`（**深度解读**）是一个纯粹的图书深度解读专栏静态站，专注承载每本书的「30 秒客观阅读决策卡 + 深度连载专栏」。口播演播稿、音频合成与视频生产由独立项目 `deepread-podcast` 负责并直接读取本仓库的专栏内容。

## 1. 目录职责划分

| 目录 / 文件 | 职责定位 | 运行形态 | Git 同步 |
| :--- | :--- | :--- | :---: |
| `apps/web/` | 公开深度解读专栏 Web 站（React + Tailwind + Vite） | 纯静态站 (`dist/`) | ✅ |
| `content/reading/` | 解读专栏数据（`books/<slug>.ts` 统一导出 `BOOK_DATASET`）、目录元数据（`metas.ts`）、懒加载目录（`catalog.ts`）、筛选逻辑与自检测试 | 被 `apps/web` 与外部衍生项目引用 | ✅ |
| `artifacts/` | 原书底本与连载 Markdown 源稿（按书目聚合） | 本地文件系统 | 连载源稿 ✅；原书底本 ❌ |
| `pipelines/audit.ts` | 全仓专栏完整性、静态站构建产物与 Git 边界审计 CLI | 本地 CLI 脚本 | ✅ |
| `docs/` | 创作方法论与架构文档 | 参考文档 | ✅ |
| `.agents/skills/` | 项目级 Agent Skills（覆盖专栏创作与全仓体检） | 自动发现 | ✅ |

## 2. 产物目录规范（`artifacts/`）

```text
artifacts/
├── sources/                         # 【仅本地，.gitignore】原书底本 Markdown (<slug>.md) 与电子书原件
└── <book-slug>/
    └── essay/                       # 【入 Git】深度解读连载专栏 Markdown 源稿（01-*.md .. 0N-*.md）
```

## 3. 常用命令速查

```bash
# 本地开发与静态站构建
npm run dev       # http://localhost:3000
npm run build     # 构建纯静态产物至 dist/
npm run preview   # 预览 dist/

# 质量校验与审计
npm run lint      # TypeScript 全仓零报错检查
npm test          # 运行解读专栏元数据同步与筛选测试
npm run audit     # 输出全书目解读专栏状态、dist/ 纯净度与 Git 边界审计
```

## 4. 项目级 Skills 一览

- `produce-reading`：图书深度解读专栏（30 秒阅读决策卡 + 深度连载专栏）创作、入库与验收
- `audit-artifacts`：全书目专栏盘点、测试构建体检与 Git 边界核查
