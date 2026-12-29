import type {
  ArticleBlock,
  BookDecisionCard,
  BookEntry,
  ColumnArticle,
} from '@content/reading/types';
import feishuDefaults from '@content/reading/feishu.config.json';
import {
  nativeHttpJson,
  type NativeHttpRequestOptions,
  type NativeHttpResponse,
} from './http';

export interface FeishuReaderConfig {
  /** Dedicated read-only Feishu App ID (bitable:app:readonly / base:record:read only) */
  appId: string;
  /** Dedicated read-only Feishu App Secret */
  appSecret: string;
  /** Bitable base_token (app_token) */
  baseToken: string;
  /** Table ID of 书目总表 */
  booksTableId: string;
  /** Table ID of 连载专栏 */
  articlesTableId: string;
  /** Feishu Open API origin (default: https://open.feishu.cn) */
  apiBase: string;
}

export interface FeishuCloudCache {
  books: BookEntry[];
  hashesBySlug: Record<string, string>;
  syncedAt: number;
}

export interface FeishuSyncResult {
  books: BookEntry[];
  hashesBySlug: Record<string, string>;
  totalBooks: number;
  updatedBooks: number;
  syncedAt: number;
  fetchedArticlesTable: boolean;
}

export interface FeishuBitableRecordItem {
  record_id?: string;
  fields?: Record<string, unknown>;
}

interface ParsedBookRow {
  slug: string;
  title: string;
  originalTitle: string;
  author: string;
  translator?: string;
  publisherInfo: string;
  publicationYear: string;
  category: string;
  readingTimeLabel: string;
  premiseHook: string;
  oneLineVerdict: string;
  coreThesis: string;
  overallScore: number;
  articleCount: number;
  totalChars: number;
  totalReadingMinutes: number;
  sortOrder: number;
  contentHash: string;
  decisionCard: BookDecisionCard;
}

interface ParsedArticleRow extends ColumnArticle {
  bookSlug: string;
  sortOrder: number;
}

export type HttpJsonTransport = <T = unknown>(
  options: NativeHttpRequestOptions
) => Promise<NativeHttpResponse<T>>;

const CLOUD_CACHE_STORAGE_KEY = 'deepread_feishu_cloud_cache_v1';
const RUNTIME_CONFIG_STORAGE_KEY = 'deepread_feishu_runtime_cfg_v1';

function getStorageAdapter(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function getBuildTimeFeishuEnv(): Partial<FeishuReaderConfig> {
  try {
    if (typeof __FEISHU_CLOUD_ENV__ !== 'undefined' && __FEISHU_CLOUD_ENV__) {
      return __FEISHU_CLOUD_ENV__;
    }
  } catch {
    // Running outside webpack DefinePlugin (e.g. Node unit tests)
  }
  return {};
}

export function loadRuntimeFeishuConfig(): Partial<FeishuReaderConfig> {
  const storage = getStorageAdapter();
  if (!storage) return {};
  try {
    const raw = storage.getItem(RUNTIME_CONFIG_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<FeishuReaderConfig>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveRuntimeFeishuConfig(patch: Partial<FeishuReaderConfig>): void {
  const storage = getStorageAdapter();
  if (!storage) return;
  try {
    const cleaned: Partial<FeishuReaderConfig> = {
      appId: (patch.appId || '').trim(),
      appSecret: (patch.appSecret || '').trim(),
      baseToken: (patch.baseToken || '').trim(),
      booksTableId: (patch.booksTableId || '').trim(),
      articlesTableId: (patch.articlesTableId || '').trim(),
      apiBase: (patch.apiBase || '').trim(),
    };
    storage.setItem(RUNTIME_CONFIG_STORAGE_KEY, JSON.stringify(cleaned));
  } catch {
    // Ignore quota errors
  }
}

export function clearRuntimeFeishuConfig(): void {
  const storage = getStorageAdapter();
  if (!storage) return;
  try {
    storage.removeItem(RUNTIME_CONFIG_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Resolves effective Feishu read-only configuration by layering:
 * 1. Non-secret Bitable coordinates from `content/reading/feishu.config.json`
 * 2. Build-time CI Secrets (`__FEISHU_CLOUD_ENV__`)
 * 3. Optional user runtime overrides stored on device
 */
export function resolveFeishuReaderConfig(
  override?: Partial<FeishuReaderConfig>
): FeishuReaderConfig {
  const envCfg = getBuildTimeFeishuEnv();
  const runtimeCfg = loadRuntimeFeishuConfig();

  const pick = (key: keyof FeishuReaderConfig, fallback = ''): string => {
    const candidates = [
      override?.[key],
      runtimeCfg[key],
      envCfg[key],
      (feishuDefaults as Partial<FeishuReaderConfig>)[key],
      fallback,
    ];
    for (const c of candidates) {
      if (typeof c === 'string' && c.trim().length > 0) {
        return c.trim();
      }
    }
    return fallback;
  };

  return {
    appId: pick('appId'),
    appSecret: pick('appSecret'),
    baseToken: pick('baseToken'),
    booksTableId: pick('booksTableId'),
    articlesTableId: pick('articlesTableId'),
    apiBase: pick('apiBase', 'https://open.feishu.cn').replace(/\/+$/, ''),
  };
}

export function isFeishuReaderConfigured(cfg: FeishuReaderConfig): boolean {
  return Boolean(
    cfg.appId &&
      cfg.appSecret &&
      cfg.baseToken &&
      cfg.booksTableId &&
      cfg.articlesTableId
  );
}

export function loadCloudBooksCache(): FeishuCloudCache | null {
  const storage = getStorageAdapter();
  if (!storage) return null;
  try {
    const raw = storage.getItem(CLOUD_CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FeishuCloudCache;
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
        syncedAt: parsed.syncedAt,
      };
    }
  } catch {
    // Ignore corrupted cache
  }
  return null;
}

export function saveCloudBooksCache(cache: FeishuCloudCache): void {
  const storage = getStorageAdapter();
  if (!storage) return;
  try {
    storage.setItem(CLOUD_CACHE_STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota overflow gracefully
  }
}

export function clearCloudBooksCache(): void {
  const storage = getStorageAdapter();
  if (!storage) return;
  try {
    storage.removeItem(CLOUD_CACHE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function extractFeishuCellText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) {
    return value
      .map((seg) => {
        if (typeof seg === 'string') return seg;
        if (seg && typeof seg === 'object' && 'text' in seg) {
          return String((seg as { text: unknown }).text ?? '');
        }
        return '';
      })
      .join('');
  }
  if (value && typeof value === 'object' && 'text' in value) {
    return String((value as { text: unknown }).text ?? '');
  }
  return '';
}

function extractFeishuNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const text = extractFeishuCellText(value).trim();
  if (!text) return fallback;
  const num = Number(text);
  return Number.isFinite(num) ? num : fallback;
}

function extractFeishuBoolean(value: unknown, fallback = true): boolean {
  if (typeof value === 'boolean') return value;
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'number') return value !== 0;
  const text = extractFeishuCellText(value).trim().toLowerCase();
  if (text === 'false' || text === '0' || text === 'no') return false;
  if (text === 'true' || text === '1' || text === 'yes') return true;
  return fallback;
}

export function parseFeishuBookRows(
  items: FeishuBitableRecordItem[]
): ParsedBookRow[] {
  const rows: ParsedBookRow[] = [];

  for (const item of items) {
    const f = item.fields;
    if (!f || typeof f !== 'object') continue;

    const published = extractFeishuBoolean(f.published, true);
    if (!published) continue;

    const slug = extractFeishuCellText(f.slug).trim();
    const title = extractFeishuCellText(f.title).trim();
    const decisionRaw = extractFeishuCellText(f.decisionCardJson).trim();
    if (!slug || !title || !decisionRaw) continue;

    let decisionCard: BookDecisionCard;
    try {
      decisionCard = JSON.parse(decisionRaw) as BookDecisionCard;
    } catch {
      continue;
    }

    const translator = extractFeishuCellText(f.translator).trim();
    rows.push({
      slug,
      title,
      originalTitle: extractFeishuCellText(f.originalTitle).trim() || title,
      author: extractFeishuCellText(f.author).trim(),
      ...(translator ? { translator } : {}),
      publisherInfo: extractFeishuCellText(f.publisherInfo).trim(),
      publicationYear: extractFeishuCellText(f.publicationYear).trim(),
      category: extractFeishuCellText(f.category).trim() || '未分类',
      readingTimeLabel: extractFeishuCellText(f.readingTimeLabel).trim(),
      premiseHook: extractFeishuCellText(f.premiseHook).trim(),
      oneLineVerdict:
        extractFeishuCellText(f.oneLineVerdict).trim() ||
        decisionCard.oneLineVerdict,
      coreThesis:
        extractFeishuCellText(f.coreThesis).trim() || decisionCard.coreThesis,
      overallScore: extractFeishuNumber(
        f.overallScore,
        decisionCard.overallScore || 0
      ),
      articleCount: extractFeishuNumber(f.articleCount, 0),
      totalChars: extractFeishuNumber(f.totalChars, 0),
      totalReadingMinutes: extractFeishuNumber(f.totalReadingMinutes, 0),
      sortOrder: extractFeishuNumber(f.sortOrder, 9999),
      contentHash: extractFeishuCellText(f.contentHash).trim(),
      decisionCard,
    });
  }

  rows.sort((a, b) => a.sortOrder - b.sortOrder);
  return rows;
}

export function parseFeishuArticleRows(
  items: FeishuBitableRecordItem[]
): Map<string, ColumnArticle[]> {
  const bySlug = new Map<string, ParsedArticleRow[]>();

  for (const item of items) {
    const f = item.fields;
    if (!f || typeof f !== 'object') continue;

    const bookSlug = extractFeishuCellText(f.bookSlug).trim();
    const id = extractFeishuCellText(f.articleId).trim();
    const title = extractFeishuCellText(f.title).trim();
    const blocksRaw = extractFeishuCellText(f.blocksJson).trim();
    if (!bookSlug || !id || !title || !blocksRaw) continue;

    let blocks: ArticleBlock[];
    try {
      const parsed = JSON.parse(blocksRaw);
      if (!Array.isArray(parsed)) continue;
      blocks = parsed as ArticleBlock[];
    } catch {
      continue;
    }

    const row: ParsedArticleRow = {
      bookSlug,
      sortOrder: extractFeishuNumber(f.sortOrder, 9999),
      id,
      indexLabel: extractFeishuCellText(f.indexLabel).trim() || '01',
      title,
      shortLabel: extractFeishuCellText(f.shortLabel).trim() || title,
      sourceRange: extractFeishuCellText(f.sourceRange).trim(),
      readingMinutes: extractFeishuNumber(f.readingMinutes, 8),
      leadSummary: extractFeishuCellText(f.leadSummary).trim(),
      blocks,
    };

    const list = bySlug.get(bookSlug) || [];
    list.push(row);
    bySlug.set(bookSlug, list);
  }

  const normalized = new Map<string, ColumnArticle[]>();
  bySlug.forEach((list, slug) => {
    list.sort((a, b) => a.sortOrder - b.sortOrder);
    normalized.set(
      slug,
      list.map(({ bookSlug: _slug, sortOrder: _order, ...article }) => article)
    );
  });

  return normalized;
}

export function mergeCatalogBooks(
  bundledBooks: BookEntry[],
  cloudBooks: BookEntry[]
): BookEntry[] {
  if (cloudBooks.length === 0) return bundledBooks;

  const merged: BookEntry[] = [...cloudBooks];
  const seen = new Set(cloudBooks.map((b) => b.slug));
  for (const bundled of bundledBooks) {
    if (!seen.has(bundled.slug)) {
      merged.push(bundled);
    }
  }
  return merged;
}

async function fetchTenantAccessToken(
  cfg: FeishuReaderConfig,
  http: HttpJsonTransport
): Promise<string> {
  const res = await http<{
    code?: number;
    msg?: string;
    tenant_access_token?: string;
  }>({
    url: `${cfg.apiBase}/open-apis/auth/v3/tenant_access_token/internal`,
    method: 'POST',
    data: {
      app_id: cfg.appId,
      app_secret: cfg.appSecret,
    },
  });

  if (res.status < 200 || res.status >= 300) {
    throw new Error(`飞书鉴权 HTTP ${res.status}`);
  }
  if (res.data?.code && res.data.code !== 0) {
    throw new Error(`飞书鉴权失败 (${res.data.code}): ${res.data.msg || '请检查只读 AppID/Secret'}`);
  }
  if (!res.data?.tenant_access_token) {
    throw new Error('飞书鉴权返回缺少 tenant_access_token');
  }
  return res.data.tenant_access_token;
}

async function listAllBitableRecords(
  cfg: FeishuReaderConfig,
  token: string,
  tableId: string,
  http: HttpJsonTransport
): Promise<FeishuBitableRecordItem[]> {
  const all: FeishuBitableRecordItem[] = [];
  let pageToken = '';

  while (true) {
    const query = new URLSearchParams({ page_size: '500' });
    if (pageToken) {
      query.set('page_token', pageToken);
    }
    const url = `${cfg.apiBase}/open-apis/bitable/v1/apps/${encodeURIComponent(cfg.baseToken)}/tables/${encodeURIComponent(tableId)}/records?${query.toString()}`;
    const res = await http<{
      code?: number;
      msg?: string;
      data?: {
        items?: FeishuBitableRecordItem[];
        has_more?: boolean;
        page_token?: string;
      };
    }>({
      url,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.status < 200 || res.status >= 300) {
      throw new Error(`读取多维表格 HTTP ${res.status}`);
    }
    if (res.data?.code && res.data.code !== 0) {
      throw new Error(
        `读取多维表格失败 (${res.data.code}): ${res.data.msg || '请确认只读应用已获得多维表格可阅读权限'}`
      );
    }

    const items = res.data?.data?.items || [];
    all.push(...items);

    const hasMore = Boolean(res.data?.data?.has_more);
    const nextToken = res.data?.data?.page_token || '';
    if (!hasMore || !nextToken) break;
    pageToken = nextToken;
  }

  return all;
}

export async function syncBooksFromFeishu(options?: {
  config?: Partial<FeishuReaderConfig>;
  previousCache?: FeishuCloudCache | null;
  http?: HttpJsonTransport;
  persist?: boolean;
}): Promise<FeishuSyncResult> {
  const cfg = resolveFeishuReaderConfig(options?.config);
  if (!isFeishuReaderConfigured(cfg)) {
    throw new Error('尚未配置只读飞书数据源（App ID / Secret / Base Token / 表 ID）');
  }

  const http = options?.http || nativeHttpJson;
  const previousCache =
    options?.previousCache !== undefined
      ? options.previousCache
      : loadCloudBooksCache();

  const prevBookBySlug = new Map<string, BookEntry>();
  if (previousCache) {
    for (const book of previousCache.books) {
      prevBookBySlug.set(book.slug, book);
    }
  }
  const prevHashes = previousCache?.hashesBySlug || {};

  const token = await fetchTenantAccessToken(cfg, http);
  const rawBookRecords = await listAllBitableRecords(
    cfg,
    token,
    cfg.booksTableId,
    http
  );
  const parsedBookRows = parseFeishuBookRows(rawBookRecords);

  const changedSlugs = new Set<string>();
  for (const row of parsedBookRows) {
    const prevHash = prevHashes[row.slug];
    const hasPrevBook = prevBookBySlug.has(row.slug);
    if (!hasPrevBook || !row.contentHash || prevHash !== row.contentHash) {
      changedSlugs.add(row.slug);
    }
  }

  let articlesBySlug = new Map<string, ColumnArticle[]>();
  let fetchedArticlesTable = false;
  if (changedSlugs.size > 0) {
    const rawArticleRecords = await listAllBitableRecords(
      cfg,
      token,
      cfg.articlesTableId,
      http
    );
    articlesBySlug = parseFeishuArticleRows(rawArticleRecords);
    fetchedArticlesTable = true;
  }

  const nextBooks: BookEntry[] = [];
  const nextHashes: Record<string, string> = {};

  for (const row of parsedBookRows) {
    let articles: ColumnArticle[] | undefined;
    if (changedSlugs.has(row.slug)) {
      articles = articlesBySlug.get(row.slug);
    } else {
      articles = prevBookBySlug.get(row.slug)?.dataset.articles;
    }

    if (!articles || articles.length === 0) {
      continue;
    }

    const totalReadingMinutes =
      row.totalReadingMinutes ||
      articles.reduce((sum, a) => sum + (a.readingMinutes || 0), 0);

    const entry: BookEntry = {
      slug: row.slug,
      title: row.title,
      originalTitle: row.originalTitle,
      author: row.author,
      ...(row.translator ? { translator: row.translator } : {}),
      publisherInfo: row.publisherInfo,
      publicationYear: row.publicationYear,
      category: row.category,
      readingTimeLabel: row.readingTimeLabel || `约 ${totalReadingMinutes} 分钟`,
      premiseHook: row.premiseHook,
      oneLineVerdict: row.oneLineVerdict,
      coreThesis: row.coreThesis,
      stats: {
        articleCount: articles.length,
        totalChars: row.totalChars,
        totalReadingMinutes,
        overallScore: row.overallScore,
      },
      dataset: {
        decisionCard: row.decisionCard,
        articles,
      },
    };

    nextBooks.push(entry);
    if (row.contentHash) {
      nextHashes[row.slug] = row.contentHash;
    }
  }

  const syncedAt = Date.now();
  if (options?.persist !== false) {
    saveCloudBooksCache({
      books: nextBooks,
      hashesBySlug: nextHashes,
      syncedAt,
    });
  }

  return {
    books: nextBooks,
    hashesBySlug: nextHashes,
    totalBooks: nextBooks.length,
    updatedBooks: changedSlugs.size,
    syncedAt,
    fetchedArticlesTable,
  };
}
