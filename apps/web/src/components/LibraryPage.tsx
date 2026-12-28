import React, { useState } from 'react';
import { ArrowUpRight, RotateCcw, Search, X } from 'lucide-react';
import type { BookCatalogMeta } from '@content/reading/types';
import { filterBooks, getBookCategories } from '@content/reading/filters';

interface LibraryPageProps {
  books: BookCatalogMeta[];
  onOpenBook: (slug: string) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({ books, onOpenBook }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');

  const categories = getBookCategories(books);
  const filteredBooks = filterBooks(books, { query, category });

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
  };

  return (
    <main className="flex-1 w-full max-w-[1120px] mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-6 sm:space-y-8">
      {/* Precision Search & Category Bar (shown when multiple books exist) */}
      {books.length > 1 && (
        <div className="border-2 border-[#0A0A0A] dark:border-[#F4F4F0] bg-[#FFFFFF] dark:bg-[#141414] grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          <div className="lg:col-span-5 relative flex items-center border-b lg:border-b-0 lg:border-r border-[#0A0A0A] dark:border-[#44443F] min-w-0">
            <label htmlFor="library-search" className="sr-only">
              检索书名或作者
            </label>
            <Search
              className="w-4 h-4 text-[#52524E] dark:text-[#A1A19A] absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="library-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="检索书名、作者..."
              className="w-full min-w-0 pl-10 pr-9 py-3 text-sm bg-transparent text-[#0A0A0A] dark:text-[#F4F4F0] placeholder:text-[#73736C] focus:outline-none"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="清空检索"
                className="absolute right-2.5 p-1 text-[#52524E] hover:text-[#E10600] dark:text-[#A1A19A] dark:hover:text-[#FF2A1F] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="lg:col-span-7 min-w-0">
            <div
              role="group"
              aria-label="按主题分类筛选"
              className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar items-stretch divide-x divide-[#D0D0C8] dark:divide-[#2A2A27]"
            >
              <button
                type="button"
                onClick={() => setCategory('all')}
                aria-pressed={category === 'all'}
                className={`px-3.5 py-2.5 sm:py-3 text-xs font-semibold tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  category === 'all'
                    ? 'bg-[#0A0A0A] text-[#F4F4F0] dark:bg-[#F4F4F0] dark:text-[#0A0A0A]'
                    : 'text-[#52524E] dark:text-[#A1A19A] hover:bg-[#EAEAE4] dark:hover:bg-[#1C1C1A]'
                }`}
              >
                全部 ({books.length})
              </button>
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={active}
                    className={`px-3.5 py-2.5 sm:py-3 text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0A0A0A] text-[#F4F4F0] dark:bg-[#F4F4F0] dark:text-[#0A0A0A]'
                        : 'text-[#52524E] dark:text-[#A1A19A] hover:bg-[#EAEAE4] dark:hover:bg-[#1C1C1A]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Book Dossier List — Swiss Style, Strictly Essential Info */}
      {filteredBooks.length === 0 ? (
        <div className="py-16 text-center space-y-5 border-2 border-dashed border-[#0A0A0A] dark:border-[#44443F] bg-[#FFFFFF] dark:bg-[#141414]">
          <p className="font-display text-lg font-bold text-[#0A0A0A] dark:text-[#F4F4F0]">
            未找到匹配书目
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-wider text-[#FFFFFF] bg-[#0A0A0A] hover:bg-[#E10600] dark:bg-[#F4F4F0] dark:text-[#0A0A0A] dark:hover:bg-[#FF2A1F] dark:hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>重置筛选</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredBooks.map((book) => {
            const catalogNumber = String(
              books.findIndex((b) => b.slug === book.slug) + 1
            ).padStart(2, '0');

            return (
              <article
                key={book.slug}
                className="group bg-[#FFFFFF] dark:bg-[#141414] border-2 border-[#0A0A0A] dark:border-[#F4F4F0] grid grid-cols-1 lg:grid-cols-12 transition-colors overflow-hidden"
              >
                {/* Cols 1-2: Swiss Index Spine */}
                <div className="lg:col-span-2 px-4 py-3.5 sm:p-6 border-b-2 lg:border-b-0 lg:border-r-2 border-[#0A0A0A] dark:border-[#F4F4F0] flex lg:flex-col justify-between items-center lg:items-start gap-3 bg-[#EAEAE4] dark:bg-[#1C1C1A] relative">
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute top-0 left-0 right-0 h-1.5 bg-transparent group-hover:bg-[#E10600] dark:group-hover:bg-[#FF2A1F] transition-colors"
                  />
                  <div className="font-display text-3xl sm:text-5xl font-black leading-none tabular-nums text-[#0A0A0A] dark:text-[#F4F4F0] group-hover:text-[#E10600] dark:group-hover:text-[#FF2A1F] transition-colors">
                    {catalogNumber}
                  </div>

                  <div className="flex lg:flex-col items-center lg:items-start gap-2 min-w-0">
                    <span className="inline-block px-2 py-0.5 bg-[#0A0A0A] text-[#F4F4F0] dark:bg-[#F4F4F0] dark:text-[#0A0A0A] font-index text-[11px] font-semibold shrink-0">
                      {book.publicationYear}
                    </span>
                    <span className="text-xs font-semibold text-[#E10600] dark:text-[#FF2A1F] truncate">
                      {book.category}
                    </span>
                  </div>
                </div>

                {/* Cols 3-9: Title + Essential Meta + One-line Verdict */}
                <div className="lg:col-span-7 p-5 sm:p-7 space-y-4 flex flex-col justify-between min-w-0">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-index text-xs text-[#52524E] dark:text-[#A1A19A]">
                      <span className="font-semibold text-[#0A0A0A] dark:text-[#F4F4F0]">
                        {book.author}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {book.stats.articleCount} 篇 · 约 {book.stats.totalReadingMinutes} 分钟
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h1
                        className={`font-display text-2xl sm:text-3xl font-black leading-[1.15] tracking-[-0.03em] text-[#0A0A0A] dark:text-[#F4F4F0] text-balance-title ${
                          book.title.startsWith('《') ? 'sm:-ml-[0.32em]' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenBook(book.slug)}
                          className="text-left hover:text-[#E10600] dark:hover:text-[#FF2A1F] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E10600]"
                        >
                          {book.title}
                        </button>
                      </h1>
                      <p className="font-index text-xs text-[#52524E] dark:text-[#A1A19A] truncate">
                        {book.originalTitle}
                      </p>
                    </div>
                  </div>

                  <div className="border-l-4 border-[#E10600] dark:border-[#FF2A1F] bg-[#F4F4F0] dark:bg-[#0B0B0B] px-4 py-3">
                    <p className="font-editorial text-sm sm:text-[15px] font-medium leading-[1.75] text-[#0A0A0A] dark:text-[#F4F4F0]">
                      {book.oneLineVerdict}
                    </p>
                  </div>
                </div>

                {/* Cols 10-12: Score + Direct Entry */}
                <div className="lg:col-span-3 border-t-2 lg:border-t-0 lg:border-l-2 border-[#0A0A0A] dark:border-[#F4F4F0] flex flex-col justify-between bg-[#F4F4F0]/60 dark:bg-[#101010] min-w-0">
                  <div className="p-5 sm:p-6 flex lg:flex-col items-baseline lg:items-start justify-between gap-2 flex-1">
                    <span className="text-xs font-semibold text-[#52524E] dark:text-[#A1A19A]">
                      综合评分
                    </span>
                    <div className="flex items-baseline gap-1 lg:mt-auto">
                      <span className="font-display text-4xl sm:text-5xl font-black leading-none tabular-nums text-[#E10600] dark:text-[#FF2A1F]">
                        {book.stats.overallScore.toFixed(1)}
                      </span>
                      <span className="font-index text-xs text-[#52524E] dark:text-[#A1A19A]">
                        / 5.0
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenBook(book.slug)}
                    className="w-full px-5 py-4 flex items-center justify-between text-xs sm:text-sm font-bold tracking-wider text-[#FFFFFF] bg-[#0A0A0A] hover:bg-[#E10600] dark:bg-[#F4F4F0] dark:text-[#0A0A0A] dark:hover:bg-[#FF2A1F] dark:hover:text-[#FFFFFF] border-t-2 border-[#0A0A0A] dark:border-[#F4F4F0] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#E10600]"
                  >
                    <span>开始阅读</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
};
