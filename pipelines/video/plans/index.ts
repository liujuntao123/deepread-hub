import type { BookVideoPlan } from '../types';
import { SURFACES_SOLO_VIDEO_PLAN } from './surfaces-and-essences/index';

export const SOLO_VIDEO_PLANS_BY_BOOK: Record<string, BookVideoPlan> = {
  [SURFACES_SOLO_VIDEO_PLAN.bookSlug]: SURFACES_SOLO_VIDEO_PLAN,
};
