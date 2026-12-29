import { useEffect, useMemo, useRef, useState } from 'react';
import Taro, {
  useLoad,
  usePageScroll,
  useShareAppMessage,
  useShareTimeline,
  useUnload,
} from '@tarojs/taro';
import { Button, ScrollView, Text, View } from '@tarojs/components';
import {
  ColumnReader,
  type SelectedParagraphTarget,
} from '../../components/ColumnReader';
import { DecisionCard } from '../../components/DecisionCard';
import { H5NavBar } from '../../components/H5NavBar';
import {
  ShareCardSheet,
  type ShareCardPayload,
} from '../../components/ShareCardSheet';
import { SwissIcon } from '../../components/SwissIcon';
import { getBookEntryBySlug, getCatalogNumber } from '../../data/books';
import { isH5Env, shareTextCrossPlatform } from '../../utils/platform';
import {
  estimateRemainingMinutes,
  stripInlineMarkdown,
} from '../../utils/quoteCard';
import {
  applyThemeNavigationBar,
  buildHighlightId,
  loadBookmarks,
  loadHighlights,
  loadPreferences,
  loadProgressMap,
  saveBookProgress,
  savePreferences,
  toggleBookmark,
  toggleHighlight,
  type MiniFontScale,
  type ReadingBookmark,
  type ReadingHighlight,
  type ThemeMode,
} from '../../utils/storage';
import './index.scss';

interface ReaderSectionItem {
  id: string;
  index: string;
  label: string;
  fullTitle: string;
  kind: 'decision' | 'article';
  readingMinutes?: number;
}

function triggerLightHaptic() {
  if (isH5Env()) return;
  try {
    Taro.vibrateShort({ type: 'light' });
  } catch {
    // Ignore when unsupported
  }
}

export default function ReaderPage() {
  const [bookSlug, setBookSlug] = useState<string>('');
  const [requestedSectionId, setRequestedSectionId] = useState<string>('decision-card');
  const [lastArticleId, setLastArticleId] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [fontScale, setFontScale] = useState<MiniFontScale>('standard');
  const [highlightTipDismissed, setHighlightTipDismissed] = useState(false);

  const [outlineOpen, setOutlineOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [shareCardPayload, setShareCardPayload] = useState<ShareCardPayload | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<SelectedParagraphTarget | null>(null);
  const [metaExpanded, setMetaExpanded] = useState(false);

  const [showBackTop, setShowBackTop] = useState(false);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [bookmarks, setBookmarks] = useState<ReadingBookmark[]>([]);
  const [highlights, setHighlights] = useState<ReadingHighlight[]>([]);
  const [completedSections, setCompletedSections] = useState<string[]>([]);

  const contentHeightRef = useRef(0);
  const windowHeightRef = useRef(667);
  const lastScrollTopRef = useRef(0);
  const currentScrollTopRef = useRef(0);
  const currentPercentRef = useRef(0);
  const lastSavedAtRef = useRef(0);
  const pendingResumeScrollRef = useRef<number | null>(null);
  const pendingBlockIndexRef = useRef<number | null>(null);
  const activeMetaRef = useRef<{ slug: string; sectionId: string; label: string }>({
    slug: '',
    sectionId: 'decision-card',
    label: '阅读决策卡',
  });

  useLoad((params) => {
    const slugParam = params && params.slug ? decodeURIComponent(params.slug) : '';
    const sectionParam =
      params && params.section ? decodeURIComponent(params.section) : 'decision-card';
    const shouldResume = Boolean(params && params.resume === '1');
    const blockParam =
      params && params.block !== undefined ? Number(params.block) : Number.NaN;

    setBookSlug(slugParam);
    setRequestedSectionId(sectionParam || 'decision-card');
    if (sectionParam && sectionParam !== 'decision-card') {
      setLastArticleId(sectionParam);
    }

    try {
      const winInfo = Taro.getWindowInfo
        ? Taro.getWindowInfo()
        : Taro.getSystemInfoSync();
      if (winInfo && winInfo.windowHeight) {
        windowHeightRef.current = winInfo.windowHeight;
      }
    } catch {
      // Keep default height
    }

    const prefs = loadPreferences();
    setTheme(prefs.theme);
    setFontScale(prefs.fontScale);
    setHighlightTipDismissed(Boolean(prefs.highlightTipDismissed));
    applyThemeNavigationBar(prefs.theme);

    setBookmarks(loadBookmarks());
    setHighlights(loadHighlights());

    const progressMap = loadProgressMap();
    const resolvedBook = getBookEntryBySlug(slugParam);
    const saved = progressMap[resolvedBook.slug];
    if (saved) {
      setCompletedSections(saved.completedSections || []);
      if (
        shouldResume &&
        saved.sectionId === (sectionParam || 'decision-card') &&
        saved.scrollTop > 40
      ) {
        pendingResumeScrollRef.current = saved.scrollTop;
      }
    }
    if (!Number.isNaN(blockParam) && blockParam >= 0) {
      pendingBlockIndexRef.current = blockParam;
    }
  });

  const book = useMemo(() => getBookEntryBySlug(bookSlug), [bookSlug]);
  const catalogNumber = useMemo(() => getCatalogNumber(book.slug), [book.slug]);

  const sectionItems = useMemo<ReaderSectionItem[]>(() => {
    return [
      {
        id: 'decision-card',
        index: '评',
        label: '30 秒阅读决策卡',
        fullTitle: '30 秒阅读决策卡',
        kind: 'decision',
      },
      ...book.dataset.articles.map((article) => ({
        id: article.id,
        index: article.indexLabel,
        label: article.shortLabel,
        fullTitle: article.title,
        kind: 'article' as const,
        readingMinutes: article.readingMinutes,
      })),
    ];
  }, [book]);

  const activeSectionId = useMemo(() => {
    if (sectionItems.some((item) => item.id === requestedSectionId)) {
      return requestedSectionId;
    }
    return 'decision-card';
  }, [sectionItems, requestedSectionId]);

  const activeSectionIndex = Math.max(
    0,
    sectionItems.findIndex((item) => item.id === activeSectionId)
  );
  const activeSection = sectionItems[activeSectionIndex] || sectionItems[0];
  const prevSection = activeSectionIndex > 0 ? sectionItems[activeSectionIndex - 1] : null;
  const nextSection =
    activeSectionIndex < sectionItems.length - 1
      ? sectionItems[activeSectionIndex + 1]
      : null;

  const activeArticle = useMemo(() => {
    if (activeSectionId === 'decision-card') return null;
    return book.dataset.articles.find((a) => a.id === activeSectionId) || null;
  }, [book, activeSectionId]);

  const activeDisplayLabel = useMemo(() => {
    return activeSection.kind === 'decision'
      ? '阅读决策卡'
      : `${activeSection.index} · ${activeSection.label}`;
  }, [activeSection]);

  const isBookmarked = useMemo(() => {
    return bookmarks.some(
      (b) => b.slug === book.slug && b.sectionId === activeSectionId
    );
  }, [bookmarks, book.slug, activeSectionId]);

  const articleHighlightIndexes = useMemo(() => {
    return highlights
      .filter((h) => h.slug === book.slug && h.sectionId === activeSectionId)
      .map((h) => h.blockIndex);
  }, [highlights, book.slug, activeSectionId]);

  const isSelectedBlockHighlighted = useMemo(() => {
    if (!selectedBlock) return false;
    const id = buildHighlightId(book.slug, activeSectionId, selectedBlock.blockIndex);
    return highlights.some((h) => h.id === id);
  }, [selectedBlock, book.slug, activeSectionId, highlights]);

  const flushProgress = (markCompleted = false) => {
    const meta = activeMetaRef.current;
    if (!meta.slug) return;
    const updatedMap = saveBookProgress(meta.slug, meta.sectionId, meta.label, {
      scrollTop: currentScrollTopRef.current,
      scrollPercent: currentPercentRef.current,
      markCompleted,
    });
    const entry = updatedMap[meta.slug];
    if (entry) {
      setCompletedSections(entry.completedSections);
    }
  };

  useUnload(() => {
    flushProgress(false);
  });

  const measureContentAndRestore = () => {
    setTimeout(() => {
      const query = Taro.createSelectorQuery();
      query
        .select('#reader-content-root')
        .boundingClientRect((rect) => {
          if (rect && !Array.isArray(rect) && rect.height) {
            contentHeightRef.current = rect.height;
          }
        })
        .exec();

      if (pendingBlockIndexRef.current !== null) {
        const targetBlock = pendingBlockIndexRef.current;
        pendingBlockIndexRef.current = null;
        const blockQuery = Taro.createSelectorQuery();
        blockQuery
          .select(`#block-${targetBlock}`)
          .boundingClientRect((rect) => {
            if (rect && !Array.isArray(rect) && typeof rect.top === 'number') {
              Taro.pageScrollTo({
                scrollTop: Math.max(0, rect.top - 100),
                duration: 240,
              });
            }
          })
          .exec();
      } else if (pendingResumeScrollRef.current !== null) {
        const targetScroll = pendingResumeScrollRef.current;
        pendingResumeScrollRef.current = null;
        Taro.pageScrollTo({
          scrollTop: targetScroll,
          duration: 0,
        });
      }
    }, 160);
  };

  useEffect(() => {
    activeMetaRef.current = {
      slug: book.slug,
      sectionId: activeSectionId,
      label: activeDisplayLabel,
    };

    const navTitle = activeArticle ? activeArticle.shortLabel : book.title;
    try {
      Taro.setNavigationBarTitle({ title: navTitle });
    } catch {
      // Ignore
    }

    const updatedMap = saveBookProgress(book.slug, activeSectionId, activeDisplayLabel);
    const entry = updatedMap[book.slug];
    if (entry) {
      setCompletedSections(entry.completedSections);
    }

    setSelectedBlock(null);
    setRailCollapsed(false);
    setScrollProgress(0);
    setShowBackTop(false);
    currentScrollTopRef.current = 0;
    currentPercentRef.current = 0;
    lastScrollTopRef.current = 0;
    measureContentAndRestore();
  }, [book.slug, book.title, activeArticle, activeSectionId, activeDisplayLabel, fontScale]);

  usePageScroll(({ scrollTop }) => {
    const prevTop = lastScrollTopRef.current;
    const delta = scrollTop - prevTop;
    lastScrollTopRef.current = scrollTop;
    currentScrollTopRef.current = scrollTop;

    const shouldShowTop = scrollTop > 480;
    if (shouldShowTop !== showBackTop) {
      setShowBackTop(shouldShowTop);
    }

    const scrollable = contentHeightRef.current - windowHeightRef.current;
    let nextPct = currentPercentRef.current;
    if (scrollable > 60) {
      nextPct = Math.min(100, Math.max(0, Math.round((scrollTop / scrollable) * 100)));
      currentPercentRef.current = nextPct;
      if (Math.abs(nextPct - scrollProgress) >= 2 || nextPct === 0 || nextPct === 100) {
        setScrollProgress(nextPct);
      }
    }

    // Auto-tuck side icon rail into right-edge micro-tab while scrolling down to keep text unobstructed
    if (scrollTop < 100) {
      if (railCollapsed) setRailCollapsed(false);
    } else if (delta > 18 && scrollTop > 200) {
      if (!railCollapsed) setRailCollapsed(true);
    }

    // Throttled local reading progress persistence (every 1.2s)
    const now = Date.now();
    if (now - lastSavedAtRef.current > 1200) {
      lastSavedAtRef.current = now;
      flushProgress(false);
    }
  });

  useShareAppMessage(() => {
    const shareTitle = activeArticle
      ? `${activeArticle.title} · ${book.title}`
      : `${book.title} · 30 秒阅读决策卡（${book.stats.overallScore.toFixed(1)}/5.0）`;
    return {
      title: shareTitle,
      path: `/pages/reader/index?slug=${encodeURIComponent(book.slug)}&section=${encodeURIComponent(activeSectionId)}`,
    };
  });

  useShareTimeline(() => {
    const shareTitle = activeArticle
      ? `${activeArticle.title} · ${book.title}`
      : `${book.title} · 深度解读`;
    return {
      title: shareTitle,
      query: `slug=${encodeURIComponent(book.slug)}&section=${encodeURIComponent(activeSectionId)}`,
    };
  });

  const scrollToTop = () => {
    Taro.pageScrollTo({
      scrollTop: 0,
      duration: 180,
    });
  };

  const handleSelectSection = (sectionId: string, markCurrentDone = false) => {
    flushProgress(markCurrentDone);
    setRequestedSectionId(sectionId);
    if (sectionId !== 'decision-card') {
      setLastArticleId(sectionId);
    }
    setOutlineOpen(false);
    scrollToTop();
  };

  const handleSelectArticlesTab = () => {
    if (book.dataset.articles.length === 0) return;
    const validLast =
      lastArticleId && book.dataset.articles.some((a) => a.id === lastArticleId)
        ? lastArticleId
        : book.dataset.articles[0].id;
    handleSelectSection(validLast);
  };

  const handleSetFontScale = (nextScale: MiniFontScale) => {
    if (nextScale === fontScale) return;
    setFontScale(nextScale);
    savePreferences({
      theme,
      fontScale: nextScale,
      highlightTipDismissed,
    });
    triggerLightHaptic();
  };

  const handleSetTheme = (nextTheme: ThemeMode) => {
    if (nextTheme === theme) return;
    setTheme(nextTheme);
    savePreferences({
      theme: nextTheme,
      fontScale,
      highlightTipDismissed,
    });
    applyThemeNavigationBar(nextTheme);
    triggerLightHaptic();
  };

  const handleDismissHighlightTip = () => {
    setHighlightTipDismissed(true);
    savePreferences({
      theme,
      fontScale,
      highlightTipDismissed: true,
    });
  };

  const handleToggleBookmark = () => {
    const result = toggleBookmark({
      slug: book.slug,
      sectionId: activeSectionId,
      bookTitle: book.title,
      sectionLabel: activeDisplayLabel,
    });
    setBookmarks(result.bookmarks);
    triggerLightHaptic();
    Taro.showToast({
      title: result.isBookmarked ? '已加入收藏' : '已取消收藏',
      icon: 'none',
      duration: 1400,
    });
  };

  const handleTapBlock = (target: SelectedParagraphTarget) => {
    setOutlineOpen(false);
    setSettingsOpen(false);
    setShareMenuOpen(false);
    setSelectedBlock((prev) =>
      prev && prev.blockIndex === target.blockIndex ? null : target
    );
  };

  const handleToggleBlockHighlight = () => {
    if (!selectedBlock) return;
    const res = toggleHighlight({
      slug: book.slug,
      bookTitle: book.title,
      author: book.author,
      sectionId: activeSectionId,
      sectionLabel: activeDisplayLabel,
      blockIndex: selectedBlock.blockIndex,
      text: selectedBlock.text,
    });
    setHighlights(res.highlights);
    setSelectedBlock(null);
    triggerLightHaptic();
    Taro.showToast({
      title: res.isHighlighted ? '已划线摘录' : '已取消划线',
      icon: 'none',
      duration: 1300,
    });
  };

  const handleCopySelectedBlock = () => {
    if (!selectedBlock) return;
    const cleanText = stripInlineMarkdown(selectedBlock.text);
    Taro.setClipboardData({
      data: `${cleanText}\n—— ${book.title}（深度解读）`,
      success: () => {
        setSelectedBlock(null);
      },
    });
  };

  const handleCreateBlockCard = () => {
    if (!selectedBlock) return;
    const text = selectedBlock.text;
    setSelectedBlock(null);
    setShareCardPayload({
      kind: 'quote',
      bookTitle: book.title,
      author: book.author,
      sectionLabel: activeDisplayLabel,
      quoteText: text,
    });
  };

  const handleCreateSectionShareCard = () => {
    setShareMenuOpen(false);
    if (activeArticle) {
      setShareCardPayload({
        kind: 'quote',
        bookTitle: book.title,
        author: book.author,
        sectionLabel: `${activeArticle.indexLabel} · ${activeArticle.shortLabel}`,
        quoteText: activeArticle.leadSummary || activeArticle.title,
      });
    } else {
      setShareCardPayload({
        kind: 'book',
        bookTitle: book.title,
        author: book.author,
        sectionLabel: '30 秒阅读决策卡',
        quoteText: book.dataset.decisionCard.oneLineVerdict,
        score: book.dataset.decisionCard.overallScore,
      });
    }
  };

  const handleGoLibrary = () => {
    flushProgress(false);
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      Taro.reLaunch({ url: '/pages/library/index' });
    }
  };

  const articlesTabLabel = activeArticle
    ? `深度连载 (${activeArticle.indexLabel}/${String(book.dataset.articles.length).padStart(2, '0')})`
    : `深度连载 (${book.dataset.articles.length}篇)`;

  const remainingMinutes = activeArticle
    ? estimateRemainingMinutes(activeArticle.readingMinutes, scrollProgress)
    : 0;

  const completedArticleCount = book.dataset.articles.filter((a) =>
    completedSections.includes(a.id)
  ).length;

  const themeClass =
    theme === 'dark' ? 'theme-dark' : theme === 'sepia' ? 'theme-sepia' : '';

  return (
    <View
      id='reader-content-root'
      className={`swiss-root reader-page ${themeClass}`}
    >
      {/* Slim Sticky Segmented Mode Bar + Live Reading Progress Line */}
      <View className='reader-top-nav'>
        <H5NavBar
          title={activeArticle ? activeArticle.shortLabel : book.title}
          showBack
          onBack={handleGoLibrary}
        />
        <View className='reader-seg-tabs'>
          <View
            className={`reader-seg-tab ${activeSection.kind === 'decision' ? 'is-active' : ''}`}
            hoverClass='is-pressed'
            onClick={() => handleSelectSection('decision-card')}
          >
            <Text className='reader-seg-text'>30秒决策卡</Text>
          </View>
          <View
            className={`reader-seg-tab ${activeSection.kind === 'article' ? 'is-active' : ''}`}
            hoverClass='is-pressed'
            onClick={handleSelectArticlesTab}
          >
            <Text className='reader-seg-text font-index'>{articlesTabLabel}</Text>
          </View>
        </View>

        <View className='reading-progress-track'>
          <View
            className='reading-progress-fill'
            style={{ width: `${scrollProgress}%` }}
          />
        </View>

        {/* Subtle Live Reading Pace Strip for Long Articles */}
        {activeArticle && scrollProgress > 4 ? (
          <View className='reading-pace-strip'>
            <Text className='reading-pace-text font-index'>
              已读 {scrollProgress}%
              {remainingMinutes > 0
                ? ` · 约剩 ${remainingMinutes} 分钟`
                : ' · 即将读完'}
            </Text>
            {articleHighlightIndexes.length > 0 ? (
              <Text className='reading-pace-hl font-index'>
                本篇 {articleHighlightIndexes.length} 处划线
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>

      {/* Main Content */}
      <View className='reader-main'>
        {/* Compact Collapsible Monograph Strip on Decision Card */}
        {activeSectionId === 'decision-card' ? (
          <View
            className='monograph-strip'
            hoverClass='is-pressed'
            onClick={() => setMetaExpanded((prev) => !prev)}
          >
            <View className='monograph-top'>
              <View className='monograph-top-left'>
                <Text className='monograph-num font-index'>{catalogNumber}</Text>
                <Text className='monograph-title'>{book.title}</Text>
              </View>
              <View className='monograph-toggle'>
                <Text className='monograph-cat'>{book.category}</Text>
                <SwissIcon
                  name={metaExpanded ? 'chevron-up' : 'chevron-down'}
                  size='xs'
                />
              </View>
            </View>

            <Text className='monograph-brief font-index'>
              {book.author} · {book.publicationYear} · {book.readingTimeLabel}
            </Text>

            {metaExpanded ? (
              <View className='monograph-extra'>
                <Text className='monograph-extra-line font-index'>
                  原名：{book.originalTitle}
                </Text>
                <Text className='monograph-extra-line'>
                  出版：{book.publisherInfo}
                  {book.translator ? ` · 译者：${book.translator}` : ''}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Active Section Body */}
        {activeSectionId === 'decision-card' || !activeArticle ? (
          <DecisionCard
            decisionCard={book.dataset.decisionCard}
            fontScale={fontScale}
          />
        ) : (
          <ColumnReader
            article={activeArticle}
            totalArticles={book.dataset.articles.length}
            fontScale={fontScale}
            highlightedIndexes={articleHighlightIndexes}
            selectedBlockIndex={selectedBlock ? selectedBlock.blockIndex : null}
            showHighlightTip={!highlightTipDismissed}
            onDismissTip={handleDismissHighlightTip}
            onTapBlock={handleTapBlock}
          />
        )}

        {/* Compact Horizontal Prev / Next Strip */}
        {activeSectionId === 'decision-card' && nextSection ? (
          <View
            className='start-reading-cta'
            hoverClass='is-pressed'
            onClick={() => handleSelectSection(nextSection.id, true)}
          >
            <View className='start-reading-info'>
              <Text className='start-reading-kicker font-index'>
                开始线性连载阅读
              </Text>
              <Text className='start-reading-title'>
                {nextSection.index} · {nextSection.label}
              </Text>
            </View>
            <SwissIcon name='arrow-right' size='md' />
          </View>
        ) : (
          <View className='nav-pair'>
            {prevSection ? (
              <View
                className='nav-half nav-half-left'
                hoverClass='is-pressed'
                onClick={() => handleSelectSection(prevSection.id)}
              >
                <View className='nav-kicker-row'>
                  <SwissIcon name='arrow-left' size='xs' />
                  <Text className='nav-kicker'>上一篇</Text>
                </View>
                <Text className='nav-title'>
                  {prevSection.kind === 'decision'
                    ? '阅读决策卡'
                    : `${prevSection.index} · ${prevSection.label}`}
                </Text>
              </View>
            ) : (
              <View
                className='nav-half nav-half-left'
                hoverClass='is-pressed'
                onClick={handleGoLibrary}
              >
                <View className='nav-kicker-row'>
                  <SwissIcon name='arrow-left' size='xs' />
                  <Text className='nav-kicker'>返回</Text>
                </View>
                <Text className='nav-title'>书库目录</Text>
              </View>
            )}

            {nextSection ? (
              <View
                className='nav-half nav-half-right'
                hoverClass='is-pressed'
                onClick={() => handleSelectSection(nextSection.id, true)}
              >
                <View className='nav-kicker-row is-accent'>
                  <Text className='nav-kicker is-accent'>下一篇</Text>
                  <SwissIcon name='arrow-right' size='xs' />
                </View>
                <Text className='nav-title'>
                  {nextSection.index} · {nextSection.label}
                </Text>
              </View>
            ) : (
              <View
                className='nav-half nav-half-right'
                hoverClass='is-pressed'
                onClick={() => {
                  flushProgress(true);
                  handleGoLibrary();
                }}
              >
                <View className='nav-kicker-row is-accent'>
                  <Text className='nav-kicker is-accent'>读完返回</Text>
                  <SwissIcon name='arrow-right' size='xs' />
                </View>
                <Text className='nav-title'>书库目录</Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* Right-Edge Collapsible Vertical Icon Rail (Zero bottom-bar footprint) */}
      {!selectedBlock ? (
        railCollapsed ? (
          <View
            className='side-rail-handle'
            hoverClass='is-pressed'
            onClick={() => setRailCollapsed(false)}
          >
            <SwissIcon name='chevron-left' size='sm' />
            <Text className='side-rail-handle-pct font-index'>
              {activeArticle && scrollProgress > 0 ? `${scrollProgress}%` : '工具'}
            </Text>
          </View>
        ) : (
          <View className='side-rail'>
            <View
              className='side-rail-btn'
              hoverClass='is-pressed'
              onClick={() => {
                setSettingsOpen(false);
                setShareMenuOpen(false);
                setOutlineOpen(true);
              }}
            >
              <SwissIcon name='list-tree' size='md' />
            </View>

            <View
              className={`side-rail-btn ${!prevSection ? 'is-disabled' : ''}`}
              hoverClass={prevSection ? 'is-pressed' : ''}
              onClick={() => {
                if (prevSection) {
                  triggerLightHaptic();
                  handleSelectSection(prevSection.id);
                } else {
                  Taro.showToast({ title: '已是第一页', icon: 'none', duration: 1000 });
                }
              }}
            >
              <SwissIcon name='chevron-left' size='md' />
            </View>

            <View
              className={`side-rail-btn ${!nextSection ? 'is-disabled' : ''}`}
              hoverClass={nextSection ? 'is-pressed' : ''}
              onClick={() => {
                if (nextSection) {
                  triggerLightHaptic();
                  handleSelectSection(nextSection.id, true);
                } else {
                  Taro.showToast({ title: '已是最后一篇', icon: 'none', duration: 1000 });
                }
              }}
            >
              <SwissIcon name='chevron-right' size='md' />
            </View>

            <View className='side-rail-divider' />

            <View
              className={`side-rail-btn ${isBookmarked ? 'is-accent' : ''}`}
              hoverClass='is-pressed'
              onClick={handleToggleBookmark}
            >
              <SwissIcon
                name={isBookmarked ? 'bookmark-filled' : 'bookmark'}
                size='md'
              />
            </View>

            <View
              className={`side-rail-btn ${settingsOpen ? 'is-accent' : ''}`}
              hoverClass='is-pressed'
              onClick={() => {
                setOutlineOpen(false);
                setShareMenuOpen(false);
                setSettingsOpen(true);
              }}
            >
              <SwissIcon name='type' size='md' />
            </View>

            <View
              className={`side-rail-btn ${shareMenuOpen ? 'is-accent' : ''}`}
              hoverClass='is-pressed'
              onClick={() => {
                setOutlineOpen(false);
                setSettingsOpen(false);
                setShareMenuOpen(true);
              }}
            >
              <SwissIcon name='share' size='md' />
            </View>

            {showBackTop ? (
              <View
                className='side-rail-btn'
                hoverClass='is-pressed'
                onClick={scrollToTop}
              >
                <SwissIcon name='arrow-up' size='md' />
              </View>
            ) : null}

            <View
              className='side-rail-btn side-rail-collapse'
              hoverClass='is-pressed'
              onClick={() => setRailCollapsed(true)}
            >
              <SwissIcon name='x' size='sm' />
            </View>
          </View>
        )
      ) : null}

      {/* Paragraph Quick-Action Sheet (Highlight / Quote Card / Copy) */}
      {selectedBlock ? (
        <View className='block-action-dock safe-bottom'>
          <View className='block-action-preview'>
            <Text className='block-action-excerpt'>
              {stripInlineMarkdown(selectedBlock.text)}
            </Text>
            <View
              className='block-action-close'
              hoverClass='is-pressed'
              onClick={() => setSelectedBlock(null)}
            >
              <SwissIcon name='x' size='sm' />
            </View>
          </View>

          <View className='block-action-row'>
            <View
              className={`block-action-btn ${isSelectedBlockHighlighted ? 'is-accent' : ''}`}
              hoverClass='is-pressed'
              onClick={handleToggleBlockHighlight}
            >
              <SwissIcon name='highlighter' size='sm' />
              <Text className='block-action-label'>
                {isSelectedBlockHighlighted ? '取消划线' : '划线高亮'}
              </Text>
            </View>

            <View
              className='block-action-btn is-primary'
              hoverClass='is-pressed'
              onClick={handleCreateBlockCard}
            >
              <SwissIcon name='image' size='sm' />
              <Text className='block-action-label'>金句卡片</Text>
            </View>

            <View
              className='block-action-btn'
              hoverClass='is-pressed'
              onClick={handleCopySelectedBlock}
            >
              <SwissIcon name='copy' size='sm' />
              <Text className='block-action-label'>复制段落</Text>
            </View>
          </View>
        </View>
      ) : null}

      {/* Bottom Sheet 1: Outline Drawer with Completion Markers */}
      {outlineOpen ? (
        <View className='sheet-overlay' catchMove>
          <View
            className='sheet-backdrop'
            onClick={() => setOutlineOpen(false)}
          />
          <View className='sheet-panel'>
            <View className='sheet-grabber-wrap'>
              <View className='sheet-grabber' />
            </View>
            <View className='sheet-head'>
              <View className='sheet-title-wrap'>
                <Text className='sheet-title'>{book.title}</Text>
                <Text className='sheet-subtitle font-index'>
                  已读 {completedArticleCount}/{book.dataset.articles.length} 篇连载
                </Text>
              </View>
              <View
                className='sheet-close'
                hoverClass='is-pressed'
                onClick={() => setOutlineOpen(false)}
              >
                <SwissIcon name='x' size='md' />
              </View>
            </View>

            <ScrollView
              scrollY
              scrollIntoView={`outline-${activeSectionId}`}
              className='outline-scroll'
            >
              <View className='outline-list safe-bottom'>
                {sectionItems.map((item) => {
                  const isActive = item.id === activeSectionId;
                  const saved = bookmarks.some(
                    (b) => b.slug === book.slug && b.sectionId === item.id
                  );
                  const done = completedSections.includes(item.id);
                  return (
                    <View
                      id={`outline-${item.id}`}
                      key={item.id}
                      className={`outline-item ${isActive ? 'is-active' : ''}`}
                      hoverClass='is-pressed'
                      onClick={() => handleSelectSection(item.id)}
                    >
                      <Text className='outline-index font-index'>
                        {item.index}
                      </Text>
                      <View className='outline-body'>
                        <Text className='outline-label'>{item.label}</Text>
                      </View>
                      <View className='outline-right'>
                        {done ? (
                          <View className='outline-done-icon'>
                            <SwissIcon name='check' size='xs' />
                          </View>
                        ) : null}
                        {saved ? (
                          <View className='outline-saved-icon'>
                            <SwissIcon name='bookmark-filled' size='xs' />
                          </View>
                        ) : null}
                        <Text className='outline-min font-index'>
                          {item.readingMinutes
                            ? `${item.readingMinutes}m`
                            : `${book.stats.overallScore.toFixed(1)}分`}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      ) : null}

      {/* Bottom Sheet 2: Reading Typography & 3-Theme Settings */}
      {settingsOpen ? (
        <View className='sheet-overlay' catchMove>
          <View
            className='sheet-backdrop'
            onClick={() => setSettingsOpen(false)}
          />
          <View className='sheet-panel'>
            <View className='sheet-grabber-wrap'>
              <View className='sheet-grabber' />
            </View>
            <View className='sheet-head'>
              <View className='sheet-title-wrap'>
                <Text className='sheet-title'>阅读排版设置</Text>
              </View>
              <View
                className='sheet-close'
                hoverClass='is-pressed'
                onClick={() => setSettingsOpen(false)}
              >
                <SwissIcon name='x' size='md' />
              </View>
            </View>

            <View className='settings-body safe-bottom'>
              <View className='setting-group'>
                <Text className='setting-label'>正文字号</Text>
                <View className='setting-seg setting-seg-3'>
                  <View
                    className={`setting-opt ${fontScale === 'standard' ? 'is-active' : ''}`}
                    hoverClass='is-pressed'
                    onClick={() => handleSetFontScale('standard')}
                  >
                    <Text className='setting-opt-text'>标准</Text>
                  </View>
                  <View
                    className={`setting-opt ${fontScale === 'comfortable' ? 'is-active' : ''}`}
                    hoverClass='is-pressed'
                    onClick={() => handleSetFontScale('comfortable')}
                  >
                    <Text className='setting-opt-text'>舒适</Text>
                  </View>
                  <View
                    className={`setting-opt ${fontScale === 'large' ? 'is-active' : ''}`}
                    hoverClass='is-pressed'
                    onClick={() => handleSetFontScale('large')}
                  >
                    <Text className='setting-opt-text'>大号</Text>
                  </View>
                </View>
              </View>

              <View className='setting-group'>
                <Text className='setting-label'>阅读纸张主题</Text>
                <View className='setting-seg setting-seg-3'>
                  <View
                    className={`setting-opt ${theme === 'light' ? 'is-active' : ''}`}
                    hoverClass='is-pressed'
                    onClick={() => handleSetTheme('light')}
                  >
                    <View className='theme-swatch swatch-light' />
                    <Text className='setting-opt-text'>白昼</Text>
                  </View>
                  <View
                    className={`setting-opt ${theme === 'sepia' ? 'is-active' : ''}`}
                    hoverClass='is-pressed'
                    onClick={() => handleSetTheme('sepia')}
                  >
                    <View className='theme-swatch swatch-sepia' />
                    <Text className='setting-opt-text'>暖纸</Text>
                  </View>
                  <View
                    className={`setting-opt ${theme === 'dark' ? 'is-active' : ''}`}
                    hoverClass='is-pressed'
                    onClick={() => handleSetTheme('dark')}
                  >
                    <View className='theme-swatch swatch-dark' />
                    <Text className='setting-opt-text'>暗室</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      ) : null}

      {/* Bottom Sheet 3: Share Options (Native WeChat Forward vs Swiss Poster Card) */}
      {shareMenuOpen ? (
        <View className='sheet-overlay' catchMove>
          <View
            className='sheet-backdrop'
            onClick={() => setShareMenuOpen(false)}
          />
          <View className='sheet-panel'>
            <View className='sheet-grabber-wrap'>
              <View className='sheet-grabber' />
            </View>
            <View className='sheet-head'>
              <View className='sheet-title-wrap'>
                <Text className='sheet-title'>分享本篇</Text>
                <Text className='sheet-subtitle'>
                  {book.title} · {activeDisplayLabel}
                </Text>
              </View>
              <View
                className='sheet-close'
                hoverClass='is-pressed'
                onClick={() => setShareMenuOpen(false)}
              >
                <SwissIcon name='x' size='md' />
              </View>
            </View>

            <View className='share-menu-body safe-bottom'>
              {isH5Env() ? (
                <View
                  className='share-option-card'
                  hoverClass='is-pressed'
                  onClick={() => {
                    setShareMenuOpen(false);
                    const title = activeArticle
                      ? `${activeArticle.title} · ${book.title}`
                      : `${book.title}（${book.stats.overallScore.toFixed(1)}/5.0）`;
                    const text = activeArticle
                      ? activeArticle.leadSummary || activeArticle.title
                      : book.dataset.decisionCard.oneLineVerdict;
                    shareTextCrossPlatform(title, `${text}\n—— 来自「深度解读」`);
                  }}
                >
                  <View className='share-option-icon'>
                    <SwissIcon name='share' size='md' />
                  </View>
                  <View className='share-option-info'>
                    <Text className='share-option-title'>系统分享 / 复制推荐</Text>
                    <Text className='share-option-desc'>
                      调用系统分享或复制本篇核心观点给好友
                    </Text>
                  </View>
                  <SwissIcon name='chevron-right' size='sm' />
                </View>
              ) : (
                <Button
                  openType='share'
                  className='share-option-card'
                  hoverClass='is-pressed'
                  onClick={() => setShareMenuOpen(false)}
                >
                  <View className='share-option-icon'>
                    <SwissIcon name='share' size='md' />
                  </View>
                  <View className='share-option-info'>
                    <Text className='share-option-title'>转发给微信好友</Text>
                    <Text className='share-option-desc'>
                      发送小程序直达卡片，好友点开即读本篇
                    </Text>
                  </View>
                  <SwissIcon name='chevron-right' size='sm' />
                </Button>
              )}

              <View
                className='share-option-card'
                hoverClass='is-pressed'
                onClick={handleCreateSectionShareCard}
              >
                <View className='share-option-icon is-accent'>
                  <SwissIcon name='image' size='md' />
                </View>
                <View className='share-option-info'>
                  <Text className='share-option-title'>
                    {activeArticle ? '生成本篇金句卡片' : '生成书评决策卡片'}
                  </Text>
                  <Text className='share-option-desc'>
                    生成高清瑞士排版海报，适合朋友圈或社群分享
                  </Text>
                </View>
                <SwissIcon name='chevron-right' size='sm' />
              </View>
            </View>
          </View>
        </View>
      ) : null}

      {/* Canvas 2D Swiss Quote / Book Poster Sheet */}
      <ShareCardSheet
        visible={Boolean(shareCardPayload)}
        payload={shareCardPayload}
        defaultDark={theme === 'dark'}
        onClose={() => setShareCardPayload(null)}
      />
    </View>
  );
}
