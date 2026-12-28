import { BOOK_CATALOG_METAS } from './metas';
import { BOOK_DATASET as SURFACES_AND_ESSENCES_DATASET } from './books/surfaces-and-essences';
import { BOOK_DATASET as SAPIENS_DATASET } from './books/sapiens';
import { BOOK_DATASET as THE_CRAFT_OF_WRITING_DATASET } from './books/the-craft-of-writing';
import { BOOK_DATASET as HOMO_DEUS_DATASET } from './books/homo-deus';
import type { BookEntry, BookReadingDataset } from './types';

const BOOK_DATASETS_BY_SLUG: Record<string, BookReadingDataset> = {
  'surfaces-and-essences': SURFACES_AND_ESSENCES_DATASET,
  sapiens: SAPIENS_DATASET,
  'the-craft-of-writing': THE_CRAFT_OF_WRITING_DATASET,
  'homo-deus': HOMO_DEUS_DATASET,
};

export const BOOKS_CATALOG: BookEntry[] = BOOK_CATALOG_METAS.map((meta) => {
  const dataset = BOOK_DATASETS_BY_SLUG[meta.slug];
  if (!dataset) {
    throw new Error(`Missing BOOK_DATASET registration for slug: ${meta.slug}`);
  }
  return {
    ...meta,
    dataset,
  };
});

export const DEFAULT_BOOK_SLUG = BOOKS_CATALOG[0].slug;
