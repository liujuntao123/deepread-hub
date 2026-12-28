import type { BookCatalogMeta } from './types';

/**
 * Single source of truth for lightweight catalog metadata shared by:
 * - `catalog.ts` (public Web lazy-loading catalog)
 * - `registry.ts` (full reading registry for workbench, pipelines, and tests)
 */
export const BOOK_CATALOG_METAS: BookCatalogMeta[] = [
  {
    slug: 'surfaces-and-essences',
    title: '《表象与本质》',
    originalTitle: 'Surfaces and Essences: Analogy as the Fuel and Fire of Thinking',
    author: '侯世达、桑德尔',
    translator: '胡海、陈祺、刘健 译',
    publisherInfo: '浙江人民出版社 / 湛庐文化 2018',
    publicationYear: '2013',
    category: '认知科学与思维哲学',
    readingTimeLabel: '7 篇连载 · 约 49 分钟',
    premiseHook:
      '2022 年底 ChatGPT 横空出世，为什么大语言模型让人觉得“懂我”，而传统计算机算得再快却只是“超级电子蠢货”？从一岁小孩认妈、伽利略看见木星卫星，到 249 名初中生写不出“越除越大”与爱因斯坦撬动弯曲时空，七篇专栏带你把 900 页思维巨著彻底读薄、读透。',
    oneLineVerdict:
      '思想极其值钱，书却写得太胖：一个能重塑世界观的顶级核心洞见，包在了一本 900 页、案例极其繁复的厚砖头里。',
    coreThesis:
      '人类思维的引擎既不是词典抽屉式的边界分类，也不是冷冰冰的形式逻辑演绎，而是每时每刻都在后台运转的“通过类比进行范畴化”——范畴化与作类比本是一体两面，通往事物本质的大路正是从表象开始的。',
    stats: {
      articleCount: 7,
      totalChars: 28279,
      totalReadingMinutes: 49,
      overallScore: 3.6,
    },
  },
];
