import { CINEMATIC_DOCUMENTARY_STYLE_BIBLE } from '../../styleBible.ts';
import type { BookVideoPlan } from '../../types.ts';
import { XIANGTU_ACT_1_SCENES } from './act-1.ts';
import { XIANGTU_ACT_2_SCENES } from './act-2.ts';
import { XIANGTU_ACT_3_SCENES } from './act-3.ts';
import { XIANGTU_ACT_4_SCENES } from './act-4.ts';
import { XIANGTU_ACT_5_SCENES } from './act-5.ts';
import { XIANGTU_ACT_6_SCENES } from './act-6.ts';
import { XIANGTU_ACT_7_SCENES } from './act-7.ts';
import { XIANGTU_CONTINUITY_BIBLE } from './continuity.ts';

/**
 * 《乡土中国》全书七幕模块化电影纪录片分镜计划（109 镜 / 约 27.3 分钟 / 均长 15.0s/镜）
 *
 * 采用「宏观视觉设定卡锁定 + 七幕独立精造（每幕 ~3–4 分钟、单张 4×4 逐帧验收）+ 无损总装」架构：
 * - 第一幕（23 镜）：复用已审核 15 镜 pilot-01..15 + 新增 8 镜《文字下乡》
 * - 第二幕（16 镜）：差序格局与维系私人的道德（含“柴捆 → 石子落水波纹”句中硬切）
 * - 第三幕（14 镜）：纵轴小家族与男女有别（含西洋横轴 → 中国纵轴句中硬切）
 * - 第四幕（15 镜）：礼治秩序与无讼（昆明老太太、乡公所评理、县长苦笑）
 * - 第五幕（15 镜）：无为皇权、长老教化与血缘地缘（含“血缘身份 → 地缘契约”句中硬切）
 * - 第六幕（12 镜）：名实分离与从欲望到需要（含“知识成为新的时势权力”句中切镜）
 * - 第七幕（14 镜）：1947 后记、1993 晚年看见人、当代变形熟人网与开篇清晨村落视觉回扣
 */
export const XIANGTU_SOLO_VIDEO_PLAN: BookVideoPlan = {
  bookSlug: 'xiangtu-zhongguo',
  audioSource: 'solo',
  styleMode: 'cinema-documentary',
  subtitleStyle: 'cinema',
  styleBible: CINEMATIC_DOCUMENTARY_STYLE_BIBLE,
  continuity: XIANGTU_CONTINUITY_BIBLE,
  scenes: [
    ...XIANGTU_ACT_1_SCENES,
    ...XIANGTU_ACT_2_SCENES,
    ...XIANGTU_ACT_3_SCENES,
    ...XIANGTU_ACT_4_SCENES,
    ...XIANGTU_ACT_5_SCENES,
    ...XIANGTU_ACT_6_SCENES,
    ...XIANGTU_ACT_7_SCENES,
  ],
};
