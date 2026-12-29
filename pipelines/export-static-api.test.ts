import assert from 'node:assert/strict';
import test from 'node:test';
import { computeBookContentHash } from '../content/reading/hash.ts';
import { BOOKS_CATALOG } from '../content/reading/registry.ts';
import { buildStaticApiPayloads } from './export-static-api.ts';

test('buildStaticApiPayloads produces deterministic hashes and matching book detail payloads', () => {
  const first = buildStaticApiPayloads(BOOKS_CATALOG, '2026-12-29T00:00:00.000Z');
  const second = buildStaticApiPayloads(BOOKS_CATALOG, '2026-12-29T00:00:00.000Z');

  assert.equal(first.catalog.schemaVersion, 1);
  assert.equal(first.catalog.catalogHash, second.catalog.catalogHash);
  assert.equal(first.catalog.books.length, BOOKS_CATALOG.length);
  assert.equal(first.details.length, BOOKS_CATALOG.length);

  for (let i = 0; i < BOOKS_CATALOG.length; i += 1) {
    const src = BOOKS_CATALOG[i];
    const item = first.catalog.books[i];
    const detail = first.details[i];
    const expectedHash = computeBookContentHash(src);

    assert.equal(item.slug, src.slug);
    assert.equal(item.contentHash, expectedHash);
    assert.equal(item.bookUrl, `books/${src.slug}.json`);
    assert.equal(detail.slug, src.slug);
    assert.equal(detail.contentHash, expectedHash);
    assert.equal(detail.book.dataset.articles.length, src.dataset.articles.length);
  }
});
