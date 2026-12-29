import { BOOKS_CATALOG, DEFAULT_BOOK_SLUG } from '@content/reading/registry';
import { filterBooks, getBookBySlug, getBookCategories } from '@content/reading/filters';
import type { BookCatalogMeta, BookEntry, BookReadingDataset } from '@content/reading/types';
import {
  clearCloudBooksCache,
  isFeishuReaderConfigured,
  loadCloudBooksCache,
  mergeCatalogBooks,
  resolveFeishuReaderConfig,
  syncBooksFromFeishu,
  type FeishuReaderConfig,
  type FeishuSyncResult,
} from '../utils/feishuCloud';
import { isCapacitorNative } from '../utils/platform';

export { BOOKS_CATALOG, DEFAULT_BOOK_SLUG, filterBooks, getBookCategories };
export type { BookCatalogMeta, BookEntry, BookReadingDataset };

export interface CloudSyncSnapshot {
  status: 'idle' | 'syncing' | 'synced' | 'error';
  syncedAt: number | null;
  cloudBookCount: number;
  totalBookCount: number;
  configured: boolean;
  isNative: boolean;
  lastError: string | null;
}

type BooksListener = () => void;

const listeners = new Set<BooksListener>();

let cachedCloud = loadCloudBooksCache();
let activeBooks: BookEntry[] = mergeCatalogBooks(
  BOOKS_CATALOG,
  cachedCloud?.books || []
);
let syncStatus: CloudSyncSnapshot['status'] = cachedCloud ? 'synced' : 'idle';
let lastSyncError: string | null = null;
let inflightSync: Promise<FeishuSyncResult> | null = null;

function notifyListeners(): void {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // Isolate listener errors
    }
  });
}

function toMeta(entry: BookEntry): BookCatalogMeta {
  const { dataset: _dataset, ...meta } = entry;
  return meta;
}

export function getActiveBooks(): BookEntry[] {
  return activeBooks;
}

export function getActiveBookMetas(): BookCatalogMeta[] {
  return activeBooks.map(toMeta);
}

export function getBookEntryBySlug(slug: string | null | undefined): BookEntry {
  const matched = getBookBySlug(activeBooks, slug);
  return matched || activeBooks[0];
}

export function getCatalogNumber(slug: string): string {
  const index = activeBooks.findIndex((item) => item.slug === slug);
  return String(Math.max(0, index) + 1).padStart(2, '0');
}

export function subscribeBooksChange(listener: BooksListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCloudSyncSnapshot(): CloudSyncSnapshot {
  const cfg = resolveFeishuReaderConfig();
  return {
    status: syncStatus,
    syncedAt: cachedCloud?.syncedAt ?? null,
    cloudBookCount: cachedCloud?.books.length ?? 0,
    totalBookCount: activeBooks.length,
    configured: isFeishuReaderConfigured(cfg),
    isNative: isCapacitorNative(),
    lastError: lastSyncError,
  };
}

export async function triggerCloudSync(options?: {
  config?: Partial<FeishuReaderConfig>;
  silent?: boolean;
}): Promise<FeishuSyncResult> {
  if (inflightSync) return inflightSync;

  syncStatus = 'syncing';
  lastSyncError = null;
  notifyListeners();

  inflightSync = syncBooksFromFeishu({
    config: options?.config,
    previousCache: cachedCloud,
    persist: true,
  })
    .then((result) => {
      cachedCloud = {
        books: result.books,
        hashesBySlug: result.hashesBySlug,
        syncedAt: result.syncedAt,
      };
      activeBooks = mergeCatalogBooks(BOOKS_CATALOG, result.books);
      syncStatus = 'synced';
      lastSyncError = null;
      notifyListeners();
      return result;
    })
    .catch((err) => {
      syncStatus = 'error';
      lastSyncError = err instanceof Error ? err.message : String(err);
      notifyListeners();
      if (!options?.silent) {
        throw err;
      }
      return {
        books: cachedCloud?.books || [],
        hashesBySlug: cachedCloud?.hashesBySlug || {},
        totalBooks: activeBooks.length,
        updatedBooks: 0,
        syncedAt: cachedCloud?.syncedAt || 0,
        fetchedArticlesTable: false,
      };
    })
    .finally(() => {
      inflightSync = null;
    });

  return inflightSync;
}

export function clearCloudBooks(): void {
  clearCloudBooksCache();
  cachedCloud = null;
  activeBooks = BOOKS_CATALOG;
  syncStatus = 'idle';
  lastSyncError = null;
  notifyListeners();
}

/**
 * Automatically triggers a silent background Feishu Bitable sync on Android APK cold start
 * when read-only credentials are configured. Safe no-op on mobile Web browsers (CORS) or
 * when offline.
 */
export function maybeAutoSyncCloudBooks(): void {
  if (!isCapacitorNative()) return;
  const cfg = resolveFeishuReaderConfig();
  if (!isFeishuReaderConfigured(cfg)) return;
  triggerCloudSync({ silent: true }).catch(() => {});
}
