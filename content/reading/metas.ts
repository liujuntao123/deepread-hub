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
  {
    slug: 'the-craft-of-writing',
    title: '《写作是门手艺（修订版）》',
    originalTitle: 'The Craft of Writing (Revised Edition)',
    author: '刘军强',
    publisherInfo: '天津人民出版社 / 果麦文化 2026（2020 初版）',
    publicationYear: '2026',
    category: '写作方法论与批判思维',
    readingTimeLabel: '7 篇连载 · 约 62 分钟',
    premiseHook:
      '从小到大写了十二年作文，为什么一碰毕业论文、行业调研和职场报告就瞬间哑火？在 AI 十秒吐出“预制菜金句”的今天，手工写作会不会沦为下一个非遗？从高考满分作文盲评翻车、酒吧高脚凳谜题到华为中美公关信，七篇深度解读拆透这本中国写字阶层的思维成人礼。',
    oneLineVerdict:
      '中文世界极稀缺的“说理写作思维操作系统”：它精准切中中国式应试作文的后遗症，用变量思维把上百本西方经典融成了接地气、极好读的实操指南，但底层明显偏重实证社科范式，并非全能万能药。',
    coreThesis:
      '说理写作绝非辞藻修饰或天赋灵感的副产品，而是一套以“清晰如透明玻璃”为美学、以“比较差异、寻找机制”的变量思维为引擎、以读者共情与反馈回路为闭环的可习得手艺；在 AI 批量生成预制菜文字的时代，亲手写作更是守住人类认知肌肉与独立判断力的最后防线。',
    stats: {
      articleCount: 7,
      totalChars: 34276,
      totalReadingMinutes: 62,
      overallScore: 4.3,
    },
  },
  {
    slug: 'homo-deus',
    title: '《未来简史》',
    originalTitle: 'Homo Deus: A Brief History of Tomorrow',
    author: '尤瓦尔·赫拉利',
    translator: '林俊宏 译',
    publisherInfo: '中信出版社 2017',
    publicationYear: '2016',
    category: '人类史与文明哲学',
    readingTimeLabel: '7 篇连载 · 约 56 分钟',
    premiseHook:
      '如果糖已经比火药更致命，饥荒、瘟疫与战争不再被视作天命，手握算法与基因编辑的智人会把方向盘打向哪里？在《未来简史》问世十周年的 2026 年，从贵族草坪、裂脑人圆谎、卡尼曼冷水实验到“智能与意识大分离”和数据主义，七篇专栏带你冷静检验哪些预言已成日常、哪些暴论已被现实修正。',
    oneLineVerdict:
      '半部被 2026 年 AI 浪潮精准印证的神预言，半部受限于 2016 年全球化滤镜与硅谷决定论的警世寓言：后半部关于“智能与意识脱钩”“算法接管权威”与“数据主义”极为震撼，但切忌把作者极端的还原论修辞当成科学定论。',
    coreThesis:
      '当人类凭借“现代契约”与人文主义逐步驯服饥荒、瘟疫与战争，并向长生、快乐与神性狂奔时，真正动摇人类中心地位的恰恰是人类自己造出的生命科学与人工智能——一旦“智能与意识脱钩”、无意识算法比人类更懂人类，“以人为中心”的人文主义将被“以信息流为中心”的数据主义推到退场边缘。',
    stats: {
      articleCount: 7,
      totalChars: 31355,
      totalReadingMinutes: 56,
      overallScore: 4.0,
    },
  },
];
