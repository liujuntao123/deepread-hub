import { BOOKS_CATALOG, DEFAULT_BOOK_SLUG } from '@content/reading/registry';
import { filterBooks, getBookBySlug, getBookCategories } from '@content/reading/filters';
import type { BookCatalogMeta, BookEntry, BookReadingDataset } from '@content/reading/types';
import { isCapacitorNative } from '../utils/http';
import {
  clearRemoteBooksCache,
  loadRemoteBooksCache,
  mergeCatalogBooks,
  resolveRemoteApiOrigin,
  syncBooksFromWebApi,
  type RemoteSyncResult,
} from '../utils/remoteSync';

export { BOOKS_CATALOG, DEFAULT_BOOK_SLUG, filterBooks, getBookCategories };
export type { BookCatalogMeta, BookEntry, BookReadingDataset };

export interface CloudSyncSnapshot {
  status: 'idle' | 'syncing' | 'synced' | 'error';
  syncedAt: number | null;
  remoteBookCount: number;
  totalBookCount: number;
  sourceOrigin: string;
  isNative: boolean;
  lastError: string | null;
}

type BooksListener = () => void;

const listeners = new Set<BooksListener>();

let cachedRemote = loadRemoteBooksCache();
let activeBooks: BookEntry[] = mergeCatalogBooks(
  BOOKS_CATALOG,
  cachedRemote?.books || []
);
let syncStatus: CloudSyncSnapshot['status'] = cachedRemote ? 'synced' : 'idle';
let lastSyncError: string | null = null;
let inflightSync: Promise<RemoteSyncResult> | null = null;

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
  return {
    status: syncStatus,
    syncedAt: cachedRemote?.syncedAt ?? null,
    remoteBookCount: cachedRemote?.books.length ?? 0,
    totalBookCount: activeBooks.length,
    sourceOrigin: resolveRemoteApiOrigin(),
    isNative: isCapacitorNative(),
    lastError: lastSyncError,
  };
}

export async function triggerCloudSync(options?: {
  origin?: string;
  silent?: boolean;
  bustCache?: boolean;
}): Promise<RemoteSyncResult> {
  if (inflightSync) return inflightSync;

  syncStatus = 'syncing';
  lastSyncError = null;
  notifyListeners();

  inflightSync = syncBooksFromWebApi({
    bundledBooks: BOOKS_CATALOG,
    origin: options?.origin,
    previousCache: cachedRemote,
    persist: true,
    bustCache: options?.bustCache ?? !options?.silent,
  })
    .then((result) => {
      cachedRemote = {
        books: result.books,
        hashesBySlug: result.hashesBySlug,
        catalogHash: result.catalogHash,
        syncedAt: result.syncedAt,
        sourceOrigin: result.sourceOrigin,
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
        books: cachedRemote?.books || [],
        hashesBySlug: cachedRemote?.hashesBySlug || {},
        catalogHash: cachedRemote?.catalogHash || '',
        totalBooks: activeBooks.length,
        downloadedBooks: 0,
        syncedAt: cachedRemote?.syncedAt || 0,
        sourceOrigin: resolveRemoteApiOrigin(options?.origin),
      };
    })
    .finally(() => {
      inflightSync = null;
    });

  return inflightSync;
}

export function clearCloudBooks(): void {
  clearRemoteBooksCache();
  cachedRemote = null;
  activeBooks = BOOKS_CATALOG;
  syncStatus = 'idle';
  lastSyncError = null;
  notifyListeners();
}

/**
 * Automatically checks the Web APP static JSON API silently on app launch
 * so newly published books appear without reinstalling the APK.
 */
export function maybeAutoSyncCloudBooks(): void {
  if (!isCapacitorNative()) return;
  triggerCloudSync({ silent: true, bustCache: false }).catch(() => {});
}
