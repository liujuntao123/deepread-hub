# deepread-hub Android 客户端（云端自动构建）

通过 **Taro H5 + Capacitor 9 + GitHub Actions** 将移动端阅读界面离线打包为独立 Android APK，**本地无需安装 JDK、Android Studio 或 Android SDK**。

## 构建架构

- 前端代码与内容单一事实源：复用 `apps/miniprogram/src/`（Taro H5 输出至 `apps/miniprogram/dist-h5/`）与 `content/reading/`，包含独立搜索筛选页、最近阅读续读卡、右侧悬浮工具组、段落划线笔记、暖纸护眼主题与 Canvas 2D 金句卡片。
- 原生壳与能力桥接：`apps/android/capacitor.config.json` 集成 Android 物理返回键、状态栏主题联动、系统原生分享与本地离线运行。
- 云端流水线：[`.github/workflows/android-apk.yml`](../../.github/workflows/android-apk.yml) 在 GitHub `ubuntu-latest` 中自动执行构建、生成图标与开屏、打包 APK 并产出下载制品。

## 触发构建与下载 APK

1. 推送 `content/reading/**`、`apps/miniprogram/**` 或 `apps/android/**` 到 `main`，或在 GitHub 仓库的 **Actions → Build Android APK** 页面点击 **Run workflow** 手动触发。
2. 构建完成后会自动发布到 **GitHub Releases**（`main` 分支默认持续更新 `android-latest`，打 `v*` 标签则归档对应正式版本 Release），直接在手机浏览器打开仓库 Releases 页面点击 `.apk` 即可下载安装；同时也会保留一份 Actions Artifact 备份。

## 可选：配置正式签名（支持覆盖升级不丢本地记录）

默认无密钥时流水线会产出可直接安装的 Debug APK；如需正式签名的 Release APK，可在 GitHub 仓库 **Settings → Secrets and variables → Actions** 中添加以下 4 个 Secret（未配置时自动回退 Debug 构建）：

- `ANDROID_KEYSTORE_BASE64`：`.jks` 证书文件的 Base64 编码
- `ANDROID_KEYSTORE_PASSWORD`：Keystore 密码
- `ANDROID_KEY_ALIAS`：密钥别名
- `ANDROID_KEY_PASSWORD`：密钥密码
