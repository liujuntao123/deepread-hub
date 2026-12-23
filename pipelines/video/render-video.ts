import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { promisify } from 'node:util';
import ffmpegStatic from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';
import { getPodcastEpisodeByBookSlug } from '../../content/podcast/registry.ts';
import { toPlainReadableText } from '../../content/podcast/script.ts';
import { getSoloPodcastEpisodeByBookSlug } from '../../content/podcast/soloRegistry.ts';
import type { SoloTimingsPayload } from '../../content/podcast/soloTypes.ts';
import type { SegmentTiming } from '../../content/podcast/types.ts';
import type {
  KenBurnsMotion,
  MotionIntensity,
  VideoStoryboard,
  VideoSubtitleStyle,
  VideoTransitionKind,
} from './types.ts';

const execFileAsync = promisify(execFile);
const FFMPEG_BIN = process.env.FFMPEG_PATH?.trim() || ffmpegStatic || 'ffmpeg';
const FFPROBE_BIN = process.env.FFPROBE_PATH?.trim() || ffprobeStatic?.path || 'ffprobe';

const FONT_FILES = [
  {
    name: 'NotoSansCJKsc-Medium.otf',
    url: 'https://raw.githubusercontent.com/notofonts/noto-cjk/main/Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Medium.otf',
  },
  {
    name: 'NotoSansCJKsc-Bold.otf',
    url: 'https://raw.githubusercontent.com/notofonts/noto-cjk/main/Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Bold.otf',
  },
  {
    name: 'NotoSerifCJKsc-Bold.otf',
    url: 'https://raw.githubusercontent.com/notofonts/noto-cjk/main/Serif/OTF/SimplifiedChinese/NotoSerifCJKsc-Bold.otf',
  },
];

function readArg(args: string[], flag: string, fallback: string): string {
  const idx = args.indexOf(flag);
  if (idx >= 0 && args[idx + 1]) {
    return args[idx + 1];
  }
  return fallback;
}

interface SubtitleCue {
  id: string;
  actId: string;
  hostId: 'A' | 'B';
  startSec: number;
  endSec: number;
  text: string;
}

/**
 * Splits a spoken segment into crisp single-line captions aligned proportionally
 * within the segment's exact [startSec, endSec] audio window.
 * - 'pill' mode: 12–24 chars with standard punctuation
 * - 'cinema' mode: 8–15 chars, movie-dialogue style with spaces instead of internal commas/pauses
 */
function buildSubtitleCues(
  segmentId: string,
  actId: string,
  hostId: 'A' | 'B',
  plainText: string,
  startSec: number,
  endSec: number,
  subtitleStyle: VideoSubtitleStyle = 'pill'
): SubtitleCue[] {
  const isCinema = subtitleStyle === 'cinema';
  const maxMergeLen = isCinema ? 15 : 22;
  const maxHardLen = isCinema ? 19 : 25;

  const rawClauses = plainText
    .split(/(?<=[。！？；：，、])|(?<=——)/)
    .map((s) => s.trim())
    .filter(Boolean);

  const merged: string[] = [];
  let buf = '';
  for (const clause of rawClauses) {
    if (!buf) {
      buf = clause;
    } else if (buf.length + clause.length <= maxMergeLen) {
      buf += clause;
    } else {
      merged.push(buf);
      buf = clause;
    }
  }
  if (buf) merged.push(buf);

  const splitAtSemanticBoundary = (text: string, maxLen: number): string[] => {
    if (text.length <= maxLen) return [text];
    const out: string[] = [];
    let rest = text;
    while (rest.length > maxLen) {
      const ideal = Math.round(rest.length / Math.ceil(rest.length / (maxLen - 2)));
      const minCut = Math.max(5, ideal - 4);
      const maxCut = Math.min(rest.length - 4, maxLen);
      let cut = -1;
      // Prefer cutting right after natural Chinese boundary particles or before conjunctions/prepositions
      for (let i = maxCut; i >= minCut; i -= 1) {
        const prev = rest[i - 1];
        const curr = rest[i];
        if ('的了着过里上中下后前外内间'.includes(prev)) {
          cut = i;
          break;
        }
        if ('在把被向从对为与和或而却但就才便都也还已正将'.includes(curr)) {
          cut = i;
          break;
        }
      }
      if (cut === -1) {
        cut = Math.min(maxCut, ideal);
      }
      out.push(rest.slice(0, cut));
      rest = rest.slice(cut);
    }
    if (rest) out.push(rest);
    return out;
  };

  const finalChunks: string[] = [];
  for (const item of merged) {
    if (item.length <= maxHardLen) {
      finalChunks.push(item);
    } else {
      finalChunks.push(...splitAtSemanticBoundary(item, maxHardLen));
    }
  }

  const cleanedChunks = finalChunks
    .map((c) => {
      if (isCinema) {
        return c
          .replace(/[“”「」『』《》]/g, '')
          .replace(/[，、；：—]+/g, ' ')
          .replace(/[。！？]+/g, '')
          .replace(/\s+/g, ' ')
          .trim();
      }
      return c.replace(/[，。；、：—]+$/g, '').replace(/^—+/g, '').trim();
    })
    .filter(Boolean);

  if (cleanedChunks.length === 0) return [];

  const totalChars = cleanedChunks.reduce((acc, s) => acc + Math.max(1, s.length), 0);
  const span = Math.max(0.4, endSec - startSec);
  let cursor = startSec;

  return cleanedChunks.map((text, idx) => {
    const share = (Math.max(1, text.length) / totalChars) * span;
    const cueStart = cursor;
    const cueEnd = idx === cleanedChunks.length - 1 ? endSec : cursor + share;
    cursor = cueEnd;
    return {
      id: `${segmentId}-sub-${idx + 1}`,
      actId,
      hostId,
      startSec: Number(cueStart.toFixed(3)),
      endSec: Number(cueEnd.toFixed(3)),
      text,
    };
  });
}

async function fileExistsNonEmpty(p: string, minBytes = 1024): Promise<boolean> {
  try {
    const stat = await fs.stat(p);
    return stat.size > minBytes;
  } catch {
    return false;
  }
}

async function ensureFontsCached(fontsDir: string): Promise<void> {
  await fs.mkdir(fontsDir, { recursive: true });
  for (const font of FONT_FILES) {
    const target = path.join(fontsDir, font.name);
    if (await fileExistsNonEmpty(target, 100_000)) continue;
    console.log(`[fonts] Downloading ${font.name} -> .cache/fonts/...`);
    const res = await fetch(font.url, { signal: AbortSignal.timeout(120_000) });
    if (!res.ok) {
      throw new Error(`下载中文字体失败 (${res.status}): ${font.url}`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(target, buf);
  }
}

async function detectBrowserExecutable(): Promise<string | null> {
  const candidates = [
    process.env.REMOTION_BROWSER_EXECUTABLE,
    '/home/admin1/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome',
    '/home/admin1/.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter((x): x is string => Boolean(x));

  for (const p of candidates) {
    try {
      await fs.access(p);
      return p;
    } catch {
      // try next
    }
  }
  return null;
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.mp3') return 'audio/mpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.otf') return 'font/otf';
  if (ext === '.ttf') return 'font/ttf';
  if (ext === '.json') return 'application/json';
  return 'application/octet-stream';
}

async function startAssetServer(
  rootDir: string,
  fontsDir: string
): Promise<{ url: string; close: () => Promise<void> }> {
  const server = http.createServer(async (req, res) => {
    try {
      const reqPath = decodeURIComponent((req.url ?? '/').split('?')[0]);
      let fullPath: string;
      if (reqPath.startsWith('/__fonts/')) {
        const fontName = path.basename(reqPath);
        fullPath = path.join(fontsDir, fontName);
      } else {
        const safePath = path.normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, '');
        fullPath = path.join(rootDir, safePath);
        if (!fullPath.startsWith(rootDir)) {
          res.writeHead(403).end('Forbidden');
          return;
        }
      }

      const stat = await fs.stat(fullPath);
      const mime = getMimeType(fullPath);
      const data = await fs.readFile(fullPath);
      res.writeHead(200, {
        'Content-Length': stat.size,
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
        'Content-Type': mime,
      });
      res.end(data);
    } catch {
      res.writeHead(404).end('Not Found');
    }
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  if (!addr || typeof addr === 'string') {
    throw new Error('Failed to bind local asset server');
  }
  return {
    url: `http://127.0.0.1:${addr.port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

function formatAssTime(sec: number): string {
  const safe = Math.max(0, sec);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = Math.floor(safe % 60);
  const cs = Math.min(99, Math.round((safe - Math.floor(safe)) * 100));
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

function escapeAssText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/\n/g, '\\N');
}

function escapeFfmpegFilterPath(p: string): string {
  return p.replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");
}

function estimateCaptionPixelWidth(text: string, fontSize: number, letterSpacing: number): number {
  let width = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    const isNarrow = code < 0x2e80;
    width += (isNarrow ? fontSize * 0.56 : fontSize * 1.02) + letterSpacing;
  }
  return width;
}

function buildRoundedRectAssPath(w: number, h: number, r: number): string {
  const rad = Math.min(r, Math.floor(w / 2), Math.floor(h / 2));
  return [
    `m ${rad} 0`,
    `l ${w - rad} 0`,
    `b ${w} 0 ${w} 0 ${w} ${rad}`,
    `l ${w} ${h - rad}`,
    `b ${w} ${h} ${w} ${h} ${w - rad} ${h}`,
    `l ${rad} ${h}`,
    `b 0 ${h} 0 ${h} 0 ${h - rad}`,
    `l 0 ${rad}`,
    `b 0 0 0 0 ${rad} 0`,
  ].join(' ');
}

/**
 * Generates a studio-styled ASS subtitle file for a single slide window [slideStartSec, slideEndSec],
 * drawing a crisp rounded dark-ink frosted pill (Layer 0) behind Noto Sans CJK SC text (Layer 1).
 * No speaker badges, invisible during silence gaps.
 */
function buildSlideAssContent(
  cues: SubtitleCue[],
  slideStartSec: number,
  slideEndSec: number,
  width: number,
  height: number,
  subtitleStyle: VideoSubtitleStyle = 'pill'
): string {
  const scale = width / 1920;

  if (subtitleStyle === 'cinema') {
    const fontSize = Math.round(44 * scale);
    const letterSpacing = Number((1.6 * scale).toFixed(1));
    const outline = Number((2.6 * scale).toFixed(1));
    const shadow = Number((1.8 * scale).toFixed(1));
    const marginV = Math.round(46 * scale);

    const lines: string[] = [
      '[Script Info]',
      'ScriptType: v4.00+',
      `PlayResX: ${width}`,
      `PlayResY: ${height}`,
      'ScaledBorderAndShadow: yes',
      'WrapStyle: 2',
      '',
      '[V4+ Styles]',
      'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
      `Style: CinemaCaption,Noto Sans CJK SC Medium,${fontSize},&H00FAF8F5,&H00FAF8F5,&H1808080A,&H70000000,0,0,0,0,100,100,${letterSpacing},0,1,${outline},${shadow},2,80,80,${marginV},1`,
      '',
      '[Events]',
      'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
    ];

    const slideDuration = Math.max(0.1, slideEndSec - slideStartSec);
    for (const cue of cues) {
      if (cue.endSec <= slideStartSec || cue.startSec >= slideEndSec) continue;
      const localStart = Math.max(0, cue.startSec - slideStartSec);
      const localEnd = Math.min(slideDuration, cue.endSec - slideStartSec);
      if (localEnd - localStart < 0.08) continue;

      const startStr = formatAssTime(localStart);
      const endStr = formatAssTime(localEnd);
      lines.push(
        `Dialogue: 0,${startStr},${endStr},CinemaCaption,,0,0,0,,{\\fad(60,60)}${escapeAssText(cue.text)}`
      );
    }

    return `${lines.join('\n')}\n`;
  }

  const fontSize = Math.round(36 * scale);
  const letterSpacing = Number((1.4 * scale).toFixed(1));
  const pillH = Math.round(62 * scale);
  const padX = Math.round(64 * scale);
  const radius = Math.round(13 * scale);
  const centerY = Math.round(height - 96 * scale);
  const pillY = Math.round(centerY - pillH / 2);
  const centerX = Math.round(width / 2);

  const lines: string[] = [
    '[Script Info]',
    'ScriptType: v4.00+',
    `PlayResX: ${width}`,
    `PlayResY: ${height}`,
    'ScaledBorderAndShadow: yes',
    'WrapStyle: 2',
    '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    `Style: Caption,Noto Sans CJK SC Medium,${fontSize},&H00F9FAFA,&H00F9FAFA,&H00000000,&H00000000,0,0,0,0,100,100,${letterSpacing},0,1,0,0,5,60,60,30,1`,
    `Style: Pill,Noto Sans CJK SC Medium,${fontSize},&H28151618,&H28151618,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1`,
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ];

  const slideDuration = Math.max(0.1, slideEndSec - slideStartSec);

  for (const cue of cues) {
    if (cue.endSec <= slideStartSec || cue.startSec >= slideEndSec) continue;
    const localStart = Math.max(0, cue.startSec - slideStartSec);
    const localEnd = Math.min(slideDuration, cue.endSec - slideStartSec);
    if (localEnd - localStart < 0.08) continue;

    const startStr = formatAssTime(localStart);
    const endStr = formatAssTime(localEnd);
    const textW = estimateCaptionPixelWidth(cue.text, fontSize, letterSpacing);
    const pillW = Math.min(width - Math.round(120 * scale), Math.max(Math.round(140 * scale), Math.round(textW + padX)));
    const pillX = Math.round((width - pillW) / 2);
    const pathStr = buildRoundedRectAssPath(pillW, pillH, radius);

    // Layer 0: Rounded dark-ink frosted pill
    lines.push(
      `Dialogue: 0,${startStr},${endStr},Pill,,0,0,0,,{\\an7\\pos(${pillX},${pillY})\\bord0\\shad0\\c&H151618&\\alpha&H28&\\fad(70,70)\\p1}${pathStr}`
    );
    // Layer 1: Warm-white crisp caption text
    lines.push(
      `Dialogue: 1,${startStr},${endStr},Caption,,0,0,0,,{\\an5\\pos(${centerX},${centerY})\\bord0\\shad0\\c&HF9FAFA&\\fad(70,70)}${escapeAssText(cue.text)}`
    );
  }

  return `${lines.join('\n')}\n`;
}

function getMotionDelta(intensity: MotionIntensity = 'normal'): { zoom: number; pan: number } {
  if (intensity === 'subtle') return { zoom: 0.04, pan: 1.045 };
  if (intensity === 'dramatic') return { zoom: 0.09, pan: 1.095 };
  return { zoom: 0.06, pan: 1.065 };
}

/**
 * Builds a silky-smooth subpixel Ken Burns camera drift filter for a full-bleed 3:2/16:9 cinema still.
 * Uses FFmpeg's `perspective` filter in planar RGB (`gbrp`) with per-frame cubic interpolation
 * (`eval=frame:interpolation=cubic:sense=source`) to achieve true floating-point sub-pixel motion,
 * avoiding `zoompan`'s integer/yuv420p pixel-coordinate truncation jitter.
 */
function buildCinemaMotionFilter(
  motion: KenBurnsMotion,
  frameCount: number,
  outWidth: number,
  outHeight: number,
  fps: number,
  intensity: MotionIntensity = 'normal'
): string {
  const prep = `scale=${outWidth}:${outHeight}:force_original_aspect_ratio=increase:flags=lanczos,crop=${outWidth}:${outHeight},setsar=1,format=gbrp`;
  const framesLoop = `loop=loop=${Math.max(0, frameCount - 1)}:size=1:start=0,settb=1/${fps},setpts=N`;

  if (motion === 'static') {
    return `${prep},${framesLoop},fps=${fps}`;
  }

  const denom = Math.max(1, frameCount - 1);
  const progress = `((on-1)/${denom})`;
  const { zoom, pan } = getMotionDelta(intensity);

  let x0: string;
  let x1: string;
  let y0: string;
  let y2: string;

  if (motion === 'zoom-out') {
    const z = `(${(1 + zoom).toFixed(4)}-${zoom.toFixed(4)}*${progress})`;
    x0 = `W/2-W/(2*${z})`;
    x1 = `W/2+W/(2*${z})`;
    y0 = `H/2-H/(2*${z})`;
    y2 = `H/2+H/(2*${z})`;
  } else if (motion === 'pan-right') {
    const pStr = pan.toFixed(4);
    x0 = `(W-W/${pStr})*${progress}`;
    x1 = `(W-W/${pStr})*${progress}+W/${pStr}`;
    y0 = `(H-H/${pStr})/2`;
    y2 = `(H+H/${pStr})/2`;
  } else if (motion === 'pan-left') {
    const pStr = pan.toFixed(4);
    x0 = `(W-W/${pStr})*(1-${progress})`;
    x1 = `(W-W/${pStr})*(1-${progress})+W/${pStr}`;
    y0 = `(H-H/${pStr})/2`;
    y2 = `(H+H/${pStr})/2`;
  } else {
    // Default: slow push-in (zoom-in)
    const z = `(1+${zoom.toFixed(4)}*${progress})`;
    x0 = `W/2-W/(2*${z})`;
    x1 = `W/2+W/(2*${z})`;
    y0 = `H/2-H/(2*${z})`;
    y2 = `H/2+H/(2*${z})`;
  }

  return `${prep},${framesLoop},perspective=x0='${x0}':y0='${y0}':x1='${x1}':y1='${y0}':x2='${x0}':y2='${y2}':x3='${x1}':y3='${y2}':interpolation=cubic:sense=source:eval=frame,fps=${fps}`;
}

/**
 * Computes the static ending framing of a previous cinema still using the exact same subpixel
 * `perspective` coordinates (at progress = 1) so dissolves and dips-to-black blend seamlessly
 * from the previous shot's final camera pose without jumping.
 */
function buildCinemaEndPoseFilter(
  motion: KenBurnsMotion,
  outWidth: number,
  outHeight: number,
  intensity: MotionIntensity = 'normal'
): string {
  const prep = `scale=${outWidth}:${outHeight}:force_original_aspect_ratio=increase:flags=lanczos,crop=${outWidth}:${outHeight},setsar=1,format=gbrp`;
  const { zoom, pan } = getMotionDelta(intensity);

  if (motion === 'zoom-in') {
    const endZ = (1 + zoom).toFixed(4);
    const x0 = `W/2-W/(2*${endZ})`;
    const x1 = `W/2+W/(2*${endZ})`;
    const y0 = `H/2-H/(2*${endZ})`;
    const y2 = `H/2+H/(2*${endZ})`;
    return `${prep},perspective=x0='${x0}':y0='${y0}':x1='${x1}':y1='${y0}':x2='${x0}':y2='${y2}':x3='${x1}':y3='${y2}':interpolation=cubic:sense=source:eval=init`;
  }
  if (motion === 'pan-right') {
    const pStr = pan.toFixed(4);
    const x0 = `W-W/${pStr}`;
    const y0 = `(H-H/${pStr})/2`;
    const y2 = `(H+H/${pStr})/2`;
    return `${prep},perspective=x0='${x0}':y0='${y0}':x1='W':y1='${y0}':x2='${x0}':y2='${y2}':x3='W':y3='${y2}':interpolation=cubic:sense=source:eval=init`;
  }
  if (motion === 'pan-left') {
    const pStr = pan.toFixed(4);
    const x1 = `W/${pStr}`;
    const y0 = `(H-H/${pStr})/2`;
    const y2 = `(H+H/${pStr})/2`;
    return `${prep},perspective=x0='0':y0='${y0}':x1='${x1}':y1='${y0}':x2='0':y2='${y2}':x3='${x1}':y3='${y2}':interpolation=cubic:sense=source:eval=init`;
  }
  return prep;
}

async function concatVideoChunksWithAudio(
  chunkPaths: string[],
  audioPath: string,
  outMp4Path: string,
  audioSlice?: { startSec: number; endSec: number; fadeInSec?: number; fadeOutSec?: number }
): Promise<void> {
  const listFile = `${outMp4Path}.concat.txt`;
  const tmpOutPath = `${outMp4Path}.tmp.mp4`;
  const listContent = chunkPaths.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join('\n');
  await fs.writeFile(listFile, listContent, 'utf8');

  const audioFilterArgs: string[] = [];
  if (audioSlice && audioSlice.endSec - audioSlice.startSec > 2) {
    const dur = audioSlice.endSec - audioSlice.startSec;
    const filters: string[] = [
      `atrim=start=${audioSlice.startSec.toFixed(3)}:end=${audioSlice.endSec.toFixed(3)}`,
      'asetpts=PTS-STARTPTS',
    ];
    if (audioSlice.fadeInSec && audioSlice.fadeInSec > 0) {
      filters.push(`afade=t=in:st=0:d=${audioSlice.fadeInSec.toFixed(2)}`);
    }
    const fadeOut = audioSlice.fadeOutSec ?? 2.0;
    if (fadeOut > 0 && dur > fadeOut + 0.5) {
      filters.push(`afade=t=out:st=${(dur - fadeOut).toFixed(3)}:d=${fadeOut.toFixed(2)}`);
    }
    audioFilterArgs.push('-af', filters.join(','));
  }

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
        '-i',
        audioPath,
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-c:v',
        'copy',
        ...audioFilterArgs,
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-movflags',
        '+faststart',
        '-shortest',
        tmpOutPath,
      ],
      { maxBuffer: 16 * 1024 * 1024 }
    );
    await fs.rename(tmpOutPath, outMp4Path);
  } finally {
    await fs.rm(listFile, { force: true });
    await fs.rm(tmpOutPath, { force: true });
  }
}

async function main() {
  const args = process.argv.slice(2);
  const bookSlug = readArg(args, '--book', 'amusing-ourselves-to-death');
  const sourceArg = readArg(args, '--source', 'dual'); // 'solo' | 'dual'
  const voiceArg = readArg(args, '--voice', 'default'); // 'default' | 'male' | 'female'
  const variantArg = readArg(args, '--variant', ''); // '' | 'pilot'
  const actArg = readArg(args, '--act', ''); // '' | 'act-1' .. 'act-7'
  const preset = readArg(args, '--preset', 'hd'); // 'hd' (1920x1080 24fps) | 'fast' (1280x720 20fps)
  const useCache = !args.includes('--no-cache');
  const slidesOnly = args.includes('--slides-only');
  const useBgm = args.includes('--bgm');

  const defaultFps = preset === 'fast' ? 20 : 24;
  const defaultWidth = preset === 'fast' ? 1280 : 1920;
  const defaultHeight = preset === 'fast' ? 720 : 1080;
  const renderFps = Number.parseInt(readArg(args, '--fps', String(defaultFps)), 10);
  const outWidth = Number.parseInt(readArg(args, '--width', String(defaultWidth)), 10);
  const outHeight = Number.parseInt(readArg(args, '--height', String(defaultHeight)), 10);
  const crfArg = Number.parseInt(readArg(args, '--crf', '22'), 10);
  const fadeSecDefault = Number.parseFloat(readArg(args, '--fade', '0.30'));
  const clipConcurrency = Math.max(
    1,
    Math.min(6, Number.parseInt(readArg(args, '--workers', '4'), 10) || 4)
  );

  const isSoloSource = sourceArg === 'solo';
  const voiceSuffix =
    isSoloSource && (voiceArg === 'male' || voiceArg === 'female') ? `-${voiceArg}` : '';
  const variantSuffix = isSoloSource && variantArg ? `-${variantArg}` : '';
  const actSuffix = isSoloSource && actArg ? `-${actArg}` : '';
  const storyboardFilename = isSoloSource
    ? `solo${voiceSuffix}${variantSuffix}-storyboard.json`
    : 'storyboard.json';
  const outputFilename = isSoloSource
    ? `solo${voiceSuffix}${variantSuffix}${actSuffix}-final.mp4`
    : 'final.mp4';

  const bookArtifactsDir = path.resolve(process.cwd(), 'artifacts', bookSlug);
  const storyboardPath = path.join(bookArtifactsDir, 'video', storyboardFilename);
  const outputPath = path.join(bookArtifactsDir, 'video', outputFilename);
  const cacheSubdir = isSoloSource ? `solo${voiceSuffix}${variantSuffix}` : 'dual';
  const cacheRoot = path.resolve(process.cwd(), '.cache', 'video', bookSlug, cacheSubdir);
  const slidesCacheDir = path.join(cacheRoot, 'slides');
  const clipsCacheDir = path.join(cacheRoot, 'slide-clips');
  const fontsDir = path.resolve(process.cwd(), '.cache', 'fonts');

  await fs.mkdir(slidesCacheDir, { recursive: true });
  await fs.mkdir(clipsCacheDir, { recursive: true });
  await ensureFontsCached(fontsDir);

  const storyboard = JSON.parse(await fs.readFile(storyboardPath, 'utf8')) as VideoStoryboard;
  const effectiveIsSolo = storyboard.audioSource === 'solo' || isSoloSource;
  const isCinemaDoc =
    storyboard.styleMode === 'cinema-documentary' ||
    storyboard.scenes.every((s) => s.layout === 'cinema-frame');
  const subtitleStyle: VideoSubtitleStyle =
    storyboard.subtitleStyle ?? (isCinemaDoc ? 'cinema' : 'pill');

  const baseAudioFileName = storyboard.audioFile ?? `${storyboard.audioProvider}.mp3`;
  const audioFileName = useBgm
    ? baseAudioFileName.replace(/\.mp3$/i, '-bgm.mp3')
    : baseAudioFileName;
  const timingsFileName = storyboard.timingsFile ?? `${storyboard.audioProvider}.timings.json`;
  const audioFilePath = path.join(bookArtifactsDir, 'podcast', audioFileName);
  const timingsPath = path.join(bookArtifactsDir, 'podcast', timingsFileName);
  await fs.access(audioFilePath);

  let effectiveTotalDurationSec = storyboard.totalDurationSec;
  if (useBgm && !variantArg) {
    const { stdout: bgmDurOut } = await execFileAsync(FFPROBE_BIN, [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=noprint_wrappers=1:nokey=1',
      audioFilePath,
    ]);
    const bgmDur = Number.parseFloat(bgmDurOut.trim());
    if (Number.isFinite(bgmDur) && bgmDur > effectiveTotalDurationSec) {
      effectiveTotalDurationSec = Number(bgmDur.toFixed(2));
    }
  }

  let acts: Array<{ id: string; indexLabel: string; title: string }> = [];
  const subtitles: SubtitleCue[] = [];

  if (effectiveIsSolo) {
    const soloEpisode = getSoloPodcastEpisodeByBookSlug(bookSlug);
    if (!soloEpisode) {
      throw new Error(`未找到书目 ${bookSlug} 的单人播客演播稿。`);
    }
    acts = soloEpisode.acts.map((a) => ({
      id: a.id,
      indexLabel: a.indexLabel,
      title: a.title,
    }));
    const soloPayload = JSON.parse(await fs.readFile(timingsPath, 'utf8')) as SoloTimingsPayload;
    const beatMap = new Map(
      (soloPayload.beatTimings ?? []).map((bt) => [`${bt.segmentId}#${bt.beatIndex}`, bt])
    );
    for (const seg of soloEpisode.segments) {
      seg.beats.forEach((beat, bIdx) => {
        const bt = beatMap.get(`${seg.id}#${bIdx}`);
        if (!bt) return;
        const plain = toPlainReadableText(beat.text);
        subtitles.push(
          ...buildSubtitleCues(
            `${seg.id}-b${bIdx}`,
            seg.actId,
            'A',
            plain,
            bt.startSec,
            bt.endSec,
            subtitleStyle
          )
        );
      });
    }
  } else {
    const dualEpisode = getPodcastEpisodeByBookSlug(bookSlug);
    if (!dualEpisode) {
      throw new Error(`未找到书目 ${bookSlug} 的播客演播稿。`);
    }
    acts = dualEpisode.acts.map((a) => ({
      id: a.id,
      indexLabel: a.indexLabel,
      title: a.title,
    }));
    const timingsPayload = JSON.parse(await fs.readFile(timingsPath, 'utf8')) as {
      timings: SegmentTiming[];
    };
    const timingsMap = new Map(timingsPayload.timings.map((t) => [t.segmentId, t]));
    for (const seg of dualEpisode.segments) {
      const t = timingsMap.get(seg.id);
      if (!t) continue;
      const plain = toPlainReadableText(seg.scriptText);
      subtitles.push(
        ...buildSubtitleCues(seg.id, seg.actId, seg.hostId, plain, t.startSec, t.endSec, subtitleStyle)
      );
    }
  }

  // Validate all referenced illustration frames exist before starting
  const activeSceneIndices = storyboard.scenes
    .map((scene, index) => ({ scene, index }))
    .filter(({ scene }) => !actArg || scene.actId === actArg);
  if (activeSceneIndices.length === 0) {
    throw new Error(`分镜 ${storyboardFilename} 中未找到幕次 ${actArg} 的任何镜头。`);
  }

  const frameMtimes = new Map<string, number>();
  for (const { scene } of activeSceneIndices) {
    if (scene.layout.startsWith('diagram-') || !scene.imageFile) continue;
    const framePath = path.join(bookArtifactsDir, 'video', 'frames', scene.imageFile);
    const stat = await fs.stat(framePath).catch(() => {
      throw new Error(
        `缺少分镜插画文件：${framePath}，请先运行 npm run video:image -- --book ${bookSlug}`
      );
    });
    frameMtimes.set(scene.imageFile, Math.round(stat.mtimeMs));
  }
  // Also stat the preceding shot if rendering a standalone act whose first shot references it
  if (actArg && activeSceneIndices[0].index > 0) {
    const prevSc = storyboard.scenes[activeSceneIndices[0].index - 1];
    if (prevSc.imageFile) {
      const prevPath = path.join(bookArtifactsDir, 'video', 'frames', prevSc.imageFile);
      const stat = await fs.stat(prevPath).catch(() => null);
      if (stat) frameMtimes.set(prevSc.imageFile, Math.round(stat.mtimeMs));
    }
  }

  const overallStart = Date.now();
  const effectiveFadeSec = isCinemaDoc ? Math.max(fadeSecDefault, 0.72) : fadeSecDefault;
  console.log(
    isCinemaDoc
      ? `[render-v4] Cinematic Documentary Engine (Top Nav + Ken Burns + Movie Captions) | ${outWidth}x${outHeight} @ ${renderFps}fps | ${storyboard.scenes.length} shots | ${subtitles.length} captions | dissolve=${effectiveFadeSec}s`
      : `[render-v3] Hybrid Diagram+Illustration PPT Engine | ${outWidth}x${outHeight} @ ${renderFps}fps | ${storyboard.scenes.length} slides | ${subtitles.length} captions | fade=${fadeSecDefault}s`
  );

  // ==================== STAGE 1: Render Base PPT Slides OR Transparent Cinema Top Nav Overlays ====================
  const remotionDir = path.resolve(process.cwd(), 'pipelines', 'video', 'remotion');
  const remotionRequire = createRequire(path.join(remotionDir, 'package.json'));
  const { bundle } = remotionRequire('@remotion/bundler') as {
    bundle: (opts: { entryPoint: string }) => Promise<string>;
  };
  const { openBrowser, selectComposition, renderStill } = remotionRequire('@remotion/renderer') as {
    openBrowser: (
      browserType: 'chrome',
      opts?: Record<string, unknown>
    ) => Promise<{ close: (opts?: Record<string, unknown>) => Promise<void> }>;
    selectComposition: (opts: Record<string, unknown>) => Promise<Record<string, unknown>>;
    renderStill: (opts: Record<string, unknown>) => Promise<void>;
  };

  const slidePngPaths: string[] = [];
  const slidesToRender: Array<{ index: number; outPath: string }> = [];
  const cinemaNavPngByAct = new Map<string, string>();
  const cinemaNavToRender: Array<{ actId: string; outPath: string }> = [];

  if (isCinemaDoc) {
    const uniqueActIds = Array.from(new Set(activeSceneIndices.map(({ scene }) => scene.actId)));
    for (const actId of uniqueActIds) {
      const navHash = crypto
        .createHash('sha256')
        .update(JSON.stringify({ v: 1, actId, acts, outWidth, outHeight }))
        .digest('hex')
        .slice(0, 12);
      const navPath = path.join(slidesCacheDir, `cinema-nav-${actId}-${navHash}.png`);
      cinemaNavPngByAct.set(actId, navPath);
      if (!useCache || !(await fileExistsNonEmpty(navPath))) {
        cinemaNavToRender.push({ actId, outPath: navPath });
      }
    }
    for (const scene of storyboard.scenes) {
      slidePngPaths.push(path.join(bookArtifactsDir, 'video', 'frames', scene.imageFile!));
    }
  } else {
    for (let i = 0; i < storyboard.scenes.length; i += 1) {
      const scene = storyboard.scenes[i];
      const slideHash = crypto
        .createHash('sha256')
        .update(
          JSON.stringify({
            v: 10,
            scene,
            index: i,
            total: storyboard.scenes.length,
            outWidth,
            outHeight,
            imageMtime: scene.imageFile ? frameMtimes.get(scene.imageFile) ?? 0 : 0,
          })
        )
        .digest('hex')
        .slice(0, 12);

      const slidePath = path.join(slidesCacheDir, `${scene.sceneId}-${slideHash}.png`);
      slidePngPaths.push(slidePath);
      if (!useCache || !(await fileExistsNonEmpty(slidePath))) {
        slidesToRender.push({ index: i, outPath: slidePath });
      }
    }
  }

  const needRemotion = isCinemaDoc ? cinemaNavToRender.length > 0 : slidesToRender.length > 0;
  if (needRemotion) {
    const stillStart = Date.now();
    const browserExecutable = await detectBrowserExecutable();
    console.log(
      isCinemaDoc
        ? `[stage-1] Rendering ${cinemaNavToRender.length}/${cinemaNavPngByAct.size} transparent Cinema Top Chapter Nav overlays...`
        : `[stage-1] Rendering ${slidesToRender.length}/${storyboard.scenes.length} unique base PPT slides (cache hits: ${storyboard.scenes.length - slidesToRender.length})...`
    );

    const serveUrl = await bundle({
      entryPoint: path.join(remotionDir, 'src', 'index.ts'),
    });
    const assetServer = await startAssetServer(bookArtifactsDir, fontsDir);
    const browser = await openBrowser('chrome', {
      ...(browserExecutable ? { browserExecutable } : {}),
    });

    try {
      const baseProps = {
        bookTitle: storyboard.bookTitle,
        episodeTitle: storyboard.episodeTitle,
        audioUrl: '',
        assetBaseUrl: assetServer.url,
        fps: renderFps,
        width: storyboard.width,
        height: storyboard.height,
        totalDurationSec: storyboard.totalDurationSec,
        acts,
        scenes: storyboard.scenes,
        subtitles: [],
        hideSubtitle: true,
      };

      const composition = await selectComposition({
        serveUrl,
        id: 'PodcastVideo',
        inputProps: baseProps,
        puppeteerInstance: browser,
      });

      const scale = outWidth / storyboard.width;
      if (isCinemaDoc) {
        for (const target of cinemaNavToRender) {
          const tmpPng = `${target.outPath}.tmp.png`;
          const navProps = {
            ...baseProps,
            cinemaNavOverlayActId: target.actId,
          };
          await renderStill({
            composition: {
              ...composition,
              props: navProps,
            },
            serveUrl,
            output: tmpPng,
            frame: 0,
            scale,
            imageFormat: 'png',
            inputProps: navProps,
            puppeteerInstance: browser,
          });
          await fs.rename(tmpPng, target.outPath);
        }
        console.log(
          `  [cinema-nav] ${cinemaNavToRender.length} transparent top nav overlays rendered (${Math.round((Date.now() - stillStart) / 1000)}s)`
        );
      } else {
        for (let k = 0; k < slidesToRender.length; k += 1) {
          const target = slidesToRender[k];
          const tmpPng = `${target.outPath}.tmp.png`;
          const slideProps = {
            ...baseProps,
            forceSceneIndex: target.index,
          };
          await renderStill({
            composition: {
              ...composition,
              props: slideProps,
            },
            serveUrl,
            output: tmpPng,
            frame: 30,
            scale,
            imageFormat: 'png',
            inputProps: slideProps,
            puppeteerInstance: browser,
          });
          await fs.rename(tmpPng, target.outPath);
          if ((k + 1) % 5 === 0 || k === slidesToRender.length - 1) {
            console.log(
              `  [slides] ${k + 1}/${slidesToRender.length} rendered (${Math.round((Date.now() - stillStart) / 1000)}s)`
            );
          }
        }
      }
    } finally {
      await browser.close({ silent: true });
      await assetServer.close();
    }
  } else {
    console.log(
      isCinemaDoc
        ? `[stage-1] All ${cinemaNavPngByAct.size} transparent Cinema Top Nav overlays loaded from cache.`
        : `[stage-1] All ${storyboard.scenes.length} base PPT slides loaded from cache.`
    );
  }

  if (slidesOnly) {
    console.log(`[done:slides-only] ${slidePngPaths.length} PNG slides ready in ${slidesCacheDir}`);
    return;
  }

  // ==================== STAGE 2: Parallel Native FFmpeg Slide Clips + Crossfade + ASS Subtitles ====================
  const totalFrames = Math.ceil(effectiveTotalDurationSec * renderFps);
  const allClipPlans = storyboard.scenes.map((scene, idx) => {
    const startFrame = idx === 0 ? 0 : Math.round(scene.startSec * renderFps);
    const endFrame =
      idx === storyboard.scenes.length - 1
        ? totalFrames
        : Math.round(scene.endSec * renderFps);
    const frameCount = Math.max(renderFps, endFrame - startFrame);
    return {
      idx,
      scene,
      startFrame,
      endFrame,
      frameCount,
      startSec: startFrame / renderFps,
      endSec: (startFrame + frameCount) / renderFps,
      durationSec: frameCount / renderFps,
    };
  });

  const clipPlans = actArg
    ? allClipPlans.filter((p) => p.scene.actId === actArg)
    : allClipPlans;

  const clipOutputPaths: string[] = new Array(clipPlans.length);
  const stage2Start = Date.now();
  let cursor = 0;
  let completedClips = 0;

  console.log(
    `[stage-2] Synthesizing ${clipPlans.length} slide clips${actArg ? ` (act=${actArg})` : ''} with crossfade + styled captions (${clipConcurrency} parallel FFmpeg workers)...`
  );

  const workers = Array.from({ length: Math.min(clipConcurrency, clipPlans.length) }, async () => {
    while (true) {
      const localIdx = cursor;
      cursor += 1;
      if (localIdx >= clipPlans.length) break;

      const plan = clipPlans[localIdx];
      const globalIdx = plan.idx;
      const currSlidePng = slidePngPaths[globalIdx];
      const isStandaloneActHead = Boolean(actArg) && localIdx === 0;
      const isStandaloneActTail = Boolean(actArg) && localIdx === clipPlans.length - 1;
      const prevSlidePng = !isStandaloneActHead && globalIdx > 0 ? slidePngPaths[globalIdx - 1] : null;
      const prevScene = !isStandaloneActHead && globalIdx > 0 ? allClipPlans[globalIdx - 1].scene : null;
      const navOverlayPng = isCinemaDoc ? cinemaNavPngByAct.get(plan.scene.actId) ?? null : null;
      const assContent = buildSlideAssContent(
        subtitles,
        plan.startSec,
        plan.endSec,
        outWidth,
        outHeight,
        subtitleStyle
      );

      const transitionKind: VideoTransitionKind = isStandaloneActHead
        ? 'none'
        : plan.scene.transition ?? 'fade';
      const motionIntensity: MotionIntensity = plan.scene.motionIntensity ?? 'normal';
      const prevMotionIntensity: MotionIntensity = prevScene?.motionIntensity ?? 'normal';
      const isFinalVariantFade =
        (Boolean(variantArg) && localIdx === clipPlans.length - 1) || isStandaloneActTail;
      const clipHash = crypto
        .createHash('sha256')
        .update(
          JSON.stringify({
            v: isCinemaDoc ? 9 : 6,
            isCinemaDoc,
            subtitleStyle,
            motion: plan.scene.motion,
            motionIntensity,
            prevMotion: prevScene?.motion ?? null,
            prevMotionIntensity,
            isStandaloneActHead,
            isFinalVariantFade,
            outWidth,
            outHeight,
            renderFps,
            crfArg,
            effectiveFadeSec,
            transitionKind,
            frameCount: plan.frameCount,
            currSlide: path.basename(currSlidePng),
            currMtime: plan.scene.imageFile ? frameMtimes.get(plan.scene.imageFile) ?? 0 : 0,
            prevSlide: prevSlidePng ? path.basename(prevSlidePng) : null,
            navOverlay: navOverlayPng ? path.basename(navOverlayPng) : null,
            assContent,
          })
        )
        .digest('hex')
        .slice(0, 14);

      const clipPath = path.join(clipsCacheDir, `${plan.scene.sceneId}-${clipHash}.mp4`);
      clipOutputPaths[localIdx] = clipPath;

      if (useCache && (await fileExistsNonEmpty(clipPath))) {
        completedClips += 1;
        continue;
      }

      const assPath = path.join(clipsCacheDir, `${plan.scene.sceneId}-${clipHash}.ass`);
      const tmpClipPath = `${clipPath}.tmp.mp4`;
      await fs.writeFile(assPath, assContent, 'utf8');

      const escapedAss = escapeFfmpegFilterPath(assPath);
      const escapedFonts = escapeFfmpegFilterPath(fontsDir);
      const requestedFadeSec = isCinemaDoc
        ? transitionKind === 'quickfade'
          ? 0.18
          : transitionKind === 'fadeblack'
            ? 0.76
            : effectiveFadeSec
        : transitionKind === 'smoothleft'
          ? 0.36
          : fadeSecDefault;
      const fadeSec =
        prevSlidePng && transitionKind !== 'none'
          ? Math.min(requestedFadeSec, plan.durationSec * 0.4)
          : 0;

      const ffArgs: string[] = ['-y', '-threads', '4'];
      if (isCinemaDoc && navOverlayPng) {
        const motionFilter = buildCinemaMotionFilter(
          plan.scene.motion,
          plan.frameCount,
          outWidth,
          outHeight,
          renderFps,
          motionIntensity
        );
        const tailFadeFilter =
          isFinalVariantFade && plan.durationSec > 2.0
            ? `,fade=t=out:st=${(plan.durationSec - 1.2).toFixed(3)}:d=1.2`
            : '';
        if (prevSlidePng && prevScene && fadeSec >= 0.08 && transitionKind === 'fadeblack') {
          const halfDip = Number((fadeSec * 0.46).toFixed(4));
          const riseDur = Number((fadeSec - halfDip).toFixed(4));
          const prevPose = buildCinemaEndPoseFilter(
            prevScene.motion,
            outWidth,
            outHeight,
            prevMotionIntensity
          );
          ffArgs.push(
            '-framerate',
            String(renderFps),
            '-i',
            currSlidePng,
            '-loop',
            '1',
            '-framerate',
            String(renderFps),
            '-t',
            (halfDip + 0.04).toFixed(4),
            '-i',
            prevSlidePng,
            '-i',
            navOverlayPng,
            '-filter_complex',
            `[0:v]${motionFilter},format=yuv420p,fade=t=in:st=${halfDip.toFixed(4)}:d=${riseDur.toFixed(4)}[curr];[1:v]${prevPose},format=yuv420p,fade=t=out:st=0:d=${halfDip.toFixed(4)},format=rgba[prev];[curr][prev]overlay=0:0:eof_action=pass[blended];[blended][2:v]overlay=0:0,ass='${escapedAss}':fontsdir='${escapedFonts}'${tailFadeFilter},format=yuv420p[vout]`,
            '-map',
            '[vout]'
          );
        } else if (prevSlidePng && prevScene && fadeSec >= 0.08 && transitionKind !== 'none') {
          const prevPose = buildCinemaEndPoseFilter(
            prevScene.motion,
            outWidth,
            outHeight,
            prevMotionIntensity
          );
          ffArgs.push(
            '-framerate',
            String(renderFps),
            '-i',
            currSlidePng,
            '-loop',
            '1',
            '-framerate',
            String(renderFps),
            '-t',
            (fadeSec + 0.08).toFixed(4),
            '-i',
            prevSlidePng,
            '-i',
            navOverlayPng,
            '-filter_complex',
            `[0:v]${motionFilter},format=yuv420p[curr];[1:v]${prevPose},format=rgba,fade=t=out:st=0:d=${fadeSec.toFixed(4)}:alpha=1[prev];[curr][prev]overlay=0:0:eof_action=pass[blended];[blended][2:v]overlay=0:0,ass='${escapedAss}':fontsdir='${escapedFonts}'${tailFadeFilter},format=yuv420p[vout]`,
            '-map',
            '[vout]'
          );
        } else {
          ffArgs.push(
            '-framerate',
            String(renderFps),
            '-i',
            currSlidePng,
            '-i',
            navOverlayPng,
            '-filter_complex',
            `[0:v]${motionFilter},format=yuv420p[curr];[curr][1:v]overlay=0:0,ass='${escapedAss}':fontsdir='${escapedFonts}'${tailFadeFilter},format=yuv420p[vout]`,
            '-map',
            '[vout]'
          );
        }

        ffArgs.push(
          '-frames:v',
          String(plan.frameCount),
          '-c:v',
          'libx264',
          '-preset',
          'veryfast',
          '-crf',
          String(Math.min(crfArg, 21)),
          '-g',
          String(renderFps * 2),
          '-pix_fmt',
          'yuv420p',
          '-an',
          tmpClipPath
        );
      } else {
        if (prevSlidePng && fadeSec >= 0.08 && transitionKind !== 'none') {
          ffArgs.push(
            '-loop',
            '1',
            '-framerate',
            String(renderFps),
            '-t',
            fadeSec.toFixed(4),
            '-i',
            prevSlidePng,
            '-loop',
            '1',
            '-framerate',
            String(renderFps),
            '-t',
            (plan.durationSec + 0.1).toFixed(4),
            '-i',
            currSlidePng,
            '-filter_complex',
            `[0:v]fps=${renderFps},scale=${outWidth}:${outHeight},format=yuv420p,setsar=1[v0];[1:v]fps=${renderFps},scale=${outWidth}:${outHeight},format=yuv420p,setsar=1[v1];[v0][v1]xfade=transition=${transitionKind}:duration=${fadeSec.toFixed(4)}:offset=0,ass='${escapedAss}':fontsdir='${escapedFonts}'[vout]`,
            '-map',
            '[vout]'
          );
        } else {
          ffArgs.push(
            '-loop',
            '1',
            '-framerate',
            String(renderFps),
            '-t',
            (plan.durationSec + 0.1).toFixed(4),
            '-i',
            currSlidePng,
            '-vf',
            `fps=${renderFps},scale=${outWidth}:${outHeight},format=yuv420p,setsar=1,ass='${escapedAss}':fontsdir='${escapedFonts}'`
          );
        }

        ffArgs.push(
          '-frames:v',
          String(plan.frameCount),
          '-c:v',
          'libx264',
          '-preset',
          'veryfast',
          '-tune',
          'stillimage',
          '-crf',
          String(crfArg),
          '-g',
          String(renderFps * 2),
          '-pix_fmt',
          'yuv420p',
          '-an',
          tmpClipPath
        );
      }

      try {
        await execFileAsync(FFMPEG_BIN, ffArgs, { maxBuffer: 16 * 1024 * 1024 });
        await fs.rename(tmpClipPath, clipPath);
      } finally {
        await fs.rm(tmpClipPath, { force: true });
      }

      completedClips += 1;
      if (completedClips % 5 === 0 || completedClips === clipPlans.length) {
        console.log(
          `  [clips] ${completedClips}/${clipPlans.length} done (${Math.round((Date.now() - stage2Start) / 1000)}s)`
        );
      }
    }
  });

  await Promise.all(workers);

  // ==================== STAGE 3: Lossless Concat + Audio Mux ====================
  console.log(
    `[stage-3] Concatenating ${clipOutputPaths.length} slide clips + muxing ${audioFileName} -> artifacts/${bookSlug}/video/${outputFilename}`
  );
  const audioSlice = actArg
    ? {
        startSec: clipPlans[0].startSec,
        endSec: clipPlans[clipPlans.length - 1].endSec,
        fadeInSec: clipPlans[0].startSec > 0.5 ? 0.6 : 0,
        fadeOutSec: 1.8,
      }
    : variantArg
      ? {
          startSec: 0,
          endSec: effectiveTotalDurationSec,
          fadeOutSec: 2.2,
        }
      : undefined;

  await concatVideoChunksWithAudio(
    clipOutputPaths,
    audioFilePath,
    outputPath,
    audioSlice
  );

  const stat = await fs.stat(outputPath);
  const { stdout: probeOut } = await execFileAsync(FFPROBE_BIN, [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    outputPath,
  ]);
  const finalDur = Number.parseFloat(probeOut.trim()) || storyboard.totalDurationSec;

  console.log(
    `[done] artifacts/${bookSlug}/video/${outputFilename} | ${outWidth}x${outHeight} @ ${renderFps}fps | duration=${finalDur.toFixed(1)}s | size=${(stat.size / (1024 * 1024)).toFixed(1)} MB | elapsed=${Math.round((Date.now() - overallStart) / 1000)}s`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
