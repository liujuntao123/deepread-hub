import { CINEMATIC_DOCUMENTARY_STYLE_BIBLE } from '../styleBible.ts';
import type { BookVideoPlan } from '../types.ts';

/**
 * 《娱乐至死》3 分钟电影级高密度切片样片分镜计划（第一幕：两种预言，16 镜 / 约 3 分 21 秒）
 *
 * 升级亮点：
 * 1. 镜头切片化：平均 12.6s/镜，远景定场 → 中景叙事 → 近景情绪 → 微距器物交替推进
 * 2. 句中关键词锚点（startPhrase）：在“一脚踏进了赫胥黎”与“赫胥黎担心的却是”当拍零延迟硬切
 * 3. 动态剪辑语法：硬切（none）、短溶（quickfade 0.18s）、慢溶（fade 0.72s）、时空跌黑（fadeblack 0.76s）
 * 4. 视觉回扣（Visual Callback）：第 16 镜以反向 zoom-out 回到第 1 镜 1985 深夜书房，首尾闭环
 */
export const AMUSING_PILOT_VIDEO_PLAN: BookVideoPlan = {
  bookSlug: 'amusing-ourselves-to-death',
  variant: 'pilot',
  audioSource: 'solo',
  styleMode: 'cinema-documentary',
  subtitleStyle: 'cinema',
  styleBible: CINEMATIC_DOCUMENTARY_STYLE_BIBLE,
  scenes: [
    {
      sceneId: 'p01',
      actId: 'act-1',
      startSegmentId: 'seg-01',
      startBeatIndex: 0,
      endSegmentId: 'seg-01',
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
      startSegmentId: 'seg-01',
      startBeatIndex: 2,
      endSegmentId: 'seg-01',
      endBeatIndex: 3,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'normal',
      transition: 'quickfade',
      imageFile: 'pilot-01.png',
      shotCard: {
        sceneAnchor:
          'Damp, oppressive mid-20th-century brutalist concrete alleyway at dusk (strictly no people, no humans, no text or posters with words)',
        shotScale: 'medium',
        focalAction:
          'Heavy rusted iron window bars casting stark prison-like shadows across a wet stone ledge piled with bound leather books tied with coarse twine, while a cold harsh overhead searchlight beam cuts through misty gray drizzle',
        moodLight:
          'Desaturated cold steel-blue and slate-gray chiaroscuro lighting evoking Orwellian dread',
      },
    },
    {
      sceneId: 'p03',
      actId: 'act-1',
      startSegmentId: 'seg-01',
      startBeatIndex: 4,
      endSegmentId: 'seg-01',
      endBeatIndex: 4,
      layout: 'cinema-frame',
      motion: 'pan-right',
      motionIntensity: 'subtle',
      transition: 'fade',
      imageFile: 'pilot-02.png',
      shotCard: {
        sceneAnchor:
          'Quiet 1985 Greenwich Village New York street corner outside a warm brick independent bookshop at early autumn twilight (strictly no readable store signs or text)',
        shotScale: 'medium',
        focalAction:
          'Two ordinary pedestrians in modest vintage wool coats strolling peacefully past warmly lit shop windows stacked with hardcover books, calm relaxed everyday evening atmosphere',
        moodLight:
          'Soft amber tungsten shopfront glow against gentle indigo twilight sky, warm comforting relief',
      },
    },
    {
      sceneId: 'p04',
      actId: 'act-1',
      startSegmentId: 'seg-01',
      startBeatIndex: 5,
      endSegmentId: 'seg-01',
      endBeatIndex: 5,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'dramatic',
      transition: 'none',
      imageFile: 'pilot-03.png',
      shotCard: {
        sceneAnchor:
          'Dimly lit 1985 New York University wood-paneled lecture hall at night',
        shotScale: 'closeup',
        focalAction:
          'A silver-haired 55-year-old American professor in a modest charcoal tweed jacket, white collared shirt, and dark knit tie leaning gravely forward with hands gripping a dark oak lectern, sober piercing eyes looking straight ahead as if delivering a stark warning',
        moodLight:
          'High-contrast directional amber key light slicing through faint chalk dust, deep shadowed auditorium behind',
      },
    },
    {
      sceneId: 'p05',
      actId: 'act-1',
      startSegmentId: 'seg-01',
      startBeatIndex: 6,
      endSegmentId: 'seg-01',
      endBeatIndex: 6,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'subtle',
      transition: 'quickfade',
      imageFile: 'pilot-04.png',
      shotCard: {
        sceneAnchor:
          'Stark dark metal interrogation table inside a cold shadowed room',
        shotScale: 'insert',
        focalAction:
          'A heavy tarnished iron padlock and coiled steel chain resting beside a shut weathered hardcover book beneath the crisp diagonal shadow of prison bars',
        moodLight:
          'Icy steel-blue rim light and stark noir shadow lines, austere metallic texture',
      },
    },
    {
      sceneId: 'p06',
      actId: 'act-1',
      startSegmentId: 'seg-01',
      startBeatIndex: 6,
      startPhrase: '一脚踏进了赫胥黎',
      endSegmentId: 'seg-01',
      endBeatIndex: 7,
      layout: 'cinema-frame',
      motion: 'pan-right',
      motionIntensity: 'dramatic',
      transition: 'none',
      reuseExistingFrame: true,
      imageFile: 'cinema-02.png',
    },
    {
      sceneId: 'p07',
      actId: 'act-1',
      startSegmentId: 'seg-02',
      startBeatIndex: 0,
      endSegmentId: 'seg-02',
      endBeatIndex: 2,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'normal',
      transition: 'fadeblack',
      reuseExistingFrame: true,
      imageFile: 'cinema-03.png',
    },
    {
      sceneId: 'p08',
      actId: 'act-1',
      startSegmentId: 'seg-02',
      startBeatIndex: 3,
      endSegmentId: 'seg-02',
      endBeatIndex: 3,
      layout: 'cinema-frame',
      motion: 'pan-left',
      motionIntensity: 'normal',
      transition: 'quickfade',
      reuseExistingFrame: true,
      imageFile: 'cinema-04.png',
    },
    {
      sceneId: 'p09',
      actId: 'act-1',
      startSegmentId: 'seg-02',
      startBeatIndex: 4,
      endSegmentId: 'seg-02',
      endBeatIndex: 5,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'subtle',
      transition: 'quickfade',
      imageFile: 'pilot-05.png',
      shotCard: {
        sceneAnchor:
          'Darkened 1983 television broadcast control room console (strictly no readable letters, numbers, or labels)',
        shotScale: 'insert',
        focalAction:
          'Rows of brushed-steel analog audio faders resting neatly at zero beside glowing warm amber VU needles and a single bright crimson indicator lamp reflecting off dark smoked glass',
        moodLight:
          'Moody low-key studio shadow punctuated by warm tungsten dial glow and a sharp red broadcast gleam',
      },
    },
    {
      sceneId: 'p10',
      actId: 'act-1',
      startSegmentId: 'seg-02',
      startBeatIndex: 6,
      endSegmentId: 'seg-02',
      endBeatIndex: 6,
      layout: 'cinema-frame',
      motion: 'pan-right',
      motionIntensity: 'subtle',
      transition: 'quickfade',
      imageFile: 'pilot-06.png',
      shotCard: {
        sceneAnchor:
          '1983 American television panel table seen from a quiet three-quarter side angle under warm studio beams (strictly anonymous fictional American academics, no resemblance to any real presidents or world leaders)',
        shotScale: 'medium',
        focalAction:
          'Two ordinary middle-aged university scholars—a bearded astronomy professor in a brown corduroy jacket with horn-rimmed glasses and a serious policy scholar in a dark gray suit—quietly flipping through thick typed lecture manuscripts beside tabletop broadcast microphones',
        moodLight:
          'Dignified dramatic overhead tungsten beams cutting through subtle studio haze, earnest scholarly gravity',
      },
    },
    {
      sceneId: 'p11',
      actId: 'act-1',
      startSegmentId: 'seg-02',
      startBeatIndex: 7,
      endSegmentId: 'seg-02',
      endBeatIndex: 8,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'dramatic',
      transition: 'none',
      imageFile: 'pilot-07.png',
      shotCard: {
        sceneAnchor:
          'Darkened 1983 television studio floor facing the panel desk (strictly no people, no humans, no readable text)',
        shotScale: 'closeup',
        focalAction:
          'The intimidating massive black glass lens of a heavy 1980s broadcast television camera topped with a glowing crimson tally light looming tight in the foreground, while a vintage analog mechanical studio stopwatch dial sits softly blurred on a dark wooden rail beside it',
        moodLight:
          'Harsh stark tungsten rim light on black metal housing, cold clinical broadcast pressure',
      },
    },
    {
      sceneId: 'p12',
      actId: 'act-1',
      startSegmentId: 'seg-02',
      startBeatIndex: 9,
      endSegmentId: 'seg-02',
      endBeatIndex: 10,
      layout: 'cinema-frame',
      motion: 'zoom-out',
      motionIntensity: 'normal',
      transition: 'quickfade',
      reuseExistingFrame: true,
      imageFile: 'cinema-05.png',
    },
    {
      sceneId: 'p13',
      actId: 'act-1',
      startSegmentId: 'seg-03',
      startBeatIndex: 0,
      endSegmentId: 'seg-03',
      endBeatIndex: 1,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'subtle',
      transition: 'fadeblack',
      imageFile: 'pilot-08.png',
      shotCard: {
        sceneAnchor:
          'Rain-swept empty authoritarian concrete courtyard surrounded by towering grey walls and iron gates at night (strictly no people, no humans)',
        shotScale: 'medium',
        focalAction:
          'Rainwater streaming down heavy riveted steel doors and damp stone paving as a single harsh cold searchlight cuts obliquely across the desolate yard',
        moodLight:
          'Bleak cold blue-gray monochrome moonlight and sharp wet concrete specular highlights',
      },
    },
    {
      sceneId: 'p14',
      actId: 'act-1',
      startSegmentId: 'seg-03',
      startBeatIndex: 1,
      startPhrase: '赫胥黎担心的却是',
      endSegmentId: 'seg-03',
      endBeatIndex: 2,
      layout: 'cinema-frame',
      motion: 'pan-left',
      motionIntensity: 'normal',
      transition: 'none',
      imageFile: 'pilot-09.png',
      shotCard: {
        sceneAnchor:
          'Empty plush 1980s late-night television lounge bathed in intoxicating carnival neon glow (strictly no people, no humans, no text)',
        shotScale: 'medium',
        focalAction:
          'A curved velvet couch littered with spilled popcorn kernels and half-empty soda cups facing a wall of glowing vintage color CRT screens radiating dazzling out-of-focus magenta, gold, and cyan light across a dark carpeted floor',
        moodLight:
          'Seductive, dizzying warm neon magenta and golden carnival bokeh contrasting with eerie hollow emptiness',
      },
    },
    {
      sceneId: 'p15',
      actId: 'act-1',
      startSegmentId: 'seg-03',
      startBeatIndex: 3,
      endSegmentId: 'seg-03',
      endBeatIndex: 3,
      layout: 'cinema-frame',
      motion: 'zoom-in',
      motionIntensity: 'subtle',
      transition: 'fade',
      reuseExistingFrame: true,
      imageFile: 'cinema-06.png',
    },
    {
      sceneId: 'p16',
      actId: 'act-1',
      startSegmentId: 'seg-03',
      startBeatIndex: 4,
      endSegmentId: 'seg-03',
      endBeatIndex: 4,
      layout: 'cinema-frame',
      motion: 'zoom-out',
      motionIntensity: 'subtle',
      transition: 'fade',
      reuseExistingFrame: true,
      imageFile: 'cinema-01.png',
    },
  ],
};
