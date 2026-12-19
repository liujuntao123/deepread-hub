import type { DeclarativeVideoScene } from '../../types.ts';

/**
 * 第七幕：社区回看（xt-seg-14 ~ xt-seg-15，1418.5s -> 1637.35s，15 镜，均长 14.6s/镜）
 * - 1947 后记 & 1993 八十三岁附录：清华旧书桌、云南魁阁/江村具体社区、八十三岁老学者自省、寒风扫街内心独立自我、芝加哥霍桑工厂微笑女工、潘光旦中和位育
 * - 当代清醒回看：华南商埠码头、高铁与空心化古村、深夜城市阳台手机微光（变形差序格局）、人间烟火窗灯 → 第 15 镜视觉回扣（pilot-01.png zoom-out 首尾闭环！）
 */
export const XIANGTU_ACT_7_SCENES: DeclarativeVideoScene[] = [
  {
    sceneId: 'a7-01',
    actId: 'act-7',
    startSegmentId: 'xt-seg-14',
    startBeatIndex: 0,
    endSegmentId: 'xt-seg-14',
    endBeatIndex: 1,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'fadeblack',
    imageFile: 'a7-01.png',
    shotCard: {
      sceneAnchor:
        'Quiet autumn afternoon wooden study desk beside a red-brick 1947 Tsinghua University courtyard window (strictly no people, no humans, strictly no readable text)',
      shotScale: 'medium',
      focalAction:
        'Two worn stacks of aged handwritten field manuscripts tied with hemp string resting beside an antique fountain pen and ceramic teacup as golden ginkgo leaves drift outside the paned window',
      moodLight:
        'Warm nostalgic autumn afternoon sunlight streaming across weathered paper and quiet scholarly solitude',
    },
  },
  {
    sceneId: 'a7-02',
    actId: 'act-7',
    startSegmentId: 'xt-seg-14',
    startBeatIndex: 2,
    endSegmentId: 'xt-seg-14',
    endBeatIndex: 3,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a7-02.png',
    shotCard: {
      sceneAnchor:
        'Living bustling 1940s Jiangnan canal village community at golden late afternoon (strictly no readable shop signs)',
      shotScale: 'establishing',
      focalAction:
        'Wooden boats gliding past stone embankments while villagers wash vegetables on steps, hang laundry beside whitewashed courtyards, and chat near an old timber pavilion—a living concrete community woven together in everyday life',
      moodLight:
        'Rich golden late-afternoon sunlight shimmering on canal ripples and warm earthen life',
    },
  },
  {
    sceneId: 'a7-03',
    actId: 'act-7',
    startSegmentId: 'xt-seg-14',
    startBeatIndex: 4,
    endSegmentId: 'xt-seg-14',
    endBeatIndex: 5,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'fadeblack',
    imageFile: 'a7-03.png',
    shotCard: {
      sceneAnchor:
        'Serene 1993 Beijing book-lined scholar study room at quiet dusk (strictly no readable book titles)',
      shotScale: 'closeup',
      focalAction:
        'A dignified 83-year-old silver-haired Chinese professor in a modest dark wool cardigan and glasses seated calmly beside a warm desk lamp, resting his hand over an open manuscript with deeply honest, compassionate, self-reflective eyes',
      moodLight:
        'Gentle warm amber desk-lamp glow illuminating gentle wrinkles and profound late-life wisdom',
    },
  },
  {
    sceneId: 'a7-04',
    actId: 'act-7',
    startSegmentId: 'xt-seg-14',
    startBeatIndex: 6,
    endSegmentId: 'xt-seg-14',
    endBeatIndex: 7,
    layout: 'cinema-frame',
    motion: 'pan-left',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a7-04.png',
    shotCard: {
      sceneAnchor:
        'Quiet empty stone-paved Beijing university campus lane on a frosty 1970s winter dawn (strictly no readable slogans, posters, or text)',
      shotScale: 'medium',
      focalAction:
        'Seen quietly from a respectful three-quarter rear angle, a lone elderly Chinese scholar in a worn padded dark cotton coat pausing gently while sweeping fallen leaves with a long bamboo broom, lifting his head peacefully toward the pale morning sky with unbroken quiet inner dignity',
      moodLight:
        'Crisp cold silver-blue winter dawn light touched by a faint pale golden horizon glow',
    },
  },
  {
    sceneId: 'a7-05',
    actId: 'act-7',
    startSegmentId: 'xt-seg-14',
    startBeatIndex: 8,
    endSegmentId: 'xt-seg-14',
    endBeatIndex: 9,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'normal',
    transition: 'quickfade',
    imageFile: 'a7-05.png',
    shotCard: {
      sceneAnchor:
        'Sunlit 1930s Chicago Hawthorne electrical relay assembly workshop with tall industrial factory windows (strictly no readable signs)',
      shotScale: 'medium',
      focalAction:
        'Three ordinary 1930s female factory workers in modest collared cotton work dresses seated together at a wooden workbench assembling small brass telephone relays while an attentive researcher with a notebook listens earnestly to one worker smiling warmly',
      moodLight:
        'Warm natural sunbeams pouring through tall factory glass panes, genuine human warmth in industrial setting',
    },
  },
  {
    sceneId: 'a7-06',
    actId: 'act-7',
    startSegmentId: 'xt-seg-14',
    startBeatIndex: 10,
    endSegmentId: 'xt-seg-14',
    endBeatIndex: 11,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a7-06.png',
    shotCard: {
      sceneAnchor:
        'Peaceful sunlit Chinese scholar courtyard window table (strictly no people, no humans, strictly no readable calligraphy)',
      shotScale: 'insert',
      focalAction:
        'A small weathered pine bonsai rooted harmoniously beside a smooth natural river stone in a shallow celadon tray next to an open notebook, symbolizing balanced harmony between individual vitality and society',
      moodLight:
        'Gentle warm golden-hour sunlight glowing softly across pine needles and cool celadon glaze',
    },
  },
  // ---- 当代清醒回看与终章回扣 (xt-seg-15) ----
  {
    sceneId: 'a7-07',
    actId: 'act-7',
    startSegmentId: 'xt-seg-15',
    startBeatIndex: 0,
    endSegmentId: 'xt-seg-15',
    endBeatIndex: 1,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'normal',
    transition: 'fadeblack',
    imageFile: 'a7-07.png',
    shotCard: {
      sceneAnchor:
        'Historic 19th-century southern China coastal commercial treaty-port harbor and ancestral guild wharf at golden afternoon (strictly no readable signs)',
      shotScale: 'establishing',
      focalAction:
        'Dozens of tall-masted wooden trading junks moored densely beside bustling arched stone arcades and stacked spice-and-tea warehouses along a thriving southern river port',
      moodLight:
        'Warm humid coastal sunlight shimmering on busy harbor water, rich mercantile vitality',
    },
  },
  {
    sceneId: 'a7-08',
    actId: 'act-7',
    startSegmentId: 'xt-seg-15',
    startBeatIndex: 2,
    endSegmentId: 'xt-seg-15',
    endBeatIndex: 2,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a7-08.png',
    shotCard: {
      sceneAnchor:
        'Weathered merchant warehouse wooden counter in a busy southern port town (strictly no people, no humans, strictly no readable characters)',
      shotScale: 'insert',
      focalAction:
        'Heavy stacks of stamped silver ingots, brass weights, red sealing wax, and tied commercial ledgers resting cleanly on dark timber, signaling wealthy commerce breaking beyond sleepy village custom',
      moodLight:
        'Warm dramatic sidelight glinting across metallic silver ingots and crimson wax',
    },
  },
  {
    sceneId: 'a7-09',
    actId: 'act-7',
    startSegmentId: 'xt-seg-15',
    startBeatIndex: 3,
    endSegmentId: 'xt-seg-15',
    endBeatIndex: 3,
    layout: 'cinema-frame',
    motion: 'pan-left',
    motionIntensity: 'dramatic',
    transition: 'none',
    imageFile: 'a7-09.png',
    shotCard: {
      sceneAnchor:
        'Contemporary Chinese countryside at twilight where an elevated concrete high-speed railway viaduct sweeps across quiet half-empty old village rooftops (strictly no people, no humans)',
      shotScale: 'establishing',
      focalAction:
        'A sleek modern white high-speed train streaking smoothly across elevated concrete pillars above silent weathered gray-tiled cottages and fallow twilight fields, visualizing decades of vast rural-urban migration',
      moodLight:
        'Cool contemporary twilight indigo pierced by warm glowing train windows gliding over quiet ancient land',
    },
  },
  {
    sceneId: 'a7-10',
    actId: 'act-7',
    startSegmentId: 'xt-seg-15',
    startBeatIndex: 4,
    endSegmentId: 'xt-seg-15',
    endBeatIndex: 4,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'normal',
    transition: 'quickfade',
    imageFile: 'a7-10.png',
    shotCard: {
      sceneAnchor:
        'Quiet modern Chinese high-rise apartment balcony overlooking glittering city tower blocks at night (strictly no readable text on phone screen)',
      shotScale: 'closeup',
      focalAction:
        'An ordinary young Chinese office worker in a plain knitted sweater standing calmly by the glass balcony rail looking down at the soft glow of a smartphone held in both hands, subtle screen light illuminating thoughtful eyes against countless warm distant apartment windows',
      moodLight:
        'Soft pale-blue phone glow contrasting with warm city apartment bokeh in deep midnight air',
    },
  },
  {
    sceneId: 'a7-11',
    actId: 'act-7',
    startSegmentId: 'xt-seg-15',
    startBeatIndex: 5,
    endSegmentId: 'xt-seg-15',
    endBeatIndex: 5,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a7-11.png',
    shotCard: {
      sceneAnchor:
        'Contemporary warmly lit Chinese urban neighborhood restaurant round dining table at evening (strictly no readable menu signs)',
      shotScale: 'medium',
      focalAction:
        'Colleagues and neighbors in casual modern autumn jackets seated around a spinning glass round table clinking tea and wine cups with polite smiling nods and subtle unspoken social grace—modern urban rings echoing ancient acquaintance networks',
      moodLight:
        'Warm amber restaurant pendant glow with shallow cinematic depth of field',
    },
  },
  {
    sceneId: 'a7-12',
    actId: 'act-7',
    startSegmentId: 'xt-seg-15',
    startBeatIndex: 6,
    endSegmentId: 'xt-seg-15',
    endBeatIndex: 6,
    layout: 'cinema-frame',
    motion: 'pan-left',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a7-12.png',
    shotCard: {
      sceneAnchor:
        'Golden-hour narrow stone canal lane and steaming evening family dinner table visible through an open wooden doorway in an old Chinese town (strictly no readable signs)',
      shotScale: 'medium',
      focalAction:
        'Gentle late-afternoon sunlight glancing across quiet river water, a woven vegetable basket on stone steps, and a warm wooden doorway revealing glowing steam rising from a humble family meal inside',
      moodLight:
        'Honeyed nostalgic sunset gold merging everyday water, market, and family hearth',
    },
  },
  {
    sceneId: 'a7-13',
    actId: 'act-7',
    startSegmentId: 'xt-seg-15',
    startBeatIndex: 7,
    endSegmentId: 'xt-seg-15',
    endBeatIndex: 7,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a7-13.png',
    shotCard: {
      sceneAnchor:
        'Quiet twilight courtyard of an ordinary Chinese home seen softly from outside a warm wooden lattice window',
      shotScale: 'closeup',
      focalAction:
        'Warm golden lamplight glowing gently through handmade wooden window panes framing the peaceful silhouette of an ordinary family sharing dinner together, radiating human vulnerability, warmth, and quiet dignity inside the grand structure of history',
      moodLight:
        'Luminous hearth amber framed by serene nocturnal indigo shadows, deeply moving human warmth',
    },
  },
  {
    sceneId: 'a7-14',
    actId: 'act-7',
    startSegmentId: 'xt-seg-15',
    startBeatIndex: 8,
    endSegmentId: 'xt-seg-15',
    endBeatIndex: 8,
    layout: 'cinema-frame',
    motion: 'zoom-out',
    motionIntensity: 'subtle',
    transition: 'fade',
    reuseExistingFrame: true,
    imageFile: 'pilot-01.png',
  },
];
