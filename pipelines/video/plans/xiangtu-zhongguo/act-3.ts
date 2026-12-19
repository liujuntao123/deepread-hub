import type { DeclarativeVideoScene } from '../../types.ts';

/**
 * 第三幕：家族男女（xt-seg-06 ~ xt-seg-07，578.1s -> 786.9s，14 镜，均长 14.9s/镜）
 * - 第 6 章《家族》：农家四五口简餐、西洋温馨小家庭 vs 中国父子婆媳纵轴“小家族”（句中硬切！）、耕织夫妻与乡下男人泡茶馆
 * - 第 7 章《男女有别》：激动 vs 了解、浮士德式冒险激情 vs 阿波罗式阿波罗求稳农耕、同性同辈圈子与女性情感压抑留白
 */
export const XIANGTU_ACT_3_SCENES: DeclarativeVideoScene[] = [
  {
    sceneId: 'a3-01',
    actId: 'act-3',
    startSegmentId: 'xt-seg-06',
    startBeatIndex: 0,
    endSegmentId: 'xt-seg-06',
    endBeatIndex: 1,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'fadeblack',
    imageFile: 'a3-01.png',
    shotCard: {
      sceneAnchor:
        'Dimly lit 1940s rural Chinese earthen farmhouse evening interior beneath heavy timber beams',
      shotScale: 'medium',
      focalAction:
        'A rural husband and wife in humble dark-blue cotton work clothes sitting across from each other beside a modest wooden table after dusk, each quietly focused on separate chores—him repairing a woven bamboo basket, her stitching cloth—calm and completely silent',
      moodLight:
        'Soft warm oil-lamp glow in deep quiet shadows, restrained emotional distance and everyday realism',
    },
  },
  {
    sceneId: 'a3-02',
    actId: 'act-3',
    startSegmentId: 'xt-seg-06',
    startBeatIndex: 2,
    endSegmentId: 'xt-seg-06',
    endBeatIndex: 3,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a3-02.png',
    shotCard: {
      sceneAnchor:
        'Simple sunlit 1940s Chinese farmhouse doorway overlooking small terraced fields (strictly no readable signs)',
      shotScale: 'medium',
      focalAction:
        'A small four-person rural household—aged grandparents and a young farming couple in plain cotton clothes—standing calmly beside farm tools and harvested grain baskets outside their modest clay cottage',
      moodLight:
        'Soft late-afternoon countryside daylight highlighting weathered clay walls and understated family dignity',
    },
  },
  {
    sceneId: 'a3-03',
    actId: 'act-3',
    startSegmentId: 'xt-seg-06',
    startBeatIndex: 4,
    endSegmentId: 'xt-seg-06',
    endBeatIndex: 4,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a3-03.png',
    shotCard: {
      sceneAnchor:
        'Cozy 1940s European middle-class living room beside a crackling stone fireplace at evening',
      shotScale: 'medium',
      focalAction:
        'A young Western husband and wife in modest vintage wool sweaters seated side by side on a warm armchair reading together in affectionate conversation while a small child plays peacefully on the rug before the hearth',
      moodLight:
        'Warm amber hearth firelight wrapping the nuclear couple in intimate domestic sanctuary',
    },
  },
  {
    sceneId: 'a3-04',
    actId: 'act-3',
    startSegmentId: 'xt-seg-06',
    startBeatIndex: 5,
    startPhrase: '它的主轴落在父子之间',
    endSegmentId: 'xt-seg-06',
    endBeatIndex: 5,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'dramatic',
    transition: 'none',
    imageFile: 'a3-04.png',
    shotCard: {
      sceneAnchor:
        'Solemn symmetrical central hall of a traditional 1940s Chinese timber family house (strictly no readable plaques or scrolls)',
      shotScale: 'medium',
      focalAction:
        'An elderly Chinese father and mother in formal dark-cloth tunics seated upright on high wooden chairs in the center, with their adult son standing respectfully behind the father and the daughter-in-law attending dutifully beside the mother, emphasizing the vertical generational axis',
      moodLight:
        'Dignified directional courtyard daylight falling symmetrically across aged timber pillars and grave composed faces',
    },
  },
  {
    sceneId: 'a3-05',
    actId: 'act-3',
    startSegmentId: 'xt-seg-06',
    startBeatIndex: 6,
    endSegmentId: 'xt-seg-06',
    endBeatIndex: 6,
    layout: 'cinema-frame',
    motion: 'pan-left',
    motionIntensity: 'normal',
    transition: 'quickfade',
    imageFile: 'a3-05.png',
    shotCard: {
      sceneAnchor:
        'Early morning 1940s rural Chinese terraced grain field and threshing yard',
      shotScale: 'establishing',
      focalAction:
        'A father and adult son working in disciplined synchronized rhythm plowing damp dark furrows together behind a water buffalo while weathered wooden ancestral roofs stand watch in the misty background',
      moodLight:
        'Crisp cool morning mist pierced by warm low sunbeams, evoking intergenerational continuity and duty',
    },
  },
  {
    sceneId: 'a3-06',
    actId: 'act-3',
    startSegmentId: 'xt-seg-06',
    startBeatIndex: 7,
    endSegmentId: 'xt-seg-06',
    endBeatIndex: 7,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a3-06.png',
    shotCard: {
      sceneAnchor:
        'Quiet sunlit 1940s rural Chinese stone courtyard during midday chores',
      shotScale: 'medium',
      focalAction:
        'A village woman in humble linen clothes quietly turning drying rice grain with a wooden rake on a bamboo mat in the foreground while her husband works silently at the far courtyard shed repairing a wooden plow, each keeping to their separate sphere',
      moodLight:
        'Clear natural midday sun softened by courtyard tree shadows, matter-of-fact division of labor',
    },
  },
  {
    sceneId: 'a3-07',
    actId: 'act-3',
    startSegmentId: 'xt-seg-06',
    startBeatIndex: 8,
    endSegmentId: 'xt-seg-06',
    endBeatIndex: 8,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'normal',
    transition: 'quickfade',
    imageFile: 'a3-07.png',
    shotCard: {
      sceneAnchor:
        'Lively 1940s Chinese market-town timber teahouse with wooden square tables and open latticed fronts (strictly no readable signs)',
      shotScale: 'medium',
      focalAction:
        'A cheerful group of rural Chinese men in plain cloth jackets and caps leaning over steaming porcelain lidded teacups and bamboo pipes, laughing heartily and gesturing freely in animated all-male camaraderie',
      moodLight:
        'Warm sunbeams cutting through rising tea steam and faint tobacco haze, vibrant authentic folk atmosphere',
    },
  },
  // ---- 第 7 章《男女有别》(xt-seg-07) ----
  {
    sceneId: 'a3-08',
    actId: 'act-3',
    startSegmentId: 'xt-seg-07',
    startBeatIndex: 0,
    endSegmentId: 'xt-seg-07',
    endBeatIndex: 1,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'dramatic',
    transition: 'fadeblack',
    imageFile: 'a3-08.png',
    shotCard: {
      sceneAnchor:
        'Dramatic windswept rocky northern European cliffside overlooking churning dark ocean waves at twilight (strictly no people, no humans)',
      shotScale: 'establishing',
      focalAction:
        'Restless foaming sea swells crashing fiercely against jagged dark basalt rocks beneath racing storm clouds, capturing the turbulent tension and restless agitation of raw passion',
      moodLight:
        'Moody tempestuous slate-blue twilight pierced by dramatic silver breaks in storm clouds',
    },
  },
  {
    sceneId: 'a3-09',
    actId: 'act-3',
    startSegmentId: 'xt-seg-07',
    startBeatIndex: 2,
    endSegmentId: 'xt-seg-07',
    endBeatIndex: 3,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a3-09.png',
    shotCard: {
      sceneAnchor:
        'Serene 1940s rural Chinese stone kitchen hearth at early morning (strictly no people, no humans)',
      shotScale: 'insert',
      focalAction:
        'Two worn matching blue-rimmed porcelain rice bowls and two pairs of seasoned bamboo chopsticks resting peacefully side by side on a scrubbed wooden table beside a gently steaming earthenware teapot, quiet unspoken harmony',
      moodLight:
        'Soft pearly morning window light illuminating rising steam and gentle domestic calm',
    },
  },
  {
    sceneId: 'a3-10',
    actId: 'act-3',
    startSegmentId: 'xt-seg-07',
    startBeatIndex: 4,
    endSegmentId: 'xt-seg-07',
    endBeatIndex: 5,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'normal',
    transition: 'quickfade',
    imageFile: 'a3-10.png',
    shotCard: {
      sceneAnchor:
        'Misty Alpine mountain ridge at dawn (strictly no people, no humans)',
      shotScale: 'establishing',
      focalAction:
        'A steep winding rugged mountain path climbing relentlessly toward jagged snow-dusted peaks disappearing into dramatic golden-gray clouds, embodying the Faustian spirit of endless striving and romantic conquest',
      moodLight:
        'Heroic high-contrast golden dawn rim light against deep cobalt alpine shadows',
    },
  },
  {
    sceneId: 'a3-11',
    actId: 'act-3',
    startSegmentId: 'xt-seg-07',
    startBeatIndex: 6,
    endSegmentId: 'xt-seg-07',
    endBeatIndex: 6,
    layout: 'cinema-frame',
    motion: 'zoom-out',
    motionIntensity: 'subtle',
    transition: 'none',
    imageFile: 'a3-11.png',
    shotCard: {
      sceneAnchor:
        'Tranquil sun-bathed valley of perfectly level ancient Chinese rice terraces mirroring a calm golden sky (strictly no people, no humans)',
      shotScale: 'establishing',
      focalAction:
        'Mirror-still flooded paddies curving in harmonious balanced tiers around a quiet cluster of gray-tiled village roofs, radiating serene Apollonian equilibrium and timeless order',
      moodLight:
        'Balanced warm golden afternoon sunlight with harmonious calm reflections and zero turbulence',
    },
  },
  {
    sceneId: 'a3-12',
    actId: 'act-3',
    startSegmentId: 'xt-seg-07',
    startBeatIndex: 7,
    endSegmentId: 'xt-seg-07',
    endBeatIndex: 7,
    layout: 'cinema-frame',
    motion: 'pan-left',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a3-12.png',
    shotCard: {
      sceneAnchor:
        'Sun-dappled 1940s rural Chinese village stone veranda beside a quiet lane',
      shotScale: 'medium',
      focalAction:
        'Four village women of similar age in modest indigo and faded-floral cotton tunics seated comfortably together on bamboo stools embroidering cloth shoes and sharing quiet warm laughter in their own relaxed female peer circle',
      moodLight:
        'Dappled golden afternoon sunlight through grapevine trellises, tender natural camaraderie',
    },
  },
  {
    sceneId: 'a3-13',
    actId: 'act-3',
    startSegmentId: 'xt-seg-07',
    startBeatIndex: 8,
    endSegmentId: 'xt-seg-07',
    endBeatIndex: 8,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a3-13.png',
    shotCard: {
      sceneAnchor:
        'Quiet shadowed timber window alcove inside a 1940s rural Chinese courtyard house',
      shotScale: 'closeup',
      focalAction:
        'A young Chinese rural woman in a plain blue cotton jacket seated quietly beside a wooden lattice window, her needlework resting paused in her lap as she gazes pensively out into the silent dusk courtyard',
      moodLight:
        'Delicate cool twilight window light grazing her quiet profile against deep warm interior shadows, poignant unspoken stillness',
    },
  },
  {
    sceneId: 'a3-14',
    actId: 'act-3',
    startSegmentId: 'xt-seg-07',
    startBeatIndex: 9,
    endSegmentId: 'xt-seg-07',
    endBeatIndex: 9,
    layout: 'cinema-frame',
    motion: 'zoom-out',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a3-14.png',
    shotCard: {
      sceneAnchor:
        'Empty quiet traditional Chinese wooden courtyard framed through a weathered stone moon-gate at dusk (strictly no people, no humans)',
      shotScale: 'medium',
      focalAction:
        'Closed lattice inner doors and an empty wooden bench sitting peacefully beneath twilight shadows, leaving quiet contemplative space for unseen voices inside traditional family order',
      moodLight:
        'Hushed fading dusk blue and a faint distant warm lantern glow',
    },
  },
];
