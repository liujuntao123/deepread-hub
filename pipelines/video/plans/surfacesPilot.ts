import { CINEMATIC_DOCUMENTARY_STYLE_BIBLE } from '../styleBible.ts';
import type { BookVideoPlan } from '../types.ts';

/**
 * 《表象与本质》女声版 3 分钟电影级高密度切片样片分镜计划（第一幕：思维之火，15 镜 / 约 2 分 56 秒）
 *
 * 升级亮点：
 * 1. 镜头切片化：平均 11.8s/镜，涵盖日常心算 → 记忆影院 → 冰冷机房 → 词典与“包”的具象组接 → 意大利晨浴 → 乐器棋盘 → 霍布斯烛火
 * 2. 句中关键词锚点（startPhrase）：在“三年前看过的一部电影”精准切入电影院光束记忆
 * 3. 动态剪辑语法：硬切（none）、短溶（quickfade 0.18s）、慢溶（fade 0.72s）、时空跌黑（fadeblack 0.76s）
 * 4. 视觉回扣（Visual Callback）：第 15 镜以反向 zoom-out 回到第 1 镜午后学者书桌，首尾呼应
 */
export const SURFACES_PILOT_VIDEO_PLAN: BookVideoPlan = {
  bookSlug: 'surfaces-and-essences',
  variant: 'pilot',
  audioSource: 'solo',
  styleMode: 'cinema-documentary',
  subtitleStyle: 'cinema',
  styleBible: CINEMATIC_DOCUMENTARY_STYLE_BIBLE,
  scenes: [
    {
      sceneId: 'p01',
      actId: 'act-1',
      startSegmentId: 'se-seg-01',
      startBeatIndex: 0,
      endSegmentId: 'se-seg-01',
      endBeatIndex: 1,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'subtle',
      transition: 'none',
      reuseExistingFrame: true,
      imageFile: 'cinema-01.png',
    },
    {
      sceneId: 'p02',
      actId: 'act-1',
      startSegmentId: 'se-seg-01',
      startBeatIndex: 2,
      endSegmentId: 'se-seg-01',
      endBeatIndex: 3,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'normal',
      transition: 'quickfade',
      imageFile: 'pilot-01.png',
      shotCard: {
        sceneAnchor:
          'Quiet sunlit European neighborhood cafe window table in late afternoon',
        shotScale: 'closeup',
        focalAction:
          'An ordinary young woman in a modest cream knit crewneck sweater pausing mid-thought with her chin resting gently on one hand, gazing out the rain-streaked window with mild puzzled concentration, a closed linen notebook and ceramic coffee cup untouched on the wooden table before her',
        moodLight:
          'Soft natural late-afternoon window light with gentle warm shadows and authentic 35mm documentary grain',
      },
    },
    {
      sceneId: 'p03',
      actId: 'act-1',
      startSegmentId: 'se-seg-01',
      startBeatIndex: 3,
      startPhrase: '三年前看过的一部电影',
      endSegmentId: 'se-seg-01',
      endBeatIndex: 3,
      layout: 'cinema-frame',
      motion: 'pan-left',
      motionIntensity: 'subtle',
      transition: 'quickfade',
      imageFile: 'pilot-02.png',
      shotCard: {
        sceneAnchor:
          'Quiet vintage art-house cinema auditorium in darkness (strictly no people, no humans, no text on screen)',
        shotScale: 'medium',
        focalAction:
          'Rows of worn deep burgundy velvet theater seats bathed in the faint hazy blue-amber reflection of an out-of-focus movie screen, while a luminous dust-filled projector beam slices diagonally overhead across the hushed empty hall',
        moodLight:
          'Nostalgic volumetric projector haze, dreamy fading silver-blue glow and warm dark crimson shadows',
      },
    },
    {
      sceneId: 'p04',
      actId: 'act-1',
      startSegmentId: 'se-seg-01',
      startBeatIndex: 4,
      endSegmentId: 'se-seg-01',
      endBeatIndex: 4,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'dramatic',
      transition: 'none',
      reuseExistingFrame: true,
      imageFile: 'cinema-02.png',
    },
    {
      sceneId: 'p05',
      actId: 'act-1',
      startSegmentId: 'se-seg-01',
      startBeatIndex: 5,
      endSegmentId: 'se-seg-01',
      endBeatIndex: 5,
      layout: 'cinema-frame',
      motion: 'pan-right',
      motionIntensity: 'normal',
      transition: 'quickfade',
      imageFile: 'pilot-03.png',
      shotCard: {
        sceneAnchor:
          'Dark chilled mainframe computer data center hardware rack (strictly no readable letters or numbers)',
        shotScale: 'insert',
        focalAction:
          'Precision rows of dark metallic server blades, tightly bundled optical cables, and rigid geometric grids of tiny cold cyan and emerald LED indicator lights gleaming in sterile mechanical order',
        moodLight:
          'Clinical steel-blue and cold cyan reflections across brushed dark aluminum, razor-sharp macro depth',
      },
    },
    {
      sceneId: 'p06',
      actId: 'act-1',
      startSegmentId: 'se-seg-01',
      startBeatIndex: 6,
      endSegmentId: 'se-seg-01',
      endBeatIndex: 7,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'normal',
      transition: 'none',
      imageFile: 'pilot-04.png',
      shotCard: {
        sceneAnchor:
          'Uninhabited quiet study desk at night (strictly no people, no humans, strictly no readable text or characters on screen or pages)',
        shotScale: 'medium',
        focalAction:
          'A glowing pale-white computer monitor displaying an abstract empty search glow on the left side of the oak desk, sharply contrasted on the right by a warm brass desk lamp illuminating an open worn novel and a handwritten folded note beside a steaming porcelain teacup',
        moodLight:
          'Split color-temperature cinematography: cold sterile screen light versus rich warm amber reading lamp glow',
      },
    },
    {
      sceneId: 'p07',
      actId: 'act-1',
      startSegmentId: 'se-seg-01',
      startBeatIndex: 8,
      endSegmentId: 'se-seg-01',
      endBeatIndex: 8,
      layout: 'cinema-frame',
      motion: 'zoom-out',
      motionIntensity: 'subtle',
      transition: 'fade',
      imageFile: 'pilot-05.png',
      shotCard: {
        sceneAnchor:
          'Empty quiet university computer room at rainy midnight (strictly no people, no humans)',
        shotScale: 'medium',
        focalAction:
          'A towering hulking vintage mainframe cabinet standing isolated beneath cool fluorescent ceiling tubes beside a tall rain-streaked glass window overlooking distant warm golden blurred streetlights of the living city outside',
        moodLight:
          'Cold misty turquoise interior fluorescent light contrasted against warm distant amber bokeh through rain',
      },
    },
    {
      sceneId: 'p08',
      actId: 'act-1',
      startSegmentId: 'se-seg-02',
      startBeatIndex: 0,
      endSegmentId: 'se-seg-02',
      endBeatIndex: 0,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'normal',
      transition: 'fadeblack',
      imageFile: 'pilot-06.png',
      shotCard: {
        sceneAnchor:
          'Dark walnut scholar desk in quiet late-afternoon light (strictly no readable letters or printed words, pages softly out of focus)',
        shotScale: 'insert',
        focalAction:
          'A massive antique leather-bound unabridged dictionary lying open with thick gilded deckle-edged pages curling gently upward, an antique brass magnifying glass resting across the center spine',
        moodLight:
          'Warm golden slanting sunbeam grazing textured paper fiber and polished brass against deep mahogany shadows',
      },
    },
    {
      sceneId: 'p09',
      actId: 'act-1',
      startSegmentId: 'se-seg-02',
      startBeatIndex: 1,
      endSegmentId: 'se-seg-02',
      endBeatIndex: 1,
      layout: 'cinema-frame',
      motion: 'pan-right',
      motionIntensity: 'normal',
      transition: 'quickfade',
      imageFile: 'pilot-07.png',
      shotCard: {
        sceneAnchor:
          'Sunlit rustic wooden kitchen table beside an open country cottage window at morning (strictly no people, no humans)',
        shotScale: 'medium',
        focalAction:
          'A poetic everyday arrangement of rounded everyday forms: a worn canvas book satchel resting on the left of the wooden table, a woven bamboo tray holding freshly pleated handmade white dumplings in the foreground, and through the open window in the misty distance a gentle rounded green hillside mound',
        moodLight:
          'Crisp warm morning sunlight streaming through linen curtains, tactile natural colors and soft atmospheric depth',
      },
    },
    {
      sceneId: 'p10',
      actId: 'act-1',
      startSegmentId: 'se-seg-02',
      startBeatIndex: 2,
      endSegmentId: 'se-seg-02',
      endBeatIndex: 2,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'subtle',
      transition: 'quickfade',
      imageFile: 'pilot-08.png',
      shotCard: {
        sceneAnchor:
          'Old European library archive wall (strictly no people, no humans, strictly no readable labels or letters on drawers)',
        shotScale: 'medium',
        focalAction:
          'A symmetrical wall of tightly shut antique dark oak card-catalog drawers arranged in rigid geometric columns with identical aged brass pulls, every single compartment sealed shut with zero gaps',
        moodLight:
          'Cool restrained directional gallery daylight emphasizing crisp wooden grid lines and rigid compartmentalization',
      },
    },
    {
      sceneId: 'p11',
      actId: 'act-1',
      startSegmentId: 'se-seg-02',
      startBeatIndex: 3,
      endSegmentId: 'se-seg-02',
      endBeatIndex: 4,
      layout: 'cinema-frame',
      motion: 'pan-left',
      motionIntensity: 'subtle',
      transition: 'fade',
      imageFile: 'pilot-09.png',
      shotCard: {
        sceneAnchor:
          'Charming vintage Italian stone-walled bathroom in warm Mediterranean morning sunlight (strictly no people, no humans)',
        shotScale: 'medium',
        focalAction:
          'A classic white porcelain washbasin with crystal-clear water running gently from an antique brass faucet, a wooden toothbrush standing inside a handmade ceramic tumbler beside folded cream linen towels and sunlit terracotta tile',
        moodLight:
          'Warm slatted morning sunlight streaming through wooden shutters, sparkling water droplets and airy poetic calm',
      },
    },
    {
      sceneId: 'p12',
      actId: 'act-1',
      startSegmentId: 'se-seg-02',
      startBeatIndex: 5,
      endSegmentId: 'se-seg-02',
      endBeatIndex: 5,
      layout: 'cinema-frame',
      motion: 'pan-right',
      motionIntensity: 'normal',
      transition: 'quickfade',
      imageFile: 'pilot-10.png',
      shotCard: {
        sceneAnchor:
          'Warm sunlit wooden parlor table and antique chair in a quiet afternoon room (strictly no people, no humans)',
        shotScale: 'medium',
        focalAction:
          'A tactile still-life ensemble of playful human crafts: a polished wooden violin and brass trumpet resting beside a carved wooden chessboard with pieces mid-game, and a weathered vintage leather soccer ball resting on the sunlit hardwood floor beside the table leg',
        moodLight:
          'Golden honeyed afternoon sunbeams illuminating polished wood, warm brass sheen, and gentle floating dust motes',
      },
    },
    {
      sceneId: 'p13',
      actId: 'act-1',
      startSegmentId: 'se-seg-02',
      startBeatIndex: 6,
      endSegmentId: 'se-seg-02',
      endBeatIndex: 6,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'subtle',
      transition: 'fadeblack',
      reuseExistingFrame: true,
      imageFile: 'cinema-04.png',
    },
    {
      sceneId: 'p14',
      actId: 'act-1',
      startSegmentId: 'se-seg-02',
      startBeatIndex: 7,
      endSegmentId: 'se-seg-02',
      endBeatIndex: 7,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'dramatic',
      transition: 'none',
      imageFile: 'pilot-11.png',
      shotCard: {
        sceneAnchor:
          'Pitch-black 17th-century oak chamber in deep nocturnal stillness (strictly no people, no humans)',
        shotScale: 'closeup',
        focalAction:
          'A single tall beeswax candle with melted wax tears holding a vivid trembling amber-gold flame, delicate wisps of luminous silver smoke curling gracefully upward into the surrounding velvet darkness like a drifting will-o-the-wisp',
        moodLight:
          'Rembrandt-inspired intimate chiaroscuro candlelight, luminous warm gold flame core fading into deep velvety black',
      },
    },
    {
      sceneId: 'p15',
      actId: 'act-1',
      startSegmentId: 'se-seg-02',
      startBeatIndex: 8,
      endSegmentId: 'se-seg-02',
      endBeatIndex: 9,
      layout: 'cinema-frame',
      motion: 'zoom-out',
      motionIntensity: 'subtle',
      transition: 'fade',
      reuseExistingFrame: true,
      imageFile: 'cinema-01.png',
    },
  ],
};
