import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLocationSearch,
  calculateScrollProgress,
  countArticleChars,
  countDatasetChars,
  filterBooks,
  getBookBySlug,
  getBookCategories,
  getOutlineAnchors,
  parseLocationState,
} from './filters';
import { BOOK_CATALOG_METAS, loadBookDataset } from './catalog';
import { BOOKS_CATALOG, DEFAULT_BOOK_SLUG } from './registry';

test('catalog metadata stays synchronized with full reading datasets', async () => {
  assert.ok(BOOKS_CATALOG.length >= 1, 'Expected at least one published book');
  assert.equal(BOOK_CATALOG_METAS.length, BOOKS_CATALOG.length);
  assert.equal(DEFAULT_BOOK_SLUG, BOOKS_CATALOG[0].slug);

  const slugs = new Set<string>();
  for (const book of BOOKS_CATALOG) {
    assert.ok(!slugs.has(book.slug), `Duplicate slug: ${book.slug}`);
    slugs.add(book.slug);

    const lazyLoaded = await loadBookDataset(book.slug);
    assert.deepEqual(lazyLoaded, book.dataset);

    const { decisionCard, articles } = book.dataset;

    // Decision card integrity & sync with catalog meta
    assert.equal(book.coreThesis, decisionCard.coreThesis);
    assert.equal(book.oneLineVerdict, decisionCard.oneLineVerdict);
    assert.equal(book.stats.overallScore, decisionCard.overallScore);
    assert.ok(
      decisionCard.overallScore >= 0 && decisionCard.overallScore <= 5,
      `${book.slug}: overallScore out of 0..5 range`
    );
    assert.ok(
      decisionCard.dimensions.length >= 4,
      `${book.slug}: expected >=4 review dimensions`
    );
    for (const dim of decisionCard.dimensions) {
      assert.ok(dim.label.trim().length > 0);
      assert.ok(dim.verdict.trim().length > 0);
      assert.ok(
        dim.score >= 0 && dim.score <= 5,
        `${book.slug}/${dim.id}: score ${dim.score} out of 0..5`
      );
    }

    assert.ok(decisionCard.buyAdvice.notRecommendedFor.length >= 1);
    assert.ok(decisionCard.buyAdvice.recommendedFor.length >= 1);
    assert.ok(decisionCard.buyAdvice.skipReadingGuide.trim().length > 0);
    assert.ok(decisionCard.boundarySummary.canDeliver.length >= 1);
    assert.ok(decisionCard.boundarySummary.cannotGuarantee.length >= 1);

    // Serialized column articles integrity & sync with stats
    assert.ok(articles.length >= 1, `${book.slug}: expected >=1 column article`);
    assert.equal(book.stats.articleCount, articles.length);

    const computedChars = countDatasetChars(book.dataset);
    const computedMinutes = articles.reduce((sum, a) => sum + a.readingMinutes, 0);
    assert.equal(book.stats.totalChars, computedChars);
    assert.equal(book.stats.totalReadingMinutes, computedMinutes);

    const articleIds = new Set<string>();
    for (const article of articles) {
      assert.ok(!articleIds.has(article.id), `Duplicate article id ${article.id}`);
      articleIds.add(article.id);
      assert.ok(article.title.trim().length > 0);
      assert.ok(article.shortLabel.trim().length > 0);
      assert.ok(article.sourceRange.trim().length > 0);
      assert.ok(article.leadSummary.trim().length > 0);
      assert.ok(article.readingMinutes >= 1);
      assert.ok(article.blocks.length >= 1, `${article.id}: expected non-empty content blocks`);
      assert.ok(countArticleChars(article) > 0, `${article.id}: article content is empty`);

      for (const block of article.blocks) {
        if (block.type === 'list') {
          assert.ok(block.items.length >= 1);
          for (const item of block.items) {
            assert.ok(item.trim().length > 0);
          }
        } else {
          assert.ok(block.text.trim().length > 0);
          assert.equal(
            block.text.startsWith('# '),
            false,
            `${article.id}: raw markdown heading leaked into block`
          );
        }
      }
    }
  }
});

test('filterBooks filters by category and search query across title, author, thesis, and verdict', () => {
  const categories = getBookCategories(BOOK_CATALOG_METAS);
  assert.ok(categories.includes('认知科学与思维哲学'));

  assert.equal(filterBooks(BOOK_CATALOG_METAS, {}).length, BOOK_CATALOG_METAS.length);
  assert.equal(
    filterBooks(BOOK_CATALOG_METAS, { category: '认知科学与思维哲学' }).length,
    1
  );
  assert.equal(
    filterBooks(BOOK_CATALOG_METAS, { category: '不存在的分类' }).length,
    0
  );
  assert.equal(
    filterBooks(BOOK_CATALOG_METAS, { query: '侯世达' })[0]?.slug,
    'surfaces-and-essences'
  );
  assert.equal(
    filterBooks(BOOK_CATALOG_METAS, { query: '厚砖头' })[0]?.slug,
    'surfaces-and-essences'
  );
  assert.equal(
    filterBooks(BOOK_CATALOG_METAS, { query: '完全不存在的关键词' }).length,
    0
  );
});

test('URL location parsing and serialization cleanly handle library, reader, and section routes', () => {
  assert.deepEqual(parseLocationState('', BOOK_CATALOG_METAS), {
    route: 'library',
    bookSlug: null,
    sectionId: null,
  });
  assert.deepEqual(parseLocationState('?book=unknown-slug', BOOK_CATALOG_METAS), {
    route: 'library',
    bookSlug: null,
    sectionId: null,
  });
  assert.deepEqual(parseLocationState('?book=surfaces-and-essences', BOOK_CATALOG_METAS), {
    route: 'reader',
    bookSlug: 'surfaces-and-essences',
    sectionId: null,
  });
  assert.deepEqual(
    parseLocationState('?book=surfaces-and-essences&section=article-03', BOOK_CATALOG_METAS),
    {
      route: 'reader',
      bookSlug: 'surfaces-and-essences',
      sectionId: 'article-03',
    }
  );
  assert.equal(buildLocationSearch('library', null), '');
  assert.equal(
    buildLocationSearch('reader', 'surfaces-and-essences', 'decision-card'),
    '?book=surfaces-and-essences'
  );
  assert.equal(
    buildLocationSearch('reader', 'surfaces-and-essences', 'article-03'),
    '?book=surfaces-and-essences&section=article-03'
  );
  assert.equal(
    getBookBySlug(BOOK_CATALOG_METAS, 'surfaces-and-essences')?.title,
    '《表象与本质》'
  );
});

test('outline anchors and scroll progress behave deterministically', () => {
  const anchors = getOutlineAnchors(BOOKS_CATALOG[0].dataset);
  assert.equal(anchors.length, 1 + BOOKS_CATALOG[0].dataset.articles.length);
  assert.equal(anchors[0].id, 'decision-card');
  assert.equal(anchors[1].id, 'article-01');
  assert.equal(anchors[anchors.length - 1].id, 'article-07');

  assert.equal(calculateScrollProgress(0, 1000, 1000), 0);
  assert.equal(calculateScrollProgress(0, 2000, 1000), 0);
  assert.equal(calculateScrollProgress(500, 2000, 1000), 50);
  assert.equal(calculateScrollProgress(1200, 2000, 1000), 100);
});
