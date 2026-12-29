import assert from 'node:assert/strict';
import test from 'node:test';
import { BOOKS_CATALOG } from '../content/reading/registry.ts';
import {
  buildArticleRecordFields,
  buildBookRecordFields,
  computeBookContentHash,
  FEISHU_MAX_CELL_CHARS,
} from './feishu-sync.ts';

test('Feishu sync serializer produces deterministic hashes and fits all book/article cells safely under 100k chars', () => {
  assert.ok(BOOKS_CATALOG.length > 0);
  for (let i = 0; i < BOOKS_CATALOG.length; i += 1) {
    const book = BOOKS_CATALOG[i];
    const hash1 = computeBookContentHash(book);
    const hash2 = computeBookContentHash(book);
    assert.equal(hash1, hash2);
    assert.equal(hash1.length, 16);

    const bookRecord = buildBookRecordFields(book, i + 1, hash1);
    assert.equal(bookRecord.slug, book.slug);
    assert.equal(bookRecord.published, true);
    assert.ok(String(bookRecord.decisionCardJson).length < FEISHU_MAX_CELL_CHARS);

    for (let j = 0; j < book.dataset.articles.length; j += 1) {
      const art = book.dataset.articles[j];
      const artRecord = buildArticleRecordFields(book.slug, art, j + 1);
      assert.equal(artRecord.articleKey, `${book.slug}::${art.id}`);
      assert.ok(String(artRecord.blocksJson).length < FEISHU_MAX_CELL_CHARS);
    }
  }
});
