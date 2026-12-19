import type { BookContinuityBible } from '../../types.ts';

/**
 * 《乡土中国》全书七幕视觉连续性设定卡（Book Visual Continuity Bible）
 * 统一锁定全片 27 分钟的时代地貌、胶片影调、人物衣着与首尾呼应母题，防止跨幕风格漂移。
 */
export const XIANGTU_CONTINUITY_BIBLE: BookContinuityBible = {
  eraAndGeography:
    '1930s–1940s Republican-era China (Jiangnan water towns, Yunnan countryside, northern Hebei/Zhangbei hills, Guangxi Dayaoshan mountains), shifting selectively to 1980s–present Chinese urban-rural scenes only in Act 7 contemporary reflection.',
  paletteAndLighting:
    'Warm earthy Kodak Vision3 35mm documentary tones: weathered gray clay tiles, damp fertile soil, warm amber kerosene/lantern light contrasting with cool silver morning mist and overcast steel-gray urban formality.',
  recurringCharacters: [
    'Young 1940s Chinese field sociologist (mid-30s, round wire-rimmed glasses, modest dark gray cloth long gown)',
    'Elderly 1993 retired scholar (83 years old, gentle silver hair, modest dark wool jacket, warm reflective eyes)',
    'Ordinary rural Chinese villagers in humble indigo, ash-gray, and undyed linen cotton tunics, straw hats, and weathered hands',
  ],
  recurringMotifs: [
    'Misty 1940s southern Chinese village nestled among terraced green paddies at dawn (Act 1 opening <-> Act 7 final callback)',
    'Rippling water rings on a quiet village river surface (差序格局)',
    'Warm glowing plain paper lanterns under dark wooden eaves vs cold modern glass/marble',
  ],
  wardrobeAndTaboos:
    'Strictly authentic humble historical attire; strictly no readable Chinese/English text, shop signs, banners, or calligraphy; strictly no unrequested people in still-life or empty-environment shots; zero modern gloss or stylized anime.',
};
