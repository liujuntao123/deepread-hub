import type { DeclarativeVideoScene } from '../../types.ts';

/**
 * 第五幕：长老地缘（xt-seg-10 ~ xt-seg-11，1022.4s -> 1251.0s，15 镜，均长 15.2s/镜）
 * - 第 10–11 章《无为政治》《长老统治》：紫禁城远景、广西大瑶山陡峭石山、修长城崩盘、自给自足农家灶台、严父教幼童、长老石凳点拨
 * - 第 12 章《血缘和地缘》：门前祖籍灯笼、云南钱会账本、十里街集买卖、外来“新客”杂货铺、血缘身份 vs 地缘契约（句中硬切！）
 */
export const XIANGTU_ACT_5_SCENES: DeclarativeVideoScene[] = [
  {
    sceneId: 'a5-01',
    actId: 'act-5',
    startSegmentId: 'xt-seg-10',
    startBeatIndex: 0,
    endSegmentId: 'xt-seg-10',
    endBeatIndex: 1,
    layout: 'cinema-frame',
    motion: 'zoom-out',
    motionIntensity: 'subtle',
    transition: 'fadeblack',
    imageFile: 'a5-01.png',
    shotCard: {
      sceneAnchor:
        'Vast imperial Beijing glazed-tile palace rooftops fading into distant winter mist (strictly no people, no humans, strictly no readable plaques)',
      shotScale: 'establishing',
      focalAction:
        'Towering crimson walls and gilded dragon-ridge eaves standing high and remote above sweeping misty rooftops, evoking the vast distance between imperial throne and scattered peasant villages',
      moodLight:
        'Pale wintry golden sunlight veiled by cold silver atmospheric haze',
    },
  },
  {
    sceneId: 'a5-02',
    actId: 'act-5',
    startSegmentId: 'xt-seg-10',
    startBeatIndex: 2,
    endSegmentId: 'xt-seg-10',
    endBeatIndex: 2,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'normal',
    transition: 'quickfade',
    imageFile: 'a5-02.png',
    shotCard: {
      sceneAnchor:
        'Steep barren rocky limestone slopes of Guangxi Dayaoshan mountains in mist (strictly no people, no humans)',
      shotScale: 'establishing',
      focalAction:
        'Tiny stony hillside terraces scraped laboriously out of craggy gray mountain ridges with sparse patchy stalks of corn growing between jagged rocks, revealing the stark poverty of subsistence mountain agriculture',
      moodLight:
        'Cool overcast mountain mist clinging to austere gray limestone and thin ochre soil',
    },
  },
  {
    sceneId: 'a5-03',
    actId: 'act-5',
    startSegmentId: 'xt-seg-10',
    startBeatIndex: 3,
    endSegmentId: 'xt-seg-10',
    endBeatIndex: 3,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a5-03.png',
    shotCard: {
      sceneAnchor:
        'Rough dark wooden farm table inside a dim mountain hut (strictly no people, no humans)',
      shotScale: 'insert',
      focalAction:
        'A single chipped coarse stoneware bowl holding a modest portion of steamed coarse grain beside a worn iron sickle and dry corn husks, bare subsistence with zero surplus to extract',
      moodLight:
        'Stark austere side window light against deep shadowed timber, quiet economic gravity',
    },
  },
  {
    sceneId: 'a5-04',
    actId: 'act-5',
    startSegmentId: 'xt-seg-10',
    startBeatIndex: 4,
    endSegmentId: 'xt-seg-10',
    endBeatIndex: 4,
    layout: 'cinema-frame',
    motion: 'pan-left',
    motionIntensity: 'dramatic',
    transition: 'none',
    imageFile: 'a5-04.png',
    shotCard: {
      sceneAnchor:
        'Ancient windswept northern Chinese stone ramparts along a rugged barren mountain ridge at fiery dusk (strictly no readable banners)',
      shotScale: 'establishing',
      focalAction:
        'Distant weary silhouettes of ancient corvee laborers hauling heavy stone blocks up steep windswept slopes beneath a towering crumbling fortress wall against brooding crimson storm clouds',
      moodLight:
        'Dramatic smoldering dusk amber and dark charcoal storm clouds evoking coercive imperial overreach',
    },
  },
  {
    sceneId: 'a5-05',
    actId: 'act-5',
    startSegmentId: 'xt-seg-10',
    startBeatIndex: 5,
    endSegmentId: 'xt-seg-10',
    endBeatIndex: 5,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a5-05.png',
    shotCard: {
      sceneAnchor:
        'Quiet self-sufficient 1940s rural Chinese earthen stove kitchen (strictly no people, no humans)',
      shotScale: 'medium',
      focalAction:
        'A blackened cast-iron wok resting on a clay stove beside a coarse pottery salt jar, woven baskets of dried beans, bundles of firewood, and hanging cured herbs—everything a peasant family needs grown right behind their closed gate',
      moodLight:
        'Warm amber embers and slanted sunbeam through a small kitchen window illuminating calm self-reliance',
    },
  },
  {
    sceneId: 'a5-06',
    actId: 'act-5',
    startSegmentId: 'xt-seg-10',
    startBeatIndex: 6,
    endSegmentId: 'xt-seg-10',
    endBeatIndex: 8,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a5-06.png',
    shotCard: {
      sceneAnchor:
        'Sunlit 1940s rural Chinese earthen courtyard beside stacked bamboo baskets',
      shotScale: 'medium',
      focalAction:
        'A grave, firm Chinese father in a dark-blue cotton jacket kneeling patiently beside his six-year-old son, guiding the boy’s small hands to tie a traditional hemp sheaf knot with quiet paternal authority rather than anger',
      moodLight:
        'Warm golden morning sunlight capturing gentle firmness and intergenerational instruction',
    },
  },
  {
    sceneId: 'a5-07',
    actId: 'act-5',
    startSegmentId: 'xt-seg-10',
    startBeatIndex: 9,
    endSegmentId: 'xt-seg-10',
    endBeatIndex: 10,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a5-07.png',
    shotCard: {
      sceneAnchor:
        'Shaded stone terrace beneath an ancient banyan tree at a 1940s Chinese village square',
      shotScale: 'medium',
      focalAction:
        'A silver-bearded village elder in a plain gray cotton gown seated serenely on a weathered stone bench holding a bamboo walking stick, calmly instructing two respectful young villagers standing attentively before him with folded hands',
      moodLight:
        'Filtered warm afternoon leaf-dappled sunlight conveying quiet gerontocratic dignity',
    },
  },
  // ---- 第 12 章《血缘和地缘》(xt-seg-11) ----
  {
    sceneId: 'a5-08',
    actId: 'act-5',
    startSegmentId: 'xt-seg-11',
    startBeatIndex: 0,
    endSegmentId: 'xt-seg-11',
    endBeatIndex: 2,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'fadeblack',
    imageFile: 'a5-08.png',
    shotCard: {
      sceneAnchor:
        'Quiet traditional Jiangnan whitewashed gateway under curved gray tiles at New Year twilight (strictly no people, no humans, strictly no readable characters or calligraphy on lanterns)',
      shotScale: 'medium',
      focalAction:
        'A pair of glowing traditional round red oiled-paper clan lanterns hanging warmly beneath dark carved eaves beside weathered stone door drums, radiating ancestral bloodline memory through centuries',
      moodLight:
        'Warm crimson-amber lantern radiance against cool winter indigo twilight snow-free dusk',
    },
  },
  {
    sceneId: 'a5-09',
    actId: 'act-5',
    startSegmentId: 'xt-seg-11',
    startBeatIndex: 3,
    endSegmentId: 'xt-seg-11',
    endBeatIndex: 3,
    layout: 'cinema-frame',
    motion: 'pan-left',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a5-09.png',
    shotCard: {
      sceneAnchor:
        'Warm lantern-lit 1940s Chinese village courtyard table after dinner',
      shotScale: 'medium',
      focalAction:
        'Two smiling village relatives in plain cotton clothes pressing a cloth-wrapped gift parcel back and forth across a wooden table in polite warm insistence—an unclosed loop of mutual favors never settled cleanly in cash',
      moodLight:
        'Warm intimate lantern light illuminating gentle gestures and close kinship familiarity',
    },
  },
  {
    sceneId: 'a5-10',
    actId: 'act-5',
    startSegmentId: 'xt-seg-11',
    startBeatIndex: 4,
    endSegmentId: 'xt-seg-11',
    endBeatIndex: 4,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'normal',
    transition: 'quickfade',
    imageFile: 'a5-10.png',
    shotCard: {
      sceneAnchor:
        'Rustic wooden tea table inside a 1940s Yunnan rural courtyard pavilion (strictly no readable characters on books)',
      shotScale: 'insert',
      focalAction:
        'Stacks of antique silver coins, a polished rosewood abacus, and a folded blue cloth ledger resting cleanly beside white porcelain teacups, evoking a mutual credit association among non-kin friends',
      moodLight:
        'Crisp natural courtyard sidelight gleaming off silver coins and smooth wooden abacus beads',
    },
  },
  {
    sceneId: 'a5-11',
    actId: 'act-5',
    startSegmentId: 'xt-seg-11',
    startBeatIndex: 5,
    endSegmentId: 'xt-seg-11',
    endBeatIndex: 5,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'normal',
    transition: 'quickfade',
    imageFile: 'a5-11.png',
    shotCard: {
      sceneAnchor:
        'Winding misty 1940s Yunnan countryside dirt trail stretching miles across rolling hills at early dawn',
      shotScale: 'establishing',
      focalAction:
        'A long file of ordinary village farmers in straw hats and indigo tunics walking steadily miles outside their home village carrying bamboo shoulder-poles loaded with vegetables, baskets, and firewood toward a distant open-air periodic market',
      moodLight:
        'Golden dawn sun rays breaking across misty valley ridges and dusty winding market trails',
    },
  },
  {
    sceneId: 'a5-12',
    actId: 'act-5',
    startSegmentId: 'xt-seg-11',
    startBeatIndex: 6,
    endSegmentId: 'xt-seg-11',
    endBeatIndex: 6,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'normal',
    transition: 'quickfade',
    imageFile: 'a5-12.png',
    shotCard: {
      sceneAnchor:
        'Bustling 1940s Yunnan rural open-air periodic market square beneath canvas awnings (strictly no readable banners or shop signs)',
      shotScale: 'medium',
      focalAction:
        'Villagers and traveling traders standing calmly around wooden scales and cloth stalls weighing dry grain and inspecting pottery with crisp focused bargaining expressions, temporarily stepping outside kinship obligations into cool marketplace trade',
      moodLight:
        'Bright lively morning sunlight filtering through worn canvas stalls and swirling market dust',
    },
  },
  {
    sceneId: 'a5-13',
    actId: 'act-5',
    startSegmentId: 'xt-seg-11',
    startBeatIndex: 7,
    endSegmentId: 'xt-seg-11',
    endBeatIndex: 7,
    layout: 'cinema-frame',
    motion: 'pan-left',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a5-13.png',
    shotCard: {
      sceneAnchor:
        'Quiet modest 1940s wooden general store standing at the outer edge of a Chinese village (strictly no readable store signs or labels)',
      shotScale: 'medium',
      focalAction:
        'An outsider shopkeeper in a neat dark apron standing politely behind a worn wooden counter lined with glass jars of oil, salt, matches, and an abacus as a local peasant counts out copper coins on the tabletop to settle his account cleanly',
      moodLight:
        'Warm amber interior shadow meeting crisp daylight from the open timber shopfront',
    },
  },
  {
    sceneId: 'a5-14',
    actId: 'act-5',
    startSegmentId: 'xt-seg-11',
    startBeatIndex: 8,
    endSegmentId: 'xt-seg-11',
    endBeatIndex: 8,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a5-14.png',
    shotCard: {
      sceneAnchor:
        'Quiet dusk Chinese village courtyard beneath an ancient gnarled camphor tree (strictly no people, no humans)',
      shotScale: 'medium',
      focalAction:
        'Massive intertwined ancient roots gripping the dark village earth tightly around a weathered stone ancestral altar, symbolizing bloodline-rooted status society',
      moodLight:
        'Warm golden sunset glow fading across moss-covered bark and timeless roots',
    },
  },
  {
    sceneId: 'a5-15',
    actId: 'act-5',
    startSegmentId: 'xt-seg-11',
    startBeatIndex: 8,
    startPhrase: '而地缘，是从商业里',
    endSegmentId: 'xt-seg-11',
    endBeatIndex: 8,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'dramatic',
    transition: 'none',
    imageFile: 'a5-15.png',
    shotCard: {
      sceneAnchor:
        'Bustling 1940s Chinese riverfront commercial wharf at golden late afternoon (strictly no readable shop signs or boat names)',
      shotScale: 'establishing',
      focalAction:
        'Wooden cargo junks moored side by side along stone quays, wooden crates, hemp sacks, and distant dockworkers crossing gangplanks where commerce weaves strangers into a contract society',
      moodLight:
        'Crisp golden riverfront sunlight sparkling across rippling water and wooden masts',
    },
  },
];
