# deepread-hub 移动端同构客户端（APK & 移动端 Web 共享）

本目录承载**深度解读**的移动端阅读应用，基于 Taro H5 + React + TypeScript 构建，产出的 `apps/mobile/dist/` 同时服务于两个分发端：

- **Android 原生 APK**：由 `apps/android/`（Capacitor 9）封装，支持物理返回键、状态栏主题联动、原生分享、Canvas 2D 金句卡片导出以及 `CapacitorHttp` 原生直连飞书多维表格云端同步。
- **移动端 Web（`/m/`）**：由根目录 `npm run build` 自动装配至 `dist/m/`，当桌面 Web 入口 `apps/web/` 检测到移动设备访问时自动路由跳转至此，实现 Web 移动端与 APK 100% 同构。

## 常用命令

在仓库根目录执行：

```bash
npm run mobile:dev     # 本地监听编译移动端应用
npm run mobile:build   # 生产构建至 apps/mobile/dist/
npm run mobile:lint    # TypeScript 类型检查
npm run build          # 一键构建移动端 + 桌面 Web，并自动装配 dist/m/
```

## 飞书多维表格云端书库（只读密钥直连）

移动端默认内置 `content/reading/` 全量书目保证离线零延迟首屏，同时在 Android APK 内支持通过原生 `CapacitorHttp` 直连飞书多维表格增量拉取新增或修订书目并持久化离线缓存：

1. **云端发布（开发者本地执行，使用 `lark-cli`）**：
   ```bash
   lark-cli auth login   # 首次或 token 过期时登录个人飞书身份
   npm run feishu:init   # 创建「深度解读 · 云端书库」多维表格（书目总表 + 连载专栏）并写入 content/reading/feishu.config.json
   npm run feishu:sync   # 基于内容哈希增量同步全部书目与连载至飞书多维表格（支持 --dry-run 校验）
   ```
2. **只读读取权限配置（安全边界）**：
   - 在飞书开放平台创建一个独立的**只读 Reader 自建应用**，仅授予多维表格只读权限（`bitable:app:readonly` / `base:record:read` + `base:table:read`），不开启任何写入、消息、通讯录或云文档管理权限。
   - 在飞书多维表格右上角「…」→「添加文档应用」中，仅向该只读应用授予**可阅读**权限。
3. **客户端接入方式（二选一）**：
   - **自动化构建注入（推荐）**：在 GitHub 仓库 Secrets 中配置 `FEISHU_READER_APP_ID` 与 `FEISHU_READER_APP_SECRET`（`baseToken` 与两张表 ID 自动读取 `content/reading/feishu.config.json`，也可通过 `FEISHU_BASE_TOKEN`、`FEISHU_BOOKS_TABLE_ID`、`FEISHU_ARTICLES_TABLE_ID` 覆盖）。
   - **App 内本机配置**：点击书库顶栏「云端」图标打开同步面板，展开「只读飞书数据源配置」填入只读凭据并一键保存测试同步。
