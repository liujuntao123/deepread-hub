export type FontScale = 'standard' | 'large';
export type AppRouteMode = 'library' | 'reader';

export interface ReviewDimension {
  id: string;
  label: string;
  /** Objective score from 0 to 5 (e.g. 4.5) */
  score: number;
  /** Candid 1–2 sentence judgment */
  verdict: string;
}

export interface BookBuyAdvice {
  notRecommendedFor: string[];
  recommendedFor: string[];
  skipReadingGuide: string;
}

export interface BookBoundarySummary {
  canDeliver: string[];
  cannotGuarantee: string[];
}

export interface BookDecisionCard {
  /** One-sentence distillation of the book's central claim */
  coreThesis: string;
  /** Weighted objective score from 0 to 5 (e.g. 3.6) */
  overallScore: number;
  /** Candid one-line editorial verdict for paying readers */
  oneLineVerdict: string;
  /** Multi-dimensional objective review scores */
  dimensions: ReviewDimension[];
  /** Honest purchase & skip-reading advice */
  buyAdvice: BookBuyAdvice;
  /** Epistemic boundaries: what the book's framework delivers vs cannot guarantee */
  boundarySummary: BookBoundarySummary;
}

export type ArticleBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'quote'; text: string; attribution?: string }
  | { type: 'list'; items: string[] };

export interface ColumnArticle {
  id: string;
  /** Two-digit display index, e.g. '01' .. '07' */
  indexLabel: string;
  /** Full article heading */
  title: string;
  /** Concise label for the left outline rail */
  shortLabel: string;
  /** Original book chapter coverage */
  sourceRange: string;
  /** Estimated reading time in minutes */
  readingMinutes: number;
  /** One-sentence summary for table-of-contents preview */
  leadSummary: string;
  /** Structured blocks faithfully preserving bold (**...**) and code (`...`) spans */
  blocks: ArticleBlock[];
}

export interface BookReadingDataset {
  decisionCard: BookDecisionCard;
  articles: ColumnArticle[];
}

export interface BookCatalogStats {
  articleCount: number;
  totalChars: number;
  totalReadingMinutes: number;
  overallScore: number;
}

export interface BookCatalogMeta {
  slug: string;
  title: string;
  originalTitle: string;
  author: string;
  translator?: string;
  publisherInfo: string;
  publicationYear: string;
  category: string;
  readingTimeLabel: string;
  premiseHook: string;
  oneLineVerdict: string;
  coreThesis: string;
  stats: BookCatalogStats;
}

export interface BookEntry extends BookCatalogMeta {
  dataset: BookReadingDataset;
}
