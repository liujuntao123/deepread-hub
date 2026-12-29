import assert from 'node:assert/strict';
import test from 'node:test';
import { BOOK_CATALOG_METAS } from '../../../../content/reading/metas';
import { getCategorySummaries, sortBooks } from './catalog';

test('getCategorySummaries preserves category order, accurate counts, and ASCII anchor IDs', () => {
  const summaries = getCategorySummaries(BOOK_CATALOG_METAS);
  assert.ok(summaries.length > 0);
  const totalCount = summaries.reduce((sum, item) => sum + item.count, 0);
  assert.equal(totalCount, BOOK_CATALOG_METAS.length);
  summaries.forEach((item, idx) => {
    assert.equal(item.anchorId, `cat-${idx}`);
    assert.match(item.anchorId, /^[a-z0-9-]+$/);
  });
});

test('sortBooks orders by score descending and duration ascending without mutating source', () => {
  const originalOrder = BOOK_CATALOG_METAS.map((b) => b.slug);
  const byScore = sortBooks(BOOK_CATALOG_METAS, 'score_desc');
  for (let i = 1; i < byScore.length; i += 1) {
    assert.ok(byScore[i - 1].stats.overallScore >= byScore[i].stats.overallScore);
  }

  const byDuration = sortBooks(BOOK_CATALOG_METAS, 'duration_asc');
  for (let i = 1; i < byDuration.length; i += 1) {
    assert.ok(
      byDuration[i - 1].stats.totalReadingMinutes <=
        byDuration[i].stats.totalReadingMinutes
    );
  }

  assert.deepEqual(
    BOOK_CATALOG_METAS.map((b) => b.slug),
    originalOrder
  );
});
