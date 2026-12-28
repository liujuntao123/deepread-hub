import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronRight, Scale } from 'lucide-react';
import type { BookEntry } from '@content/reading/types';
import { countArticleChars } from '@content/reading/filters';

interface ReadingSummaryTabProps {
  book: BookEntry;
}

export const ReadingSummaryTab: React.FC<ReadingSummaryTabProps> = ({ book }) => {
  const { decisionCard, articles } = book.dataset;
  const [openSection, setOpenSection] = useState<'decision' | 'articles' | null>('articles');

  const toggle = (key: 'decision' | 'articles') => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  return (
    <div className="space-y-5">
      {/* Decision Card Overview */}
      <div className="p-5 rounded-md bg-[#F6F2EA] dark:bg-stone-900/70 border border-stone-200 dark:border-stone-800 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-wide text-[#1E3A8A] dark:text-sky-400">
            产物 1 · 深度专栏底本速查（客观总评 {decisionCard.overallScore.toFixed(1)} / 5.0）
          </span>
          <span className="font-index text-xs text-stone-500 dark:text-stone-400">
            {book.readingTimeLabel} · {book.publisherInfo}
          </span>
        </div>
        <p className="font-editorial text-base font-semibold leading-relaxed text-stone-900 dark:text-stone-100">
          {decisionCard.oneLineVerdict}
        </p>
        <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          {decisionCard.coreThesis}
        </p>
      </div>

      {/* Collapsible Accordion: 6-Dimension Decision Card */}
      <div className="border border-stone-200 dark:border-stone-800 rounded-md overflow-hidden bg-white dark:bg-stone-900/50">
        <button
          type="button"
          onClick={() => toggle('decision')}
          aria-expanded={openSection === 'decision'}
          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-stone-50 dark:hover:bg-stone-800/50 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 font-medium text-sm text-stone-900 dark:text-stone-100">
            <Scale className="w-4 h-4 text-[#1E3A8A] dark:text-sky-400" aria-hidden="true" />
            <span>30 秒客观决策卡（{decisionCard.dimensions.length} 维评分 + 购书建议）</span>
          </span>
          {openSection === 'decision' ? (
            <ChevronDown className="w-4 h-4 text-stone-400" aria-hidden="true" />
          ) : (
            <ChevronRight className="w-4 h-4 text-stone-400" aria-hidden="true" />
          )}
        </button>

        {openSection === 'decision' && (
          <div className="px-4 pb-4 pt-2 border-t border-stone-200 dark:border-stone-800 space-y-3">
            <div className="divide-y divide-stone-100 dark:divide-stone-800/80">
              {decisionCard.dimensions.map((dim) => (
                <div key={dim.id} className="py-2.5 space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-semibold text-stone-900 dark:text-stone-100">
                      {dim.label}
                    </span>
                    <span className="font-index font-semibold text-[#1E3A8A] dark:text-sky-400">
                      {dim.score.toFixed(1)} / 5
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    {dim.verdict}
                  </p>
                </div>
              ))}
            </div>

            <div className="p-3 rounded bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              <span className="font-semibold text-stone-900 dark:text-stone-100">跳读建议：</span>
              {decisionCard.buyAdvice.skipReadingGuide}
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Accordion: Serialized Column Articles */}
      <div className="border border-stone-200 dark:border-stone-800 rounded-md overflow-hidden bg-white dark:bg-stone-900/50">
        <button
          type="button"
          onClick={() => toggle('articles')}
          aria-expanded={openSection === 'articles'}
          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-stone-50 dark:hover:bg-stone-800/50 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 font-medium text-sm text-stone-900 dark:text-stone-100">
            <BookOpen className="w-4 h-4 text-[#1E3A8A] dark:text-sky-400" aria-hidden="true" />
            <span>
              连载精读专栏（{articles.length} 篇 · 共 {book.stats.totalChars.toLocaleString()} 字）
            </span>
          </span>
          {openSection === 'articles' ? (
            <ChevronDown className="w-4 h-4 text-stone-400" aria-hidden="true" />
          ) : (
            <ChevronRight className="w-4 h-4 text-stone-400" aria-hidden="true" />
          )}
        </button>

        {openSection === 'articles' && (
          <div className="px-4 pb-4 pt-1 border-t border-stone-200 dark:border-stone-800 divide-y divide-stone-100 dark:divide-stone-800/80 max-h-[460px] overflow-y-auto">
            {articles.map((article) => (
              <div key={article.id} className="py-3 flex items-baseline gap-3 text-xs">
                <span className="font-index text-[#1E3A8A] dark:text-sky-400 font-semibold shrink-0 w-7">
                  {article.indexLabel}
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-stone-900 dark:text-stone-100">
                      {article.title}
                    </span>
                    <span className="font-index text-[11px] text-stone-500 dark:text-stone-400">
                      {article.sourceRange} · {countArticleChars(article).toLocaleString()} 字
                    </span>
                  </div>
                  <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                    {article.leadSummary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
