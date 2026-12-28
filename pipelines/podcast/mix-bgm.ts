import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { getSoloPodcastEpisodeByBookSlug } from '../../content/podcast/soloRegistry.ts';
import type { SoloTimingsPayload } from '../../content/podcast/soloTypes.ts';

const execFileAsync = promisify(execFile);

const FFMPEG_BIN = process.env.FFMPEG_PATH || 'ffmpeg';
const FFPROBE_BIN = process.env.FFPROBE_PATH || 'ffprobe';
const DEFAULT_PROFILE = 'podcast-lofi';
const FALLBACK_PROFILE = 'editorial-piano';
const TARGET_BGM_MEAN_DB = -21.0;

export type BgmMixMode = 'broadcast' | 'underscore';

interface MixOptions {
  bookSlug: string;
  provider: 'fish' | 'edge';
  voiceOverride?: 'male' | 'female';
  profile?: string;
  mode: BgmMixMode;
  bgmGainDb: number;
  trackStart?: number;
  overwritePrimary: boolean;
  outputPathOverride?: string;
}

interface BgmTrackInfo {
  filePath: string;
  fileName: string;
  durationSec: number;
  loudnessTrimDb: number;
}

type ResolvedBgmProfile =
  | {
      kind: 'stems';
      profileName: string;
      intro: BgmTrackInfo;
      transition: BgmTrackInfo;
      outro: BgmTrackInfo;
    }
  | {
      kind: 'pool';
      profileName: string;
      tracks: BgmTrackInfo[];
    };

interface CueWindow {
  label: string;
  stemFile: string;
  stemName: string;
  stemOffsetSec: number;
  timelineStartSec: number;
  durationSec: number;
  fadeInSec: number;
  fadeOutSec: number;
  gainDb: number;
}

function getArgValue(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag);
  if (idx === -1) return undefined;
  return args[idx + 1];
}

function hasFlag(args: string[], flag: string): boolean {
  return args.includes(flag);
}

async function fileExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

function hashSlug(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

async function probeDurationSec(filePath: string): Promise<number> {
  const { stdout } = await execFileAsync(FFPROBE_BIN, [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    filePath,
  ]);
  const dur = Number.parseFloat(stdout.trim());
  if (!Number.isFinite(dur) || dur <= 0) {
    throw new Error(`Invalid audio duration for ${filePath}`);
  }
  return dur;
}

async function probeMeanVolumeDb(filePath: string): Promise<number | null> {
  try {
    const { stderr } = await execFileAsync(
      FFMPEG_BIN,
      ['-hide_banner', '-i', filePath, '-af', 'volumedetect', '-f', 'null', '-'],
      { maxBuffer: 8 * 1024 * 1024 }
    );
    const match = stderr.match(/mean_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/);
    if (!match) return null;
    const val = Number.parseFloat(match[1]);
    return Number.isFinite(val) ? val : null;
  } catch {
    return null;
  }
}

async function runFfmpeg(args: string[]): Promise<void> {
  await execFileAsync(FFMPEG_BIN, ['-hide_banner', '-loglevel', 'error', '-y', ...args], {
    maxBuffer: 16 * 1024 * 1024,
  });
}

async function loadManifestVolumes(bgmDir: string): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  const manifestPath = path.join(bgmDir, 'tracks.json');
  if (!(await fileExists(manifestPath))) return map;
  try {
    const raw = JSON.parse(await fs.readFile(manifestPath, 'utf8')) as {
      tracks?: Array<{ file?: string; meanVolume?: string }>;
    };
    for (const item of raw.tracks ?? []) {
      if (!item.file || !item.meanVolume) continue;
      const m = item.meanVolume.match(/(-?\d+(?:\.\d+)?)/);
      if (m) {
        const db = Number.parseFloat(m[1]);
        if (Number.isFinite(db)) map.set(item.file, db);
      }
    }
  } catch {
    // Ignore malformed optional manifest
  }
  return map;
}

async function resolveBgmProfile(requestedProfile?: string): Promise<ResolvedBgmProfile> {
  const bgmRoot = path.resolve(process.cwd(), 'artifacts', 'bgm');
  let profileName = requestedProfile ?? DEFAULT_PROFILE;
  let bgmDir = path.join(bgmRoot, profileName);

  if (!requestedProfile && !(await fileExists(bgmDir))) {
    profileName = FALLBACK_PROFILE;
    bgmDir = path.join(bgmRoot, profileName);
  }

  if (!(await fileExists(bgmDir))) {
    throw new Error(`BGM profile directory not found: ${bgmDir}`);
  }

  const introStem = path.join(bgmDir, 'intro.mp3');
  const transitionStem = path.join(bgmDir, 'transition.mp3');
  const outroStem = path.join(bgmDir, 'outro.mp3');

  const hasAllStems =
    (await fileExists(introStem)) &&
    (await fileExists(transitionStem)) &&
    (await fileExists(outroStem));

  if (hasAllStems) {
    return {
      kind: 'stems',
      profileName,
      intro: {
        filePath: introStem,
        fileName: 'intro.mp3',
        durationSec: await probeDurationSec(introStem),
        loudnessTrimDb: 0,
      },
      transition: {
        filePath: transitionStem,
        fileName: 'transition.mp3',
        durationSec: await probeDurationSec(transitionStem),
        loudnessTrimDb: 0,
      },
      outro: {
        filePath: outroStem,
        fileName: 'outro.mp3',
        durationSec: await probeDurationSec(outroStem),
        loudnessTrimDb: 0,
      },
    };
  }

  const entries = await fs.readdir(bgmDir);
  const mp3Files = entries
    .filter((name) => name.toLowerCase().endsWith('.mp3'))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

  if (mp3Files.length === 0) {
    throw new Error(
      `No MP3 tracks found in BGM profile directory: ${bgmDir} (expected intro/transition/outro.mp3 or numbered *.mp3 tracks)`
    );
  }

  const manifestVolumes = await loadManifestVolumes(bgmDir);
  const tracks: BgmTrackInfo[] = [];

  for (const fileName of mp3Files) {
    const filePath = path.join(bgmDir, fileName);
    const durationSec = await probeDurationSec(filePath);
    const meanVol = manifestVolumes.get(fileName) ?? (await probeMeanVolumeDb(filePath));
    const loudnessTrimDb =
      meanVol !== null ? Number(clamp(TARGET_BGM_MEAN_DB - meanVol, -10, 4).toFixed(1)) : 0;

    tracks.push({
      filePath,
      fileName,
      durationSec,
      loudnessTrimDb,
    });
  }

  return {
    kind: 'pool',
    profileName,
    tracks,
  };
}

function resolveActTransitionStarts(
  bookSlug: string,
  timingsFile: SoloTimingsPayload
): Array<{ actId: string; actTitle: string; startSec: number }> {
  const episode = getSoloPodcastEpisodeByBookSlug(bookSlug);
  const segActMap = new Map<string, { actId: string; actTitle: string }>();
  if (episode) {
    for (const seg of episode.segments) {
      segActMap.set(seg.id, { actId: seg.actId, actTitle: seg.actTitle });
    }
  }

  const transitions: Array<{ actId: string; actTitle: string; startSec: number }> = [];
  let prevActId: string | null = null;

  for (const segTiming of timingsFile.timings) {
    const meta = segActMap.get(segTiming.segmentId);
    if (!meta) continue;
    if (prevActId !== null && meta.actId !== prevActId) {
      transitions.push({
        actId: meta.actId,
        actTitle: meta.actTitle,
        startSec: segTiming.startSec,
      });
    }
    prevActId = meta.actId;
  }

  return transitions;
}

function resolveActWindows(
  bookSlug: string,
  timingsFile: SoloTimingsPayload,
  totalOutputDurationSec: number
): Array<{ actId: string; actTitle: string; startSec: number; endSec: number }> {
  const episode = getSoloPodcastEpisodeByBookSlug(bookSlug);
  const segActMap = new Map<string, { actId: string; actTitle: string }>();
  if (episode) {
    for (const seg of episode.segments) {
      segActMap.set(seg.id, { actId: seg.actId, actTitle: seg.actTitle });
    }
  }

  const windows: Array<{ actId: string; actTitle: string; startSec: number; endSec: number }> = [];
  for (const segTiming of timingsFile.timings) {
    const meta = segActMap.get(segTiming.segmentId);
    if (!meta) continue;
    const prev = windows[windows.length - 1];
    if (prev && prev.actId === meta.actId) {
      prev.endSec = segTiming.endSec;
    } else {
      windows.push({
        actId: meta.actId,
        actTitle: meta.actTitle,
        startSec: windows.length === 0 ? 0 : segTiming.startSec,
        endSec: segTiming.endSec,
      });
    }
  }

  if (windows.length > 0) {
    windows[0].startSec = 0;
    windows[windows.length - 1].endSec = totalOutputDurationSec;
    for (let i = 0; i < windows.length - 1; i += 1) {
      windows[i].endSec = windows[i + 1].startSec;
    }
  }
  return windows;
}

function buildUnderscoreCues(
  bookSlug: string,
  timingsFile: SoloTimingsPayload,
  voiceDurationSec: number,
  bgm: ResolvedBgmProfile,
  baseGainDb: number,
  trackStart?: number
): { cues: CueWindow[]; totalOutputDurationSec: number } {
  const outroTailSec = 4.6;
  const totalOutputDurationSec = Number((voiceDurationSec + outroTailSec).toFixed(2));
  const actWindows = resolveActWindows(bookSlug, timingsFile, totalOutputDurationSec);
  const cues: CueWindow[] = [];

  const poolSeed =
    bgm.kind === 'pool'
      ? trackStart !== undefined && Number.isInteger(trackStart) && trackStart >= 1
        ? (trackStart - 1) % bgm.tracks.length
        : hashSlug(bookSlug) % bgm.tracks.length
      : 0;

  const pickTrack = (idx: number): BgmTrackInfo => {
    if (bgm.kind === 'pool') {
      return bgm.tracks[(poolSeed + idx) % bgm.tracks.length];
    }
    if (idx === 0) return bgm.intro;
    if (idx === actWindows.length - 1) return bgm.outro;
    return bgm.transition;
  };

  const crossfadeSec = 3.2;
  let trackCursor = 0;

  for (let i = 0; i < actWindows.length; i += 1) {
    const win = actWindows[i];
    const isFirst = i === 0;
    const isLast = i === actWindows.length - 1;
    const segStart = isFirst ? 0 : Math.max(0, win.startSec - 1.4);
    const segEnd = isLast ? totalOutputDurationSec : Math.min(totalOutputDurationSec, win.endSec + 1.8);
    let cursor = segStart;
    let subIdx = 0;

    while (cursor < segEnd - 0.5) {
      const track = pickTrack(trackCursor);
      trackCursor += 1;
      const remaining = segEnd - cursor;
      // Leave a gentle margin before the natural end of a track to avoid abrupt cutoffs
      const usableTrackDur = Math.max(20, track.durationSec - 1.5);
      const isFinalChunkOfAct = remaining <= usableTrackDur;
      const chunkDur = isFinalChunkOfAct
        ? remaining
        : Math.min(usableTrackDur, remaining);

      const isOpeningChunk = isFirst && subIdx === 0;
      const isClosingChunk = isLast && isFinalChunkOfAct;
      const fadeInSec = isOpeningChunk ? 0.35 : subIdx === 0 ? 2.6 : crossfadeSec;
      const fadeOutSec = isClosingChunk ? 3.8 : isFinalChunkOfAct ? 3.2 : crossfadeSec;
      const accentBoost = isOpeningChunk || isClosingChunk ? 1.0 : 0;

      cues.push({
        label: subIdx === 0 ? `score-${win.actId}` : `score-${win.actId}-b`,
        stemFile: track.filePath,
        stemName: track.fileName,
        stemOffsetSec: 0,
        timelineStartSec: Number(cursor.toFixed(2)),
        durationSec: Number(chunkDur.toFixed(2)),
        fadeInSec,
        fadeOutSec,
        gainDb: Number((baseGainDb + accentBoost + track.loudnessTrimDb).toFixed(1)),
      });

      if (isFinalChunkOfAct) {
        break;
      }
      cursor = Number((cursor + chunkDur - crossfadeSec).toFixed(2));
      subIdx += 1;
    }
  }

  return { cues, totalOutputDurationSec };
}

function buildBroadcastCues(
  bookSlug: string,
  timingsFile: SoloTimingsPayload,
  voiceDurationSec: number,
  bgm: ResolvedBgmProfile,
  baseGainDb: number,
  trackStart?: number
): { cues: CueWindow[]; underscoreTrack: BgmTrackInfo; totalOutputDurationSec: number } {
  const cues: CueWindow[] = [];
  const poolSeed =
    bgm.kind === 'pool'
      ? trackStart !== undefined && Number.isInteger(trackStart) && trackStart >= 1
        ? (trackStart - 1) % bgm.tracks.length
        : hashSlug(bookSlug) % bgm.tracks.length
      : 0;

  const pickIntroTrack = (): BgmTrackInfo =>
    bgm.kind === 'stems' ? bgm.intro : bgm.tracks[poolSeed];

  const pickTransitionTrack = (idx: number): BgmTrackInfo =>
    bgm.kind === 'stems'
      ? bgm.transition
      : bgm.tracks[(poolSeed + 1 + idx) % bgm.tracks.length];

  const pickOutroTrack = (): BgmTrackInfo =>
    bgm.kind === 'stems'
      ? bgm.outro
      : bgm.tracks[(poolSeed + bgm.tracks.length - 1) % bgm.tracks.length];

  const introTrack = pickIntroTrack();
  const outroTrack = pickOutroTrack();
  const underscoreTrack = bgm.kind === 'stems' ? bgm.transition : introTrack;

  // 1. Intro bed: opens cleanly on frame 0, supports first hook segment, fades out smoothly
  const firstSegEnd = timingsFile.timings[0]?.endSec ?? 28;
  const introDur = Math.max(22, Math.min(38, firstSegEnd + 1.8));
  cues.push({
    label: 'intro-bed',
    stemFile: introTrack.filePath,
    stemName: introTrack.fileName,
    stemOffsetSec: 0,
    timelineStartSec: 0,
    durationSec: Number(introDur.toFixed(2)),
    fadeInSec: 0.35,
    fadeOutSec: 5.5,
    gainDb: Number((baseGainDb + 1.5 + introTrack.loudnessTrimDb).toFixed(1)),
  });

  // 2. Act transition stings: gentle musical breathing bridges at every Act boundary
  const actTransitions = resolveActTransitionStarts(bookSlug, timingsFile);
  const stemOffsetCycle = [0, 24, 52, 78, 102, 14, 40, 66];
  const poolOffsetCycle = [16, 22, 18, 28, 14, 24, 20, 12];
  const lastSegStart =
    timingsFile.timings[timingsFile.timings.length - 1]?.startSec ?? voiceDurationSec - 45;
  const outroStart = Math.max(
    introDur + 10,
    Math.min(voiceDurationSec - 34, Math.max(lastSegStart, voiceDurationSec - 56))
  );

  let transitionCount = 0;
  actTransitions.forEach((act) => {
    // Skip if too close to intro or outro
    if (act.startSec < introDur + 15 || act.startSec > outroStart - 18) return;
    const stingDur = 12.5;
    const track = pickTransitionTrack(transitionCount);
    const offsets = bgm.kind === 'stems' ? stemOffsetCycle : poolOffsetCycle;
    const rawOffset = offsets[transitionCount % offsets.length];
    const maxOffset = Math.max(0, track.durationSec - stingDur - 2);
    const safeOffset = Math.min(rawOffset, maxOffset);

    cues.push({
      label: `transition-${act.actId}`,
      stemFile: track.filePath,
      stemName: track.fileName,
      stemOffsetSec: safeOffset,
      timelineStartSec: Number(Math.max(0, act.startSec - 2.6).toFixed(2)),
      durationSec: stingDur,
      fadeInSec: 2.2,
      fadeOutSec: 4.8,
      gainDb: Number((baseGainDb + 0.5 + track.loudnessTrimDb).toFixed(1)),
    });
    transitionCount += 1;
  });

  // 3. Outro bed: softly enters on final ~52-56s closing window, swells warmly for 4.2s after host finishes
  const outroTailSec = 4.2;
  const totalOutputDurationSec = Number((voiceDurationSec + outroTailSec).toFixed(2));
  const outroDur = Number((totalOutputDurationSec - outroStart).toFixed(2));
  cues.push({
    label: 'outro-bed',
    stemFile: outroTrack.filePath,
    stemName: outroTrack.fileName,
    stemOffsetSec: 0,
    timelineStartSec: Number(outroStart.toFixed(2)),
    durationSec: outroDur,
    fadeInSec: 4.5,
    fadeOutSec: 3.4,
    gainDb: Number((baseGainDb + 2.0 + outroTrack.loudnessTrimDb).toFixed(1)),
  });

  return { cues, underscoreTrack, totalOutputDurationSec };
}

async function mixPodcastBgm(opts: MixOptions): Promise<void> {
  const podcastDir = path.resolve(process.cwd(), 'artifacts', opts.bookSlug, 'podcast');

  const fileStem = opts.voiceOverride
    ? `solo-${opts.voiceOverride}-${opts.provider}`
    : `solo-${opts.provider}`;
  const dryMp3Path = path.join(podcastDir, `${fileStem}.mp3`);
  const timingsPath = path.join(podcastDir, `${fileStem}.timings.json`);

  if (!(await fileExists(dryMp3Path))) {
    throw new Error(`Dry solo audio not found: ${dryMp3Path}`);
  }
  if (!(await fileExists(timingsPath))) {
    throw new Error(`Solo timings JSON not found: ${timingsPath}`);
  }

  const bgm = await resolveBgmProfile(opts.profile);
  const timingsFile = JSON.parse(await fs.readFile(timingsPath, 'utf8')) as SoloTimingsPayload;
  const voiceDurationSec = await probeDurationSec(dryMp3Path);

  const resolvedPlan =
    opts.mode === 'underscore'
      ? buildUnderscoreCues(
          opts.bookSlug,
          timingsFile,
          voiceDurationSec,
          bgm,
          opts.bgmGainDb,
          opts.trackStart
        )
      : buildBroadcastCues(
          opts.bookSlug,
          timingsFile,
          voiceDurationSec,
          bgm,
          opts.bgmGainDb,
          opts.trackStart
        );
  const { cues, totalOutputDurationSec } = resolvedPlan;

  const outMp3Path = opts.outputPathOverride
    ? path.resolve(process.cwd(), opts.outputPathOverride)
    : opts.overwritePrimary
      ? dryMp3Path
      : path.join(
          podcastDir,
          opts.mode === 'underscore' ? `${fileStem}-bgm-underscore.mp3` : `${fileStem}-bgm.mp3`
        );
  const tmpOutPath = `${outMp3Path}.tmp.mp3`;

  const ffmpegInputs: string[] = ['-i', dryMp3Path];
  const filterSteps: string[] = [];

  // Input 0: Dry mono/stereo voice -> full-scale stereo (no -3dB pan-law drop), padded for outro tail
  filterSteps.push(
    `[0:a]aformat=sample_fmts=fltp:sample_rates=44100,pan=stereo|c0=c0|c1=c0,apad=whole_dur=${totalOutputDurationSec},asplit=2[voice_mix][voice_sc]`
  );

  const bgmLabels: string[] = [];
  let inputIndex = 1;

  for (const cue of cues) {
    ffmpegInputs.push('-i', cue.stemFile);
    const delayMs = Math.round(cue.timelineStartSec * 1000);
    const fadeOutStart = Math.max(0, cue.durationSec - cue.fadeOutSec);
    const label = `cue_${inputIndex}`;

    filterSteps.push(
      `[${inputIndex}:a]atrim=start=${cue.stemOffsetSec.toFixed(2)}:duration=${cue.durationSec.toFixed(2)},asetpts=PTS-STARTPTS,aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo,afade=t=in:st=0:d=${cue.fadeInSec.toFixed(2)}:curve=qsin,afade=t=out:st=${fadeOutStart.toFixed(2)}:d=${cue.fadeOutSec.toFixed(2)}:curve=qsin,volume=${cue.gainDb.toFixed(1)}dB,adelay=${delayMs}|${delayMs}[${label}]`
    );
    bgmLabels.push(`[${label}]`);
    inputIndex += 1;
  }

  // Sum all BGM cues cleanly without amix auto-halving, then pad only the single bus
  if (bgmLabels.length === 1) {
    filterSteps.push(`${bgmLabels[0]}apad=whole_dur=${totalOutputDurationSec}[bgm_sum]`);
  } else {
    filterSteps.push(
      `${bgmLabels.join('')}amix=inputs=${bgmLabels.length}:duration=longest:dropout_transition=0:normalize=0,apad=whole_dur=${totalOutputDurationSec}[bgm_sum]`
    );
  }

  // Spectral carving EQ on BGM bus: clear low mud + carve vocal clarity pocket (1.4kHz & 2.8kHz) + warm silky top
  const bgmEqFilter =
    opts.mode === 'underscore'
      ? `[bgm_sum]highpass=f=80,equalizer=f=1400:t=q:w=1.2:g=-3.0,equalizer=f=2800:t=q:w=1.4:g=-2.5,lowpass=f=11500[bgm_eq]`
      : `[bgm_sum]highpass=f=85,equalizer=f=1400:t=q:w=1.2:g=-3.0,equalizer=f=2800:t=q:w=1.4:g=-2.5,lowpass=f=10800[bgm_eq]`;
  filterSteps.push(bgmEqFilter);

  // Voice-driven sidechain ducking: dips smoothly on speech, blooms warmly during natural beat pauses & outro tail
  const sidechainFilter =
    opts.mode === 'underscore'
      ? `[bgm_eq][voice_sc]sidechaincompress=threshold=0.045:ratio=2.4:attack=38:release=360:knee=5:makeup=1[bgm_ducked]`
      : `[bgm_eq][voice_sc]sidechaincompress=threshold=0.035:ratio=3.2:attack=35:release=360:knee=5:makeup=1[bgm_ducked]`;
  filterSteps.push(sidechainFilter);

  // Final master mix: preserve already-mastered -16 LUFS dry voice with transparent -1 dBTP safety limiter
  filterSteps.push(
    `[voice_mix][bgm_ducked]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0,alimiter=limit=0.87:attack=5:release=50:level=disabled[master]`
  );

  const poolSummary = bgm.kind === 'pool' ? ` (${bgm.tracks.length} tracks)` : ' (3 stems)';
  console.log(
    `[podcast:mix] book=${opts.bookSlug} | mode=${opts.mode} | profile=${bgm.profileName}${poolSummary} | cues=${cues.length} | baseGain=${opts.bgmGainDb}dB`
  );
  for (const c of cues) {
    console.log(
      `  • ${c.label.padEnd(18)} ${c.timelineStartSec.toFixed(1)}s -> ${(c.timelineStartSec + c.durationSec).toFixed(1)}s (dur ${c.durationSec.toFixed(1)}s, gain ${c.gainDb.toFixed(1)}dB, track=${c.stemName} @${c.stemOffsetSec.toFixed(1)}s)`
    );
  }

  const startedAt = Date.now();
  await fs.mkdir(path.dirname(outMp3Path), { recursive: true });
  await runFfmpeg([
    ...ffmpegInputs,
    '-filter_complex',
    filterSteps.join(';'),
    '-map',
    '[master]',
    '-c:a',
    'libmp3lame',
    '-b:a',
    '192k',
    '-ar',
    '44100',
    tmpOutPath,
  ]);
  await fs.rename(tmpOutPath, outMp3Path);

  const stat = await fs.stat(outMp3Path);
  const outDur = await probeDurationSec(outMp3Path);
  console.log(
    `[done] ${outMp3Path} | duration=${outDur.toFixed(2)}s | size=${(stat.size / 1024 / 1024).toFixed(2)} MB | elapsed=${((Date.now() - startedAt) / 1000).toFixed(1)}s`
  );
}

async function main() {
  const args = process.argv.slice(2);
  const bookSlug = getArgValue(args, '--book') ?? 'surfaces-and-essences';
  const provider = (getArgValue(args, '--provider') ?? 'fish') as 'fish' | 'edge';
  const voiceRaw = getArgValue(args, '--voice');
  const voiceOverride =
    voiceRaw === 'male' || voiceRaw === 'female' ? voiceRaw : undefined;
  const profile = getArgValue(args, '--profile');
  const modeRaw = getArgValue(args, '--mode') ?? 'broadcast';
  const mode: BgmMixMode = modeRaw === 'underscore' ? 'underscore' : 'broadcast';
  const defaultGainDb = mode === 'underscore' ? 3.0 : -5.0;
  const gainArg = getArgValue(args, '--gain');
  const bgmGainDb = gainArg !== undefined ? Number.parseFloat(gainArg) : defaultGainDb;
  const trackRaw = getArgValue(args, '--track');
  const trackParsed = trackRaw !== undefined ? Number.parseInt(trackRaw, 10) : undefined;
  const trackStart =
    trackParsed !== undefined && Number.isInteger(trackParsed) && trackParsed >= 1
      ? trackParsed
      : undefined;
  const overwritePrimary = hasFlag(args, '--overwrite');
  const outputPathOverride = getArgValue(args, '--out');

  await mixPodcastBgm({
    bookSlug,
    provider,
    voiceOverride,
    profile,
    mode,
    bgmGainDb: Number.isFinite(bgmGainDb) ? bgmGainDb : defaultGainDb,
    trackStart,
    overwritePrimary,
    outputPathOverride,
  });
}

main().catch((err) => {
  console.error('[podcast:mix] Error:', err);
  process.exit(1);
});
