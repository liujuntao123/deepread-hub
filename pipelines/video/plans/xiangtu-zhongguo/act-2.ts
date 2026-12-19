import type { DeclarativeVideoScene } from '../../types.ts';

/**
 * 第二幕：差序格局（xt-seg-04 ~ xt-seg-05，321.9s -> 578.1s，16 镜，均长 16.0s/镜）
 * - 第 4 章《差序格局》：苏州后门小河、合住院子、劣币驱良币、西洋捆柴 vs 石子落水同心波纹（句中硬切！）、大观园与苏秦
 * - 第 5 章《系维着私人的道德》：西洋上帝与宪法、私人伦常绳网、《孟子》舜背父逃海边、公私反差
 */
export const XIANGTU_ACT_2_SCENES: DeclarativeVideoScene[] = [
  {
    sceneId: 'a2-01',
    actId: 'act-2',
    startSegmentId: 'xt-seg-04',
    startBeatIndex: 0,
    endSegmentId: 'xt-seg-04',
    endBeatIndex: 1,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'fadeblack',
    imageFile: 'a2-01.png',
    shotCard: {
      sceneAnchor:
        'Narrow quiet 1940s Jiangnan stone alleyway lined with whitewashed walls and weathered wooden doorways at overcast morning (strictly no people, no humans, strictly no readable signs)',
      shotScale: 'establishing',
      focalAction:
        'Closed dark timber doors standing closely face-to-face along a narrow damp stone lane with scattered weeds creeping between public paving stones, evoking the silent boundary between private homes and neglected public lanes',
      moodLight:
        'Cool overcast silver morning daylight with muted stone gray and soft weathered plaster textures',
    },
  },
  {
    sceneId: 'a2-02',
    actId: 'act-2',
    startSegmentId: 'xt-seg-04',
    startBeatIndex: 2,
    endSegmentId: 'xt-seg-04',
    endBeatIndex: 2,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'normal',
    transition: 'quickfade',
    imageFile: 'a2-02.png',
    shotCard: {
      sceneAnchor:
        'Back-door canal of an old 1940s Suzhou water-town neighborhood (strictly no people, no humans)',
      shotScale: 'medium',
      focalAction:
        'Picturesque whitewashed stone rear facades and mossy stone steps descending into a narrow murky green canal cluttered with floating vegetable scraps, drifting straw, and discarded household debris right beside a wooden washing bucket',
      moodLight:
        'Humid muted daylight reflecting off turbid water and damp limestone walls, stark unromantic documentary realism',
    },
  },
  {
    sceneId: 'a2-03',
    actId: 'act-2',
    startSegmentId: 'xt-seg-04',
    startBeatIndex: 3,
    endSegmentId: 'xt-seg-04',
    endBeatIndex: 3,
    layout: 'cinema-frame',
    motion: 'pan-left',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a2-03.png',
    shotCard: {
      sceneAnchor:
        'Shared 1940s Chinese multi-family wooden courtyard compound (strictly no people, no humans)',
      shotScale: 'medium',
      focalAction:
        'Through an open private doorway on the left shines an immaculately swept polished wooden parlor floor and spotless table, sharply contrasted with the shared outer courtyard corridor choked with untamed tall weeds, piled broken tiles, and dusty neglect',
      moodLight:
        'Sharp natural light contrast between warm spotless private interior and unkempt shadowy shared passage',
    },
  },
  {
    sceneId: 'a2-04',
    actId: 'act-2',
    startSegmentId: 'xt-seg-04',
    startBeatIndex: 4,
    endSegmentId: 'xt-seg-04',
    endBeatIndex: 4,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a2-04.png',
    shotCard: {
      sceneAnchor:
        'Dark walnut merchant table in dim moody light (strictly no people, no humans, strictly no readable lettering on coins)',
      shotScale: 'insert',
      focalAction:
        'An antique brass balance scale tipping unevenly: one pan heaped with tarnished, worn dull copper coins outweighing a few gleaming bright silver coins pushed aside onto the dark wood',
      moodLight:
        'Low-key chiaroscuro side lighting glinting off dull copper and bright silver, evoking Gresham’s law',
    },
  },
  {
    sceneId: 'a2-05',
    actId: 'act-2',
    startSegmentId: 'xt-seg-04',
    startBeatIndex: 5,
    endSegmentId: 'xt-seg-04',
    endBeatIndex: 5,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a2-05.png',
    shotCard: {
      sceneAnchor:
        'Warm sunlit 1930s Nanyang overseas Chinese timber tea-and-silk trading parlor (strictly no readable shop signs)',
      shotScale: 'medium',
      focalAction:
        'Two dignified Chinese merchants in modest linen jackets seated across a dark teak table sharing freshly poured tea and shaking hands warmly over neatly stacked silk bolts and an abacus, radiating trustworthy personal camaraderie',
      moodLight:
        'Warm tropical wooden-shutter afternoon sunlight illuminating polished teak and earnest expressions',
    },
  },
  {
    sceneId: 'a2-06',
    actId: 'act-2',
    startSegmentId: 'xt-seg-04',
    startBeatIndex: 6,
    endSegmentId: 'xt-seg-04',
    endBeatIndex: 7,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'normal',
    transition: 'quickfade',
    imageFile: 'a2-06.png',
    shotCard: {
      sceneAnchor:
        'Crisp autumn harvested European meadow beside an old timber fence (strictly no people, no humans)',
      shotScale: 'medium',
      focalAction:
        'Row upon row of neat, distinctly separated bundles of dry firewood tied tightly with crisp hemp rope, each bundle clearly demarcated with clean empty space between them like rigid discrete groups',
      moodLight:
        'Crisp clear late-afternoon daylight emphasizing sharp geometric boundaries and dry golden textures',
    },
  },
  {
    sceneId: 'a2-07',
    actId: 'act-2',
    startSegmentId: 'xt-seg-04',
    startBeatIndex: 8,
    startPhrase: '而是好像把一块石头丢在水面上',
    endSegmentId: 'xt-seg-04',
    endBeatIndex: 9,
    layout: 'cinema-frame',
    motion: 'zoom-out',
    motionIntensity: 'dramatic',
    transition: 'none',
    imageFile: 'a2-07.png',
    shotCard: {
      sceneAnchor:
        'High-angle overhead view of a tranquil mirror-dark traditional Chinese village pond at dawn (strictly no people, no humans)',
      shotScale: 'closeup',
      focalAction:
        'A single dark river stone has just struck the exact center of the still water, sending luminous concentric circular ripples expanding gracefully outward ring after ring, strongest at the center and fading softly toward the misty edges',
      moodLight:
        'Silver-gold dawn sky reflected on dark jade water, hypnotic poetic geometry of expanding ripples',
    },
  },
  {
    sceneId: 'a2-08',
    actId: 'act-2',
    startSegmentId: 'xt-seg-04',
    startBeatIndex: 10,
    endSegmentId: 'xt-seg-04',
    endBeatIndex: 10,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'normal',
    transition: 'fade',
    imageFile: 'a2-08.png',
    shotCard: {
      sceneAnchor:
        'Grand sprawling classical Chinese courtyard garden pavilion illuminated for an opulent evening clan banquet (strictly no readable plaques)',
      shotScale: 'establishing',
      focalAction:
        'Dozens of softly glowing red silk lanterns lighting bustling corridors and banquet tables filled with distant kinsmen in rich silk robes gathering around a powerful noble household in full prosperity',
      moodLight:
        'Lavish warm golden lantern radiance shimmering across ornate wooden eaves and lotus pond reflections',
    },
  },
  {
    sceneId: 'a2-09',
    actId: 'act-2',
    startSegmentId: 'xt-seg-04',
    startBeatIndex: 11,
    endSegmentId: 'xt-seg-04',
    endBeatIndex: 12,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a2-09.png',
    shotCard: {
      sceneAnchor:
        'Quiet traditional Jiangnan stone bridge arching over a misty canal at dusk (strictly no people, no humans)',
      shotScale: 'medium',
      focalAction:
        'Overlapping faint ripples from falling raindrops colliding and blurring across dark canal water beneath mossy arch reflections, visually suggesting elastic, shifting boundaries between private and public',
      moodLight:
        'Muted twilight indigo and pale silver water highlights, meditative sociological stillness',
    },
  },
  // ---- 第 5 章《系维着私人的道德》(xt-seg-05) ----
  {
    sceneId: 'a2-10',
    actId: 'act-2',
    startSegmentId: 'xt-seg-05',
    startBeatIndex: 0,
    endSegmentId: 'xt-seg-05',
    endBeatIndex: 2,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'fadeblack',
    imageFile: 'a2-10.png',
    shotCard: {
      sceneAnchor:
        'Soaring quiet stone interior of an old European civic cathedral and courthouse hall (strictly no people, no humans, strictly no readable text)',
      shotScale: 'establishing',
      focalAction:
        'Symmetrical rows of identical wooden pews beneath towering gothic limestone arches bathed in a single impartial shaft of cool skylight streaming straight down from above, evoking universal impersonal equality under law and faith',
      moodLight:
        'Cool ethereal cathedral shafts of pale daylight cutting across dust-filled vaulted stone silence',
    },
  },
  {
    sceneId: 'a2-11',
    actId: 'act-2',
    startSegmentId: 'xt-seg-05',
    startBeatIndex: 3,
    endSegmentId: 'xt-seg-05',
    endBeatIndex: 4,
    layout: 'cinema-frame',
    motion: 'pan-left',
    motionIntensity: 'subtle',
    transition: 'quickfade',
    imageFile: 'a2-11.png',
    shotCard: {
      sceneAnchor:
        'Warm dimly lit traditional Chinese wooden parlor table (strictly no people, no humans, strictly no readable characters)',
      shotScale: 'insert',
      focalAction:
        'Multiple strands of natural hand-twisted crimson and hemp cords radiating outward from a single central brass ring across dark aged elmwood, each cord tied with distinct traditional knots symbolizing specific personal bonds',
      moodLight:
        'Warm amber side-lamplight accentuating tactile woven fibers and deep polished wood shadows',
    },
  },
  {
    sceneId: 'a2-12',
    actId: 'act-2',
    startSegmentId: 'xt-seg-05',
    startBeatIndex: 5,
    endSegmentId: 'xt-seg-05',
    endBeatIndex: 5,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'normal',
    transition: 'fadeblack',
    imageFile: 'a2-12.png',
    shotCard: {
      sceneAnchor:
        'Ancient misty Chinese timber palace courtyard at cold midnight (strictly no readable banners or text)',
      shotScale: 'medium',
      focalAction:
        'An ancient sage-ruler in simple dark ceremonial hemp robes standing solitary beside a heavy bronze tripod vessel on stone palace steps, gazing gravely into the moonlit mist torn between royal law and filial duty',
      moodLight:
        'Cold silver moonlight colliding with a lone flickering courtyard torch, mythic moral tension',
    },
  },
  {
    sceneId: 'a2-13',
    actId: 'act-2',
    startSegmentId: 'xt-seg-05',
    startBeatIndex: 6,
    endSegmentId: 'xt-seg-05',
    endBeatIndex: 6,
    layout: 'cinema-frame',
    motion: 'pan-right',
    motionIntensity: 'dramatic',
    transition: 'none',
    imageFile: 'a2-13.png',
    shotCard: {
      sceneAnchor:
        'Desolate rocky ancient Chinese seashore beneath sweeping moonlit clouds at night',
      shotScale: 'establishing',
      focalAction:
        'A lone silhouetted filial son in humble coarse traveler robes barefoot along the wet sand carrying his frail aged father gently on his back toward the misty foaming sea waves, leaving behind a discarded pair of straw sandals on the shore',
      moodLight:
        'Poetic luminous silver moonlight breaking through dark coastal clouds, unforgettable mythic devotion',
    },
  },
  {
    sceneId: 'a2-14',
    actId: 'act-2',
    startSegmentId: 'xt-seg-05',
    startBeatIndex: 7,
    endSegmentId: 'xt-seg-05',
    endBeatIndex: 7,
    layout: 'cinema-frame',
    motion: 'zoom-in',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a2-14.png',
    shotCard: {
      sceneAnchor:
        'Intimate candlelit traditional Chinese family dining table at night (strictly no people, no humans)',
      shotScale: 'closeup',
      focalAction:
        'A warm glowing clay oil lamp surrounded closely by four humble porcelain bowls and bamboo chopsticks arranged in a tight protective circle, while everything outside the small pool of candlelight falls into deep darkness',
      moodLight:
        'Rich Rembrandt-like warm candle glow fading abruptly into profound charcoal shadows beyond the table',
    },
  },
  {
    sceneId: 'a2-15',
    actId: 'act-2',
    startSegmentId: 'xt-seg-05',
    startBeatIndex: 8,
    endSegmentId: 'xt-seg-05',
    endBeatIndex: 8,
    layout: 'cinema-frame',
    motion: 'pan-left',
    motionIntensity: 'normal',
    transition: 'quickfade',
    imageFile: 'a2-15.png',
    shotCard: {
      sceneAnchor:
        'Shadowy 1940s Chinese stone archway and wooden courtyard door at dusk (strictly no readable signs)',
      shotScale: 'medium',
      focalAction:
        'A weary middle-aged man in a dark Republican-era wool coat pausing in the twilight doorway, one hand nervously closing a heavy wooden door bolt while a folded cloth bundle sits half-hidden on the stone threshold',
      moodLight:
        'Cool slate-blue exterior dusk clashing with dim amber interior light, quiet moral ambiguity',
    },
  },
  {
    sceneId: 'a2-16',
    actId: 'act-2',
    startSegmentId: 'xt-seg-05',
    startBeatIndex: 9,
    endSegmentId: 'xt-seg-05',
    endBeatIndex: 9,
    layout: 'cinema-frame',
    motion: 'zoom-out',
    motionIntensity: 'subtle',
    transition: 'fade',
    imageFile: 'a2-16.png',
    shotCard: {
      sceneAnchor:
        'Quiet nocturnal Jiangnan riverfront stone steps reflecting a single warm lantern (strictly no people, no humans)',
      shotScale: 'medium',
      focalAction:
        'Slow concentric golden water ripples drifting peacefully across black river water around the warm reflection of one doorway lantern, evoking the timeless pull of personal kinship rings',
      moodLight:
        'Deep nocturnal indigo water pierced by shimmering warm amber reflections',
    },
  },
];
