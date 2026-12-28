import { CINEMATIC_DOCUMENTARY_STYLE_BIBLE } from '../../styleBible.ts';
import type { BookVideoPlan } from '../../types.ts';
import { SURFACES_ACT_1_SCENES } from './act-1.ts';
import { SURFACES_ACT_2_SCENES } from './act-2.ts';
import { SURFACES_ACT_3_SCENES } from './act-3.ts';
import { SURFACES_ACT_4_SCENES } from './act-4.ts';
import { SURFACES_ACT_5_SCENES } from './act-5.ts';
import { SURFACES_ACT_6_SCENES } from './act-6.ts';
import { SURFACES_ACT_7_SCENES } from './act-7.ts';
import { SURFACES_CONTINUITY_BIBLE } from './continuity.ts';

/**
 * 《表象与本质》全书七幕深度重构版电影纪录片分镜计划（106 镜 / 约 27–29 分钟 / 均长 ~15.5s/镜）
 *
 * 采用「宏观视觉设定卡锁定 + 七幕独立精造（每幕 13–16 镜、单张 4×4 逐帧验收）+ 无损总装」架构：
 * - 第一幕（15 镜）：思维之火（心算悖论、超级电子蠢货、词典抽屉与轭式搭配、霍布斯鬼火、棱镜炉火总纲）
 * - 第二幕（16 镜）：概念岩钉（提姆玩沙、李尼塑料卡车 → 马路真卡车句中硬切、伽利略木星卫星、冶金学家、巴黎露天咖啡馆虚词“但是”、手机 vs 钢琴黑箱、老李积木、酸葡萄、行人智能、悬崖岩钉）
 * - 第三幕（16 镜）：抽象阶梯（深海游鱼、大峡谷蚂蚁 → 埃及神庙瓶盖视觉硬切、四十年脑虹、玻璃杯自传、电子桌面、巴黎街头手风琴“春天的肖邦”、豆腐图谱、捅木塞、1980 年代鼠标破界）
 * - 第四幕（15 镜）：已知牢笼（感官镜头、“概念键盘”琴键竞速、白开水递一美元、机场躲飓风、麦克白效应、纽约阴云、印第安纳 → 博洛尼亚柠檬阴影句中切、出隧道铁轨）
 * - 第五幕（15 镜）：表象大路（拿铁小木棍 → 划艇配标枪句中硬切、西单空车位、马岛与多米诺、表象大路、微领域格式塔木块美学、举盘放下框架整合、南书房机翻与深海帆船）
 * - 第六幕（16 镜）：物理巅峰（剃须膏、拟技术化、英国汽油与等号、巴西巧克力与除法、文具 vs 芭蕾与思维模拟、卡尔达诺与邦贝利群论、伯尔尼专利局光量子、手电筒与石块金光、自由落体失重舱、1919 日全食、非欧旋转木马、星空天文台）
 * - 第七幕（13 镜）：梦醒合一（午夜电话、牛肉土豆 vs 香料、门把手、花园婚礼、古典天球仪与冥王星、探戈、盐与糖、晨光梦醒、大模型回看与开篇书桌视觉回扣）
 */
export const SURFACES_SOLO_VIDEO_PLAN: BookVideoPlan = {
  bookSlug: 'surfaces-and-essences',
  audioSource: 'solo',
  styleMode: 'cinema-documentary',
  subtitleStyle: 'cinema',
  styleBible: CINEMATIC_DOCUMENTARY_STYLE_BIBLE,
  continuity: SURFACES_CONTINUITY_BIBLE,
  scenes: [
    ...SURFACES_ACT_1_SCENES,
    ...SURFACES_ACT_2_SCENES,
    ...SURFACES_ACT_3_SCENES,
    ...SURFACES_ACT_4_SCENES,
    ...SURFACES_ACT_5_SCENES,
    ...SURFACES_ACT_6_SCENES,
    ...SURFACES_ACT_7_SCENES,
  ],
};
