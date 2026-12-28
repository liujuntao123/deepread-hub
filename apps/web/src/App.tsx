import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowUp, ListTree, X } from 'lucide-react';
import { BOOK_CATALOG_METAS, loadBookDataset } from '@content/reading/catalog';
import type {
  AppRouteMode,
  BookReadingDataset,
  FontScale,
} from '@content/reading/types';
import {
  buildLocationSearch,
  calculateScrollProgress,
  getBookBySlug,
  parseLocationState,
} from '@content/reading/filters';
import { ColumnReaderSection } from './components/ColumnReaderSection';
import { DecisionCardSection } from './components/DecisionCardSection';
import { LibraryPage } from './components/LibraryPage';
import { OutlineRail } from './components/OutlineRail';
import { TopBar } from './components/TopBar';

interface ReaderSectionItem {
  id: string;
  index: string;
  label: string;
  fullTitle: string;
  kind: 'decision' | 'article';
}

export default function App() {
  const initialLocation =
    typeof window !== 'undefined'
      ? parseLocationState(window.location.search, BOOK_CATALOG_METAS)
      : { route: 'library' as AppRouteMode, bookSlug: null, sectionId: null };

  const [route, setRoute] = useState<AppRouteMode>(initialLocation.route);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialLocation.bookSlug);
  const [requestedSectionId, setRequestedSectionId] = useState<string>(
    initialLocation.sectionId ?? 'decision-card'
  );
  const [lastArticleId, setLastArticleId] = useState<string | null>(
    initialLocation.sectionId && initialLocation.sectionId !== 'decision-card'
      ? initialLocation.sectionId
      : null
  );
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isDark, setIsDark] = useState(false);
  const [fontScale, setFontScale] = useState<FontScale>('standard');
  const [progress, setProgress] = useState(0);
  const [mobileOutlineOpen, setMobileOutlineOpen] = useState(false);

  const datasetCacheRef = useRef<Map<string, BookReadingDataset>>(new Map());
  const [activeDataset, setActiveDataset] = useState<BookReadingDataset | null>(null);
  const [loadingBook, setLoadingBook] = useState(false);

  const activeBook = getBookBySlug(BOOK_CATALOG_METAS, selectedSlug) ?? BOOK_CATALOG_METAS[0];
  const activeBookIndex = Math.max(
    0,
    BOOK_CATALOG_METAS.findIndex((b) => b.slug === activeBook.slug)
  );
  const catalogNumber = String(activeBookIndex + 1).padStart(2, '0');

  const sectionItems = useMemo<ReaderSectionItem[]>(() => {
    if (!activeDataset) return [];
    return [
      {
        id: 'decision-card',
        index: '评',
        label: '阅读决策卡',
        fullTitle: '阅读决策卡',
        kind: 'decision',
      },
      ...activeDataset.articles.map((article) => ({
        id: article.id,
        index: article.indexLabel,
        label: article.shortLabel,
        fullTitle: article.title,
        kind: 'article' as const,
      })),
    ];
  }, [activeDataset]);

  const activeSectionId = useMemo(() => {
    if (!activeDataset) return 'decision-card';
    if (sectionItems.some((item) => item.id === requestedSectionId)) {
      return requestedSectionId;
    }
    return 'decision-card';
  }, [activeDataset, sectionItems, requestedSectionId]);

  const activeSectionIndex = Math.max(
    0,
    sectionItems.findIndex((item) => item.id === activeSectionId)
  );
  const activeSection = sectionItems[activeSectionIndex] ?? null;
  const prevSection = activeSectionIndex > 0 ? sectionItems[activeSectionIndex - 1] : null;
  const nextSection =
    activeSectionIndex < sectionItems.length - 1
      ? sectionItems[activeSectionIndex + 1]
      : null;

  const activeArticle = useMemo(() => {
    if (!activeDataset || activeSectionId === 'decision-card') return null;
    return activeDataset.articles.find((a) => a.id === activeSectionId) ?? null;
  }, [activeDataset, activeSectionId]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    if (!mobileOutlineOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOutlineOpen]);

  useEffect(() => {
    const handlePopState = () => {
      const next = parseLocationState(window.location.search, BOOK_CATALOG_METAS);
      setRoute(next.route);
      setSelectedSlug(next.bookSlug);
      setRequestedSectionId(next.sectionId ?? 'decision-card');
      setMobileOutlineOpen(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (route === 'library') {
      document.title = '深度领读集';
    } else if (activeArticle) {
      document.title = `${activeArticle.shortLabel} · ${activeBook.title}`;
    } else if (activeBook) {
      document.title = `${activeBook.title} · 深度领读集`;
    }
  }, [route, activeBook, activeArticle]);

  useEffect(() => {
    if (!mobileOutlineOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOutlineOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOutlineOpen]);

  useEffect(() => {
    if (route !== 'reader') {
      return;
    }

    const slug = activeBook.slug;
    const cached = datasetCacheRef.current.get(slug);
    if (cached) {
      setActiveDataset(cached);
      setLoadingBook(false);
      return;
    }

    let cancelled = false;
    setLoadingBook(true);
    loadBookDataset(slug)
      .then((dataset) => {
        if (cancelled) return;
        datasetCacheRef.current.set(slug, dataset);
        setActiveDataset(dataset);
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingBook(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [route, activeBook.slug]);

  useEffect(() => {
    if (route !== 'reader' || !activeDataset) {
      setProgress(0);
      return;
    }

    const updateScrollState = () => {
      setProgress(
        calculateScrollProgress(
          window.scrollY,
          document.documentElement.scrollHeight,
          window.innerHeight
        )
      );
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [route, selectedSlug, activeDataset, activeSectionId]);

  const syncUrl = (
    nextRoute: AppRouteMode,
    nextSlug: string | null,
    nextSectionId?: string | null
  ) => {
    const nextSearch = buildLocationSearch(nextRoute, nextSlug, nextSectionId);
    const nextUrl = `${window.location.pathname}${nextSearch}`;
    if (window.location.search !== nextSearch) {
      window.history.pushState(null, '', nextUrl);
    }
  };

  const handleGoLibrary = () => {
    setRoute('library');
    setSelectedSlug(null);
    setMobileOutlineOpen(false);
    syncUrl('library', null, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBook = (slug: string) => {
    setSelectedSlug(slug);
    setRequestedSectionId('decision-card');
    setLastArticleId(null);
    setRoute('reader');
    setMobileOutlineOpen(false);
    syncUrl('reader', slug, 'decision-card');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSection = (sectionId: string) => {
    setRequestedSectionId(sectionId);
    if (sectionId !== 'decision-card') {
      setLastArticleId(sectionId);
    }
    setMobileOutlineOpen(false);
    syncUrl('reader', activeBook.slug, sectionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectArticlesTab = () => {
    if (!activeDataset || activeDataset.articles.length === 0) return;
    const validLast =
      lastArticleId && activeDataset.articles.some((a) => a.id === lastArticleId)
        ? lastArticleId
        : activeDataset.articles[0].id;
    handleSelectSection(validLast);
  };

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col overflow-x-clip bg-[#F4F4F0] dark:bg-[#0B0B0B] text-[#0A0A0A] dark:text-[#F4F4F0] transition-colors duration-150"
    >
      <TopBar
        route={route}
        bookTitle={route === 'reader' ? activeBook.title : undefined}
        activeSectionKind={activeSection?.kind ?? null}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        onGoLibrary={handleGoLibrary}
        onSelectDecision={() => handleSelectSection('decision-card')}
        onSelectArticles={handleSelectArticlesTab}
        fontScale={fontScale}
        onToggleFontScale={() =>
          setFontScale((prev) => (prev === 'standard' ? 'large' : 'standard'))
        }
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        progress={progress}
      />

      {route === 'library' ? (
        <LibraryPage books={BOOK_CATALOG_METAS} onOpenBook={handleOpenBook} />
      ) : !activeDataset || loadingBook ? (
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-[780px] mx-auto border-2 border-[#0A0A0A] dark:border-[#F4F4F0] bg-[#FFFFFF] dark:bg-[#141414] p-8 space-y-4">
            <div className="h-8 w-64 bg-[#EAEAE4] dark:bg-[#1C1C1A] animate-pulse" />
            <div className="h-20 w-full bg-[#EAEAE4] dark:bg-[#1C1C1A] animate-pulse" />
          </div>
        </main>
      ) : (
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 pt-6 pb-20 sm:py-12">
          <div
            className={`flex gap-10 lg:gap-14 ${
              sidebarOpen ? '' : 'justify-center'
            }`}
          >
            {sidebarOpen && (
              <OutlineRail
                dataset={activeDataset}
                activeSectionId={activeSectionId}
                onSelectSection={handleSelectSection}
                onCollapse={() => setSidebarOpen(false)}
              />
            )}

            <div className="min-w-0 flex-1 max-w-[780px] space-y-8">
              {/* Monograph Header shown on Decision Card view */}
              {activeSectionId === 'decision-card' && (
                <div className="border-2 border-[#0A0A0A] dark:border-[#F4F4F0] bg-[#FFFFFF] dark:bg-[#141414] grid grid-cols-1 sm:grid-cols-12 overflow-hidden">
                  <div className="sm:col-span-3 px-4 py-3 sm:p-5 bg-[#0A0A0A] text-[#F4F4F0] dark:bg-[#F4F4F0] dark:text-[#0A0A0A] flex sm:flex-col justify-between items-center sm:items-start">
                    <span className="font-display text-2xl sm:text-3xl font-black leading-none tabular-nums text-[#FF2A1F] dark:text-[#E10600]">
                      {catalogNumber}
                    </span>
                    <span className="font-index text-xs opacity-80">
                      {activeBook.publicationYear}
                    </span>
                  </div>
                  <div className="sm:col-span-9 p-4 sm:p-5 space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h1 className="font-display text-lg sm:text-xl font-black text-[#0A0A0A] dark:text-[#F4F4F0]">
                        {activeBook.title}
                      </h1>
                      <span className="font-index text-[11px] font-semibold text-[#E10600] dark:text-[#FF2A1F]">
                        {activeBook.category}
                      </span>
                    </div>
                    <div className="font-index text-[11px] sm:text-xs text-[#52524E] dark:text-[#A1A19A] flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span>{activeBook.author}</span>
                      {activeBook.translator && (
                        <>
                          <span aria-hidden="true">/</span>
                          <span>{activeBook.translator}</span>
                        </>
                      )}
                      <span aria-hidden="true">/</span>
                      <span>{activeBook.publisherInfo}</span>
                      <span aria-hidden="true">/</span>
                      <span>{activeBook.readingTimeLabel}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Focused Single-Section Content */}
              {activeSectionId === 'decision-card' || !activeArticle ? (
                <DecisionCardSection
                  decisionCard={activeDataset.decisionCard}
                  fontScale={fontScale}
                />
              ) : (
                <ColumnReaderSection
                  article={activeArticle}
                  totalArticles={activeDataset.articles.length}
                  fontScale={fontScale}
                />
              )}

              {/* Prev / Next Section Navigation Strip */}
              <div className="pt-2 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 border-2 border-[#0A0A0A] dark:border-[#F4F4F0] bg-[#FFFFFF] dark:bg-[#141414] divide-y-2 sm:divide-y-0 sm:divide-x-2 divide-[#0A0A0A] dark:divide-[#F4F4F0]">
                  {prevSection ? (
                    <button
                      type="button"
                      onClick={() => handleSelectSection(prevSection.id)}
                      className="p-4 sm:p-5 text-left hover:bg-[#EAEAE4] dark:hover:bg-[#1C1C1A] transition-colors cursor-pointer space-y-1"
                    >
                      <div className="font-index text-[11px] text-[#52524E] dark:text-[#A1A19A]">
                        ← 上一篇
                      </div>
                      <div className="font-display text-sm sm:text-[15px] font-black text-[#0A0A0A] dark:text-[#F4F4F0]">
                        {prevSection.kind === 'decision'
                          ? prevSection.label
                          : `${prevSection.index} · ${prevSection.label}`}
                      </div>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleGoLibrary}
                      className="p-4 sm:p-5 text-left hover:bg-[#EAEAE4] dark:hover:bg-[#1C1C1A] transition-colors cursor-pointer space-y-1"
                    >
                      <div className="font-index text-[11px] text-[#52524E] dark:text-[#A1A19A]">
                        ← 返回
                      </div>
                      <div className="font-display text-sm sm:text-[15px] font-black text-[#0A0A0A] dark:text-[#F4F4F0]">
                        书库目录
                      </div>
                    </button>
                  )}

                  {nextSection ? (
                    <button
                      type="button"
                      onClick={() => handleSelectSection(nextSection.id)}
                      className="p-4 sm:p-5 text-left sm:text-right hover:bg-[#0A0A0A] hover:text-[#F4F4F0] dark:hover:bg-[#F4F4F0] dark:hover:text-[#0A0A0A] transition-colors cursor-pointer space-y-1 group"
                    >
                      <div className="font-index text-[11px] font-semibold text-[#E10600] dark:text-[#FF2A1F]">
                        {activeSectionId === 'decision-card' ? '开始阅读 →' : '下一篇 →'}
                      </div>
                      <div className="font-display text-sm sm:text-[15px] font-black text-[#0A0A0A] dark:text-[#F4F4F0] group-hover:text-[#F4F4F0] dark:group-hover:text-[#0A0A0A]">
                        {nextSection.index} · {nextSection.label}
                      </div>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleGoLibrary}
                      className="p-4 sm:p-5 text-left sm:text-right hover:bg-[#0A0A0A] hover:text-[#F4F4F0] dark:hover:bg-[#F4F4F0] dark:hover:text-[#0A0A0A] transition-colors cursor-pointer space-y-1 group"
                    >
                      <div className="font-index text-[11px] font-semibold text-[#E10600] dark:text-[#FF2A1F]">
                        全书读完 →
                      </div>
                      <div className="font-display text-sm sm:text-[15px] font-black text-[#0A0A0A] dark:text-[#F4F4F0] group-hover:text-[#F4F4F0] dark:group-hover:text-[#0A0A0A]">
                        返回书库目录
                      </div>
                    </button>
                  )}
                </div>

                {activeSectionId !== 'decision-card' && (
                  <div className="flex items-center justify-between text-xs text-[#52524E] dark:text-[#A1A19A]">
                    <button
                      type="button"
                      onClick={handleGoLibrary}
                      className="inline-flex items-center gap-1.5 hover:text-[#0A0A0A] dark:hover:text-[#F4F4F0] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>返回书库</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                      className="inline-flex items-center gap-1.5 hover:text-[#0A0A0A] dark:hover:text-[#F4F4F0] transition-colors cursor-pointer"
                    >
                      <span>回到顶部</span>
                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Outline Trigger & Back-to-Top */}
          <div className="fixed bottom-5 right-5 z-30 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOutlineOpen(true)}
              aria-label="打开目录"
              className="lg:hidden inline-flex items-center gap-1.5 px-3.5 h-10 bg-[#0A0A0A] text-[#F4F4F0] dark:bg-[#F4F4F0] dark:text-[#0A0A0A] border-2 border-[#0A0A0A] dark:border-[#F4F4F0] text-xs font-bold cursor-pointer hover:bg-[#E10600] hover:border-[#E10600] dark:hover:bg-[#FF2A1F] dark:hover:border-[#FF2A1F] dark:hover:text-[#FFFFFF] transition-colors"
            >
              <ListTree className="w-4 h-4" aria-hidden="true" />
              <span>目录</span>
            </button>

            {progress > 15 && (
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="回到顶部"
                title="回到顶部"
                className="w-10 h-10 inline-flex items-center justify-center bg-[#FFFFFF] dark:bg-[#141414] text-[#0A0A0A] dark:text-[#F4F4F0] border-2 border-[#0A0A0A] dark:border-[#F4F4F0] hover:bg-[#0A0A0A] hover:text-[#F4F4F0] dark:hover:bg-[#F4F4F0] dark:hover:text-[#0A0A0A] transition-colors cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Mobile Outline Drawer */}
          {mobileOutlineOpen && (
            <div
              className="fixed inset-0 z-50 lg:hidden flex justify-end"
              role="dialog"
              aria-modal="true"
              aria-label="目录"
            >
              <div
                className="fixed inset-0 bg-[#0A0A0A]/60"
                onClick={() => setMobileOutlineOpen(false)}
                aria-hidden="true"
              />
              <div className="relative z-10 w-[85vw] max-w-xs h-full bg-[#F4F4F0] dark:bg-[#0B0B0B] border-l-2 border-[#0A0A0A] dark:border-[#F4F4F0] flex flex-col">
                <div className="px-4 py-3.5 bg-[#0A0A0A] text-[#F4F4F0] dark:bg-[#F4F4F0] dark:text-[#0A0A0A] flex items-center justify-between gap-2">
                  <div className="font-display text-sm font-black truncate">
                    {activeBook.title}
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOutlineOpen(false)}
                    aria-label="关闭目录"
                    className="p-1.5 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  <ol className="divide-y divide-[#D0D0C8] dark:divide-[#2A2A27]">
                    {sectionItems.map((item) => {
                      const isActive = activeSectionId === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectSection(item.id)}
                            className={`w-full text-left flex items-baseline gap-3 py-2.5 pl-3 pr-2 border-l-[3px] text-sm cursor-pointer ${
                              isActive
                                ? 'border-[#E10600] dark:border-[#FF2A1F] bg-[#FFFFFF] dark:bg-[#141414] font-bold text-[#0A0A0A] dark:text-[#F4F4F0]'
                                : 'border-transparent text-[#52524E] dark:text-[#A1A19A]'
                            }`}
                          >
                            <span className="font-index text-xs w-6 shrink-0 text-[#E10600] dark:text-[#FF2A1F]">
                              {item.index}
                            </span>
                            <span className="flex-1 leading-snug">{item.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
