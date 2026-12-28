import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { BookDecisionCard, FontScale } from '@content/reading/types';

interface DecisionCardSectionProps {
  decisionCard: BookDecisionCard;
  fontScale: FontScale;
}

export const DecisionCardSection: React.FC<DecisionCardSectionProps> = ({
  decisionCard,
  fontScale,
}) => {
  const [boundaryOpen, setBoundaryOpen] = useState(false);

  const bodyTextClass =
    fontScale === 'large'
      ? 'text-[15.5px] sm:text-[16.5px] leading-[1.85]'
      : 'text-sm sm:text-[15px] leading-[1.8]';

  return (
    <section
      id="decision-card"
      aria-labelledby="decision-card-heading"
      className="border-2 border-[#0A0A0A] dark:border-[#F4F4F0] bg-[#FFFFFF] dark:bg-[#141414] overflow-hidden"
    >
      {/* Top Summary: Oversized Swiss Score + Verdict + Core Thesis */}
      <div className="grid grid-cols-1 sm:grid-cols-12 border-b-2 border-[#0A0A0A] dark:border-[#F4F4F0]">
        <div className="sm:col-span-3 p-5 sm:p-6 bg-[#0A0A0A] text-[#F4F4F0] dark:bg-[#F4F4F0] dark:text-[#0A0A0A] flex sm:flex-col justify-between items-center sm:items-start gap-3">
          <h2
            id="decision-card-heading"
            className="font-display text-sm sm:text-base font-extrabold tracking-tight"
          >
            阅读决策卡
          </h2>

          <div className="flex items-baseline gap-1">
            <span className="font-display text-4xl sm:text-5xl font-black leading-none tabular-nums text-[#FF2A1F] dark:text-[#E10600]">
              {decisionCard.overallScore.toFixed(1)}
            </span>
            <span className="font-index text-xs opacity-70">/ 5.0</span>
          </div>
        </div>

        <div className="sm:col-span-9 p-5 sm:p-6 space-y-3.5">
          <p className="font-display text-base sm:text-lg font-extrabold leading-[1.55] text-[#0A0A0A] dark:text-[#F4F4F0]">
            {decisionCard.oneLineVerdict}
          </p>
          <p className={`font-editorial text-[#2A2A27] dark:text-[#D4D4D0] ${bodyTextClass}`}>
            {decisionCard.coreThesis}
          </p>
        </div>
      </div>

      {/* 6-Dimension Visual Score Grid */}
      <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#F4F4F0]/55 dark:bg-[#101010]">
        {decisionCard.dimensions.map((dim) => {
          const pct = Math.min(100, Math.max(0, (dim.score / 5) * 100));
          const isLow = dim.score < 3.0;
          return (
            <div
              key={dim.id}
              className="p-4 bg-[#FFFFFF] dark:bg-[#141414] border border-[#0A0A0A] dark:border-[#44443F] space-y-2"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-display text-sm font-bold text-[#0A0A0A] dark:text-[#F4F4F0]">
                  {dim.label}
                </span>
                <span
                  className={`font-index text-sm font-bold tabular-nums shrink-0 ${
                    isLow
                      ? 'text-[#E10600] dark:text-[#FF2A1F]'
                      : 'text-[#0A0A0A] dark:text-[#F4F4F0]'
                  }`}
                >
                  {dim.score.toFixed(1)}
                </span>
              </div>

              <div className="h-1.5 w-full bg-[#EAEAE4] dark:bg-[#242421] overflow-hidden">
                <div
                  className={`h-full ${
                    isLow
                      ? 'bg-[#E10600] dark:bg-[#FF2A1F]'
                      : 'bg-[#0A0A0A] dark:bg-[#F4F4F0]'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <p className="font-editorial text-xs sm:text-[13px] leading-[1.72] text-[#52524E] dark:text-[#A1A19A]">
                {dim.verdict}
              </p>
            </div>
          );
        })}
      </div>

      {/* Purchase Advice */}
      <div className="border-t-2 border-[#0A0A0A] dark:border-[#F4F4F0] grid grid-cols-1 md:grid-cols-2 divide-y-2 md:divide-y-0 md:divide-x-2 divide-[#0A0A0A] dark:divide-[#F4F4F0]">
        <div className="p-5 sm:p-6 space-y-3">
          <div className="text-xs font-bold text-[#E10600] dark:text-[#FF2A1F]">
            不必买原书硬啃
          </div>
          <ul className="space-y-2.5">
            {decisionCard.buyAdvice.notRecommendedFor.map((item, idx) => (
              <li
                key={idx}
                className={`flex items-start gap-2.5 font-editorial text-[#2A2A27] dark:text-[#D4D4D0] ${bodyTextClass}`}
              >
                <span
                  aria-hidden="true"
                  className="mt-2.5 w-1.5 h-1.5 bg-[#E10600] dark:bg-[#FF2A1F] shrink-0"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-5 sm:p-6 space-y-3">
          <div className="text-xs font-bold text-[#0A0A0A] dark:text-[#F4F4F0]">
            值得买原书精读
          </div>
          <ul className="space-y-2.5">
            {decisionCard.buyAdvice.recommendedFor.map((item, idx) => (
              <li
                key={idx}
                className={`flex items-start gap-2.5 font-editorial text-[#2A2A27] dark:text-[#D4D4D0] ${bodyTextClass}`}
              >
                <span
                  aria-hidden="true"
                  className="mt-2.5 w-1.5 h-1.5 bg-[#0A0A0A] dark:bg-[#F4F4F0] shrink-0"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Skip-Reading Route */}
      <div className="border-t border-[#D0D0C8] dark:border-[#2A2A27] px-5 sm:px-6 py-4 bg-[#EAEAE4]/65 dark:bg-[#1A1A18] space-y-1">
        <div className="text-xs font-bold text-[#52524E] dark:text-[#A1A19A]">
          原书跳读路线
        </div>
        <p className={`font-editorial text-[#2A2A27] dark:text-[#D4D4D0] ${bodyTextClass}`}>
          {decisionCard.buyAdvice.skipReadingGuide}
        </p>
      </div>

      {/* Collapsible Epistemic Boundary */}
      <div className="border-t border-[#0A0A0A] dark:border-[#44443F]">
        <button
          type="button"
          onClick={() => setBoundaryOpen((prev) => !prev)}
          aria-expanded={boundaryOpen}
          className="w-full px-5 sm:px-6 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F4F4F0] dark:hover:bg-[#1C1C1A] transition-colors cursor-pointer"
        >
          <span className="text-xs font-bold text-[#52524E] dark:text-[#A1A19A]">
            本书框架的能力边界
          </span>
          {boundaryOpen ? (
            <ChevronUp className="w-4 h-4 text-[#52524E] dark:text-[#A1A19A]" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#52524E] dark:text-[#A1A19A]" aria-hidden="true" />
          )}
        </button>

        {boundaryOpen && (
          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-[#D0D0C8] dark:border-[#2A2A27] divide-y md:divide-y-0 md:divide-x divide-[#D0D0C8] dark:divide-[#2A2A27] bg-[#F4F4F0]/50 dark:bg-[#101010]">
            <div className="p-5 space-y-2">
              <div className="text-xs font-bold text-[#0A0A0A] dark:text-[#F4F4F0]">
                能看透什么
              </div>
              <ul className="space-y-2 text-xs sm:text-sm leading-[1.78] text-[#2A2A27] dark:text-[#D4D4D0]">
                {decisionCard.boundarySummary.canDeliver.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-index text-[11px] font-bold text-[#0A0A0A] dark:text-[#F4F4F0] mt-0.5 shrink-0">
                      +
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-5 space-y-2">
              <div className="text-xs font-bold text-[#E10600] dark:text-[#FF2A1F]">
                不能替代什么
              </div>
              <ul className="space-y-2 text-xs sm:text-sm leading-[1.78] text-[#2A2A27] dark:text-[#D4D4D0]">
                {decisionCard.boundarySummary.cannotGuarantee.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-index text-[11px] font-bold text-[#E10600] dark:text-[#FF2A1F] mt-0.5 shrink-0">
                      −
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
