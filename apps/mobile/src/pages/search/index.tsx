import { useEffect, useMemo, useState } from 'react';
import Taro, { useDidShow } from '@tarojs/taro';
import { Input, Text, View } from '@tarojs/components';
import { H5NavBar } from '../../components/H5NavBar';
import { SwissIcon } from '../../components/SwissIcon';
import {
  filterBooks,
  getActiveBookMetas,
  subscribeBooksChange,
  type BookCatalogMeta,
} from '../../data/books';
import {
  getCategorySummaries,
  sortBooks,
  type BookSortMode,
} from '../../utils/catalog';
import {
  applyThemeNavigationBar,
  clearSearchHistory,
  loadPreferences,
  loadProgressMap,
  loadSearchHistory,
  saveSearchKeyword,
  type BookReadingProgress,
  type ThemeMode,
} from '../../utils/storage';
import './index.scss';

const SORT_OPTIONS: Array<{ mode: BookSortMode; label: string }> = [
  { mode: 'default', label: '默认目录' },
  { mode: 'score_desc', label: '评分最高' },
  { mode: 'duration_asc', label: '阅读最快' },
];

export default function SearchPage() {
  const [books, setBooks] = useState<BookCatalogMeta[]>(() => getActiveBookMetas());
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sortMode, setSortMode] = useState<BookSortMode>('default');
  const [history, setHistory] = useState<string[]>([]);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [progressMap, setProgressMap] = useState<Record<string, BookReadingProgress>>({});

  useEffect(() => {
    return subscribeBooksChange(() => {
      setBooks(getActiveBookMetas());
    });
  }, []);

  useDidShow(() => {
    const prefs = loadPreferences();
    setTheme(prefs.theme);
    applyThemeNavigationBar(prefs.theme);
    setHistory(loadSearchHistory());
    setProgressMap(loadProgressMap());
    setBooks(getActiveBookMetas());
  });

  const categorySummaries = useMemo(() => getCategorySummaries(books), [books]);

  const results = useMemo(() => {
    const matched = filterBooks(books, { query, category });
    return sortBooks(matched, sortMode);
  }, [books, query, category, sortMode]);

  const hasFilters =
    query.trim().length > 0 || category !== 'all' || sortMode !== 'default';

  const handleConfirmSearch = () => {
    if (query.trim()) {
      setHistory(saveSearchKeyword(query));
    }
  };

  const handleOpenBook = (slug: string) => {
    if (query.trim()) {
      setHistory(saveSearchKeyword(query));
    }
    const saved = progressMap[slug];
    const params: string[] = [`slug=${encodeURIComponent(slug)}`];
    if (saved) {
      params.push(`section=${encodeURIComponent(saved.sectionId)}`);
      params.push('resume=1');
    }
    Taro.navigateTo({
      url: `/pages/reader/index?${params.join('&')}`,
    });
  };

  const handleResetAll = () => {
    setQuery('');
    setCategory('all');
    setSortMode('default');
  };

  const handleClearHistory = () => {
    clearSearchHistory();
    setHistory([]);
  };

  const themeClass =
    theme === 'dark' ? 'theme-dark' : theme === 'sepia' ? 'theme-sepia' : '';

  return (
    <View className={`swiss-root search-page ${themeClass}`}>
      {/* Sticky Generous Search Input Bar */}
      <View className='search-sticky-bar'>
        <H5NavBar title='搜索与筛选' showBack />
        <View className='search-input-box'>
          <View className='search-input-icon'>
            <SwissIcon name='search' size='md' />
          </View>
          <Input
            className='search-input-field'
            value={query}
            onInput={(e) => setQuery(e.detail.value)}
            onConfirm={handleConfirmSearch}
            placeholder='输入书名、作者、关键词...'
            placeholderClass='search-input-placeholder'
            confirmType='search'
          />
          {query.length > 0 ? (
            <View
              className='search-clear-btn'
              hoverClass='is-pressed'
              onClick={() => setQuery('')}
            >
              <SwissIcon name='x' size='sm' />
            </View>
          ) : null}
        </View>
      </View>

      <View className='search-body safe-bottom'>
        {/* Recent Search History */}
        {history.length > 0 ? (
          <View className='search-section'>
            <View className='section-head'>
              <Text className='section-title'>最近搜索</Text>
              <View
                className='section-action'
                hoverClass='is-pressed'
                onClick={handleClearHistory}
              >
                <SwissIcon name='trash' size='xs' />
                <Text className='section-action-text'>清空</Text>
              </View>
            </View>
            <View className='history-chips'>
              {history.map((kw) => (
                <View
                  key={kw}
                  className='history-chip'
                  hoverClass='is-pressed'
                  onClick={() => setQuery(kw)}
                >
                  <Text className='history-chip-text'>{kw}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Theme Categories Multi-Column Grid */}
        <View className='search-section'>
          <View className='section-head'>
            <Text className='section-title'>主题分类</Text>
            {hasFilters ? (
              <View
                className='section-action is-accent'
                hoverClass='is-pressed'
                onClick={handleResetAll}
              >
                <SwissIcon name='rotate-ccw' size='xs' />
                <Text className='section-action-text'>重置全部</Text>
              </View>
            ) : null}
          </View>

          <View className='cat-grid'>
            <View
              className={`cat-card ${category === 'all' ? 'is-active' : ''}`}
              hoverClass='is-pressed'
              onClick={() => setCategory('all')}
            >
              <Text className='cat-card-name'>全部书目</Text>
              <Text className='cat-card-count font-index'>{books.length}</Text>
            </View>
            {categorySummaries.map((item) => {
              const active = category === item.name;
              return (
                <View
                  key={item.name}
                  className={`cat-card ${active ? 'is-active' : ''}`}
                  hoverClass='is-pressed'
                  onClick={() => setCategory(item.name)}
                >
                  <Text className='cat-card-name'>{item.name}</Text>
                  <Text className='cat-card-count font-index'>{item.count}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Sort Mode Segmented Control */}
        <View className='search-section'>
          <View className='section-head'>
            <Text className='section-title'>排序方式</Text>
          </View>
          <View className='sort-bar'>
            {SORT_OPTIONS.map((opt) => {
              const active = sortMode === opt.mode;
              return (
                <View
                  key={opt.mode}
                  className={`sort-btn ${active ? 'is-active' : ''}`}
                  hoverClass='is-pressed'
                  onClick={() => setSortMode(opt.mode)}
                >
                  <Text className='sort-btn-text'>{opt.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Live Filtered Results */}
        <View className='search-section'>
          <View className='section-head'>
            <Text className='section-title font-index'>
              匹配结果（{results.length} 部）
            </Text>
          </View>

          {results.length === 0 ? (
            <View className='search-empty'>
              <Text className='search-empty-title'>没有找到符合条件的书目</Text>
              <View
                className='search-empty-btn'
                hoverClass='is-pressed'
                onClick={handleResetAll}
              >
                <SwissIcon name='rotate-ccw' size='sm' />
                <Text className='search-empty-btn-text'>清空条件重新筛选</Text>
              </View>
            </View>
          ) : (
            <View className='result-list'>
              {results.map((book) => {
                const saved = progressMap[book.slug];
                return (
                  <View
                    key={book.slug}
                    className='result-card'
                    hoverClass='is-pressed'
                    onClick={() => handleOpenBook(book.slug)}
                  >
                    <View className='result-card-top'>
                      <View className='result-meta-left'>
                        <Text className='result-cat'>{book.category}</Text>
                        <Text className='result-author font-index'>
                          {book.author} · 约 {book.stats.totalReadingMinutes} 分钟
                        </Text>
                      </View>
                      <View className='result-score'>
                        <Text className='result-score-num font-index'>
                          {book.stats.overallScore.toFixed(1)}
                        </Text>
                      </View>
                    </View>

                    <Text className='result-title'>{book.title}</Text>
                    <Text className='result-verdict'>{book.oneLineVerdict}</Text>

                    <View className='result-foot'>
                      <Text className='result-foot-hint'>
                        {saved
                          ? `上次读到：${saved.sectionLabel}`
                          : `30 秒决策卡 + ${book.stats.articleCount} 篇连载`}
                      </Text>
                      <View className='result-foot-go'>
                        <Text className='result-foot-go-text'>
                          {saved ? '续读' : '阅读'}
                        </Text>
                        <SwissIcon name='chevron-right' size='xs' />
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
