import Taro from '@tarojs/taro';

export type ThemeMode = 'light' | 'sepia' | 'dark';
export type MiniFontScale = 'standard' | 'comfortable' | 'large';

export interface ReaderPreferences {
  theme: ThemeMode;
  fontScale: MiniFontScale;
  highlightTipDismissed?: boolean;
}

export interface BookReadingProgress {
  sectionId: string;
  sectionLabel: string;
  scrollTop: number;
  scrollPercent: number;
  completedSections: string[];
  updatedAt: number;
}

export interface ReadingBookmark {
  slug: string;
  sectionId: string;
  bookTitle: string;
  sectionLabel: string;
  savedAt: number;
}

export interface ReadingHighlight {
  id: string;
  slug: string;
  bookTitle: string;
  author: string;
  sectionId: string;
  sectionLabel: string;
  blockIndex: number;
  text: string;
  createdAt: number;
}

const PREFS_KEY = 'deepread_prefs_v1';
const PROGRESS_KEY = 'deepread_progress_v1';
const BOOKMARKS_KEY = 'deepread_bookmarks_v1';
const HIGHLIGHTS_KEY = 'deepread_highlights_v1';
const SEARCH_HISTORY_KEY = 'deepread_search_history_v1';

const DEFAULT_PREFS: ReaderPreferences = {
  theme: 'light',
  fontScale: 'standard',
  highlightTipDismissed: false,
};

export function loadPreferences(): ReaderPreferences {
  try {
    const raw = Taro.getStorageSync(PREFS_KEY);
    if (raw && typeof raw === 'object') {
      const theme: ThemeMode =
        raw.theme === 'dark'
          ? 'dark'
          : raw.theme === 'sepia'
            ? 'sepia'
            : 'light';
      const fontScale: MiniFontScale =
        raw.fontScale === 'large'
          ? 'large'
          : raw.fontScale === 'comfortable'
            ? 'comfortable'
            : 'standard';
      return {
        theme,
        fontScale,
        highlightTipDismissed: Boolean(raw.highlightTipDismissed),
      };
    }
  } catch {
    // Fallback to defaults
  }
  return DEFAULT_PREFS;
}

export function savePreferences(prefs: ReaderPreferences): void {
  try {
    Taro.setStorageSync(PREFS_KEY, prefs);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadProgressMap(): Record<string, BookReadingProgress> {
  try {
    const raw = Taro.getStorageSync(PROGRESS_KEY);
    if (raw && typeof raw === 'object') {
      const normalized: Record<string, BookReadingProgress> = {};
      Object.keys(raw).forEach((slug) => {
        const entry = raw[slug];
        if (entry && typeof entry === 'object' && typeof entry.sectionId === 'string') {
          normalized[slug] = {
            sectionId: entry.sectionId,
            sectionLabel: String(entry.sectionLabel || '阅读决策卡'),
            scrollTop: typeof entry.scrollTop === 'number' ? entry.scrollTop : 0,
            scrollPercent:
              typeof entry.scrollPercent === 'number' ? entry.scrollPercent : 0,
            completedSections: Array.isArray(entry.completedSections)
              ? entry.completedSections
              : [],
            updatedAt: typeof entry.updatedAt === 'number' ? entry.updatedAt : 0,
          };
        }
      });
      return normalized;
    }
  } catch {
    // Ignore
  }
  return {};
}

export function saveBookProgress(
  slug: string,
  sectionId: string,
  sectionLabel: string,
  options?: {
    scrollTop?: number;
    scrollPercent?: number;
    markCompleted?: boolean;
  }
): Record<string, BookReadingProgress> {
  const current = loadProgressMap();
  const prev = current[slug];
  const prevCompleted = prev ? prev.completedSections : [];
  const shouldComplete =
    Boolean(options && options.markCompleted) ||
    (typeof options?.scrollPercent === 'number' && options.scrollPercent >= 88);

  const completedSections =
    shouldComplete && !prevCompleted.includes(sectionId)
      ? [...prevCompleted, sectionId]
      : prevCompleted;

  const sameSection = prev && prev.sectionId === sectionId;
  const nextScrollTop =
    typeof options?.scrollTop === 'number'
      ? Math.max(0, Math.round(options.scrollTop))
      : sameSection
        ? prev.scrollTop
        : 0;
  const nextScrollPercent =
    typeof options?.scrollPercent === 'number'
      ? Math.min(100, Math.max(0, Math.round(options.scrollPercent)))
      : sameSection
        ? prev.scrollPercent
        : 0;

  const next: Record<string, BookReadingProgress> = {
    ...current,
    [slug]: {
      sectionId,
      sectionLabel,
      scrollTop: nextScrollTop,
      scrollPercent: nextScrollPercent,
      completedSections,
      updatedAt: Date.now(),
    },
  };

  try {
    Taro.setStorageSync(PROGRESS_KEY, next);
  } catch {
    // Ignore
  }
  return next;
}

export function getMostRecentBookSlug(
  progressMap: Record<string, BookReadingProgress>
): string | null {
  let latestSlug: string | null = null;
  let latestTime = -1;
  Object.keys(progressMap).forEach((slug) => {
    const item = progressMap[slug];
    if (item && item.updatedAt > latestTime) {
      latestTime = item.updatedAt;
      latestSlug = slug;
    }
  });
  return latestSlug;
}

export function loadBookmarks(): ReadingBookmark[] {
  try {
    const raw = Taro.getStorageSync(BOOKMARKS_KEY);
    if (Array.isArray(raw)) {
      return raw as ReadingBookmark[];
    }
  } catch {
    // Ignore
  }
  return [];
}

export function toggleBookmark(item: Omit<ReadingBookmark, 'savedAt'>): {
  bookmarks: ReadingBookmark[];
  isBookmarked: boolean;
} {
  const current = loadBookmarks();
  const exists = current.some(
    (b) => b.slug === item.slug && b.sectionId === item.sectionId
  );

  const next = exists
    ? current.filter((b) => !(b.slug === item.slug && b.sectionId === item.sectionId))
    : [{ ...item, savedAt: Date.now() }, ...current];

  try {
    Taro.setStorageSync(BOOKMARKS_KEY, next);
  } catch {
    // Ignore
  }

  return {
    bookmarks: next,
    isBookmarked: !exists,
  };
}

export function buildHighlightId(
  slug: string,
  sectionId: string,
  blockIndex: number
): string {
  return `${slug}::${sectionId}::${blockIndex}`;
}

export function loadHighlights(): ReadingHighlight[] {
  try {
    const raw = Taro.getStorageSync(HIGHLIGHTS_KEY);
    if (Array.isArray(raw)) {
      return raw as ReadingHighlight[];
    }
  } catch {
    // Ignore
  }
  return [];
}

export function toggleHighlight(
  item: Omit<ReadingHighlight, 'id' | 'createdAt'>
): {
  highlights: ReadingHighlight[];
  isHighlighted: boolean;
} {
  const id = buildHighlightId(item.slug, item.sectionId, item.blockIndex);
  const current = loadHighlights();
  const exists = current.some((h) => h.id === id);

  const next = exists
    ? current.filter((h) => h.id !== id)
    : [{ ...item, id, createdAt: Date.now() }, ...current];

  try {
    Taro.setStorageSync(HIGHLIGHTS_KEY, next);
  } catch {
    // Ignore
  }

  return {
    highlights: next,
    isHighlighted: !exists,
  };
}

export function removeHighlightById(id: string): ReadingHighlight[] {
  const current = loadHighlights();
  const next = current.filter((h) => h.id !== id);
  try {
    Taro.setStorageSync(HIGHLIGHTS_KEY, next);
  } catch {
    // Ignore
  }
  return next;
}

export function loadSearchHistory(): string[] {
  try {
    const raw = Taro.getStorageSync(SEARCH_HISTORY_KEY);
    if (Array.isArray(raw)) {
      return raw.filter((item) => typeof item === 'string' && item.trim().length > 0);
    }
  } catch {
    // Ignore
  }
  return [];
}

export function saveSearchKeyword(keyword: string): string[] {
  const clean = keyword.trim();
  if (!clean) return loadSearchHistory();
  const current = loadSearchHistory();
  const next = [clean, ...current.filter((item) => item !== clean)].slice(0, 8);
  try {
    Taro.setStorageSync(SEARCH_HISTORY_KEY, next);
  } catch {
    // Ignore
  }
  return next;
}

export function clearSearchHistory(): void {
  try {
    Taro.setStorageSync(SEARCH_HISTORY_KEY, []);
  } catch {
    // Ignore
  }
}

export function applyThemeNavigationBar(theme: ThemeMode): void {
  const isDark = theme === 'dark';
  const bg =
    theme === 'dark' ? '#0B0B0B' : theme === 'sepia' ? '#F3ECE0' : '#F4F4F0';
  try {
    Taro.setNavigationBarColor({
      frontColor: isDark ? '#ffffff' : '#000000',
      backgroundColor: bg,
      animation: {
        duration: 150,
        timingFunc: 'easeIn',
      },
    });
  } catch {
    // Ignore if unsupported
  }
}
