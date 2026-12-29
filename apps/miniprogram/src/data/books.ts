import { BOOK_CATALOG_METAS } from '@content/reading/metas';
import { BOOKS_CATALOG, DEFAULT_BOOK_SLUG } from '@content/reading/registry';
import { filterBooks, getBookBySlug, getBookCategories } from '@content/reading/filters';
import type { BookCatalogMeta, BookEntry, BookReadingDataset } from '@content/reading/types';

export { BOOK_CATALOG_METAS, BOOKS_CATALOG, DEFAULT_BOOK_SLUG, filterBooks, getBookCategories };
export type { BookCatalogMeta, BookEntry, BookReadingDataset };

export function getBookEntryBySlug(slug: string | null | undefined): BookEntry {
  const matched = getBookBySlug(BOOKS_CATALOG, slug);
  return matched || BOOKS_CATALOG[0];
}

export function getCatalogNumber(slug: string): string {
  const index = BOOK_CATALOG_METAS.findIndex((item) => item.slug === slug);
  return String(Math.max(0, index) + 1).padStart(2, '0');
}
