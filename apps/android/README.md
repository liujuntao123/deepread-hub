# deepread-hub Android 客户端（云端自动构建）

通过 **移动端同构内核（`apps/mobile`）+ Capacitor 9 + GitHub Actions** 将阅读应用打包为独立 Android APK，**本地无需安装 JDK、Android Studio 或 Android SDK**。

## 构建架构

- 同构前端与内容基线：直接封装 `apps/mobile/dist/`，内置 `content/reading/` 离线书库，包含独立搜索筛选页、最近阅读续读卡、右侧折叠工具组、段落划线笔记、暖纸护眼主题、Canvas 2D 金句卡片与飞书多维表格云端增量同步。
- 原生壳与能力桥接：`apps/android/capacitor.config.json` 集成 `CapacitorHttp` 原生网络请求（无 CORS 限制直连飞书 Open API）、Android 物理返回键、状态栏主题联动与系统原生分享。
- 云端流水线：[`.github/workflows/android-apk.yml`](../../.github/workflows/android-apk.yml) 在 GitHub `ubuntu-latest` 中自动执行构建、生成图标与开屏、正式签名打包、验签并发布至 GitHub Releases。

## 触发构建与下载 APK

1. 推送 `content/reading/**`、`apps/mobile/**` 或 `apps/android/**` 到 `main`，或在 GitHub 仓库的 **Actions → Build Android APK** 页面点击 **Run workflow** 手动触发。
2. 构建完成后自动发布至 **GitHub Releases**（`main` 分支持续更新 `android-latest`，打 `v*` 标签则归档对应正式版本 Release），手机浏览器打开仓库 Releases 页面点击 `.apk` 即可下载安装。

## GitHub Actions Secrets 配置

### 1. 正式签名（覆盖升级保留本地记录）

在仓库 **Settings → Secrets and variables → Actions** 中配置以下 4 个 Secret 后，流水线将自动构建正式签名的 Release APK 并通过 `apksigner verify` 校验签名完整性（未配置时自动回退为 Debug APK）：

- `ANDROID_KEYSTORE_BASE64`：`.keystore` / `.jks` 证书文件的 Base64 编码
- `ANDROID_KEYSTORE_PASSWORD`：Keystore 密码
- `ANDROID_KEY_ALIAS`：密钥别名
- `ANDROID_KEY_PASSWORD`：密钥密码

使用同一证书签名的 Release APK 可在手机上直接覆盖安装升级，保留本地阅读进度、书签、划线笔记与云端书库缓存。

### 2. 飞书多维表格云端书库只读凭据（可选）

配置以下 Secret 后，APK 将在启动及手动同步时通过 `CapacitorHttp` 原生直连飞书多维表格自动拉取最新书目（仍支持在 App 同步面板中本机覆盖）：

- `FEISHU_READER_APP_ID`：独立只读飞书应用 App ID
- `FEISHU_READER_APP_SECRET`：独立只读飞书应用 App Secret
- `FEISHU_BASE_TOKEN` / `FEISHU_BOOKS_TABLE_ID` / `FEISHU_ARTICLES_TABLE_ID`：可选覆盖项（留空时自动使用 `content/reading/feishu.config.json`）
