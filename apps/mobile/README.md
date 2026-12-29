# deepread-hub 移动端同构客户端（APK & 移动端 Web 共享）

本目录承载**深度解读**的移动端阅读应用，基于 Taro H5 + React + TypeScript 构建，产出的 `apps/mobile/dist/` 同时服务于两个分发端：

- **Android 原生 APK**：由 `apps/android/`（Capacitor 9）封装，支持物理返回键、状态栏主题联动、原生分享、Canvas 2D 金句卡片导出以及开机静默拉取 Web 站 `/api/` 静态书库接口实现免重装更新。
- **移动端 Web（`/m/`）**：由根目录 `npm run build` 自动装配至 `dist/m/`，当桌面 Web 入口 `apps/web/` 检测到移动设备访问时自动路由跳转至此，实现 Web 移动端与 APK 100% 同构。

## 常用命令

在仓库根目录执行：

```bash
npm run mobile:dev     # 本地监听编译移动端应用
npm run mobile:build   # 生产构建至 apps/mobile/dist/
npm run mobile:lint    # TypeScript 类型检查
npm run build          # 一键构建移动端 + 桌面 Web，并自动装配 dist/m/ 与 dist/api/
```

## 云端书库增量同步（Web 静态 JSON 接口）

移动端内置 `content/reading/` 全量书目保证离线零延迟首屏，同时通过 Web 站导出的纯静态 JSON 接口按内容哈希增量同步新书：

- 索引接口：`https://deepread-hub.aizhi.site/api/catalog.json`（含各书 `contentHash`）
- 单书接口：`https://deepread-hub.aizhi.site/api/books/<slug>.json`
- 同步机制：对比每本书的 `contentHash` 与随包内置/本地缓存哈希，仅下载新增或修订书目，并持久化到本地离线缓存；无新书时仅消耗一次约 4 KB 索引请求，无需任何密钥或鉴权配置。
- 自定义数据源：可在书库顶栏点击「云端」图标手动检查更新、清除缓存或临时切换自定义站点域名。
