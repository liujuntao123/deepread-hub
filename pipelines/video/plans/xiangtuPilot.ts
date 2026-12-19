import { CINEMATIC_DOCUMENTARY_STYLE_BIBLE } from '../styleBible.ts';
import type { BookVideoPlan } from '../types.ts';

/**
 * 《乡土中国》女声版 3 分钟电影级高密度切片样片分镜计划（开篇 + 第 1 章《乡土本色》，16 镜 / 约 3 分 23 秒）
 *
 * 升级亮点：
 * 1. 民国东方纪录片影调：统一 1930s–1940s 中国江南/云南/华北实拍质感，素朴棉布衣着、青石泥土、自然晨雾与烛灯
 * 2. 16 镜高密度切片（均长 12.7s/镜）：城乡互笑两幕 → 泥土双手 → 田野学者 → 竹尺舆图 → 草原锄地 → 红纸灶土 → 张北古碑 → 熟人院落 → 跨洋青花瓷 → 礼俗/法理对切
 * 3. 句中关键词锚点（startPhrase）：在“对应现代为了完成具体任务”实现“礼俗社会 → 法理社会”零延迟冷暖硬切
 * 4. 视觉回扣（Visual Callback）：第 16 镜以反向 zoom-out 回到第 1 镜薄雾炊烟中的中国乡土村落，首尾呼应
 */
export const XIANGTU_PILOT_VIDEO_PLAN: BookVideoPlan = {
  bookSlug: 'xiangtu-zhongguo',
  variant: 'pilot',
  audioSource: 'solo',
  styleMode: 'cinema-documentary',
  subtitleStyle: 'cinema',
  styleBible: CINEMATIC_DOCUMENTARY_STYLE_BIBLE,
  scenes: [
    {
      sceneId: 'p01',
      actId: 'act-1',
      startSegmentId: 'xt-seg-01',
      startBeatIndex: 0,
      endSegmentId: 'xt-seg-01',
      endBeatIndex: 2,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'subtle',
      transition: 'none',
      imageFile: 'pilot-01.png',
      shotCard: {
        sceneAnchor:
          'Early 1940s rural southern Chinese village nestled among terraced green rice paddies and winding earthen footpaths at dawn (strictly no people, no humans, no modern buildings or power lines)',
        shotScale: 'establishing',
        focalAction:
          'Clusters of weathered gray-tiled clay farmhouses resting quietly beside glistening terraced fields as thin wisps of pale morning cooking smoke drift lazily into soft valley mist',
        moodLight:
          'Poetic golden dawn sunlight breaking gently through cool silvery morning fog, nostalgic 35mm Eastern cinema tones',
      },
    },
    {
      sceneId: 'p02',
      actId: 'act-1',
      startSegmentId: 'xt-seg-01',
      startBeatIndex: 3,
      endSegmentId: 'xt-seg-01',
      endBeatIndex: 3,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'dramatic',
      transition: 'quickfade',
      imageFile: 'pilot-02.png',
      shotCard: {
        sceneAnchor:
          '1940s Republican-era Chinese city boulevard with stone paving and plane trees (strictly no readable store signs, license plates, or text)',
        shotScale: 'medium',
        focalAction:
          'A vintage 1930s black sedan braked sharply to a sudden halt in the street while an elderly rural Chinese farmer in a humble indigo cotton jacket carrying a cloth bundle pauses flustered and hesitant in the middle of the lane, as the irritated uniformed chauffeur leans slightly out of the car window frowning',
        moodLight:
          'Overcast cool daylight with crisp contrast between polished dark urban steel and humble dusty homespun cloth',
      },
    },
    {
      sceneId: 'p03',
      actId: 'act-1',
      startSegmentId: 'xt-seg-01',
      startBeatIndex: 4,
      endSegmentId: 'xt-seg-01',
      endBeatIndex: 4,
      layout: 'cinema-frame',
      motion: 'pan-right',
      motionIntensity: 'normal',
      transition: 'none',
      imageFile: 'pilot-03.png',
      shotCard: {
        sceneAnchor:
          'Sunlit 1940s Chinese countryside dirt ridge bordering a lush field of tall green cornstalks (maize)',
        shotScale: 'medium',
        focalAction:
          'A modest 1940s Chinese university female student with a short bob hairstyle wearing a simple pale-blue cotton qipao pointing earnestly at the tall broad-leaved green corn plants, while a weathered middle-aged farmer in a woven straw hat and humble linen shirt beside her lowers his gaze with a gentle, amused, kindly smile',
        moodLight:
          'Warm natural late-morning countryside sunlight filtering across vibrant green corn leaves, tender humanist realism',
      },
    },
    {
      sceneId: 'p04',
      actId: 'act-1',
      startSegmentId: 'xt-seg-01',
      startBeatIndex: 5,
      endSegmentId: 'xt-seg-01',
      endBeatIndex: 5,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'subtle',
      transition: 'quickfade',
      imageFile: 'pilot-04.png',
      shotCard: {
        sceneAnchor:
          'Sunlit Chinese farmland close-up focusing strictly on weathered hands framed from the forearms down (no faces)',
        shotScale: 'closeup',
        focalAction:
          'A pair of deeply calloused, sun-darkened farmer hands gently cupping a rich handful of dark moist fertile earth, fine soil grains catching warm shafts of afternoon sun above soft-focus green crops',
        moodLight:
          'Warm amber backlight illuminating fine soil texture and drifting golden dust motes, deep tactile dignity',
      },
    },
    {
      sceneId: 'p05',
      actId: 'act-1',
      startSegmentId: 'xt-seg-01',
      startBeatIndex: 6,
      endSegmentId: 'xt-seg-01',
      endBeatIndex: 6,
      layout: 'cinema-frame',
      motion: 'pan-left',
      motionIntensity: 'subtle',
      transition: 'fade',
      imageFile: 'pilot-05.png',
      shotCard: {
        sceneAnchor:
          'Humble 1940s wartime Chinese scholar wooden study room overlooking misty Yunnan hills at dusk (strictly no readable text)',
        shotScale: 'medium',
        focalAction:
          'A thoughtful 35-year-old Chinese sociologist in round wire-rimmed glasses and a modest dark gray traditional cloth long gown seated at a plain rough-hewn wooden desk, quietly writing field notes by hand beside a warm glass kerosene lamp',
        moodLight:
          'Warm amber oil-lamp glow illuminating the wooden desk against cool twilight blue hills outside the wooden lattice window',
      },
    },
    {
      sceneId: 'p06',
      actId: 'act-1',
      startSegmentId: 'xt-seg-01',
      startBeatIndex: 7,
      endSegmentId: 'xt-seg-01',
      endBeatIndex: 8,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'subtle',
      transition: 'quickfade',
      imageFile: 'pilot-06.png',
      shotCard: {
        sceneAnchor:
          'Aged dark rosewood Chinese scholar desk in quiet afternoon light (strictly no readable letters, characters, or numbers)',
        shotScale: 'insert',
        focalAction:
          'A smooth seasoned antique bamboo straightedge ruler resting diagonally across a hand-drawn vintage topographical ink sketch of rural village canals and fields, accompanied by round vintage spectacles and a plain celadon teacup',
        moodLight:
          'Slanting warm late-afternoon sunlight grazing handmade xuan paper texture and warm polished bamboo grain',
      },
    },
    {
      sceneId: 'p07',
      actId: 'act-1',
      startSegmentId: 'xt-seg-02',
      startBeatIndex: 0,
      endSegmentId: 'xt-seg-02',
      endBeatIndex: 1,
      layout: 'cinema-frame',
      motion: 'pan-right',
      motionIntensity: 'normal',
      transition: 'fadeblack',
      imageFile: 'pilot-07.png',
      shotCard: {
        sceneAnchor:
          'Vast windswept northern Inner Mongolian autumn steppe stretching toward a low pale horizon',
        shotScale: 'establishing',
        focalAction:
          'Amid miles of untouched golden pastoral grassland, one small neat rectangular plot of dark freshly tilled earth stands out in the foreground where a lone Chinese settler seen from behind in a padded cotton jacket bends steadily over a long-handled iron hoe',
        moodLight:
          'Expansive crisp northern autumn daylight under silver-gold clouds, stark visual poetry of agrarian rootedness',
      },
    },
    {
      sceneId: 'p08',
      actId: 'act-1',
      startSegmentId: 'xt-seg-02',
      startBeatIndex: 2,
      endSegmentId: 'xt-seg-02',
      endBeatIndex: 2,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'dramatic',
      transition: 'quickfade',
      imageFile: 'pilot-08.png',
      shotCard: {
        sceneAnchor:
          'Inside an open weathered 1930s brown leather travel suitcase resting on a wooden bench (strictly no text or characters)',
        shotScale: 'insert',
        focalAction:
          'Nestled gently on top of neatly folded plain cotton shirts sits a small square parcel lovingly wrapped in traditional matte red paper and tied with fine hemp string, one corner slightly folded back to reveal a pinch of dry gray-brown kitchen hearth clay soil',
        moodLight:
          'Intimate soft window light catching the deep crimson paper, coarse twine, and humble earthen dust with quiet emotional tenderness',
      },
    },
    {
      sceneId: 'p09',
      actId: 'act-1',
      startSegmentId: 'xt-seg-02',
      startBeatIndex: 3,
      endSegmentId: 'xt-seg-02',
      endBeatIndex: 3,
      layout: 'cinema-frame',
      motion: 'pan-left',
      motionIntensity: 'subtle',
      transition: 'fade',
      imageFile: 'pilot-09.png',
      shotCard: {
        sceneAnchor:
          'Quiet northern Chinese rural pine grove near Zhangbei in late autumn (strictly no people, no humans, strictly blurred weathered unreadable stone surfaces with no crisp text)',
        shotScale: 'medium',
        focalAction:
          'Several centuries-old moss-dappled gray bluestone ancestral tombstones standing serenely together among dry golden autumn grass and gnarled ancient pines, casting long calm shadows across the motionless hillside',
        moodLight:
          'Low amber late-afternoon northern sunlight filtering through pine needles, timeless solemn stillness',
      },
    },
    {
      sceneId: 'p10',
      actId: 'act-1',
      startSegmentId: 'xt-seg-02',
      startBeatIndex: 4,
      endSegmentId: 'xt-seg-02',
      endBeatIndex: 4,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'subtle',
      transition: 'fade',
      imageFile: 'pilot-10.png',
      shotCard: {
        sceneAnchor:
          'Warm 1940s traditional Chinese village courtyard beneath an old locust tree at golden dusk',
        shotScale: 'medium',
        focalAction:
          'Three generations of ordinary village neighbors in humble dark-blue and natural linen clothing sitting comfortably together on low wooden stools shelling beans, mending garments, and chatting softly as gentle kitchen smoke curls from a nearby tiled roof',
        moodLight:
          'Honeyed sunset golden-hour light wrapping earthen walls and familiar faces in quiet familial warmth',
      },
    },
    {
      sceneId: 'p11',
      actId: 'act-1',
      startSegmentId: 'xt-seg-02',
      startBeatIndex: 5,
      endSegmentId: 'xt-seg-02',
      endBeatIndex: 5,
      layout: 'cinema-frame',
      motion: 'pan-right',
      motionIntensity: 'subtle',
      transition: 'quickfade',
      imageFile: 'pilot-11.png',
      shotCard: {
        sceneAnchor:
          'Timeworn flagstone lane beside a stone arch bridge at the entrance of an old 1940s Jiangnan village (strictly no readable signs)',
        shotScale: 'medium',
        focalAction:
          'Two ordinary middle-aged village neighbors in simple cotton tunics pausing warmly under an ancient elm tree, one handing over a woven bamboo basket of fresh greens with an easy trusting nod, no papers or money exchanged',
        moodLight:
          'Soft late-afternoon warm sidelight reflecting off smooth worn flagstones and whitewashed village walls',
      },
    },
    {
      sceneId: 'p12',
      actId: 'act-1',
      startSegmentId: 'xt-seg-02',
      startBeatIndex: 6,
      endSegmentId: 'xt-seg-02',
      endBeatIndex: 6,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'normal',
      transition: 'fadeblack',
      imageFile: 'pilot-12.png',
      shotCard: {
        sceneAnchor:
          'Quiet 19th-century European harbor merchant timber warehouse interior (strictly no people, no humans, strictly no readable shipping labels or letters)',
        shotScale: 'medium',
        focalAction:
          'A newly pried-open vintage pinewood overseas shipping crate packed with golden straw cushioning, revealing exquisite handmade Chinese blue-and-white porcelain vases and delicate bowls gleaming softly inside',
        moodLight:
          'Atmospheric north-window harbor daylight illuminating cool cobalt porcelain glaze against warm aged wood and straw',
      },
    },
    {
      sceneId: 'p13',
      actId: 'act-1',
      startSegmentId: 'xt-seg-02',
      startBeatIndex: 7,
      endSegmentId: 'xt-seg-02',
      endBeatIndex: 7,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'subtle',
      transition: 'quickfade',
      imageFile: 'pilot-13.png',
      shotCard: {
        sceneAnchor:
          'Quiet traditional Chinese village ancestral hall wooden threshold at blue-hour dusk (strictly no people, no humans, strictly no readable plaques or calligraphy)',
        shotScale: 'medium',
        focalAction:
          'Heavy weathered wooden double doors left gently ajar beneath curved clay eaves as two warm glowing plain paper lanterns sway softly in the evening breeze, casting warm pools of amber light across centuries-worn stone steps',
        moodLight:
          'Warm glowing lantern amber set against deep serene twilight blue, quiet communal heritage',
      },
    },
    {
      sceneId: 'p14',
      actId: 'act-1',
      startSegmentId: 'xt-seg-02',
      startBeatIndex: 7,
      startPhrase: '对应现代为了完成具体任务',
      endSegmentId: 'xt-seg-02',
      endBeatIndex: 8,
      layout: 'cinema-frame',
      motion: 'pan-left',
      motionIntensity: 'dramatic',
      transition: 'none',
      imageFile: 'pilot-14.png',
      shotCard: {
        sceneAnchor:
          'Imposing 1940s modern metropolitan marble bank and municipal contract hall (strictly no readable signs or text)',
        shotScale: 'medium',
        focalAction:
          'Towering cold gray marble pillars and symmetrical iron teller windows where anonymous clerks and citizens in identical dark tailored wool suits walk briskly past each other with briefcases and stamped documents without making eye contact',
        moodLight:
          'Cool impersonal overhead skylight, crisp geometric symmetry, and desaturated steel-gray modern formality',
      },
    },
    {
      sceneId: 'p15',
      actId: 'act-1',
      startSegmentId: 'xt-seg-02',
      startBeatIndex: 9,
      endSegmentId: 'xt-seg-02',
      endBeatIndex: 9,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'subtle',
      transition: 'quickfade',
      imageFile: 'pilot-15.png',
      shotCard: {
        sceneAnchor:
          'Quiet wooden scholar study table in soft evening lamplight (strictly no readable words or legible text on pages)',
        shotScale: 'insert',
        focalAction:
          'An aged open sociology monograph with softly blurred cream paper pages, a vintage fountain pen and wooden graphite pencil resting gently across the open margin beside a faint pencil underline mark',
        moodLight:
          'Calm warm reading-lamp glow highlighting paper grain and brass pen nib against deep quiet desk shadows',
      },
    },
    {
      sceneId: 'p16',
      actId: 'act-1',
      startSegmentId: 'xt-seg-02',
      startBeatIndex: 9,
      startPhrase: '当年讲稿仓促成书',
      endSegmentId: 'xt-seg-02',
      endBeatIndex: 9,
      layout: 'cinema-frame',
      motion: 'zoom-out',
      motionIntensity: 'subtle',
      transition: 'fade',
      reuseExistingFrame: true,
      imageFile: 'pilot-01.png',
    },
  ],
};
