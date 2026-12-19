import type { BookVideoPlan } from '../types';
import { AMUSING_VIDEO_PLAN } from './amusing';
import { AMUSING_PILOT_VIDEO_PLAN } from './amusingPilot';
import { AMUSING_SOLO_VIDEO_PLAN } from './amusingSolo';
import { SURFACES_PILOT_VIDEO_PLAN } from './surfacesPilot';
import { SURFACES_SOLO_VIDEO_PLAN } from './surfacesSolo';
import { XIANGTU_SOLO_VIDEO_PLAN } from './xiangtu-zhongguo/index';
import { XIANGTU_PILOT_VIDEO_PLAN } from './xiangtuPilot';
import { XIANGTU_VIDEO_PLAN } from './xiangtuZhongguo';

export const VIDEO_PLANS_BY_BOOK: Record<string, BookVideoPlan> = {
  [AMUSING_VIDEO_PLAN.bookSlug]: AMUSING_VIDEO_PLAN,
  [XIANGTU_VIDEO_PLAN.bookSlug]: XIANGTU_VIDEO_PLAN,
};

export const SOLO_VIDEO_PLANS_BY_BOOK: Record<string, BookVideoPlan> = {
  [AMUSING_SOLO_VIDEO_PLAN.bookSlug]: AMUSING_SOLO_VIDEO_PLAN,
  [`${AMUSING_PILOT_VIDEO_PLAN.bookSlug}:pilot`]: AMUSING_PILOT_VIDEO_PLAN,
  [SURFACES_SOLO_VIDEO_PLAN.bookSlug]: SURFACES_SOLO_VIDEO_PLAN,
  [`${SURFACES_PILOT_VIDEO_PLAN.bookSlug}:pilot`]: SURFACES_PILOT_VIDEO_PLAN,
  [XIANGTU_SOLO_VIDEO_PLAN.bookSlug]: XIANGTU_SOLO_VIDEO_PLAN,
  [`${XIANGTU_PILOT_VIDEO_PLAN.bookSlug}:pilot`]: XIANGTU_PILOT_VIDEO_PLAN,
};
