import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import ffmpegStatic from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import type { PodcastTtsProvider } from '../../content/podcast/types.ts';
import { formatEdgeRate, toFishSpeed } from '../../content/podcast/script.ts';
import {
  formatMarkdownSoloPodcastScript,
  isLowEnergySoloBeat,
  toSoloEdgeChunks,
  toSoloFishChunks,
} from '../../content/podcast/soloScript.ts';
import type {
  SoloBeat,
  SoloBeatTiming,
  SoloHostProfile,
  SoloPodcastEpisode,
  SoloSegmentTiming,
  SoloTimingsPayload,
  SoloVoiceGender,
} from '../../content/podcast/soloTypes.ts';
import { createSoloHost } from '../../content/podcast/voices.ts';

const execFileAsync = promisify(execFile);

const FFMPEG_BIN = process.env.FFMPEG_PATH?.trim() || ffmpegStatic || 'ffmpeg';
const FFPROBE_BIN = process.env.FFPROBE_PATH?.trim() || ffprobeStatic?.path || 'ffprobe';
const ARTIFACTS_DIR = path.resolve(process.cwd(), 'artifacts');
const SOLO_CACHE_ROOT = path.resolve(process.cwd(), '.cache', 'podcast', 'solo');
export const DEFAULT_FISH_SOLO_MODEL = 's3-pro-free';

function buildSoloChunkCacheKey(params: {
  provider: PodcastTtsProvider;
  model?: string;
  voiceKey: string;
  ratePercent: number;
  pitch?: string;
  temperature?: number;
  topP?: number;
  text: string;
}): string {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify({ v: 'solo-v2', ...params }))
    .digest('hex')
    .slice(0, 24);
}

async function fileExistsNonEmpty(filePath: string, minBytes = 44): Promise<boolean> {
  try {
    const stat = await fs.stat(filePath);
    return stat.size > minBytes;
  } catch {
    return false;
  }
}

async function withRetry<T>(
  operation: () => Promise<T>,
  label: string,
  maxAttempts = 4
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts) {
        const delayMs = 1000 * 2 ** (attempt - 1);
        console.warn(
          `[solo-tts-retry] ${label} attempt ${attempt}/${maxAttempts} failed (${error instanceof Error ? error.message : String(error)}), retrying in ${delayMs}ms...`
        );
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const idx = cursor;
      cursor += 1;
      if (idx >= items.length) break;
      results[idx] = await worker(items[idx], idx);
    }
  });

  await Promise.all(runners);
  return results;
}

async function probeDurationSeconds(filePath: string): Promise<number> {
  const { stdout } = await execFileAsync(FFPROBE_BIN, [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    filePath,
  ]);
  const parsed = Number.parseFloat(stdout.trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Decodes TTS audio to 24kHz mono WAV while gently trimming random leading/trailing dead air
 * down to a tiny consistent cushion (30ms lead, 45ms tail) with 10ms click-free micro-fades.
 */
async function decodeAndTrimSpeechToWav(inputPath: string, outputWavPath: string): Promise<void> {
  const filter = [
    'silenceremove=start_periods=1:start_duration=0:start_threshold=-50dB:start_silence=0.03',
    'areverse',
    'silenceremove=start_periods=1:start_duration=0:start_threshold=-50dB:start_silence=0.045',
    'afade=t=in:d=0.01',
    'areverse',
    'afade=t=in:d=0.01',
  ].join(',');

  await execFileAsync(FFMPEG_BIN, [
    '-y',
    '-i',
    inputPath,
    '-ar',
    '24000',
    '-ac',
    '1',
    '-af',
    filter,
    '-c:a',
    'pcm_s16le',
    outputWavPath,
  ]);

  // Safety fallback: if a whisper clip was trimmed too aggressively (<0.12s), decode untrimmed
  const dur = await probeDurationSeconds(outputWavPath);
  if (dur < 0.12) {
    await execFileAsync(FFMPEG_BIN, [
      '-y',
      '-i',
      inputPath,
      '-ar',
      '24000',
      '-ac',
      '1',
      '-c:a',
      'pcm_s16le',
      outputWavPath,
    ]);
  }
}

async function measureSingleMeanVolumeDb(wavPath: string): Promise<number> {
  const { stderr } = await execFileAsync(FFMPEG_BIN, [
    '-i',
    wavPath,
    '-af',
    'volumedetect',
    '-f',
    'null',
    '-',
  ]);
  const match = stderr.match(/mean_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/);
  return match ? Number.parseFloat(match[1]) : -16;
}

async function applyGainWav(
  inputWavPath: string,
  outputWavPath: string,
  gainDb: number
): Promise<void> {
  await execFileAsync(FFMPEG_BIN, [
    '-y',
    '-i',
    inputWavPath,
    '-af',
    `volume=${gainDb.toFixed(2)}dB`,
    '-ar',
    '24000',
    '-ac',
    '1',
    '-c:a',
    'pcm_s16le',
    outputWavPath,
  ]);
}

async function createSilenceWav(durationMs: number, outputWavPath: string): Promise<void> {
  const sec = Math.max(0.04, durationMs / 1000).toFixed(3);
  await execFileAsync(FFMPEG_BIN, [
    '-y',
    '-f',
    'lavfi',
    '-i',
    'anullsrc=r=24000:cl=mono',
    '-t',
    sec,
    '-c:a',
    'pcm_s16le',
    outputWavPath,
  ]);
}

async function concatWavListToMp3(wavFiles: string[], outMp3Path: string): Promise<void> {
  const listFile = `${outMp3Path}.concat.txt`;
  const tmpOutPath = `${outMp3Path}.tmp.mp3`;
  const listContent = wavFiles.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join('\n');
  await fs.writeFile(listFile, listContent, 'utf8');

  try {
    await execFileAsync(
      FFMPEG_BIN,
      [
        '-y',
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        listFile,
        '-af',
        'loudnorm=I=-16:TP=-1.5:LRA=11',
        '-codec:a',
        'libmp3lame',
        '-b:a',
        '128k',
        '-ar',
        '24000',
        '-ac',
        '1',
        tmpOutPath,
      ],
      { maxBuffer: 32 * 1024 * 1024 }
    );
    await fs.rename(tmpOutPath, outMp3Path);
  } finally {
    await fs.rm(listFile, { force: true });
    await fs.rm(tmpOutPath, { force: true });
  }
}

async function synthesizeEdgeSpeechBuffer(
  text: string,
  voice: string,
  ratePercent: number,
  pitch = '+0Hz'
): Promise<Buffer> {
  return withRetry(async () => {
    const tts = new MsEdgeTTS();
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text, {
      rate: formatEdgeRate(ratePercent),
      pitch,
    });
    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const merged = Buffer.concat(chunks);
    if (merged.length === 0) {
      throw new Error('Edge TTS returned empty audio buffer');
    }
    return merged;
  }, `EdgeTTS(${voice})`);
}

async function synthesizeFishSpeechBuffer(
  text: string,
  referenceId: string,
  ratePercent: number,
  apiKey: string,
  options: { model: string; temperature: number; topP: number }
): Promise<Buffer> {
  return withRetry(async () => {
    const response = await fetch('https://api.fish.audio/v1/tts', {
      method: 'POST',
      signal: AbortSignal.timeout(45_000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        model: options.model,
      },
      body: JSON.stringify({
        text,
        reference_id: referenceId,
        format: 'mp3',
        chunk_length: 220,
        temperature: options.temperature,
        top_p: options.topP,
        prosody: {
          speed: toFishSpeed(ratePercent),
          volume: 0,
        },
      }),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      throw new Error(`Fish Audio API error (${response.status}): ${errBody.slice(0, 240)}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buf = Buffer.from(arrayBuffer);
    if (buf.length === 0) {
      throw new Error('Fish Audio API returned empty audio buffer');
    }
    return buf;
  }, `FishAudioSolo(${options.model}:${referenceId.slice(0, 8)})`);
}

function median(values: number[]): number {
  if (values.length === 0) return -16;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

export interface SoloSynthesizeResult {
  voice: SoloVoiceGender;
  mp3Path: string;
  timingsPath: string;
  scriptMdPath: string;
  durationSec: number;
  fileSizeBytes: number;
  totalBeats: number;
}

export interface SoloSynthesizeOptions {
  useCache?: boolean;
  /**
   * Optional voice override ('male' | 'female').
   * When provided, uses CANONICAL_SOLO_VOICES[voiceOverride] and writes solo-<voice>-<provider>.{mp3,timings.json}.
   * When omitted, uses episode.host and writes solo-<provider>.{mp3,timings.json}.
   */
  voiceOverride?: SoloVoiceGender;
}

export async function synthesizeSoloPodcastEpisode(
  episode: SoloPodcastEpisode,
  provider: PodcastTtsProvider = 'fish',
  onProgress?: (msg: string) => void,
  options: SoloSynthesizeOptions = {}
): Promise<SoloSynthesizeResult> {
  const useCache = options.useCache !== false;
  const effectiveHost: SoloHostProfile = options.voiceOverride
    ? createSoloHost(options.voiceOverride)
    : episode.host;
  const fishModel = effectiveHost.fishModel?.trim() || DEFAULT_FISH_SOLO_MODEL;
  const fishApiKey = process.env.FISH_API_KEY?.trim() ?? '';
  if (provider === 'fish' && (!fishApiKey || fishApiKey === 'MY_FISH_API_KEY')) {
    throw new Error(`FISH_API_KEY 未配置，无法调用 Fish Audio ${fishModel}。`);
  }

  const podcastDir = path.join(ARTIFACTS_DIR, episode.bookSlug, 'podcast');
  const cacheDir = path.join(SOLO_CACHE_ROOT, provider);
  await fs.mkdir(podcastDir, { recursive: true });
  if (useCache) {
    await fs.mkdir(cacheDir, { recursive: true });
  }

  // Export readable solo script markdown alongside the audio
  const scriptMdPath = path.join(podcastDir, 'solo-script.md');
  await fs.writeFile(scriptMdPath, formatMarkdownSoloPodcastScript(episode), 'utf8');

  const tempDir = await fs.mkdtemp(
    path.join(os.tmpdir(), `solo-podcast-${episode.bookSlug}-${provider}-`)
  );

  interface BeatJob {
    flatIndex: number;
    segmentId: string;
    beatIndex: number;
    beat: SoloBeat;
    isLastOverall: boolean;
  }

  const jobs: BeatJob[] = [];
  for (const seg of episode.segments) {
    for (let bIdx = 0; bIdx < seg.beats.length; bIdx += 1) {
      jobs.push({
        flatIndex: jobs.length,
        segmentId: seg.id,
        beatIndex: bIdx,
        beat: seg.beats[bIdx],
        isLastOverall: false,
      });
    }
  }
  if (jobs.length > 0) {
    jobs[jobs.length - 1].isLastOverall = true;
  }

  try {
    let completed = 0;
    let cacheHits = 0;
    let cacheMisses = 0;

    interface BuiltBeatChunk {
      kind: 'speech' | 'silence';
      wavPath: string;
      meanDb?: number;
      lowEnergy?: boolean;
    }

    interface BuiltBeatArtifact {
      job: BeatJob;
      chunks: BuiltBeatChunk[];
      pauseWavPath: string | null;
    }

    const builtBeats = await mapWithConcurrency(jobs, 4, async (job): Promise<BuiltBeatArtifact> => {
      const chunks =
        provider === 'edge' ? toSoloEdgeChunks(job.beat.text) : toSoloFishChunks(job.beat.text);
      const beatPrefix = String(job.flatIndex + 1).padStart(4, '0');
      const builtChunks: BuiltBeatChunk[] = [];
      const temperature = job.beat.temperature ?? effectiveHost.fishBaseTemperature;
      const edgePitch = job.beat.edgePitch ?? effectiveHost.edgeBasePitch;
      const lowEnergy = isLowEnergySoloBeat(job.beat);

      for (let cIdx = 0; cIdx < chunks.length; cIdx += 1) {
        const chunk = chunks[cIdx];
        const tag = `${beatPrefix}-${String(cIdx + 1).padStart(2, '0')}`;
        const wavPath = path.join(tempDir, `${tag}.wav`);

        if (chunk.kind === 'silence') {
          await createSilenceWav(chunk.silenceMs ?? 350, wavPath);
          builtChunks.push({ kind: 'silence', wavPath });
        } else if (chunk.text) {
          const voiceKey =
            provider === 'edge' ? effectiveHost.edgeVoice : effectiveHost.fishReferenceId;
          const effectiveRatePercent =
            provider === 'fish'
              ? job.beat.ratePercent + (effectiveHost.fishRateOffset ?? 0)
              : job.beat.ratePercent;
          const cacheKey = buildSoloChunkCacheKey({
            provider,
            ...(provider === 'fish' ? { model: fishModel } : {}),
            voiceKey,
            ratePercent: effectiveRatePercent,
            ...(provider === 'edge' ? { pitch: edgePitch } : {}),
            ...(provider === 'fish' ? { temperature, topP: effectiveHost.fishTopP } : {}),
            text: chunk.text,
          });
          const cachedWavPath = path.join(cacheDir, `${cacheKey}.wav`);

          if (useCache && (await fileExistsNonEmpty(cachedWavPath))) {
            await fs.copyFile(cachedWavPath, wavPath);
            cacheHits += 1;
          } else {
            const rawMp3Path = path.join(tempDir, `${tag}.mp3`);
            const audioBuf =
              provider === 'edge'
                ? await synthesizeEdgeSpeechBuffer(
                    chunk.text,
                    effectiveHost.edgeVoice,
                    effectiveRatePercent,
                    edgePitch
                  )
                : await synthesizeFishSpeechBuffer(
                    chunk.text,
                    effectiveHost.fishReferenceId,
                    effectiveRatePercent,
                    fishApiKey,
                    { model: fishModel, temperature, topP: effectiveHost.fishTopP }
                  );
            await fs.writeFile(rawMp3Path, audioBuf);
            await decodeAndTrimSpeechToWav(rawMp3Path, wavPath);
            cacheMisses += 1;

            if (useCache) {
              const tmpCache = `${cachedWavPath}.${process.pid}.${tag}.tmp`;
              await fs.copyFile(wavPath, tmpCache);
              await fs.rename(tmpCache, cachedWavPath);
            }
          }

          const meanDb = await measureSingleMeanVolumeDb(wavPath);
          builtChunks.push({ kind: 'speech', wavPath, meanDb, lowEnergy });
        }
      }

      let pauseWavPath: string | null = null;
      if (job.beat.pauseAfterMs > 0 && !job.isLastOverall) {
        pauseWavPath = path.join(tempDir, `${beatPrefix}-pause.wav`);
        await createSilenceWav(job.beat.pauseAfterMs, pauseWavPath);
      }

      completed += 1;
      if (completed % 15 === 0 || completed === jobs.length) {
        onProgress?.(
          `[solo:${provider}] Synthesized ${completed}/${jobs.length} beats (${job.segmentId}#${job.beatIndex + 1})`
        );
      }

      return { job, chunks: builtChunks, pauseWavPath };
    });

    onProgress?.(
      `[solo:${provider}] Cache summary: ${cacheHits} hit(s), ${cacheMisses} synthesized`
    );

    // Gentle outlier volume guard: keep normal beats cohesive while preserving natural dynamics & whispers
    const normalSpeechChunks = builtBeats
      .flatMap((b) => b.chunks)
      .filter((c) => c.kind === 'speech' && !c.lowEnergy && typeof c.meanDb === 'number');
    const medianDb = median(normalSpeechChunks.map((c) => c.meanDb!));

    let leveledCount = 0;
    const allSpeechChunks = builtBeats.flatMap((b) => b.chunks).filter((c) => c.kind === 'speech');
    await mapWithConcurrency(allSpeechChunks, 6, async (chunk, idx) => {
      if (typeof chunk.meanDb !== 'number') return;
      const targetDb = chunk.lowEnergy ? medianDb - 2.2 : medianDb;
      const maxAllowedDeviation = chunk.lowEnergy ? 3.5 : 2.2;
      const delta = targetDb - chunk.meanDb;
      if (Math.abs(delta) > maxAllowedDeviation) {
        // Gently pull outlier back halfway-plus toward target, clamped to [-6, +6] dB
        const correction = Math.max(-6, Math.min(6, delta * 0.75));
        const leveledPath = path.join(tempDir, `leveled-${idx}.wav`);
        await applyGainWav(chunk.wavPath, leveledPath, correction);
        chunk.wavPath = leveledPath;
        leveledCount += 1;
      }
    });

    if (leveledCount > 0) {
      onProgress?.(
        `[solo:${provider}] Gently leveled ${leveledCount} volume outlier chunk(s) around median ${medianDb.toFixed(1)} dB`
      );
    }

    // Assemble final WAV list and exact timings
    const allWavPaths: string[] = [];
    const beatTimings: SoloBeatTiming[] = [];
    const segmentTimingsMap = new Map<string, { startSec: number; endSec: number }>();
    let cursorSec = 0;

    // 0.4s clean lead-in
    const leadInWav = path.join(tempDir, '0000-leadin.wav');
    await createSilenceWav(400, leadInWav);
    allWavPaths.push(leadInWav);
    cursorSec += await probeDurationSeconds(leadInWav);

    for (const artifact of builtBeats) {
      const beatStartSec = cursorSec;
      let beatSpeechDur = 0;
      for (const chunk of artifact.chunks) {
        const dur = await probeDurationSeconds(chunk.wavPath);
        allWavPaths.push(chunk.wavPath);
        beatSpeechDur += dur;
      }
      const beatEndSec = beatStartSec + beatSpeechDur;
      cursorSec = beatEndSec;

      beatTimings.push({
        segmentId: artifact.job.segmentId,
        beatIndex: artifact.job.beatIndex,
        role: artifact.job.beat.role,
        ratePercent: artifact.job.beat.ratePercent,
        pauseAfterMs: artifact.job.beat.pauseAfterMs,
        startSec: Number(beatStartSec.toFixed(2)),
        endSec: Number(beatEndSec.toFixed(2)),
        durationSec: Number(beatSpeechDur.toFixed(2)),
      });

      const segSpan = segmentTimingsMap.get(artifact.job.segmentId);
      if (!segSpan) {
        segmentTimingsMap.set(artifact.job.segmentId, {
          startSec: beatStartSec,
          endSec: beatEndSec,
        });
      } else {
        segSpan.endSec = beatEndSec;
      }

      if (artifact.pauseWavPath) {
        const pauseDur = await probeDurationSeconds(artifact.pauseWavPath);
        allWavPaths.push(artifact.pauseWavPath);
        cursorSec += pauseDur;
      }
    }

    // 0.8s clean tail
    const tailWav = path.join(tempDir, '9999-tail.wav');
    await createSilenceWav(800, tailWav);
    allWavPaths.push(tailWav);

    const timings: SoloSegmentTiming[] = episode.segments.map((seg) => {
      const span = segmentTimingsMap.get(seg.id) ?? { startSec: 0, endSec: 0 };
      return {
        segmentId: seg.id,
        startSec: Number(span.startSec.toFixed(2)),
        endSec: Number(span.endSec.toFixed(2)),
        durationSec: Number((span.endSec - span.startSec).toFixed(2)),
      };
    });

    const fileStem = options.voiceOverride
      ? `solo-${options.voiceOverride}-${provider}`
      : `solo-${provider}`;
    const outMp3Path = path.join(podcastDir, `${fileStem}.mp3`);
    const outTimingsPath = path.join(podcastDir, `${fileStem}.timings.json`);

    onProgress?.(`[solo:${provider}:${effectiveHost.voice}] Mastering & normalizing -> ${outMp3Path}`);
    await concatWavListToMp3(allWavPaths, outMp3Path);

    const finalDuration = Number((await probeDurationSeconds(outMp3Path)).toFixed(2));
    const stat = await fs.stat(outMp3Path);
    const modelName =
      provider === 'edge'
        ? `Edge TTS Solo (${effectiveHost.name} · ${effectiveHost.edgeVoice})`
        : `Fish Audio ${fishModel} Solo (${effectiveHost.name} · ${effectiveHost.fishVoiceTitle})`;

    const payload: SoloTimingsPayload = {
      bookSlug: episode.bookSlug,
      format: 'solo',
      voice: effectiveHost.voice,
      provider,
      modelName,
      generatedAt: new Date().toISOString(),
      durationSec: finalDuration,
      timings,
      beatTimings,
    };
    await fs.writeFile(outTimingsPath, JSON.stringify(payload, null, 2), 'utf8');

    return {
      voice: effectiveHost.voice,
      mp3Path: outMp3Path,
      timingsPath: outTimingsPath,
      scriptMdPath,
      durationSec: finalDuration,
      fileSizeBytes: stat.size,
      totalBeats: jobs.length,
    };
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}
