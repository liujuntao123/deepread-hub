import React from 'react';
import { PanelLeftClose } from 'lucide-react';
import type { BookReadingDataset } from '@content/reading/types';

interface OutlineRailProps {
  dataset: BookReadingDataset;
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
  onCollapse: () => void;
}

export const OutlineRail: React.FC<OutlineRailProps> = ({
  dataset,
  activeSectionId,
  onSelectSection,
  onCollapse,
}) => {
  const isDecisionActive = activeSectionId === 'decision-card';

  return (
    <aside
      aria-label="篇目导航"
      className="hidden lg:block w-60 shrink-0 lg:sticky lg:top-20 lg:self-start max-h-[calc(100vh-6rem)] overflow-y-auto pr-5 border-r border-[#D0D0C8] dark:border-[#2A2A27]"
    >
      <div className="space-y-4">
        {/* Clean Minimal Rail Header (Zero duplicate book title / back link / progress bar) */}
        <div className="pb-2.5 border-b-2 border-[#0A0A0A] dark:border-[#F4F4F0] flex items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-wider text-[#0A0A0A] dark:text-[#F4F4F0]">
            目录
          </span>
          <button
            type="button"
            onClick={onCollapse}
            aria-label="收起侧边栏"
            title="收起侧边栏"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#52524E] dark:text-[#A1A19A] hover:text-[#E10600] dark:hover:text-[#FF2A1F] transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-3.5 h-3.5" aria-hidden="true" />
            <span>收起</span>
          </button>
        </div>

        {/* Standalone Decision Card Switch */}
        <button
          type="button"
          onClick={() => onSelectSection('decision-card')}
          aria-current={isDecisionActive ? 'page' : undefined}
          className={`w-full text-left flex items-center justify-between gap-2 py-2.5 px-3 border-l-[3px] text-[13px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E10600] ${
            isDecisionActive
              ? 'border-[#E10600] dark:border-[#FF2A1F] bg-[#FFFFFF] dark:bg-[#141414] text-[#0A0A0A] dark:text-[#F4F4F0] font-bold'
              : 'border-transparent text-[#52524E] dark:text-[#A1A19A] hover:text-[#0A0A0A] dark:hover:text-[#F4F4F0] hover:border-[#0A0A0A] dark:hover:border-[#F4F4F0]'
          }`}
        >
          <span>阅读决策卡</span>
          <span className="font-index text-xs font-bold text-[#E10600] dark:text-[#FF2A1F]">
            {dataset.decisionCard.overallScore.toFixed(1)}
          </span>
        </button>

        {/* Serialized Essays Switch List */}
        <div className="pt-2 border-t border-[#D0D0C8] dark:border-[#2A2A27]">
          <ol className="divide-y divide-[#D0D0C8]/70 dark:divide-[#2A2A27]">
            {dataset.articles.map((article) => {
              const isActive = activeSectionId === article.id;
              return (
                <li key={article.id}>
                  <button
                    type="button"
                    onClick={() => onSelectSection(article.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full text-left flex items-baseline gap-2.5 py-2.5 pl-3 pr-2 border-l-[3px] text-[13px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E10600] ${
                      isActive
                        ? 'border-[#E10600] dark:border-[#FF2A1F] bg-[#FFFFFF] dark:bg-[#141414] text-[#0A0A0A] dark:text-[#F4F4F0] font-bold'
                        : 'border-transparent text-[#52524E] dark:text-[#A1A19A] hover:text-[#0A0A0A] dark:hover:text-[#F4F4F0] hover:border-[#0A0A0A] dark:hover:border-[#F4F4F0]'
                    }`}
                  >
                    <span
                      className={`font-index text-[11px] shrink-0 w-5 ${
                        isActive
                          ? 'text-[#E10600] dark:text-[#FF2A1F] font-semibold'
                          : 'text-[#73736C]'
                      }`}
                    >
                      {article.indexLabel}
                    </span>
                    <span className="flex-1 leading-snug">{article.shortLabel}</span>
                    <span className="font-index text-[10px] text-[#73736C] shrink-0">
                      {article.readingMinutes}m
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </aside>
  );
};
