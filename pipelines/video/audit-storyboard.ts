import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { getSoloPodcastEpisodeByBookSlug } from '../../content/podcast/soloRegistry.ts';
import { toPlainReadableText } from '../../content/podcast/script.ts';
import type { VideoStoryboard } from './types.ts';

const execFileAsync = promisify(execFile);

function readArg(args: string[], flag: string, fallback = ''): string {
  const idx = args.indexOf(flag);
  if (idx >= 0 && args[idx + 1]) return args[idx + 1];
  return fallback;
}

async function fileExistsNonEmpty(p: string): Promise<boolean> {
  try {
    const stat = await fs.stat(p);
    return stat.size > 0;
  } catch {
    return false;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const bookSlug = readArg(args, '--book', 'amusing-ourselves-to-death');
  const sourceArg = readArg(args, '--source', 'solo');
  const voiceArg = readArg(args, '--voice', 'default');
  const variantArg = readArg(args, '--variant', '');
  const actArg = readArg(args, '--act', '');

  const isSolo = sourceArg === 'solo';
  const voiceSuffix =
    isSolo && (voiceArg === 'male' || voiceArg === 'female') ? `-${voiceArg}` : '';
  const variantSuffix = isSolo && variantArg ? `-${variantArg}` : '';
  const storyboardFilename = isSolo
    ? `solo${voiceSuffix}${variantSuffix}-storyboard.json`
    : 'storyboard.json';

  const bookDir = path.resolve(process.cwd(), 'artifacts', bookSlug);
  const storyboardPath = path.join(bookDir, 'video', storyboardFilename);
  const framesDir = path.join(bookDir, 'video', 'frames');
  const cacheSubdir = isSolo ? `solo${voiceSuffix}${variantSuffix}` : 'dual';
  const auditDir = actArg
    ? path.resolve(process.cwd(), '.cache', 'video', bookSlug, cacheSubdir, 'audit', actArg)
    : path.resolve(process.cwd(), '.cache', 'video', bookSlug, cacheSubdir, 'audit');
  await fs.mkdir(auditDir, { recursive: true });

  const storyboard = JSON.parse(await fs.readFile(storyboardPath, 'utf8')) as VideoStoryboard;
  const targetScenes = actArg
    ? storyboard.scenes.filter((s) => s.actId === actArg)
    : storyboard.scenes;
  if (targetScenes.length === 0) {
    throw new Error(`分镜 ${storyboardFilename} 中未找到幕次 ${actArg} 的镜头。`);
  }
  const soloEpisode = isSolo ? getSoloPodcastEpisodeByBookSlug(bookSlug) : undefined;
  const segMap = new Map((soloEpisode?.segments ?? []).map((s) => [s.id, s]));

  const errors: string[] = [];
  const scopeLabel = actArg ? ` | 幕次：${actArg}` : '';
  const scopeDur = targetScenes.reduce((acc, s) => acc + (s.endSec - s.startSec), 0);
  const manifestLines: string[] = [
    `# 全镜音画一致性逐帧审计清单 — ${storyboard.bookTitle} (${storyboardFilename}${scopeLabel})`,
    '',
    `- 核验镜数：${targetScenes.length} 镜 | 覆盖时长：${scopeDur.toFixed(2)}s（全片总时长 ${storyboard.totalDurationSec.toFixed(2)}s）`,
    `- 请配合同目录 \`sheet-*.png\`（4×4 行优先编号顺序）逐镜核对：人物身份/性别/着装是否与口播一致、无人物场景是否误入无关人物、时代与地域是否吻合、无画内杂字。`,
    '',
  ];

  // 1. Verify frame presence + beat continuity + assemble shot-by-shot spoken manifest
  const imagePaths: Array<{ sceneId: string; filePath: string }> = [];
  for (let i = 0; i < targetScenes.length; i += 1) {
    const sc = targetScenes[i];
    if (sc.imageFile) {
      const fullPath = path.join(framesDir, sc.imageFile);
      if (!(await fileExistsNonEmpty(fullPath))) {
        errors.push(`${sc.sceneId}: 缺少画面文件 ${sc.imageFile}`);
      } else {
        imagePaths.push({ sceneId: sc.sceneId, filePath: fullPath });
      }
    }

    const spokenBeats: string[] = [];
    const seg = segMap.get(sc.startSegmentId);
    if (seg) {
      const startB = sc.startBeatIndex ?? 0;
      const endB = sc.endBeatIndex ?? seg.beats.length - 1;
      for (let b = startB; b <= endB; b += 1) {
        if (seg.beats[b]) {
          spokenBeats.push(`[#${b}] ${toPlainReadableText(seg.beats[b].text)}`);
        }
      }
    }

    const dur = (sc.endSec - sc.startSec).toFixed(1);
    const sheetNum = Math.floor(i / 16) + 1;
    const slotNum = (i % 16) + 1;
    const cutTag = sc.transition ?? 'fade';
    const intensityTag = sc.motionIntensity ?? 'normal';
    const scaleTag = sc.shotCard?.shotScale ?? 'freeform';
    const phraseNote = sc.startPhrase ? ` | phrase="${sc.startPhrase}"` : '';
    const reuseNote = sc.reuseExistingFrame ? ' | REUSE/CALLBACK' : '';
    manifestLines.push(
      `## ${sc.sceneId}（sheet-${sheetNum} #${slotNum}）| ${sc.startSec.toFixed(1)}s → ${sc.endSec.toFixed(1)}s (${dur}s) | ${sc.imageFile ?? sc.layout}`,
      `- **剪辑语法**：cut=\`${cutTag}\` | motion=\`${sc.motion}(${intensityTag})\` | scale=\`${scaleTag}\`${phraseNote}${reuseNote}`,
      `- **画面提示词**：${sc.imagePrompt ?? '(复用既有已审核帧)'}`,
      `- **对应口播节拍**：${spokenBeats.join(' / ') || '(非单人节拍分镜)'}`,
      ''
    );
  }

  // 2. Build 4x4 contact sheets covering 100% of all frames
  const perSheet = 16;
  const sheetPaths: string[] = [];
  for (let offset = 0; offset < imagePaths.length; offset += perSheet) {
    const batch = imagePaths.slice(offset, offset + perSheet);
    const sheetIdx = Math.floor(offset / perSheet) + 1;
    const outSheet = path.join(auditDir, `sheet-${sheetIdx}.png`);
    const inputs: string[] = [];
    const filters: string[] = [];
    const labels: string[] = [];
    const cols = 4;

    batch.forEach((item, idx) => {
      inputs.push('-i', item.filePath);
      filters.push(
        `[${idx}:v]scale=480:270:force_original_aspect_ratio=increase,crop=480:270[v${idx}]`
      );
      labels.push(`[v${idx}]`);
    });

    const layout = batch
      .map((_, idx) => `${(idx % cols) * 480}_${Math.floor(idx / cols) * 270}`)
      .join('|');
    const filterComplex =
      batch.length === 1
        ? `${filters[0]}`
        : `${filters.join(';')};${labels.join('')}xstack=inputs=${batch.length}:layout=${layout}:fill=black[out]`;

    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        ...inputs,
        '-filter_complex',
        filterComplex,
        '-map',
        batch.length === 1 ? '[v0]' : '[out]',
        '-frames:v',
        '1',
        outSheet,
      ],
      { maxBuffer: 16 * 1024 * 1024 }
    );
    sheetPaths.push(outSheet);
  }

  // 3. Check cumulative timing drift against cached clips if rendered
  const clipsDir = path.resolve(process.cwd(), '.cache', 'video', bookSlug, cacheSubdir, 'slide-clips');
  let driftReport = '尚未渲染切片缓存（完成 video:render 后可复查累计时长漂移）';
  try {
    const clipEntries = (await fs.readdir(clipsDir)).filter((f) => f.endsWith('.mp4'));
    const clipStats = await Promise.all(
      clipEntries.map(async (f) => ({
        f,
        mtime: (await fs.stat(path.join(clipsDir, f))).mtimeMs,
      }))
    );
    let cumSec = targetScenes[0]?.startSec ?? 0;
    let maxDrift = 0;
    let checked = 0;
    for (const sc of targetScenes) {
      const latest = clipStats
        .filter((x) => x.f.startsWith(`${sc.sceneId}-`))
        .sort((a, b) => b.mtime - a.mtime)[0];
      if (!latest) continue;
      const { stdout } = await execFileAsync('ffprobe', [
        '-v',
        'error',
        '-show_entries',
        'format=duration',
        '-of',
        'default=nw=1:nk=1',
        path.join(clipsDir, latest.f),
      ]);
      const dur = Number.parseFloat(stdout.trim());
      if (Number.isFinite(dur)) {
        const drift = Math.abs(cumSec - sc.startSec);
        if (drift > maxDrift) maxDrift = drift;
        if (drift > 0.25) {
          errors.push(
            `${sc.sceneId}: 音画时间轴偏移 ${drift.toFixed(2)}s（实际 ${cumSec.toFixed(2)}s vs 分镜 ${sc.startSec.toFixed(2)}s）`
          );
        }
        cumSec += dur;
        checked += 1;
      }
    }
    if (checked > 0) {
      driftReport = `已核验 ${checked}/${targetScenes.length} 镜切片，最大累计偏移 ${maxDrift.toFixed(3)}s（标准 <= 0.25s）`;
    }
  } catch {
    // clip cache not built yet
  }

  const manifestPath = path.join(auditDir, 'manifest.md');
  manifestLines.splice(4, 0, `- **时间轴偏移核验**：${driftReport}`);
  await fs.writeFile(manifestPath, `${manifestLines.join('\n')}\n`, 'utf8');

  console.log(`[video:audit] ${bookSlug} (${storyboardFilename})`);
  console.log(`  • 逐镜口播与提示词对照表：${manifestPath}`);
  for (const sp of sheetPaths) {
    console.log(`  • 全帧总览表：${sp}`);
  }
  console.log(`  • ${driftReport}`);

  if (errors.length > 0) {
    console.error('\n❌ 发现音画分镜错误：');
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log('✅ 自动化结构与时间轴核验通过；请务必逐张审看上述全帧总览表，确认 100% 镜头与口播语义匹配。');
}

main().catch((err) => {
  console.error('[video:audit] Error:', err);
  process.exit(1);
});
