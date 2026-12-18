---
name: produce-podcast-audio
description: >-
  Use this skill when synthesizing local solo-host podcast audio in selectable
  Male and Female voice editions (Artifact 3: Fish Audio s3-pro-free and Edge TTS),
  checking beat-level timings/loudness, or troubleshooting TTS synthesis in deepread-hub.
---

# 产物 3：单人双声线播客音频合成与质检流程

用于将产物 2（`content/podcast/soloEpisodes/<camelCaseSlug>Solo.ts`）在本地离线合成为**男声版（林舟）**与**女声版（苏晴）**两套广播级响度标准化的 MP3 音轨与节拍级时间戳 JSON。

## 前置检查
1. 确认目标书目已注册在 [soloRegistry.ts](../../../content/podcast/soloRegistry.ts) 且 `npm test` 通过。
2. 音频剪辑与母带默认使用随包安装的 `ffmpeg-static` 与 `ffprobe-static`，也可通过环境变量 `FFMPEG_PATH` / `FFPROBE_PATH` 覆盖。
3. 合成主力 Fish Audio `s3-pro-free` 音轨前，确认根目录 `.env` 中已配置有效的 `FISH_API_KEY`（参考 `.env.example`）。
4. 声线偏置、边缘静音修剪、离群响度保护与母带标准详见 [podcast-production-spec.md](../../../docs/podcast-production-spec.md) 第 2–5 节。

## 合成命令

```bash
# 同时合成男声版（林舟）与女声版（苏晴）Fish Audio s3-pro-free 成品（默认启用切片级缓存 .cache/podcast/solo/）
npm run podcast:solo -- --book <book-slug> --voice both --provider fish

# 单独合成男声版或女声版
npm run podcast:solo -- --book <book-slug> --voice male --provider fish
npm run podcast:solo -- --book <book-slug> --voice female --provider fish

# 按演播稿默认声线合成至 solo-fish.{mp3,timings.json}
npm run podcast:solo -- --book <book-slug> --provider fish

# 使用 Edge TTS 离线合成试听，或加 --no-cache 强制全量重录
npm run podcast:solo -- --book <book-slug> --voice both --provider edge
npm run podcast:solo -- --book <book-slug> --voice male --provider fish --no-cache

# 非破坏性叠加广播级动态 BGM 声景（片头铺底 + 换幕过门 + 结尾余韵，输出 *-bgm.mp3）
npm run podcast:mix -- --book <book-slug> --mode broadcast --profile editorial-piano
```

## 产出校验清单

1. **检查固定落盘目录**：`artifacts/<book-slug>/podcast/` 下应生成成对文件：
   - `solo-script.md`
   - `solo-male-fish.mp3` + `solo-male-fish.timings.json`（男声版）
   - `solo-female-fish.mp3` + `solo-female-fish.timings.json`（女声版）
2. **核对节拍异常与语速分层**：
   - 检查 `beatTimings` 中每个节拍的语速均处于正常区间（`2.0–9.5 字/秒`、单拍时长 `>= 0.6s`，异常数为 `0`）；
   - 确认不同角色（`narrative` / `pivot` / `emphasis` / `quote`）在真实音频中呈现出清晰的快慢与停顿分层；
   - 核查成片响度 `mean_volume` 处于 `-18 dB ~ -15 dB`、`max_volume <= -1.0 dB`。
3. **全仓审计与 Git 边界确认**：
   - 运行 `npm run audit`，确认单人播客状态与公开站隔离全部通过；
   - `solo-script.md` 与 `*.timings.json` 可正常提交入 Git，`*.mp3` 已被 `.gitignore` 忽略，提交前执行 `git status` 确认无音频大文件被误加。
