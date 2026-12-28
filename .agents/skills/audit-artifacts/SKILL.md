---
name: audit-artifacts
description: >-
  Use this skill when auditing project health, checking book reading columns,
  verifying static build cleanliness, or running pre-commit checks in
  deepread-hub.
---

# 全仓专栏盘点与健康体检流程

用于快速盘点全书目深度解读专栏的完整度，并核查静态构建产物与 Git 边界。

## 执行步骤

1. **运行一键审计 CLI**
   ```bash
   npm run audit
   ```
   自动检查并输出：
   - 各书目的原书底本（`artifacts/sources/<slug>.md`）、连载源稿（`artifacts/<slug>/essay/`）与专栏数据概览（篇数 / 总字数 / 客观总评）
   - `dist/` 静态站产物纯净度
   - Git 同步边界校验（确保 `artifacts/sources/` 与本地缓存未进入暂存或跟踪）

2. **执行全量静态检查、单测与构建**
   ```bash
   npm run lint && npm test && npm run build
   ```
