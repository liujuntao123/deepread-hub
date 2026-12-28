import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import type { SoloPodcastEpisode } from '@content/podcast/soloTypes';
import {
  formatEdgeRate,
  formatTimeMMSS,
  toPlainReadableText,
} from '@content/podcast/script';
import {
  SOLO_ROLE_LABELS_ZH,
  computeSoloRhythmStats,
  formatMarkdownSoloPodcastScript,
} from '@content/podcast/soloScript';
import type { ProbedSoloTrack } from '../lib/artifactProbe';

interface PodcastInspectorProps {
  episode: SoloPodcastEpisode;
  tracks: ProbedSoloTrack[];
}

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return '--';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const PodcastInspector: React.FC<PodcastInspectorProps> = ({ episode, tracks }) => {
  const availableTracks = useMemo(() => tracks.filter((t) => t.available), [tracks]);
  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    availableTracks[0]?.id ?? tracks[0]?.id ?? ''
  );
  const [expandedActs, setExpandedActs] = useState<Record<string, boolean>>(() => {
    const firstId = episode.acts[0]?.id;
    return firstId ? { [firstId]: true } : {};
  });
  const [query, setQuery] = useState('');

  const stats = useMemo(() => computeSoloRhythmStats(episode), [episode]);
  const activeTrack =
    availableTracks.find((t) => t.id === selectedTrackId) ?? availableTracks[0] ?? null;

  const handleDownloadMarkdown = () => {
    const markdown = formatMarkdownSoloPodcastScript(episode);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${episode.bookSlug}-solo-script.md`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const normalizedQuery = query.trim().toLowerCase();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0 flex-1">
          <h2 className="font-editorial text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
            {episode.episodeTitle}
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
            {episode.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-index text-xs text-stone-500 dark:text-stone-400">
            {episode.acts.length} 幕 · {stats.totalBeats} 节拍 · {stats.spokenChars.toLocaleString()} 字
          </span>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-700 dark:text-stone-200 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-md hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>导出 .md</span>
          </button>
        </div>
      </div>

      {/* Audio Track Selector & Player */}
      <div className="p-4 bg-[#F3EFE6]/95 dark:bg-stone-900/95 border border-stone-200 dark:border-stone-800 rounded-md space-y-3">
        {availableTracks.length > 0 && activeTrack ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {availableTracks.map((track) => {
                  const selected = track.id === activeTrack.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => setSelectedTrackId(track.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded border cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#1E3A8A] dark:bg-sky-500 text-white dark:text-stone-950 border-transparent'
                          : 'bg-white dark:bg-stone-950 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800'
                      }`}
                    >
                      {track.label}
                    </button>
                  );
                })}
              </div>
              <span className="font-index text-[11px] text-stone-500 dark:text-stone-400">
                {activeTrack.durationSec ? formatTimeMMSS(activeTrack.durationSec) : '--:--'} ·{' '}
                {formatBytes(activeTrack.fileSizeBytes)}
              </span>
            </div>

            <audio
              key={activeTrack.audioUrl}
              controls
              preload="metadata"
              src={activeTrack.audioUrl}
              className="w-full h-10"
            />
          </>
        ) : (
          <div className="flex items-center gap-2.5 text-xs text-stone-600 dark:text-stone-400">
            <Volume2 className="w-4 h-4 text-stone-400 shrink-0" aria-hidden="true" />
            <span>
              本地单人音频未生成，可运行{' '}
              <code className="font-index px-1 py-0.5 rounded bg-stone-200/80 dark:bg-stone-800">
                npm run podcast:solo -- --book {episode.bookSlug} --provider fish
              </code>
            </span>
          </div>
        )}
      </div>

      {/* Script Search */}
      <div className="relative max-w-sm">
        <Search
          className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="检索单人演播稿台词…"
          aria-label="检索单人演播稿"
          className="w-full pl-8 pr-7 py-1.5 text-xs bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 border border-stone-200 dark:border-stone-800 rounded-md focus:outline-none focus:border-[#1E3A8A] dark:focus:border-sky-400"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="清空检索"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
          >
            <X className="w-3 h-3" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Acts Accordion */}
      <div className="space-y-3">
        {episode.acts.map((act) => {
          const rawSegments = episode.segments.filter((s) => s.actId === act.id);
          const actSegments = normalizedQuery
            ? rawSegments.filter((s) =>
                s.beats
                  .map((b) => toPlainReadableText(b.text))
                  .join(' ')
                  .toLowerCase()
                  .includes(normalizedQuery)
              )
            : rawSegments;

          if (normalizedQuery && actSegments.length === 0) return null;
          const isExpanded = normalizedQuery ? true : Boolean(expandedActs[act.id]);

          return (
            <div
              key={act.id}
              className="border border-stone-200 dark:border-stone-800 rounded-md overflow-hidden bg-white/80 dark:bg-stone-900/45"
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedActs((prev) => ({ ...prev, [act.id]: !prev[act.id] }))
                }
                aria-expanded={isExpanded}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 bg-[#F6F2EA]/70 dark:bg-stone-950/50 text-left cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-stone-400 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" aria-hidden="true" />
                  )}
                  <span className="font-index text-xs font-semibold text-[#1E3A8A] dark:text-sky-400 shrink-0">
                    {act.indexLabel}
                  </span>
                  <span className="font-editorial text-sm font-bold text-stone-900 dark:text-stone-100 truncate">
                    {act.title}
                  </span>
                </span>
                <span className="font-index text-[11px] text-stone-500 dark:text-stone-400 shrink-0">
                  {actSegments.length} 段
                </span>
              </button>

              {isExpanded && (
                <div className="divide-y divide-stone-100 dark:divide-stone-800/80 border-t border-stone-200 dark:border-stone-800">
                  {actSegments.map((seg) => (
                    <div key={seg.id} className="px-4 py-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-index text-stone-500 dark:text-stone-400">
                        <span>
                          {seg.id}
                          {seg.directionNote ? ` · ${seg.directionNote}` : ''}
                        </span>
                        <span>{seg.sourceRefs.join(' · ')}</span>
                      </div>
                      <div className="space-y-1.5">
                        {seg.beats.map((beat, idx) => (
                          <div
                            key={idx}
                            className="text-xs sm:text-sm leading-relaxed text-stone-800 dark:text-stone-200 flex items-baseline gap-2"
                          >
                            <span className="font-index text-[10px] px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 shrink-0">
                              {SOLO_ROLE_LABELS_ZH[beat.role]} {formatEdgeRate(beat.ratePercent)}
                            </span>
                            <span>{toPlainReadableText(beat.text)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
