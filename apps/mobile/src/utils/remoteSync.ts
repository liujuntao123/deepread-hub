import { computeBookContentHash } from '@content/reading/hash';
import type { BookCatalogMeta, BookEntry } from '@content/reading/types';
import {
  isCapacitorNative,
  nativeHttpJson,
  type NativeHttpRequestOptions,
  type NativeHttpResponse,
} from './http';

export const DEFAULT_REMOTE_API_ORIGIN = 'https://deepread-hub.aizhi.site';

export interface StaticCatalogBookItem extends BookCatalogMeta {
  contentHash: string;
  bookUrl: string;
}

export interface StaticCatalogResponse {
  schemaVersion: number;
  catalogHash: string;
  generatedAt: string;
  books: StaticCatalogBookItem[];
}

export interface StaticBookDetailResponse {
  schemaVersion: number;
  slug: string;
  contentHash: string;
  book: BookEntry;
}

export interface RemoteBooksCache {
  books: BookEntry[];
  hashesBySlug: Record<string, string>;
  catalogHash: string;
  syncedAt: number;
  sourceOrigin: string;
}

export interface RemoteSyncResult {
  books: BookEntry[];
  hashesBySlug: Record<string, string>;
  catalogHash: string;
  totalBooks: number;
  downloadedBooks: number;
  syncedAt: number;
  sourceOrigin: string;
}

export type HttpJsonTransport = <T = unknown>(
  options: NativeHttpRequestOptions
) => Promise<NativeHttpResponse<T>>;

const REMOTE_CACHE_KEY = 'deepread_remote_books_cache_v1';
const REMOTE_ORIGIN_OVERRIDE_KEY = 'deepread_remote_api_origin_v1';

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function normalizeOrigin(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function getBuildTimeOrigin(): string {
  try {
    if (
      typeof __REMOTE_API_ORIGIN__ === 'string' &&
      __REMOTE_API_ORIGIN__.trim()
    ) {
      return normalizeOrigin(__REMOTE_API_ORIGIN__);
    }
  } catch {
    // Running outside webpack DefinePlugin (e.g. unit tests)
  }
  return DEFAULT_REMOTE_API_ORIGIN;
}

export function loadCustomApiOrigin(): string {
  const storage = getStorage();
  if (!storage) return '';
  try {
    return normalizeOrigin(storage.getItem(REMOTE_ORIGIN_OVERRIDE_KEY) || '');
  } catch {
    return '';
  }
}

export function saveCustomApiOrigin(origin: string): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    const normalized = normalizeOrigin(origin);
    if (!normalized) {
      storage.removeItem(REMOTE_ORIGIN_OVERRIDE_KEY);
    } else {
      storage.setItem(REMOTE_ORIGIN_OVERRIDE_KEY, normalized);
    }
  } catch {
    // Ignore
  }
}

export function clearCustomApiOrigin(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(REMOTE_ORIGIN_OVERRIDE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Resolves the active static Web API origin:
 * 1. Explicit runtime override passed by caller or saved in device settings
 * 2. When running inside mobile Web browser (non-native HTTP/HTTPS), same-origin Web APP
 * 3. Default Web APP production origin (`https://deepread-hub.aizhi.site`)
 */
export function resolveRemoteApiOrigin(override?: string): string {
  if (override && override.trim()) {
    return normalizeOrigin(override);
  }
  const saved = loadCustomApiOrigin();
  if (saved) return saved;

  if (
    !isCapacitorNative() &&
    typeof window !== 'undefined' &&
    /^https?:$/i.test(window.location.protocol) &&
    window.location.origin
  ) {
    return normalizeOrigin(window.location.origin);
  }

  return getBuildTimeOrigin();
}

export function loadRemoteBooksCache(): RemoteBooksCache | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(REMOTE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RemoteBooksCache;
    if (
      parsed &&
      Array.isArray(parsed.books) &&
      typeof parsed.syncedAt === 'number'
    ) {
      return {
        books: parsed.books,
        hashesBySlug:
          parsed.hashesBySlug && typeof parsed.hashesBySlug === 'object'
            ? parsed.hashesBySlug
            : {},
        catalogHash: String(parsed.catalogHash || ''),
        syncedAt: parsed.syncedAt,
        sourceOrigin: String(parsed.sourceOrigin || DEFAULT_REMOTE_API_ORIGIN),
      };
    }
  } catch {
    // Ignore corrupted cache
  }
  return null;
}

export function saveRemoteBooksCache(cache: RemoteBooksCache): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(REMOTE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore quota overflow
  }
}

export function clearRemoteBooksCache(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(REMOTE_CACHE_KEY);
  } catch {
    // Ignore
  }
}

export function mergeCatalogBooks(
  bundledBooks: BookEntry[],
  remoteBooks: BookEntry[]
): BookEntry[] {
  if (remoteBooks.length === 0) return bundledBooks;

  const merged: BookEntry[] = [...remoteBooks];
  const seen = new Set(remoteBooks.map((b) => b.slug));
  for (const bundled of bundledBooks) {
    if (!seen.has(bundled.slug)) {
      merged.push(bundled);
    }
  }
  return merged;
}

/**
 * Incrementally synchronizes books from the Web APP static JSON API:
 * - Fetches `{origin}/api/catalog.json` (~4 KB)
 * - Diffs each book's `contentHash` against local cache AND bundled books
 * - Downloads `{origin}/api/books/<slug>.json` ONLY for new or modified books
 */
export async function syncBooksFromWebApi(options: {
  bundledBooks: BookEntry[];
  origin?: string;
  previousCache?: RemoteBooksCache | null;
  http?: HttpJsonTransport;
  persist?: boolean;
  bustCache?: boolean;
}): Promise<RemoteSyncResult> {
  const sourceOrigin = resolveRemoteApiOrigin(options.origin);
  if (!sourceOrigin) {
    throw new Error('未配置有效的云端站点地址');
  }

  const http = options.http || nativeHttpJson;
  const previousCache =
    options.previousCache !== undefined
      ? options.previousCache
      : loadRemoteBooksCache();

  const cachedBookBySlug = new Map<string, BookEntry>();
  if (previousCache) {
    for (const b of previousCache.books) {
      cachedBookBySlug.set(b.slug, b);
    }
  }
  const cachedHashes = previousCache?.hashesBySlug || {};

  const bundledBySlug = new Map<string, { book: BookEntry; hash: string }>();
  for (const b of options.bundledBooks) {
    bundledBySlug.set(b.slug, {
      book: b,
      hash: computeBookContentHash(b),
    });
  }

  const catalogUrl = options.bustCache
    ? `${sourceOrigin}/api/catalog.json?t=${Date.now()}`
    : `${sourceOrigin}/api/catalog.json`;

  const catalogRes = await http<StaticCatalogResponse>({
    url: catalogUrl,
    method: 'GET',
  });

  if (catalogRes.status < 200 || catalogRes.status >= 300) {
    throw new Error(`拉取书库索引失败 (HTTP ${catalogRes.status})`);
  }

  const catalog = catalogRes.data;
  if (!catalog || !Array.isArray(catalog.books)) {
    throw new Error('云端书库索引格式无效');
  }

  const nextBooks: BookEntry[] = [];
  const nextHashes: Record<string, string> = {};
  let downloadedBooks = 0;

  for (const item of catalog.books) {
    if (!item || !item.slug) continue;

    // 1. Reuse cached book if contentHash matches
    const cachedBook = cachedBookBySlug.get(item.slug);
    if (
      cachedBook &&
      item.contentHash &&
      cachedHashes[item.slug] === item.contentHash
    ) {
      nextBooks.push(cachedBook);
      nextHashes[item.slug] = item.contentHash;
      continue;
    }

    // 2. Reuse bundled book if contentHash matches (0 bytes downloaded on fresh install!)
    const bundled = bundledBySlug.get(item.slug);
    if (bundled && item.contentHash && bundled.hash === item.contentHash) {
      nextBooks.push(bundled.book);
      nextHashes[item.slug] = item.contentHash;
      continue;
    }

    // 3. Download updated/new book JSON from Web APP static API
    const relativePath = item.bookUrl
      ? item.bookUrl.replace(/^\/+/, '')
      : `books/${encodeURIComponent(item.slug)}.json`;
    const bookUrl = `${sourceOrigin}/api/${relativePath}`;
    const detailRes = await http<StaticBookDetailResponse>({
      url: bookUrl,
      method: 'GET',
    });

    if (
      detailRes.status < 200 ||
      detailRes.status >= 300 ||
      !detailRes.data?.book?.dataset
    ) {
      // Keep stale copy if available rather than dropping an already-readable book
      if (cachedBook) {
        nextBooks.push(cachedBook);
        if (cachedHashes[item.slug]) {
          nextHashes[item.slug] = cachedHashes[item.slug];
        }
      } else if (bundled) {
        nextBooks.push(bundled.book);
        nextHashes[item.slug] = bundled.hash;
      }
      continue;
    }

    nextBooks.push(detailRes.data.book);
    nextHashes[item.slug] =
      detailRes.data.contentHash ||
      item.contentHash ||
      computeBookContentHash(detailRes.data.book);
    downloadedBooks += 1;
  }

  const syncedAt = Date.now();
  const catalogHash = String(catalog.catalogHash || '');

  if (options.persist !== false) {
    saveRemoteBooksCache({
      books: nextBooks,
      hashesBySlug: nextHashes,
      catalogHash,
      syncedAt,
      sourceOrigin,
    });
  }

  return {
    books: nextBooks,
    hashesBySlug: nextHashes,
    catalogHash,
    totalBooks: nextBooks.length,
    downloadedBooks,
    syncedAt,
    sourceOrigin,
  };
}
