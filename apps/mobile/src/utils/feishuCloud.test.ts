import assert from 'node:assert/strict';
import test from 'node:test';
import { BOOKS_CATALOG } from '../../../../content/reading/registry';
import type { BookEntry, ColumnArticle } from '../../../../content/reading/types';
import {
  extractFeishuCellText,
  mergeCatalogBooks,
  parseFeishuArticleRows,
  parseFeishuBookRows,
  syncBooksFromFeishu,
  type HttpJsonTransport,
} from './feishuCloud';

function makeMockBookFields(
  book: BookEntry,
  sortOrder: number,
  contentHash: string
): Record<string, unknown> {
  return {
    slug: book.slug,
    title: book.title,
    originalTitle: book.originalTitle,
    author: book.author,
    translator: book.translator || '',
    publisherInfo: book.publisherInfo,
    publicationYear: book.publicationYear,
    category: book.category,
    readingTimeLabel: book.readingTimeLabel,
    premiseHook: book.premiseHook,
    oneLineVerdict: book.oneLineVerdict,
    coreThesis: book.coreThesis,
    overallScore: book.stats.overallScore,
    articleCount: book.stats.articleCount,
    totalChars: book.stats.totalChars,
    totalReadingMinutes: book.stats.totalReadingMinutes,
    sortOrder,
    published: true,
    contentHash,
    decisionCardJson: JSON.stringify(book.dataset.decisionCard),
  };
}

function makeMockArticleFields(
  bookSlug: string,
  article: ColumnArticle,
  sortOrder: number
): Record<string, unknown> {
  return {
    articleKey: `${bookSlug}::${article.id}`,
    bookSlug,
    articleId: article.id,
    indexLabel: article.indexLabel,
    title: article.title,
    shortLabel: article.shortLabel,
    sourceRange: article.sourceRange,
    readingMinutes: article.readingMinutes,
    leadSummary: article.leadSummary,
    sortOrder,
    blocksJson: JSON.stringify(article.blocks),
  };
}

test('extractFeishuCellText handles plain strings, numbers, and Feishu rich-text arrays', () => {
  assert.equal(extractFeishuCellText('人类简史'), '人类简史');
  assert.equal(extractFeishuCellText(4.2), '4.2');
  assert.equal(
    extractFeishuCellText([
      { text: '第一段', type: 'text' },
      { text: '第二段', type: 'text' },
    ]),
    '第一段第二段'
  );
  assert.equal(extractFeishuCellText(null), '');
});

test('parseFeishuBookRows and parseFeishuArticleRows round-trip synced records cleanly and skip unpublished rows', () => {
  const sample = BOOKS_CATALOG[0];
  const fields = makeMockBookFields(sample, 1, 'hash_v1_00000001');

  const parsedBooks = parseFeishuBookRows([
    { record_id: 'rec_1', fields },
    {
      record_id: 'rec_hidden',
      fields: { ...fields, slug: 'draft-book', published: false },
    },
  ]);

  assert.equal(parsedBooks.length, 1);
  assert.equal(parsedBooks[0].slug, sample.slug);
  assert.equal(parsedBooks[0].contentHash, 'hash_v1_00000001');

  const articleRecords = sample.dataset.articles.map((art, i) => ({
    record_id: `rec_art_${i}`,
    fields: makeMockArticleFields(sample.slug, art, i + 1),
  }));
  const parsedArticles = parseFeishuArticleRows(articleRecords);
  assert.equal(
    parsedArticles.get(sample.slug)?.length,
    sample.dataset.articles.length
  );
  assert.equal(
    parsedArticles.get(sample.slug)?.[0].title,
    sample.dataset.articles[0].title
  );
});

test('syncBooksFromFeishu performs full initial sync and skips articles table on unchanged hashes', async () => {
  const sample = BOOKS_CATALOG[0];
  const bookFields = makeMockBookFields(sample, 1, 'hash_v1_00000001');
  const articleRecords = sample.dataset.articles.map((art, i) => ({
    record_id: `rec_art_${i}`,
    fields: makeMockArticleFields(sample.slug, art, i + 1),
  }));

  const requestedUrls: string[] = [];
  const mockHttp: HttpJsonTransport = async (opts) => {
    requestedUrls.push(opts.url);
    if (opts.url.includes('tenant_access_token/internal')) {
      return {
        status: 200,
        headers: {},
        data: { code: 0, tenant_access_token: 't-mock-token' } as never,
      };
    }
    if (opts.url.includes('/tables/tbl_books/records')) {
      return {
        status: 200,
        headers: {},
        data: {
          code: 0,
          data: {
            has_more: false,
            items: [{ record_id: 'rec_b1', fields: bookFields }],
          },
        } as never,
      };
    }
    if (opts.url.includes('/tables/tbl_articles/records')) {
      return {
        status: 200,
        headers: {},
        data: {
          code: 0,
          data: {
            has_more: false,
            items: articleRecords,
          },
        } as never,
      };
    }
    throw new Error(`Unexpected URL: ${opts.url}`);
  };

  const testConfig = {
    appId: 'cli_readonly_demo',
    appSecret: 'sec_readonly_demo',
    baseToken: 'bascn_demo',
    booksTableId: 'tbl_books',
    articlesTableId: 'tbl_articles',
    apiBase: 'https://open.feishu.cn',
  };

  // Round 1: cold sync fetches books + articles
  const first = await syncBooksFromFeishu({
    config: testConfig,
    previousCache: null,
    http: mockHttp,
    persist: false,
  });

  assert.equal(first.totalBooks, 1);
  assert.equal(first.updatedBooks, 1);
  assert.equal(first.fetchedArticlesTable, true);
  assert.equal(
    first.books[0].dataset.articles.length,
    sample.dataset.articles.length
  );

  // Round 2: same hash skips fetching articles table completely
  requestedUrls.length = 0;
  const second = await syncBooksFromFeishu({
    config: testConfig,
    previousCache: {
      books: first.books,
      hashesBySlug: first.hashesBySlug,
      syncedAt: first.syncedAt,
    },
    http: mockHttp,
    persist: false,
  });

  assert.equal(second.totalBooks, 1);
  assert.equal(second.updatedBooks, 0);
  assert.equal(second.fetchedArticlesTable, false);
  assert.equal(
    requestedUrls.some((u) => u.includes('/tables/tbl_articles/records')),
    false
  );
});

test('mergeCatalogBooks prefers cloud entries and keeps bundled books available offline', () => {
  const bundled = BOOKS_CATALOG.slice(0, 2);
  const modifiedFirst = { ...bundled[0], title: '云端更新版标题' };
  const extraCloud = {
    ...BOOKS_CATALOG[2],
    slug: 'cloud-new-book',
    title: '云端新增书目',
  };

  const merged = mergeCatalogBooks(bundled, [extraCloud, modifiedFirst]);
  assert.equal(merged.length, 3);
  assert.equal(merged[0].slug, 'cloud-new-book');
  assert.equal(merged[1].title, '云端更新版标题');
  assert.equal(merged[2].slug, bundled[1].slug);
});
