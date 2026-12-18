import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { getSoloPodcastEpisodeByBookSlug } from '../../content/podcast/soloRegistry.ts';
import type { SoloTimingsPayload } from '../../content/podcast/soloTypes.ts';

const execFileAsync = promisify(execFile);

export type BgmMixMode = 'broadcast' | 'underscore';

interface MixOptions {
  bookSlug: string;
  provider: 'fish' | 'edge';
  voiceOverride?: 'male' | 'female';
  profile: string;
  mode: BgmMixMode;
  bgmGainDb: number;
  overwritePrimary: boolean;
}

interface CueWindow {
  label: string;
  stemFile: string;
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

async function probeDurationSec(filePath: string): Promise<number> {
  const { stdout } = await execFileAsync('ffprobe', [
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

async function runFfmpeg(args: string[]): Promise<void> {
  await execFileAsync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], {
    maxBuffer: 16 * 1024 * 1024,
  });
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

function buildBroadcastCues(
  bookSlug: string,
  timingsFile: SoloTimingsPayload,
  voiceDurationSec: number,
  stems: { intro: string; transition: string; outro: string },
  stemDurations: { intro: number; transition: number; outro: number },
  baseGainDb: number
): { cues: CueWindow[]; totalOutputDurationSec: number } {
  const cues: CueWindow[] = [];

  // 1. Intro bed: opens cleanly on frame 0, supports first hook segment, fades out smoothly
  const firstSegEnd = timingsFile.timings[0]?.endSec ?? 28;
  const introDur = Math.max(22, Math.min(38, firstSegEnd + 1.8));
  cues.push({
    label: 'intro-bed',
    stemFile: stems.intro,
    stemOffsetSec: 0,
    timelineStartSec: 0,
    durationSec: Number(introDur.toFixed(2)),
    fadeInSec: 0.35,
    fadeOutSec: 5.5,
    gainDb: baseGainDb + 1.5,
  });

  // 2. Act transition stings: gentle musical breathing bridges at every Act boundary
  const actTransitions = resolveActTransitionStarts(bookSlug, timingsFile);
  const offsetCycle = [0, 24, 52, 78, 102, 14, 40, 66];
  const lastSegStart = timingsFile.timings[timingsFile.timings.length - 1]?.startSec ?? voiceDurationSec - 45;
  const outroStart = Math.max(
    introDur + 10,
    Math.min(voiceDurationSec - 34, Math.max(lastSegStart, voiceDurationSec - 56))
  );

  actTransitions.forEach((act, idx) => {
    // Skip if too close to intro or outro
    if (act.startSec < introDur + 15 || act.startSec > outroStart - 18) return;
    const stingDur = 10.5;
    const rawOffset = offsetCycle[idx % offsetCycle.length];
    const maxOffset = Math.max(0, stemDurations.transition - stingDur - 2);
    const safeOffset = Math.min(rawOffset, maxOffset);

    cues.push({
      label: `transition-${act.actId}`,
      stemFile: stems.transition,
      stemOffsetSec: safeOffset,
      timelineStartSec: Number(Math.max(0, act.startSec - 2.2).toFixed(2)),
      durationSec: stingDur,
      fadeInSec: 2.0,
      fadeOutSec: 4.5,
      gainDb: baseGainDb + 0.5,
    });
  });

  // 3. Outro bed: softly enters on final ~52-56s closing window, swells warmly for 4.2s after host finishes
  const outroTailSec = 4.2;
  const totalOutputDurationSec = Number((voiceDurationSec + outroTailSec).toFixed(2));
  const outroDur = Number((totalOutputDurationSec - outroStart).toFixed(2));
  cues.push({
    label: 'outro-bed',
    stemFile: stems.outro,
    stemOffsetSec: 0,
    timelineStartSec: Number(outroStart.toFixed(2)),
    durationSec: outroDur,
    fadeInSec: 4.5,
    fadeOutSec: 3.4,
    gainDb: baseGainDb + 2.0,
  });

  return { cues, totalOutputDurationSec };
}

async function mixPodcastBgm(opts: MixOptions): Promise<void> {
  const podcastDir = path.resolve(process.cwd(), 'artifacts', opts.bookSlug, 'podcast');
  const bgmDir = path.resolve(process.cwd(), 'artifacts', 'bgm', opts.profile);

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

  const introStem = path.join(bgmDir, 'intro.mp3');
  const transitionStem = path.join(bgmDir, 'transition.mp3');
  const outroStem = path.join(bgmDir, 'outro.mp3');

  for (const stem of [introStem, transitionStem, outroStem]) {
    if (!(await fileExists(stem))) {
      throw new Error(`Missing BGM stem: ${stem}`);
    }
  }

  const timingsFile = JSON.parse(await fs.readFile(timingsPath, 'utf8')) as SoloTimingsPayload;
  const voiceDurationSec = await probeDurationSec(dryMp3Path);
  const stemDurations = {
    intro: await probeDurationSec(introStem),
    transition: await probeDurationSec(transitionStem),
    outro: await probeDurationSec(outroStem),
  };

  const { cues, totalOutputDurationSec } = buildBroadcastCues(
    opts.bookSlug,
    timingsFile,
    voiceDurationSec,
    { intro: introStem, transition: transitionStem, outro: outroStem },
    stemDurations,
    opts.bgmGainDb
  );

  const outMp3Path = opts.overwritePrimary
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

  // Optional subtle continuous bed for 'underscore' mode
  if (opts.mode === 'underscore') {
    ffmpegInputs.push('-stream_loop', '-1', '-i', transitionStem);
    const bedGainDb = opts.bgmGainDb - 7.5;
    filterSteps.push(
      `[${inputIndex}:a]atrim=start=0:duration=${totalOutputDurationSec},asetpts=PTS-STARTPTS,aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo,afade=t=in:st=0:d=3,afade=t=out:st=${Math.max(0, totalOutputDurationSec - 4).toFixed(2)}:d=4,volume=${bedGainDb}dB[bgm_bed]`
    );
    bgmLabels.push('[bgm_bed]');
    inputIndex += 1;
  }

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
  filterSteps.push(
    `[bgm_sum]highpass=f=95,equalizer=f=1400:t=q:w=1.2:g=-3.5,equalizer=f=2800:t=q:w=1.4:g=-3.0,lowpass=f=9500[bgm_eq]`
  );

  // Voice-driven sidechain ducking: dips smoothly on speech, rises warmly during natural beat pauses & outro tail
  filterSteps.push(
    `[bgm_eq][voice_sc]sidechaincompress=threshold=0.025:ratio=5.5:attack=35:release=520:knee=4:makeup=1[bgm_ducked]`
  );

  // Final master mix: preserve already-mastered -16 LUFS dry voice with transparent -1 dBTP safety limiter
  filterSteps.push(
    `[voice_mix][bgm_ducked]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0,alimiter=limit=0.89:attack=5:release=50[master]`
  );

  console.log(
    `[podcast:mix] book=${opts.bookSlug} | mode=${opts.mode} | profile=${opts.profile} | cues=${cues.length} | baseGain=${opts.bgmGainDb}dB`
  );
  for (const c of cues) {
    console.log(
      `  • ${c.label.padEnd(18)} ${c.timelineStartSec.toFixed(1)}s -> ${(c.timelineStartSec + c.durationSec).toFixed(1)}s (dur ${c.durationSec.toFixed(1)}s, gain ${c.gainDb.toFixed(1)}dB)`
    );
  }

  const startedAt = Date.now();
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
  const bookSlug = getArgValue(args, '--book') ?? 'amusing-ourselves-to-death';
  const provider = (getArgValue(args, '--provider') ?? 'fish') as 'fish' | 'edge';
  const voiceRaw = getArgValue(args, '--voice');
  const voiceOverride =
    voiceRaw === 'male' || voiceRaw === 'female' ? voiceRaw : undefined;
  const profile = getArgValue(args, '--profile') ?? 'editorial-piano';
  const modeRaw = getArgValue(args, '--mode') ?? 'broadcast';
  const mode: BgmMixMode = modeRaw === 'underscore' ? 'underscore' : 'broadcast';
  const bgmGainDb = Number.parseFloat(getArgValue(args, '--gain') ?? '-9.5');
  const overwritePrimary = hasFlag(args, '--overwrite');

  await mixPodcastBgm({
    bookSlug,
    provider,
    voiceOverride,
    profile,
    mode,
    bgmGainDb: Number.isFinite(bgmGainDb) ? bgmGainDb : -13.5,
    overwritePrimary,
  });
}

main().catch((err) => {
  console.error('[podcast:mix] Error:', err);
  process.exit(1);
});
