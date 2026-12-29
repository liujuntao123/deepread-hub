# deepread-hub 微信小程序端

基于 **Taro 4 + React 18 + TypeScript** 构建的「深度解读」微信小程序客户端，直接复用仓库根目录的 `content/reading/` 专栏数据，零服务端依赖随包发布。

## 核心功能

- **书库首页（`pages/library/index`）**：顶部伪搜索按钮直达独立搜索筛选页、首页顶部「最近阅读」续读焦点卡（记录精确滚动位置并一键恢复）、整卡直达高扫读密度书目卡片、底部半屏「我的阅读笔记」面板（划线摘录回跳/制卡 + 收藏篇目）、白昼/暖纸/暗室三主题切换。
- **搜索与筛选页（`pages/search/index`）**：独立搜索筛选工作台，提供最近搜索历史记录、多列主题分类网格（带书目计数，适配大规模分类扩展）、默认/评分/时长排序与实时匹配结果直达。
- **专栏阅读（`pages/reader/index`）**：顶部极简分段切换栏、4rpx 实时阅读进度条与剩余阅读时长提示；渐进披露式 30 秒决策卡（2 列维度矩阵点选看评语、购买建议分段切换、可折叠能力边界）；右侧悬浮可收起垂直 Icon 工具组（随时切换上一章/下一章、目录、收藏、排版设置、分享与回顶，下滑阅读时自动贴边收起为极窄进度把手释放全屏视野）；轻点段落快速划线高亮、复制纯文本或调用 Canvas 2D 生成高清瑞士风金句/书评海报卡片；三档字号 + 白昼/暖纸护眼/暗室三套纸张主题；目录自动标记已读篇目。

## 常用命令（仓库根目录执行）

```bash
# 首次安装小程序端依赖（含 miniprogram-ci）
npm --prefix apps/miniprogram install

# 类型检查与生产构建（输出到 apps/miniprogram/dist）
npm run mp:lint
npm run mp:build

# WSL 无头预览与上传（基于 miniprogram-ci）
npm run mp:ci:check     # 检查 AppID、私钥、构建产物是否就绪
npm run mp:preview      # 构建并生成真机预览二维码（apps/miniprogram/.ci-preview.jpg）
npm run mp:upload       # 构建并上传代码到微信公众平台「版本管理」
```

## WSL 命令行发布配置（`miniprogram-ci`）

1. 登录 [微信公众平台](https://mp.weixin.qq.com/)，进入 **开发管理 → 开发设置 → 小程序代码上传**：
   - 记录正式 **AppID**；
   - 生成并下载 **小程序代码上传密钥**（如 `private.wxXXXXXXXX.key`），放入 `apps/miniprogram/` 目录；
   - 在 **小程序代码上传 IP 白名单** 中添加本机公网出口 IP（或按需关闭白名单校验）。
2. 复制模板文件创建本地凭据配置（已被 `.gitignore` 忽略，绝不入库）：
   ```bash
   cp apps/miniprogram/.ci.local.example.json apps/miniprogram/.ci.local.json
   ```
   将 `appid` 与 `privateKeyPath` 替换为你的真实值（也可改用环境变量 `MP_APPID` / `MP_PRIVATE_KEY_PATH`）。
3. 运行预检与真机预览 / 上传：
   ```bash
   npm run mp:ci:check
   npm run mp:preview
   # 传自定义版本号与备注上传体验版/提审版：
   npm run mp:upload -- --version 1.0.1 --desc "新增书目专栏"
   # 若希望直接在终端输出二维码而非图片：
   npm run mp:preview -- --qr terminal
   ```

> 说明：`miniprogram-ci` 覆盖**编译后真机预览与代码上传**，不包含开发者工具模拟器面板与实时控制台/网络抓包；如需真机排查，可在微信预览版右上角菜单开启「打开调试（vConsole）」。
