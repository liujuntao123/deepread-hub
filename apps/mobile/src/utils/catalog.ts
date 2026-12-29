import type { BookCatalogMeta } from '@content/reading/types';

export type BookSortMode = 'default' | 'score_desc' | 'duration_asc';

export interface CategorySummary {
  name: string;
  count: number;
  anchorId: string;
}

export function getCategorySummaries(books: BookCatalogMeta[]): CategorySummary[] {
  const counts = new Map<string, number>();
  for (const book of books) {
    counts.set(book.category, (counts.get(book.category) || 0) + 1);
  }

  const list: CategorySummary[] = [];
  let idx = 0;
  counts.forEach((count, name) => {
    list.push({
      name,
      count,
      anchorId: `cat-${idx}`,
    });
    idx += 1;
  });
  return list;
}

export function sortBooks<T extends BookCatalogMeta>(
  books: T[],
  mode: BookSortMode
): T[] {
  if (mode === 'default') return books;
  const copy = [...books];
  if (mode === 'score_desc') {
    copy.sort((a, b) => b.stats.overallScore - a.stats.overallScore);
    return copy;
  }
  if (mode === 'duration_asc') {
    copy.sort(
      (a, b) => a.stats.totalReadingMinutes - b.stats.totalReadingMinutes
    );
    return copy;
  }
  return copy;
}
