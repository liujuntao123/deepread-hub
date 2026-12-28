import { BOOK_CATALOG_METAS } from './metas';
import type { BookCatalogMeta, BookReadingDataset } from './types';

export { BOOK_CATALOG_METAS };

export async function loadBookDataset(slug: string): Promise<BookReadingDataset> {
  switch (slug) {
    case 'surfaces-and-essences':
      return (await import('./books/surfaces-and-essences')).BOOK_DATASET;
    case 'sapiens':
      return (await import('./books/sapiens')).BOOK_DATASET;
    case 'the-craft-of-writing':
      return (await import('./books/the-craft-of-writing')).BOOK_DATASET;
    case 'homo-deus':
      return (await import('./books/homo-deus')).BOOK_DATASET;
    default:
      throw new Error(`Unknown reading book slug: ${slug}`);
  }
}

export type { BookCatalogMeta };
