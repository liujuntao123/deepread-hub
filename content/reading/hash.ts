import type { BookEntry } from './types';

/**
 * Pure-JS 64-bit deterministic FNV-1a hex digest (16 hex chars).
 * Zero Node/WebCrypto dependencies so build pipelines and mobile/APK clients
 * compute identical content hashes for zero-waste incremental syncing.
 */
export function hashString64(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i += 1) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c ^ (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const hi = (h1 >>> 0).toString(16).padStart(8, '0');
  const lo = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${hi}${lo}`;
}

export function computeBookContentHash(book: BookEntry): string {
  const canonical = JSON.stringify({
    slug: book.slug,
    title: book.title,
    originalTitle: book.originalTitle,
    author: book.author,
    translator: book.translator || '',
    publisherInfo: book.publisherInfo,
    publicationYear: book.publicationYear,
    category: book.category,
    readingTimeLabel: book.readingTimeLabel,
    premiseHook: book.premiseHook,
    oneLineVerdict: book.oneLineVerdict,
    coreThesis: book.coreThesis,
    stats: book.stats,
    dataset: book.dataset,
  });
  return hashString64(canonical);
}
