import {
  CUE_DISPLAY_LABELS_ZH,
  CUE_TO_FISH_TAG,
  formatEdgeRate,
  parsePodcastTextTokens,
  toEdgeTtsChunks,
  toPlainReadableText,
  type EdgeTtsChunk,
} from './script.ts';
import type {
  SoloBeat,
  SoloBeatRole,
  SoloPodcastEpisode,
  SoloPodcastSegment,
} from './soloTypes.ts';

export const SOLO_ROLE_LABELS_ZH: Record<SoloBeatRole, string> = {
  narrative: '叙事推进',
  question: '设问扬起',
  pivot: '转折降速',
  emphasis: '重音落点',
  quote: '原典精引',
  aside: '轻松旁白',
  reflection: '沉静留白',
};

const PAUSE_TO_FISH_INLINE: Record<'short' | 'medium' | 'long', string> = {
  short: '[short pause]',
  medium: '[pause]',
  long: '[long pause]',
};

/**
 * Formats one solo beat for Fish Audio S2 WITHOUT forcing a uniform defaultToneTag,
 * preserving full dynamic contrast between natural baseline speech, emphasis, and quiet reflection.
 */
export function toSoloFishChunks(rawText: string): EdgeTtsChunk[] {
  const tokens = parsePodcastTextTokens(rawText);
  const chunks: EdgeTtsChunk[] = [];
  let buffer = '';

  const flushSpeech = () => {
    const cleaned = buffer.replace(/\s{2,}/g, ' ').trim();
    if (cleaned.length > 0) {
      chunks.push({ kind: 'speech', text: cleaned });
    }
    buffer = '';
  };

  for (const token of tokens) {
    if (token.type === 'text') {
      buffer += token.value;
    } else if (token.type === 'pause') {
      if (token.kind === 'short') {
        buffer += ` ${PAUSE_TO_FISH_INLINE.short} `;
      } else {
        flushSpeech();
        chunks.push({ kind: 'silence', silenceMs: token.durationMs });
      }
    } else if (token.type === 'cue') {
      const fishTag = CUE_TO_FISH_TAG[token.value];
      if (fishTag) {
        buffer += `${fishTag} `;
      }
    }
  }
  flushSpeech();

  return chunks;
}

export function toSoloEdgeChunks(rawText: string): EdgeTtsChunk[] {
  return toEdgeTtsChunks(rawText);
}

export function isLowEnergySoloBeat(beat: SoloBeat): boolean {
  return (
    beat.role === 'reflection' ||
    /\[cue:(whisper|soft|sigh)\]/i.test(beat.text)
  );
}

export function countSoloSpokenCharacters(segments: SoloPodcastSegment[]): number {
  let total = 0;
  for (const seg of segments) {
    for (const beat of seg.beats) {
      const plain = toPlainReadableText(beat.text).replace(
        /[，。！？、；：“”‘’（）《》…—\s,.!?]/g,
        ''
      );
      total += plain.length;
    }
  }
  return total;
}

export function estimateSoloDurationSeconds(segments: SoloPodcastSegment[]): number {
  let totalSec = 0;
  for (const seg of segments) {
    for (const beat of seg.beats) {
      const tokens = parsePodcastTextTokens(beat.text);
      const baseCharsPerSec = 4.65 * (1 + beat.ratePercent / 100);
      for (const token of tokens) {
        if (token.type === 'text') {
          const cleanLen = token.value.replace(/\s+/g, '').length;
          totalSec += cleanLen / baseCharsPerSec;
        } else if (token.type === 'pause') {
          totalSec += token.durationMs / 1000;
        }
      }
      totalSec += beat.pauseAfterMs / 1000;
    }
  }
  return Math.round(totalSec);
}

export interface SoloRhythmStats {
  totalSegments: number;
  totalBeats: number;
  spokenChars: number;
  estimatedDurationSec: number;
  minRatePercent: number;
  maxRatePercent: number;
  distinctRateCount: number;
  minPauseMs: number;
  maxPauseMs: number;
  avgPauseMs: number;
  cueCount: number;
}

export function computeSoloRhythmStats(episode: SoloPodcastEpisode): SoloRhythmStats {
  const beats = episode.segments.flatMap((s) => s.beats);
  const rates = beats.map((b) => b.ratePercent);
  const pauses = beats.map((b) => b.pauseAfterMs);
  let cueCount = 0;
  for (const b of beats) {
    for (const token of parsePodcastTextTokens(b.text)) {
      if (token.type === 'cue') cueCount += 1;
    }
  }
  const avgPauseMs =
    pauses.length > 0 ? Math.round(pauses.reduce((a, b) => a + b, 0) / pauses.length) : 0;

  return {
    totalSegments: episode.segments.length,
    totalBeats: beats.length,
    spokenChars: countSoloSpokenCharacters(episode.segments),
    estimatedDurationSec: estimateSoloDurationSeconds(episode.segments),
    minRatePercent: Math.min(...rates),
    maxRatePercent: Math.max(...rates),
    distinctRateCount: new Set(rates).size,
    minPauseMs: Math.min(...pauses),
    maxPauseMs: Math.max(...pauses),
    avgPauseMs,
    cueCount,
  };
}

export function formatMarkdownSoloPodcastScript(episode: SoloPodcastEpisode): string {
  const stats = computeSoloRhythmStats(episode);
  const lines: string[] = [
    `# ${episode.episodeTitle}`,
    '',
    `> ${episode.subtitle}`,
    '',
    '## 单人主播与精细节奏配置',
    `- **${episode.host.name}（${episode.host.role}）**：Fish Audio \`${episode.host.fishVoiceTitle}\` (\`${episode.host.fishReferenceId}\`) ｜ Edge TTS \`${episode.host.edgeVoice}\``,
    `- **节拍统计**：共 ${stats.totalSegments} 段 / ${stats.totalBeats} 个精细节拍（约 ${stats.spokenChars} 字）`,
    `- **语速动态区间**：\`${formatEdgeRate(stats.minRatePercent)}\` 至 \`${formatEdgeRate(stats.maxRatePercent)}\`（${stats.distinctRateCount} 档动态变化）`,
    `- **句间停顿分布**：\`${stats.minPauseMs}ms\` – \`${stats.maxPauseMs}ms\`（均值 \`${stats.avgPauseMs}ms\`），共点缀 ${stats.cueCount} 处情绪/重音/呼吸标签`,
    '',
    '## 制作与节奏准则',
    ...episode.productionNotes.map((note, idx) => `${idx + 1}. ${note}`),
    '',
  ];

  let currentActId = '';
  for (const seg of episode.segments) {
    if (seg.actId !== currentActId) {
      currentActId = seg.actId;
      const act = episode.acts.find((a) => a.id === currentActId);
      if (act) {
        lines.push(`## ${act.indexLabel} · ${act.title}`, '', `_${act.summary}_`, '');
      }
    }

    lines.push(`### ${seg.id}${seg.directionNote ? ` · ${seg.directionNote}` : ''}`);
    for (const beat of seg.beats) {
      const readable = parsePodcastTextTokens(beat.text)
        .map((token) => {
          if (token.type === 'text') return token.value;
          if (token.type === 'pause') return `〔${token.label}〕`;
          return `〔${CUE_DISPLAY_LABELS_ZH[token.value] ?? token.value}〕`;
        })
        .join('');
      lines.push(
        `- **${SOLO_ROLE_LABELS_ZH[beat.role]}**（语速 ${formatEdgeRate(beat.ratePercent)}｜句末停顿 ${beat.pauseAfterMs}ms）：${readable}`
      );
    }
    lines.push(`- 出处锚点：${seg.sourceRefs.join(' · ')}`, '');
  }

  return lines.join('\n');
}
