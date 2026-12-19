import fs from 'node:fs/promises';
import path from 'node:path';
import { getPodcastEpisodeByBookSlug } from '../../content/podcast/registry.ts';
import { estimateScriptDurationSeconds, toPlainReadableText } from '../../content/podcast/script.ts';
import { getSoloPodcastEpisodeByBookSlug } from '../../content/podcast/soloRegistry.ts';
import type { SoloBeatTiming, SoloTimingsPayload, SoloVoiceGender } from '../../content/podcast/soloTypes.ts';
import type { PodcastTtsProvider, SegmentTiming } from '../../content/podcast/types.ts';
import { SOLO_VIDEO_PLANS_BY_BOOK, VIDEO_PLANS_BY_BOOK } from './plans/index.ts';
import { DEFAULT_VIDEO_STYLE_BIBLE } from './styleBible.ts';
import type {
  DeclarativeVideoScene,
  DirectorShotCard,
  ShotScale,
  VideoAudioSource,
  VideoStoryboard,
  VideoStoryboardScene,
} from './types.ts';

const SHOT_SCALE_FRAMING: Record<ShotScale, string> = {
  establishing: 'Wide establishing 35mm documentary film still (24mm wide cinema lens, deep environmental context)',
  medium: 'Medium narrative 35mm documentary film still (50mm prime lens, natural shallow depth of field)',
  closeup: 'Intimate close-up 35mm documentary film still (85mm cinema lens, dramatic shallow depth of field, rich tactile detail)',
  insert: 'Macro physical-object insert 35mm documentary film still (100mm macro cinema lens, razor-sharp material texture, strictly no people, no humans)',
};

function composeShotCardPrompt(card: DirectorShotCard): string {
  const parts = [
    `${SHOT_SCALE_FRAMING[card.shotScale]}: ${card.sceneAnchor.trim().replace(/\.$/, '')}.`,
    `${card.focalAction.trim().replace(/\.$/, '')}.`,
  ];
  if (card.moodLight) {
    parts.push(`${card.moodLight.trim().replace(/\.$/, '')}.`);
  }
  return parts.join(' ');
}

function readArg(args: string[], flag: string, fallback: string): string {
  const idx = args.indexOf(flag);
  if (idx >= 0 && args[idx + 1]) {
    return args[idx + 1];
  }
  return fallback;
}

interface DualTimingsPayload {
  bookSlug: string;
  provider: PodcastTtsProvider;
  durationSec: number;
  timings: SegmentTiming[];
}

async function readExistingPromptHashes(storyboardPath: string): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  try {
    const raw = await fs.readFile(storyboardPath, 'utf8');
    const prev = JSON.parse(raw) as Partial<VideoStoryboard>;
    if (Array.isArray(prev.scenes)) {
      for (const s of prev.scenes) {
        if (s.sceneId && s.promptHash) {
          map.set(s.sceneId, s.promptHash);
        }
      }
    }
  } catch {
    // no previous storyboard
  }
  return map;
}

async function buildSoloStoryboard(params: {
  bookSlug: string;
  provider: PodcastTtsProvider;
  voiceArg: string;
  variantArg: string;
}): Promise<void> {
  const { bookSlug, provider, voiceArg, variantArg } = params;
  const variant = variantArg.trim();
  const planKey = variant ? `${bookSlug}:${variant}` : bookSlug;
  const plan = SOLO_VIDEO_PLANS_BY_BOOK[planKey];
  if (!plan) {
    throw new Error(`尚未为书目 ${planKey} 编写单人视频分镜计划（pipelines/video/plans/）。`);
  }

  const episode = getSoloPodcastEpisodeByBookSlug(bookSlug);
  if (!episode) {
    throw new Error(`未找到书目 ${bookSlug} 的单人播客演播稿。`);
  }

  const voiceOverride: SoloVoiceGender | undefined =
    voiceArg === 'male' || voiceArg === 'female' ? voiceArg : undefined;
  const stem = voiceOverride ? `solo-${voiceOverride}-${provider}` : `solo-${provider}`;
  const audioFile = `${stem}.mp3`;
  const timingsFile = `${stem}.timings.json`;
  const voiceSuffix = voiceOverride ? `-${voiceOverride}` : '';
  const variantSuffix = variant ? `-${variant}` : '';
  const storyboardFilename = `solo${voiceSuffix}${variantSuffix}-storyboard.json`;

  const artifactsRoot = path.resolve(process.cwd(), 'artifacts', bookSlug);
  const timingsPath = path.join(artifactsRoot, 'podcast', timingsFile);
  const videoDir = path.join(artifactsRoot, 'video');
  const storyboardPath = path.join(videoDir, storyboardFilename);

  const raw = await fs.readFile(timingsPath, 'utf8').catch(() => {
    throw new Error(`未找到单人精确时间戳文件：${timingsPath}。请先运行 npm run podcast:solo。`);
  });
  const payload = JSON.parse(raw) as SoloTimingsPayload;
  const fullAudioDurationSec = payload.durationSec;

  const segTimingsMap = new Map(payload.timings.map((t) => [t.segmentId, t]));
  const beatTimingsMap = new Map<string, SoloBeatTiming>();
  const beatPlainTextMap = new Map<string, string>();
  const segLastBeatMap = new Map<string, number>();

  for (const seg of episode.segments) {
    seg.beats.forEach((beat, bIdx) => {
      beatPlainTextMap.set(`${seg.id}#${bIdx}`, toPlainReadableText(beat.text));
    });
  }

  for (const bt of payload.beatTimings ?? []) {
    beatTimingsMap.set(`${bt.segmentId}#${bt.beatIndex}`, bt);
    const prevMax = segLastBeatMap.get(bt.segmentId) ?? -1;
    if (bt.beatIndex > prevMax) {
      segLastBeatMap.set(bt.segmentId, bt.beatIndex);
    }
  }

  const resolveWindow = (
    segId: string,
    beatIdx: number | undefined,
    edge: 'start' | 'end'
  ): { startSec: number; endSec: number } => {
    if (typeof beatIdx === 'number') {
      const bt = beatTimingsMap.get(`${segId}#${beatIdx}`);
      if (!bt) {
        throw new Error(`时间戳中不存在节拍 ${segId}#${beatIdx}。`);
      }
      return { startSec: bt.startSec, endSec: bt.endSec };
    }
    if (edge === 'start') {
      const bt0 = beatTimingsMap.get(`${segId}#0`);
      if (bt0) return { startSec: bt0.startSec, endSec: bt0.endSec };
    } else {
      const lastIdx = segLastBeatMap.get(segId);
      if (typeof lastIdx === 'number') {
        const btLast = beatTimingsMap.get(`${segId}#${lastIdx}`);
        if (btLast) return { startSec: btLast.startSec, endSec: btLast.endSec };
      }
    }
    const segT = segTimingsMap.get(segId);
    if (!segT) {
      throw new Error(`时间戳中不存在段落 ${segId}。`);
    }
    return { startSec: segT.startSec, endSec: segT.endSec };
  };

  const resolvePhraseAnchorSec = (item: DeclarativeVideoScene): number | null => {
    if (!item.startPhrase) return null;
    const beatIdx = item.startBeatIndex ?? 0;
    const key = `${item.startSegmentId}#${beatIdx}`;
    const bt = beatTimingsMap.get(key);
    const plain = beatPlainTextMap.get(key);
    if (!bt || !plain) {
      throw new Error(`分镜 ${item.sceneId} 的句中锚点无法定位节拍 ${key}。`);
    }
    const strip = (s: string) => s.replace(/[，。！？、；：——“”‘’「」『』《》\s]/g, '');
    let ratio = -1;
    const exactIdx = plain.indexOf(item.startPhrase);
    if (exactIdx >= 0) {
      ratio = exactIdx / Math.max(1, plain.length);
    } else {
      const cleanPlain = strip(plain);
      const cleanPhrase = strip(item.startPhrase);
      const cleanIdx = cleanPlain.indexOf(cleanPhrase);
      if (cleanIdx >= 0) {
        ratio = cleanIdx / Math.max(1, cleanPlain.length);
      }
    }
    if (ratio < 0) {
      throw new Error(
        `分镜 ${item.sceneId} 的 startPhrase="${item.startPhrase}" 未在 ${key} 中找到（原文：${plain}）。`
      );
    }
    const rawSec = bt.startSec + ratio * bt.durationSec - 0.14;
    const clamped = Math.max(bt.startSec, Math.min(bt.endSec - 0.45, rawSec));
    return Number(clamped.toFixed(2));
  };

  const prevHashes = await readExistingPromptHashes(storyboardPath);
  const scenes: VideoStoryboardScene[] = [];

  for (let i = 0; i < plan.scenes.length; i += 1) {
    const item = plan.scenes[i];
    resolveWindow(item.startSegmentId, item.startBeatIndex, 'start');
    const endWin = resolveWindow(item.endSegmentId, item.endBeatIndex, 'end');

    const startSec = i === 0 ? 0 : scenes[i - 1].endSec;
    const isLast = i === plan.scenes.length - 1;
    let endSec = isLast
      ? variant
        ? Number(Math.min(fullAudioDurationSec, endWin.endSec + 1.4).toFixed(2))
        : fullAudioDurationSec
      : endWin.endSec;

    if (!isLast) {
      const nextItem = plan.scenes[i + 1];
      const nextPhraseSec = resolvePhraseAnchorSec(nextItem);
      if (nextPhraseSec !== null) {
        endSec = nextPhraseSec;
      } else {
        const nextStartWin = resolveWindow(nextItem.startSegmentId, nextItem.startBeatIndex, 'start');
        if (nextStartWin.startSec > endWin.endSec) {
          endSec = Number(((endWin.endSec + nextStartWin.startSec) / 2).toFixed(2));
        }
      }
    }

    const composedPrompt =
      item.imagePrompt ??
      (!item.reuseExistingFrame && item.shotCard ? composeShotCardPrompt(item.shotCard) : undefined);

    scenes.push({
      sceneId: item.sceneId,
      actId: item.actId,
      startSegmentId: item.startSegmentId,
      endSegmentId: item.endSegmentId,
      ...(typeof item.startBeatIndex === 'number' ? { startBeatIndex: item.startBeatIndex } : {}),
      ...(typeof item.endBeatIndex === 'number' ? { endBeatIndex: item.endBeatIndex } : {}),
      ...(item.startPhrase ? { startPhrase: item.startPhrase } : {}),
      startSec,
      endSec: Math.max(startSec + 1, endSec),
      layout: item.layout,
      motion: item.motion,
      ...(item.motionIntensity ? { motionIntensity: item.motionIntensity } : {}),
      ...(item.transition ? { transition: item.transition } : {}),
      ...(item.shotCard ? { shotCard: item.shotCard } : {}),
      ...(item.reuseExistingFrame ? { reuseExistingFrame: true } : {}),
      ...(composedPrompt ? { imagePrompt: composedPrompt } : {}),
      ...(item.imageFile ? { imageFile: item.imageFile } : {}),
      ...(prevHashes.has(item.sceneId) ? { promptHash: prevHashes.get(item.sceneId) } : {}),
      ...(item.diagram ? { diagram: item.diagram } : {}),
      ...(item.overlay ? { overlay: item.overlay } : {}),
    });
  }

  const totalDurationSec = variant
    ? scenes[scenes.length - 1]?.endSec ?? fullAudioDurationSec
    : fullAudioDurationSec;

  const storyboard: VideoStoryboard = {
    schemaVersion: '2.0',
    bookSlug: episode.bookSlug,
    ...(variant ? { variant } : {}),
    bookTitle: episode.bookTitle,
    episodeTitle: episode.episodeTitle,
    audioSource: 'solo',
    audioVoice: payload.voice ?? voiceOverride ?? episode.host.voice,
    audioFile,
    timingsFile,
    ...(plan.styleMode ? { styleMode: plan.styleMode } : {}),
    ...(plan.subtitleStyle ? { subtitleStyle: plan.subtitleStyle } : {}),
    audioProvider: provider,
    aspectRatio: '16:9',
    fps: 24,
    width: 1920,
    height: 1080,
    totalDurationSec,
    generatedAt: new Date().toISOString(),
    styleBible: plan.styleBible ?? DEFAULT_VIDEO_STYLE_BIBLE,
    ...(plan.continuity ? { continuity: plan.continuity } : {}),
    scenes,
  };

  await fs.mkdir(videoDir, { recursive: true });
  await fs.writeFile(storyboardPath, `${JSON.stringify(storyboard, null, 2)}\n`, 'utf8');
  const diagramCount = scenes.filter((s) => s.layout.startsWith('diagram-')).length;
  const newGenCount = scenes.filter((s) => Boolean(s.imagePrompt) && !s.reuseExistingFrame).length;
  const reuseCount = scenes.filter((s) => Boolean(s.reuseExistingFrame)).length;
  const phraseCuts = scenes.filter((s) => Boolean(s.startPhrase)).length;
  const avgSec = (totalDurationSec / Math.max(1, scenes.length)).toFixed(1);
  console.log(
    `[done] artifacts/${bookSlug}/video/${storyboardFilename} (${scenes.length} shots: ${newGenCount} new AI + ${reuseCount} reused/callback + ${diagramCount} diagrams | ${phraseCuts} mid-beat phrase cuts | avg ${avgSec}s/shot | total ${totalDurationSec}s)`
  );
}

async function buildDualStoryboard(params: {
  bookSlug: string;
  provider: PodcastTtsProvider;
  allowEstimated: boolean;
}): Promise<void> {
  const { bookSlug, provider, allowEstimated } = params;
  const plan = VIDEO_PLANS_BY_BOOK[bookSlug];
  if (!plan) {
    throw new Error(`尚未为书目 ${bookSlug} 编写视频分镜计划（pipelines/video/plans/）。`);
  }

  const episode = getPodcastEpisodeByBookSlug(bookSlug);
  if (!episode) {
    throw new Error(`未找到书目 ${bookSlug} 的播客演播稿。`);
  }

  const artifactsRoot = path.resolve(process.cwd(), 'artifacts', bookSlug);
  const timingsPath = path.join(artifactsRoot, 'podcast', `${provider}.timings.json`);
  const videoDir = path.join(artifactsRoot, 'video');
  const storyboardPath = path.join(videoDir, 'storyboard.json');

  const timingsMap = new Map<string, SegmentTiming>();
  let totalDurationSec = 0;

  try {
    const raw = await fs.readFile(timingsPath, 'utf8');
    const payload = JSON.parse(raw) as DualTimingsPayload;
    totalDurationSec = payload.durationSec;
    for (const t of payload.timings) {
      timingsMap.set(t.segmentId, t);
    }
    console.log(
      `[storyboard] Loaded exact timings from artifacts/${bookSlug}/podcast/${provider}.timings.json (${totalDurationSec}s)`
    );
  } catch (err) {
    if (!allowEstimated) {
      throw new Error(
        `未找到精确时间戳文件 ${timingsPath}。请先生成 ${provider} 音轨，或传 --draft 使用估算时长生成草稿分镜。`
      );
    }
    let cursor = 0.35;
    for (const seg of episode.segments) {
      const est = Math.max(4, estimateScriptDurationSeconds([seg]) - seg.turnGapMs / 1000);
      timingsMap.set(seg.id, {
        segmentId: seg.id,
        hostId: seg.hostId,
        startSec: Number(cursor.toFixed(2)),
        endSec: Number((cursor + est).toFixed(2)),
        durationSec: Number(est.toFixed(2)),
      });
      cursor += est + seg.turnGapMs / 1000;
    }
    totalDurationSec = Number((cursor + 0.6).toFixed(2));
    console.warn(
      `[storyboard] --draft mode: using estimated duration (${totalDurationSec}s); re-run after audio generation to lock exact frame timings.`
    );
    void err;
  }

  const prevHashes = await readExistingPromptHashes(storyboardPath);
  const scenes: VideoStoryboardScene[] = [];

  for (let i = 0; i < plan.scenes.length; i += 1) {
    const item = plan.scenes[i];
    const startTiming = timingsMap.get(item.startSegmentId);
    const endTiming = timingsMap.get(item.endSegmentId);
    if (!startTiming || !endTiming) {
      throw new Error(
        `分镜 ${item.sceneId} 引用的段落 ${item.startSegmentId}..${item.endSegmentId} 在 timings 中不存在。`
      );
    }

    const startSec = i === 0 ? 0 : scenes[i - 1].endSec;
    const isLast = i === plan.scenes.length - 1;
    let endSec = isLast ? totalDurationSec : endTiming.endSec;

    if (!isLast) {
      const nextStartTiming = timingsMap.get(plan.scenes[i + 1].startSegmentId);
      if (nextStartTiming && nextStartTiming.startSec > endTiming.endSec) {
        endSec = Number(((endTiming.endSec + nextStartTiming.startSec) / 2).toFixed(2));
      }
    }

    scenes.push({
      sceneId: item.sceneId,
      actId: item.actId,
      startSegmentId: item.startSegmentId,
      endSegmentId: item.endSegmentId,
      startSec,
      endSec: Math.max(startSec + 1, endSec),
      layout: item.layout,
      motion: item.motion,
      ...(item.transition ? { transition: item.transition } : {}),
      ...(item.imagePrompt ? { imagePrompt: item.imagePrompt } : {}),
      ...(item.imageFile ? { imageFile: item.imageFile } : {}),
      ...(prevHashes.has(item.sceneId) ? { promptHash: prevHashes.get(item.sceneId) } : {}),
      ...(item.diagram ? { diagram: item.diagram } : {}),
      ...(item.overlay ? { overlay: item.overlay } : {}),
    });
  }

  const storyboard: VideoStoryboard = {
    schemaVersion: '1.0',
    bookSlug: episode.bookSlug,
    bookTitle: episode.bookTitle,
    episodeTitle: episode.episodeTitle,
    audioSource: 'dual',
    audioFile: `${provider}.mp3`,
    timingsFile: `${provider}.timings.json`,
    audioProvider: provider,
    aspectRatio: '16:9',
    fps: 24,
    width: 1920,
    height: 1080,
    totalDurationSec,
    generatedAt: new Date().toISOString(),
    styleBible: DEFAULT_VIDEO_STYLE_BIBLE,
    scenes,
  };

  await fs.mkdir(videoDir, { recursive: true });
  await fs.writeFile(storyboardPath, `${JSON.stringify(storyboard, null, 2)}\n`, 'utf8');
  const imageSceneCount = scenes.filter((s) => Boolean(s.imageFile)).length;
  console.log(
    `[done] artifacts/${bookSlug}/video/storyboard.json (${scenes.length} scenes, ${imageSceneCount} illustrations, ${totalDurationSec}s)`
  );
}

async function main() {
  const args = process.argv.slice(2);
  const bookSlug = readArg(args, '--book', 'amusing-ourselves-to-death');
  const providerRaw = readArg(args, '--provider', 'fish');
  const provider: PodcastTtsProvider = providerRaw === 'edge' ? 'edge' : 'fish';
  const sourceRaw = readArg(args, '--source', 'dual');
  const source: VideoAudioSource = sourceRaw === 'solo' ? 'solo' : 'dual';
  const voiceArg = readArg(args, '--voice', 'default');
  const variantArg = readArg(args, '--variant', '');
  const allowEstimated = args.includes('--draft');

  if (source === 'solo') {
    await buildSoloStoryboard({ bookSlug, provider, voiceArg, variantArg });
  } else {
    await buildDualStoryboard({ bookSlug, provider, allowEstimated });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
