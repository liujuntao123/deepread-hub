import type { BookContinuityBible } from '../../types.ts';

/**
 * 《表象与本质》全书七幕视觉连续性设定卡（Book Visual Continuity Bible）
 * 统一锁定全片 20 分钟的 35mm 纪录片胶片影调、书房与跨时代生活/科学现场视觉语言、人物衣着与首尾呼应母题。
 */
export const SURFACES_CONTINUITY_BIBLE: BookContinuityBible = {
  eraAndGeography:
    'Warm lived-in European, American, and Chinese everyday interiors and libraries (1950s–present) woven with authentic historical scientific settings: 17th-century philosopher chamber, 1610 Padua observatory, 16th-century Milan study, 1905 Bern Patent Office, and 1919 total solar eclipse.',
  paletteAndLighting:
    '35mm Kodak Vision3 cinematic documentary grading: warm amber-gold tungsten lamplight, honeyed afternoon window sunbeams, and rich dark walnut shadows contrasted cleanly against cool steel-blue computer/laboratory light for conceptual opposites.',
  recurringCharacters: [
    'Ordinary everyday people in modest, understated period-accurate natural fabrics (knit sweaters, wool jackets, linen shirts, plain cotton dresses) with authentic unposed documentary expressions',
    'Historically grounded European scholars and scientists (1610 astronomer, 17th-century philosopher, 1905 Bern patent clerk) framed with quiet documentary restraint and zero caricature',
  ],
  recurringMotifs: [
    'Warm sunlit European scholar wooden study desk with open hardcover book, brass lamp, and teacup (Act 1 opening a1-01 zoom-in <-> Act 7 finale a7-12 zoom-out visual callback)',
    'Luminous living flame, warm hearth embers, and delicate prismatic light arcs ("思维之火" and "脑虹") contrasting with cold rigid grids or sterile glass',
    'Everyday tactile objects (wooden tables, porcelain, glass, paper, brass instruments) carrying quiet metaphorical echoes across acts',
  ],
  wardrobeAndTaboos:
    'Strictly authentic humble everyday clothing; strictly zero readable Chinese, English, or Latin text, numbers, formulas, book titles, or shop signs; strictly zero unrequested humans in empty-environment or still-life shots; strictly no real modern politicians, no cartoon lines, no collage split-panels, and no graphic violence.',
};
