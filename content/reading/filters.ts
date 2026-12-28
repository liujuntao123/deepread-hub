import type {
  AppRouteMode,
  ArticleBlock,
  BookCatalogMeta,
  BookReadingDataset,
  ColumnArticle,
} from './types';

export interface OutlineAnchor {
  id: string;
  index: string;
  label: string;
  kind: 'decision' | 'article';
}

export interface BookSearchFilter {
  query?: string;
  category?: string;
}

export interface ParsedLocationState {
  route: AppRouteMode;
  bookSlug: string | null;
  sectionId: string | null;
}

function stripInlineMarkup(text: string): string {
  return text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`(.+?)`/g, '$1');
}

export function countBlockChars(blocks: ArticleBlock[]): number {
  let total = 0;
  for (const block of blocks) {
    if (block.type === 'list') {
      for (const item of block.items) {
        total += stripInlineMarkup(item).replace(/\s+/g, '').length;
      }
    } else {
      total += stripInlineMarkup(block.text).replace(/\s+/g, '').length;
    }
  }
  return total;
}

export function countArticleChars(article: ColumnArticle): number {
  return countBlockChars(article.blocks);
}

export function countDatasetChars(dataset: BookReadingDataset): number {
  return dataset.articles.reduce((sum, article) => sum + countArticleChars(article), 0);
}

export function getBookCategories(books: BookCatalogMeta[]): string[] {
  const seen = new Set<string>();
  const categories: string[] = [];
  for (const book of books) {
    if (!seen.has(book.category)) {
      seen.add(book.category);
      categories.push(book.category);
    }
  }
  return categories;
}

export function filterBooks<T extends BookCatalogMeta>(
  books: T[],
  filter: BookSearchFilter
): T[] {
  const normalizedQuery = (filter.query ?? '').trim().toLowerCase();
  const category = filter.category ?? 'all';

  return books.filter((book) => {
    if (category !== 'all' && book.category !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = [
      book.title,
      book.originalTitle,
      book.author,
      book.translator ?? '',
      book.category,
      book.premiseHook,
      book.oneLineVerdict,
      book.coreThesis,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function getBookBySlug<T extends BookCatalogMeta>(
  books: T[],
  slug: string | null | undefined
): T | undefined {
  if (!slug) return undefined;
  return books.find((b) => b.slug === slug);
}

export function parseLocationState(
  search: string,
  books: BookCatalogMeta[]
): ParsedLocationState {
  const params = new URLSearchParams(search);
  const rawBook = params.get('book');
  const rawSection = params.get('section');
  const matchedBook = getBookBySlug(books, rawBook);

  if (matchedBook) {
    return {
      route: 'reader',
      bookSlug: matchedBook.slug,
      sectionId: rawSection && rawSection.trim().length > 0 ? rawSection.trim() : null,
    };
  }

  return {
    route: 'library',
    bookSlug: null,
    sectionId: null,
  };
}

export function buildLocationSearch(
  route: AppRouteMode,
  bookSlug: string | null,
  sectionId?: string | null
): string {
  if (route === 'library' || !bookSlug) {
    return '';
  }
  const params = new URLSearchParams();
  params.set('book', bookSlug);
  if (sectionId && sectionId !== 'decision-card') {
    params.set('section', sectionId);
  }
  return `?${params.toString()}`;
}

export function getOutlineAnchors(dataset: BookReadingDataset): OutlineAnchor[] {
  return [
    {
      id: 'decision-card',
      index: 'CARD',
      label: '30 秒阅读决策卡',
      kind: 'decision',
    },
    ...dataset.articles.map((article) => ({
      id: article.id,
      index: article.indexLabel,
      label: article.shortLabel,
      kind: 'article' as const,
    })),
  ];
}

export function calculateScrollProgress(
  scrollY: number,
  scrollHeight: number,
  innerHeight: number
): number {
  const scrollable = scrollHeight - innerHeight;
  if (scrollable <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((scrollY / scrollable) * 100)));
}
