import { useEffect, useMemo, useState } from 'react';
import Taro, { useDidShow } from '@tarojs/taro';
import { Input, ScrollView, Text, View } from '@tarojs/components';
import { H5NavBar } from '../../components/H5NavBar';
import {
  ShareCardSheet,
  type ShareCardPayload,
} from '../../components/ShareCardSheet';
import { SwissIcon } from '../../components/SwissIcon';
import {
  clearCloudBooks,
  getActiveBookMetas,
  getCloudSyncSnapshot,
  subscribeBooksChange,
  triggerCloudSync,
  type BookCatalogMeta,
  type CloudSyncSnapshot,
} from '../../data/books';
import { stripInlineMarkdown } from '../../utils/quoteCard';
import {
  clearCustomApiOrigin,
  DEFAULT_REMOTE_API_ORIGIN,
  resolveRemoteApiOrigin,
  saveCustomApiOrigin,
} from '../../utils/remoteSync';
import {
  applyThemeNavigationBar,
  getMostRecentBookSlug,
  loadBookmarks,
  loadHighlights,
  loadPreferences,
  loadProgressMap,
  removeHighlightById,
  savePreferences,
  type BookReadingProgress,
  type ReadingBookmark,
  type ReadingHighlight,
  type ThemeMode,
} from '../../utils/storage';
import './index.scss';

const THEME_CYCLE: ThemeMode[] = ['light', 'sepia', 'dark'];
const THEME_LABELS: Record<ThemeMode, string> = {
  light: '白昼模式',
  sepia: '暖纸护眼',
  dark: '暗室模式',
};

function formatSyncTime(ts: number | null): string {
  if (!ts) return '尚未同步';
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function LibraryPage() {
  const [books, setBooks] = useState<BookCatalogMeta[]>(() => getActiveBookMetas());
  const [cloudSnap, setCloudSnap] = useState<CloudSyncSnapshot>(() =>
    getCloudSyncSnapshot()
  );
  const [notesSheetOpen, setNotesSheetOpen] = useState(false);
  const [notesTab, setNotesTab] = useState<'highlights' | 'bookmarks'>('highlights');
  const [cloudSheetOpen, setCloudSheetOpen] = useState(false);
  const [cloudConfigOpen, setCloudConfigOpen] = useState(false);
  const [cfgOrigin, setCfgOrigin] = useState('');

  const [sharePayload, setSharePayload] = useState<ShareCardPayload | null>(null);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [progressMap, setProgressMap] = useState<Record<string, BookReadingProgress>>({});
  const [bookmarks, setBookmarks] = useState<ReadingBookmark[]>([]);
  const [highlights, setHighlights] = useState<ReadingHighlight[]>([]);

  useEffect(() => {
    const refreshStore = () => {
      setBooks(getActiveBookMetas());
      setCloudSnap(getCloudSyncSnapshot());
    };
    return subscribeBooksChange(refreshStore);
  }, []);

  useDidShow(() => {
    const prefs = loadPreferences();
    setTheme(prefs.theme);
    applyThemeNavigationBar(prefs.theme);
    setProgressMap(loadProgressMap());
    setBookmarks(loadBookmarks());
    setHighlights(loadHighlights());
    setBooks(getActiveBookMetas());
    setCloudSnap(getCloudSyncSnapshot());
  });

  const recentBookEntry = useMemo(() => {
    const slug = getMostRecentBookSlug(progressMap);
    if (!slug) return null;
    const meta = books.find((b) => b.slug === slug);
    const progress = progressMap[slug];
    if (!meta || !progress) return null;
    return { meta, progress };
  }, [books, progressMap]);

  const totalNotesCount = bookmarks.length + highlights.length;

  const handleOpenSearch = () => {
    Taro.navigateTo({ url: '/pages/search/index' });
  };

  const handleOpenCloudSheet = () => {
    setCfgOrigin(resolveRemoteApiOrigin());
    setCloudConfigOpen(false);
    setCloudSheetOpen(true);
  };

  const handleSyncCloudNow = async () => {
    if (cloudSnap.status === 'syncing') return;
    try {
      const res = await triggerCloudSync({ bustCache: true });
      Taro.showToast({
        title:
          res.downloadedBooks > 0
            ? `已更新 ${res.downloadedBooks} 部，共 ${res.totalBooks} 部书目`
            : `已是最新（共 ${res.totalBooks} 部书目）`,
        icon: 'none',
        duration: 2000,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '同步失败，请稍后重试';
      Taro.showToast({
        title: msg.slice(0, 42),
        icon: 'none',
        duration: 2400,
      });
    }
  };

  const handleSaveOriginAndSync = async () => {
    saveCustomApiOrigin(cfgOrigin);
    setCloudSnap(getCloudSyncSnapshot());
    await handleSyncCloudNow();
  };

  const handleResetOrigin = () => {
    clearCustomApiOrigin();
    const resolved = resolveRemoteApiOrigin();
    setCfgOrigin(resolved);
    setCloudSnap(getCloudSyncSnapshot());
    Taro.showToast({ title: '已恢复默认站点源', icon: 'none', duration: 1400 });
  };

  const handleClearCloudCache = () => {
    clearCloudBooks();
    Taro.showToast({ title: '已切回随包内置书库', icon: 'none', duration: 1400 });
  };

  const handleCycleTheme = () => {
    const prefs = loadPreferences();
    const idx = THEME_CYCLE.indexOf(theme);
    const nextTheme = THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
    setTheme(nextTheme);
    savePreferences({ ...prefs, theme: nextTheme });
    applyThemeNavigationBar(nextTheme);
    Taro.showToast({
      title: `已切换：${THEME_LABELS[nextTheme]}`,
      icon: 'none',
      duration: 1100,
    });
  };

  const handleOpenBook = (
    slug: string,
    options?: { sectionId?: string; resume?: boolean; blockIndex?: number }
  ) => {
    setNotesSheetOpen(false);
    const params: string[] = [`slug=${encodeURIComponent(slug)}`];
    if (options && options.sectionId) {
      params.push(`section=${encodeURIComponent(options.sectionId)}`);
    }
    if (options && options.resume) {
      params.push('resume=1');
    }
    if (options && typeof options.blockIndex === 'number') {
      params.push(`block=${options.blockIndex}`);
    }
    Taro.navigateTo({
      url: `/pages/reader/index?${params.join('&')}`,
    });
  };

  const handleDeleteHighlight = (id: string) => {
    const next = removeHighlightById(id);
    setHighlights(next);
    Taro.showToast({ title: '已移除划线', icon: 'none', duration: 1200 });
  };

  const handleOpenHighlightCard = (item: ReadingHighlight) => {
    setNotesSheetOpen(false);
    setSharePayload({
      kind: 'quote',
      bookTitle: item.bookTitle,
      author: item.author,
      sectionLabel: item.sectionLabel,
      quoteText: item.text,
    });
  };

  const themeClass =
    theme === 'dark' ? 'theme-dark' : theme === 'sepia' ? 'theme-sepia' : '';

  return (
    <View className={`swiss-root library-page ${themeClass}`}>
      {/* Clean Sticky Top Bar */}
      <View className='library-sticky-top'>
        <H5NavBar title='深度解读' showBrandMark />
        <View className='library-top-row'>
          <View
            className='search-trigger-btn'
            hoverClass='is-pressed'
            onClick={handleOpenSearch}
          >
            <SwissIcon name='search' size='md' />
            <Text className='search-trigger-text'>搜索书目、按主题筛选</Text>
            <View className='search-trigger-tag'>
              <SwissIcon name='layout-grid' size='xs' />
            </View>
          </View>

          <View
            className='top-icon-btn'
            hoverClass='is-pressed'
            onClick={handleOpenCloudSheet}
          >
            <SwissIcon name='cloud' size='md' />
            {cloudSnap.remoteBookCount > 0 ? (
              <View className='cloud-status-dot is-online' />
            ) : cloudSnap.status === 'error' ? (
              <View className='cloud-status-dot is-error' />
            ) : null}
          </View>

          <View
            className='top-icon-btn'
            hoverClass='is-pressed'
            onClick={() => {
              setNotesTab(highlights.length > 0 ? 'highlights' : 'bookmarks');
              setNotesSheetOpen(true);
            }}
          >
            <SwissIcon
              name={totalNotesCount > 0 ? 'bookmark-filled' : 'bookmark'}
              size='md'
            />
            {totalNotesCount > 0 ? (
              <View className='icon-badge'>
                <Text className='icon-badge-text font-index'>
                  {totalNotesCount > 99 ? '99' : totalNotesCount}
                </Text>
              </View>
            ) : null}
          </View>

          <View
            className='top-icon-btn'
            hoverClass='is-pressed'
            onClick={handleCycleTheme}
          >
            <SwissIcon name={theme === 'dark' ? 'sun' : 'moon'} size='md' />
          </View>
        </View>
      </View>

      {/* Main Library Content */}
      <View className='library-body safe-bottom'>
        {/* Hero Continue-Reading Card */}
        {recentBookEntry ? (
          <View
            className='resume-hero-card'
            hoverClass='is-pressed'
            onClick={() =>
              handleOpenBook(recentBookEntry.meta.slug, {
                sectionId: recentBookEntry.progress.sectionId,
                resume: true,
              })
            }
          >
            <View className='resume-hero-top'>
              <View className='resume-hero-badge'>
                <View className='resume-dot' />
                <Text className='resume-badge-text'>最近阅读</Text>
              </View>
              <Text className='resume-progress-meta font-index'>
                {recentBookEntry.progress.scrollPercent > 0
                  ? `本篇 ${recentBookEntry.progress.scrollPercent}%`
                  : `已读 ${recentBookEntry.progress.completedSections.length}/${recentBookEntry.meta.stats.articleCount} 篇`}
              </Text>
            </View>

            <View className='resume-hero-main'>
              <View className='resume-hero-info'>
                <Text className='resume-book-title'>
                  {recentBookEntry.meta.title}
                </Text>
                <Text className='resume-section-label'>
                  {recentBookEntry.progress.sectionLabel}
                </Text>
              </View>

              <View className='resume-cta-pill'>
                <Text className='resume-cta-text'>继续阅读</Text>
                <SwissIcon name='arrow-right' size='xs' />
              </View>
            </View>

            <View className='resume-bar-track'>
              <View
                className='resume-bar-fill'
                style={{
                  width: `${Math.max(
                    6,
                    recentBookEntry.progress.scrollPercent ||
                      Math.round(
                        (recentBookEntry.progress.completedSections.length /
                          Math.max(1, recentBookEntry.meta.stats.articleCount)) *
                          100
                      )
                  )}%`,
                }}
              />
            </View>
          </View>
        ) : null}

        {/* Catalog Section Kicker */}
        <View className='catalog-header'>
          <Text className='catalog-header-title font-index'>
            全部专栏 · {books.length} 部
            {cloudSnap.remoteBookCount > 0 ? ' · 已同步最新' : ''}
          </Text>
          <View
            className='catalog-filter-link'
            hoverClass='is-pressed'
            onClick={handleOpenSearch}
          >
            <Text className='catalog-filter-link-text'>分类与排序</Text>
            <SwissIcon name='chevron-right' size='xs' />
          </View>
        </View>

        {/* Book Dossier List */}
        <View className='book-list'>
          {books.map((book, idx) => {
            const catalogNumber = String(idx + 1).padStart(2, '0');
            const savedProgress = progressMap[book.slug];

            return (
              <View
                key={book.slug}
                className='book-card'
                hoverClass='is-pressed'
                onClick={() =>
                  handleOpenBook(book.slug, {
                    sectionId: savedProgress ? savedProgress.sectionId : undefined,
                    resume: Boolean(savedProgress),
                  })
                }
              >
                <View className='book-head'>
                  <View className='book-head-left'>
                    <View className='brand-dot' />
                    <Text className='book-num font-index'>{catalogNumber}</Text>
                    <Text className='book-cat'>{book.category}</Text>
                    <Text className='book-year font-index'>
                      {book.publicationYear}
                    </Text>
                  </View>
                  <View className='book-score-pill'>
                    <Text className='book-score-val font-index'>
                      {book.stats.overallScore.toFixed(1)}
                    </Text>
                    <Text className='book-score-max font-index'>/5</Text>
                  </View>
                </View>

                <View className='book-content'>
                  <Text className='book-title'>{book.title}</Text>
                  <Text className='book-meta font-index'>
                    {book.author} · {book.stats.articleCount} 篇 · 约{' '}
                    {book.stats.totalReadingMinutes} 分钟
                  </Text>

                  <View className='book-verdict-row'>
                    <Text className='book-verdict'>{book.oneLineVerdict}</Text>
                  </View>
                </View>

                <View className='book-foot'>
                  {savedProgress ? (
                    <>
                      <Text className='book-foot-left is-progress'>
                        上次读到：{savedProgress.sectionLabel}
                        {savedProgress.scrollPercent > 0
                          ? ` (${savedProgress.scrollPercent}%)`
                          : ''}
                      </Text>
                      <View className='book-foot-action is-accent'>
                        <Text className='book-foot-action-text'>续读</Text>
                        <SwissIcon name='chevron-right' size='xs' />
                      </View>
                    </>
                  ) : (
                    <>
                      <Text className='book-foot-left'>
                        30 秒决策卡 + {book.stats.articleCount} 篇深度连载
                      </Text>
                      <View className='book-foot-action'>
                        <Text className='book-foot-action-text'>阅读</Text>
                        <SwissIcon name='chevron-right' size='xs' />
                      </View>
                    </>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Bottom Sheet: Cloud Book Sync (Web APP Static JSON API) */}
      {cloudSheetOpen ? (
        <View className='sheet-overlay' catchMove>
          <View
            className='sheet-backdrop'
            onClick={() => setCloudSheetOpen(false)}
          />
          <View className='sheet-panel'>
            <View className='sheet-grabber-wrap'>
              <View className='sheet-grabber' />
            </View>
            <View className='sheet-head'>
              <View className='sheet-title-wrap'>
                <Text className='sheet-title'>云端书库同步</Text>
                <Text className='sheet-subtitle font-index'>
                  直连 Web 站静态数据接口 · 按哈希增量更新
                </Text>
              </View>
              <View
                className='sheet-close'
                hoverClass='is-pressed'
                onClick={() => setCloudSheetOpen(false)}
              >
                <SwissIcon name='x' size='md' />
              </View>
            </View>

            <ScrollView scrollY className='bookmarks-scroll'>
              <View className='cloud-sheet-body safe-bottom'>
                <View className='cloud-status-card'>
                  <View className='cloud-stat-row'>
                    <Text className='cloud-stat-label'>当前书目状态</Text>
                    <Text className='cloud-stat-val font-index'>
                      {cloudSnap.remoteBookCount > 0
                        ? `已同步 ${cloudSnap.remoteBookCount} 部（支持离线阅读）`
                        : `随包内置 ${cloudSnap.totalBookCount} 部`}
                    </Text>
                  </View>
                  <View className='cloud-stat-row'>
                    <Text className='cloud-stat-label'>最近同步时间</Text>
                    <Text className='cloud-stat-val font-index'>
                      {formatSyncTime(cloudSnap.syncedAt)}
                    </Text>
                  </View>
                  <View className='cloud-stat-row'>
                    <Text className='cloud-stat-label'>数据源站点</Text>
                    <Text className='cloud-stat-val font-index'>
                      {cloudSnap.sourceOrigin.replace(/^https?:\/\//, '')}
                    </Text>
                  </View>
                  {cloudSnap.lastError ? (
                    <View className='cloud-error-box'>
                      <Text className='cloud-error-text'>
                        上次检查提示：{cloudSnap.lastError}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View className='cloud-actions-row'>
                  <View
                    className={`cloud-primary-btn ${cloudSnap.status === 'syncing' ? 'is-busy' : ''}`}
                    hoverClass='is-pressed'
                    onClick={handleSyncCloudNow}
                  >
                    <SwissIcon name='refresh' size='sm' />
                    <Text className='cloud-primary-btn-text'>
                      {cloudSnap.status === 'syncing' ? '检查更新中...' : '立即检查更新'}
                    </Text>
                  </View>

                  {cloudSnap.remoteBookCount > 0 ? (
                    <View
                      className='cloud-secondary-btn'
                      hoverClass='is-pressed'
                      onClick={handleClearCloudCache}
                    >
                      <Text className='cloud-secondary-btn-text'>清除缓存</Text>
                    </View>
                  ) : null}
                </View>

                <View
                  className='cloud-config-toggle'
                  hoverClass='is-pressed'
                  onClick={() => setCloudConfigOpen((prev) => !prev)}
                >
                  <Text className='cloud-config-toggle-text'>
                    自定义数据源站点（可选）
                  </Text>
                  <SwissIcon
                    name={cloudConfigOpen ? 'chevron-up' : 'chevron-down'}
                    size='xs'
                  />
                </View>

                {cloudConfigOpen ? (
                  <View className='cloud-config-form'>
                    <Text className='cloud-form-hint'>
                      默认直接拉取 {DEFAULT_REMOTE_API_ORIGIN}/api/catalog.json；仅当切换镜像域名或测试环境时才需修改。
                    </Text>

                    <View className='cloud-field'>
                      <Text className='cloud-field-label font-index'>Web 站点域名</Text>
                      <Input
                        className='cloud-field-input font-index'
                        value={cfgOrigin}
                        onInput={(e) => setCfgOrigin(e.detail.value)}
                        placeholder={DEFAULT_REMOTE_API_ORIGIN}
                      />
                    </View>

                    <View className='cloud-form-actions'>
                      <View
                        className='cloud-secondary-btn'
                        hoverClass='is-pressed'
                        onClick={handleResetOrigin}
                      >
                        <Text className='cloud-secondary-btn-text'>恢复默认</Text>
                      </View>
                      <View
                        className='cloud-primary-btn'
                        hoverClass='is-pressed'
                        onClick={handleSaveOriginAndSync}
                      >
                        <Text className='cloud-primary-btn-text'>保存并同步</Text>
                      </View>
                    </View>
                  </View>
                ) : null}
              </View>
            </ScrollView>
          </View>
        </View>
      ) : null}

      {/* Bottom Sheet: My Notes (Highlights + Bookmarks) */}
      {notesSheetOpen ? (
        <View className='sheet-overlay' catchMove>
          <View
            className='sheet-backdrop'
            onClick={() => setNotesSheetOpen(false)}
          />
          <View className='sheet-panel'>
            <View className='sheet-grabber-wrap'>
              <View className='sheet-grabber' />
            </View>
            <View className='sheet-head'>
              <View className='sheet-title-wrap'>
                <Text className='sheet-title'>我的阅读笔记</Text>
                <Text className='sheet-subtitle font-index'>
                  {highlights.length} 条划线 · {bookmarks.length} 篇收藏
                </Text>
              </View>
              <View
                className='sheet-close'
                hoverClass='is-pressed'
                onClick={() => setNotesSheetOpen(false)}
              >
                <SwissIcon name='x' size='md' />
              </View>
            </View>

            <View className='notes-tabs'>
              <View
                className={`notes-tab ${notesTab === 'highlights' ? 'is-active' : ''}`}
                hoverClass='is-pressed'
                onClick={() => setNotesTab('highlights')}
              >
                <SwissIcon name='highlighter' size='sm' />
                <Text className='notes-tab-text font-index'>
                  划线摘录 ({highlights.length})
                </Text>
              </View>
              <View
                className={`notes-tab ${notesTab === 'bookmarks' ? 'is-active' : ''}`}
                hoverClass='is-pressed'
                onClick={() => setNotesTab('bookmarks')}
              >
                <SwissIcon name='bookmark' size='sm' />
                <Text className='notes-tab-text font-index'>
                  收藏篇目 ({bookmarks.length})
                </Text>
              </View>
            </View>

            <ScrollView scrollY className='bookmarks-scroll'>
              <View className='bookmarks-sheet-body safe-bottom'>
                {notesTab === 'highlights' ? (
                  highlights.length === 0 ? (
                    <View className='bookmarks-empty'>
                      <SwissIcon name='highlighter' size='lg' />
                      <Text className='bookmarks-empty-title'>暂无划线摘录</Text>
                      <Text className='bookmarks-empty-desc'>
                        在连载正文中轻点任意段落，即可一键划线高亮并制作金句卡片。
                      </Text>
                    </View>
                  ) : (
                    <View className='highlight-list'>
                      {highlights.map((item) => (
                        <View key={item.id} className='highlight-card'>
                          <View
                            className='highlight-card-body'
                            hoverClass='is-pressed'
                            onClick={() =>
                              handleOpenBook(item.slug, {
                                sectionId: item.sectionId,
                                blockIndex: item.blockIndex,
                              })
                            }
                          >
                            <Text className='highlight-card-quote'>
                              {stripInlineMarkdown(item.text)}
                            </Text>
                            <Text className='highlight-card-meta font-index'>
                              {item.bookTitle} · {item.sectionLabel}
                            </Text>
                          </View>

                          <View className='highlight-card-actions'>
                            <View
                              className='highlight-action-btn'
                              hoverClass='is-pressed'
                              onClick={() => handleOpenHighlightCard(item)}
                            >
                              <SwissIcon name='image' size='sm' />
                              <Text className='highlight-action-text'>制卡分享</Text>
                            </View>
                            <View
                              className='highlight-action-btn is-muted'
                              hoverClass='is-pressed'
                              onClick={() => handleDeleteHighlight(item.id)}
                            >
                              <SwissIcon name='trash' size='sm' />
                              <Text className='highlight-action-text'>删除</Text>
                            </View>
                          </View>
                        </View>
                      ))}
                    </View>
                  )
                ) : bookmarks.length === 0 ? (
                  <View className='bookmarks-empty'>
                    <SwissIcon name='bookmark' size='lg' />
                    <Text className='bookmarks-empty-title'>暂无收藏篇目</Text>
                    <Text className='bookmarks-empty-desc'>
                      在阅读页右侧工具组轻点「收藏」，即可随时从这里直达回看。
                    </Text>
                  </View>
                ) : (
                  <View className='bookmark-list'>
                    {bookmarks.map((item) => (
                      <View
                        key={`${item.slug}-${item.sectionId}`}
                        className='bookmark-row'
                        hoverClass='is-pressed'
                        onClick={() =>
                          handleOpenBook(item.slug, { sectionId: item.sectionId })
                        }
                      >
                        <View className='bookmark-row-info'>
                          <Text className='bookmark-row-book'>
                            {item.bookTitle}
                          </Text>
                          <Text className='bookmark-row-section'>
                            {item.sectionLabel}
                          </Text>
                        </View>
                        <View className='bookmark-row-arrow'>
                          <SwissIcon name='chevron-right' size='sm' />
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      ) : null}

      {/* Share Quote Poster Sheet */}
      <ShareCardSheet
        visible={Boolean(sharePayload)}
        payload={sharePayload}
        defaultDark={theme === 'dark'}
        onClose={() => setSharePayload(null)}
      />
    </View>
  );
}
