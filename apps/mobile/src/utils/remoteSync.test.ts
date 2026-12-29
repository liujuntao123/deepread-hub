import assert from 'node:assert/strict';
import test from 'node:test';
import { computeBookContentHash } from '../../../../content/reading/hash';
import { BOOKS_CATALOG } from '../../../../content/reading/registry';
import {
  mergeCatalogBooks,
  normalizeOrigin,
  syncBooksFromWebApi,
  type HttpJsonTransport,
} from './remoteSync';

test('normalizeOrigin trims trailing slashes and ensures https scheme', () => {
  assert.equal(
    normalizeOrigin('deepread-hub.aizhi.site/'),
    'https://deepread-hub.aizhi.site'
  );
  assert.equal(
    normalizeOrigin('https://deepread-hub.aizhi.site///'),
    'https://deepread-hub.aizhi.site'
  );
  assert.equal(normalizeOrigin(''), '');
});

test('syncBooksFromWebApi downloads zero book JSONs when bundled hashes already match, and downloads only newly added/edited books', async () => {
  const bundled = BOOKS_CATALOG.slice(0, 2);
  const newBook = {
    ...BOOKS_CATALOG[2],
    slug: 'brand-new-book',
    title: '新上架深度解读',
  };

  const makeCatalog = (entries: typeof BOOKS_CATALOG) => ({
    schemaVersion: 1,
    catalogHash: 'cat_hash_1',
    generatedAt: '2026-12-29T12:00:00.000Z',
    books: entries.map((b) => {
      const { dataset: _d, ...meta } = b;
      return {
        ...meta,
        contentHash: computeBookContentHash(b),
        bookUrl: `books/${b.slug}.json`,
      };
    }),
  });

  // Case 1: Remote has exact same 2 bundled books -> 0 book detail requests!
  const requested1: string[] = [];
  const httpSame: HttpJsonTransport = async (opts) => {
    requested1.push(opts.url);
    if (opts.url.includes('/api/catalog.json')) {
      return { status: 200, headers: {}, data: makeCatalog(bundled) as never };
    }
    throw new Error(`Should not fetch book detail when hash matches: ${opts.url}`);
  };

  const res1 = await syncBooksFromWebApi({
    bundledBooks: bundled,
    origin: 'https://deepread-hub.aizhi.site',
    previousCache: null,
    http: httpSame,
    persist: false,
  });

  assert.equal(res1.totalBooks, 2);
  assert.equal(res1.downloadedBooks, 0);
  assert.equal(requested1.length, 1);

  // Case 2: Remote adds a 3rd book -> fetches ONLY books/brand-new-book.json!
  const requested2: string[] = [];
  const httpWithNew: HttpJsonTransport = async (opts) => {
    requested2.push(opts.url);
    if (opts.url.includes('/api/catalog.json')) {
      return {
        status: 200,
        headers: {},
        data: makeCatalog([...bundled, newBook]) as never,
      };
    }
    if (opts.url.endsWith('/api/books/brand-new-book.json')) {
      return {
        status: 200,
        headers: {},
        data: {
          schemaVersion: 1,
          slug: newBook.slug,
          contentHash: computeBookContentHash(newBook),
          book: newBook,
        } as never,
      };
    }
    throw new Error(`Unexpected detail request: ${opts.url}`);
  };

  const res2 = await syncBooksFromWebApi({
    bundledBooks: bundled,
    origin: 'https://deepread-hub.aizhi.site',
    previousCache: {
      books: res1.books,
      hashesBySlug: res1.hashesBySlug,
      catalogHash: res1.catalogHash,
      syncedAt: res1.syncedAt,
      sourceOrigin: res1.sourceOrigin,
    },
    http: httpWithNew,
    persist: false,
  });

  assert.equal(res2.totalBooks, 3);
  assert.equal(res2.downloadedBooks, 1);
  assert.deepEqual(requested2, [
    'https://deepread-hub.aizhi.site/api/catalog.json',
    'https://deepread-hub.aizhi.site/api/books/brand-new-book.json',
  ]);
  assert.equal(res2.books[2].title, '新上架深度解读');
});

test('mergeCatalogBooks prefers remote books and retains offline bundled fallback', () => {
  const bundled = BOOKS_CATALOG.slice(0, 2);
  const edited = { ...bundled[0], title: '修订版标题' };
  const merged = mergeCatalogBooks(bundled, [edited]);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].title, '修订版标题');
  assert.equal(merged[1].slug, bundled[1].slug);
});
