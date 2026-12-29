import fs from 'node:fs/promises';
import path from 'node:path';
import { computeBookContentHash, hashString64 } from '../content/reading/hash.ts';
import { BOOKS_CATALOG } from '../content/reading/registry.ts';
import type { BookCatalogMeta, BookEntry } from '../content/reading/types.ts';

export interface StaticCatalogBookItem extends BookCatalogMeta {
  contentHash: string;
  bookUrl: string;
}

export interface StaticCatalogResponse {
  schemaVersion: 1;
  catalogHash: string;
  generatedAt: string;
  books: StaticCatalogBookItem[];
}

export interface StaticBookDetailResponse {
  schemaVersion: 1;
  slug: string;
  contentHash: string;
  book: BookEntry;
}

export function buildStaticApiPayloads(
  books: BookEntry[],
  generatedAt = new Date().toISOString()
): {
  catalog: StaticCatalogResponse;
  details: StaticBookDetailResponse[];
} {
  const catalogItems: StaticCatalogBookItem[] = [];
  const details: StaticBookDetailResponse[] = [];

  for (const book of books) {
    const contentHash = computeBookContentHash(book);
    const { dataset: _dataset, ...meta } = book;
    catalogItems.push({
      ...meta,
      contentHash,
      bookUrl: `books/${encodeURIComponent(book.slug)}.json`,
    });
    details.push({
      schemaVersion: 1,
      slug: book.slug,
      contentHash,
      book,
    });
  }

  const catalogHash = hashString64(
    catalogItems.map((b) => `${b.slug}:${b.contentHash}`).join('|')
  );

  return {
    catalog: {
      schemaVersion: 1,
      catalogHash,
      generatedAt,
      books: catalogItems,
    },
    details,
  };
}

export async function exportStaticApi(outDir: string): Promise<{
  bookCount: number;
  catalogHash: string;
}> {
  const booksDir = path.join(outDir, 'books');
  await fs.rm(outDir, { recursive: true, force: true });
  await fs.mkdir(booksDir, { recursive: true });

  const { catalog, details } = buildStaticApiPayloads(BOOKS_CATALOG);

  await fs.writeFile(
    path.join(outDir, 'catalog.json'),
    JSON.stringify(catalog),
    'utf8'
  );

  for (const detail of details) {
    await fs.writeFile(
      path.join(booksDir, `${detail.slug}.json`),
      JSON.stringify(detail),
      'utf8'
    );
  }

  return {
    bookCount: details.length,
    catalogHash: catalog.catalogHash,
  };
}

async function main() {
  const root = process.cwd();
  const apiDir = path.join(root, 'dist', 'api');
  const result = await exportStaticApi(apiDir);
  console.log(
    `✓ Exported static JSON API to ${path.relative(root, apiDir)}/ (${result.bookCount} books, catalogHash=${result.catalogHash})`
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
