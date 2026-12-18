import type { BookVideoPlan } from '../types';
import { AMUSING_VIDEO_PLAN } from './amusing';
import { AMUSING_SOLO_VIDEO_PLAN } from './amusingSolo';
import { XIANGTU_VIDEO_PLAN } from './xiangtuZhongguo';

export const VIDEO_PLANS_BY_BOOK: Record<string, BookVideoPlan> = {
  [AMUSING_VIDEO_PLAN.bookSlug]: AMUSING_VIDEO_PLAN,
  [XIANGTU_VIDEO_PLAN.bookSlug]: XIANGTU_VIDEO_PLAN,
};

export const SOLO_VIDEO_PLANS_BY_BOOK: Record<string, BookVideoPlan> = {
  [AMUSING_SOLO_VIDEO_PLAN.bookSlug]: AMUSING_SOLO_VIDEO_PLAN,
};
