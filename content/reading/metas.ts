import type { BookCatalogMeta } from './types';

/**
 * Single source of truth for lightweight catalog metadata shared by:
 * - `catalog.ts` (public Web lazy-loading catalog)
 * - `registry.ts` (full reading registry for audits, tests, and external consumers)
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
  {
    slug: 'sapiens',
    title: '《人类简史》',
    originalTitle: 'Sapiens: A Brief History of Humankind',
    author: '尤瓦尔·赫拉利',
    translator: '林俊宏 译',
    publisherInfo: '中信出版社 2014',
    publicationYear: '2012',
    category: '人类史与文明哲学',
    readingTimeLabel: '7 篇连载 · 约 63 分钟',
    premiseHook:
      '七万年前还是食物链中段敲骨吸髓的小角色，智人凭什么一夜站上地球顶端？从标致汽车到小麦驯化人类、从会计师库辛的泥板到会变大的资本主义大饼，七篇深度解读带你穿行七万年，并站在 2026 年回头检验赫拉利哪些洞见依然锋利、哪些预判已被现实修正。',
    oneLineVerdict:
      '极顶级的“破执之书”，而非滴水不漏的世界通史：它用罕见的跨学科想象力一刀划开人类习以为常的共识幻觉，值得一读，但切忌把作者犀利的修辞暴论当成学界定论。',
    coreThesis:
      '智人之所以从食物链中段的边缘动物跃升为地球主宰，靠的是通过虚构故事让陌生人大规模协作的能力；但从认知革命、农业革命到科学革命，整体文明力量的暴涨从未自动换来个体幸福，反而将手握神力的智人推到了改写生命规则却不知自己究竟想要什么的危险路口。',
    stats: {
      articleCount: 7,
      totalChars: 34127,
      totalReadingMinutes: 63,
      overallScore: 4.2,
    },
  },
];
