import React from 'react';
import type { ArticleBlock, ColumnArticle, FontScale } from '@content/reading/types';

interface ColumnReaderSectionProps {
  article: ColumnArticle;
  totalArticles: number;
  fontScale: FontScale;
}

function renderInlineRichText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong
          key={idx}
          className="font-bold text-[#0A0A0A] dark:text-[#F4F4F0]"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-index text-[0.9em] px-1.5 py-0.5 mx-0.5 bg-[#EAEAE4] dark:bg-[#1E1E1B] text-[#0A0A0A] dark:text-[#F4F4F0] border border-[#D0D0C8] dark:border-[#2E2E2A]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderBlock(block: ArticleBlock, index: number, bodyClass: string): React.ReactNode {
  if (block.type === 'quote') {
    return (
      <blockquote
        key={index}
        className="my-6 border-l-4 border-[#E10600] dark:border-[#FF2A1F] bg-[#F4F4F0] dark:bg-[#0E0E0D] px-5 sm:px-6 py-4 sm:py-5 space-y-2"
      >
        <p className={`font-editorial font-medium text-[#0A0A0A] dark:text-[#F4F4F0] ${bodyClass}`}>
          {renderInlineRichText(block.text)}
        </p>
        {block.attribution && (
          <footer className="font-index text-xs text-[#52524E] dark:text-[#A1A19A]">
            — {block.attribution}
          </footer>
        )}
      </blockquote>
    );
  }

  if (block.type === 'list') {
    return (
      <ul key={index} className="my-5 space-y-3 pl-1">
        {block.items.map((item, itemIdx) => (
          <li
            key={itemIdx}
            className={`flex items-start gap-3 font-editorial text-[#20201E] dark:text-[#D8D8D2] ${bodyClass}`}
          >
            <span
              aria-hidden="true"
              className="mt-[0.68em] w-1.5 h-1.5 bg-[#E10600] dark:bg-[#FF2A1F] shrink-0"
            />
            <span>{renderInlineRichText(item)}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <p
      key={index}
      className={`font-editorial text-[#20201E] dark:text-[#D8D8D2] ${bodyClass}`}
    >
      {renderInlineRichText(block.text)}
    </p>
  );
}

export const ColumnReaderSection: React.FC<ColumnReaderSectionProps> = ({
  article,
  totalArticles,
  fontScale,
}) => {
  const bodyClass =
    fontScale === 'large'
      ? 'text-[17px] sm:text-[18.5px] leading-[1.95]'
      : 'text-[15.5px] sm:text-[16.5px] leading-[1.88]';

  return (
    <article
      id={article.id}
      aria-labelledby={`${article.id}-heading`}
      className="bg-[#FFFFFF] dark:bg-[#141414] border-2 border-[#0A0A0A] dark:border-[#F4F4F0] overflow-hidden"
    >
      <header className="px-5 py-6 sm:px-9 sm:py-8 border-b-2 border-[#0A0A0A] dark:border-[#F4F4F0] bg-[#F4F4F0]/55 dark:bg-[#101010] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52524E] dark:text-[#A1A19A]">
          <div className="flex items-center gap-2.5">
            <span className="font-index font-bold text-[#E10600] dark:text-[#FF2A1F]">
              {article.indexLabel} / {String(totalArticles).padStart(2, '0')}
            </span>
            <span>{article.sourceRange}</span>
          </div>
          <span className="font-index">约 {article.readingMinutes} 分钟</span>
        </div>

        <h1
          id={`${article.id}-heading`}
          className="font-display text-2xl sm:text-3xl font-black leading-[1.22] tracking-[-0.025em] text-[#0A0A0A] dark:text-[#F4F4F0] text-balance-title"
        >
          {article.title}
        </h1>
      </header>

      <div className="px-5 py-7 sm:px-9 sm:py-10 space-y-5">
        {article.blocks.map((block, bIdx) => renderBlock(block, bIdx, bodyClass))}
      </div>
    </article>
  );
};
