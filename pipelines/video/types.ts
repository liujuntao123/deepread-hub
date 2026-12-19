import type { SoloVoiceGender } from '../../content/podcast/soloTypes';
import type { PodcastTtsProvider } from '../../content/podcast/types';

export type VideoAspectRatio = '16:9' | '9:16';

export type VideoAudioSource = 'dual' | 'solo';

export type VideoTransitionKind =
  | 'fade'
  | 'quickfade'
  | 'fadeblack'
  | 'smoothleft'
  | 'dissolve'
  | 'none';

export type ShotScale = 'establishing' | 'medium' | 'closeup' | 'insert';

export type MotionIntensity = 'subtle' | 'normal' | 'dramatic';

export interface DirectorShotCard {
  /** Shared physical setting, geography, and historical era anchor */
  sceneAnchor: string;
  /** Cinematographic framing scale controlling focal length and distance */
  shotScale: ShotScale;
  /** Concrete physical action, decisive human moment, or close-up object detail */
  focalAction: string;
  /** Lighting, film atmosphere, and color temperature cue */
  moodLight?: string;
}

export interface BookContinuityBible {
  /** Primary historical period and geographic setting shared across all acts */
  eraAndGeography: string;
  /** Shared color temperature, film stock, and lighting discipline */
  paletteAndLighting: string;
  /** Recurring character casting & wardrobe continuity rules */
  recurringCharacters?: string[];
  /** Recurring visual motifs that echo across acts (e.g. Act 1 <-> Act 7) */
  recurringMotifs?: string[];
  /** Hard visual taboos (no text, modest clothing, no anachronisms) */
  wardrobeAndTaboos: string;
}

export type VideoSceneLayout =
  | 'cinema-frame'
  | 'ppt-cover'
  | 'ppt-slide'
  | 'ppt-quote'
  | 'ppt-closing'
  | 'diagram-comparison'
  | 'diagram-flow'
  | 'diagram-mindmap'
  | 'diagram-matrix'
  | 'diagram-timeline'
  | 'diagram-data'
  | 'diagram-quote'
  | 'diagram-split'
  | 'diagram-visual'
  | 'act-title-card'
  | 'editorial-illustration'
  | 'quote-spotlight'
  | 'data-contrast'
  | 'closing-card';

export type KenBurnsMotion = 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right' | 'static';

export type DiagramAccentTone = 'crimson' | 'cobalt' | 'amber' | 'forest' | 'slate';

export type DiagramSurfaceKind = 'paper' | 'ivory' | 'mist';

export type VisualModelKind =
  | 'tipping-point'
  | 'balance-scale'
  | 'concentric-rings'
  | 'dual-converge';

export interface VideoStyleBible {
  /** Shared art-direction prefix prepended to every GPT Image 2.5 prompt */
  promptPrefix: string;
  /** Shared finish and composition suffix appended to every prompt */
  promptSuffix: string;
  /** Book-specific accent palette aligned with the reading UI */
  palette: {
    paperBg: string;
    inkPrimary: string;
    accent: string;
  };
}

export interface ComparisonColumnSpec {
  badge: string;
  title: string;
  subtitle?: string;
  tone: DiagramAccentTone;
  points: string[];
  verdict?: string;
}

export interface FlowNodeSpec {
  step: string;
  title: string;
  detail: string;
  example?: string;
  arrowLabel?: string;
  tone?: DiagramAccentTone;
}

export interface MindmapBranchSpec {
  label: string;
  detail: string;
  example?: string;
  tone: DiagramAccentTone;
  tag?: string;
}

export interface MatrixCardSpec {
  indexLabel: string;
  title: string;
  detail: string;
  example?: string;
  tone: DiagramAccentTone;
  badge?: string;
}

export interface TimelineEventSpec {
  year: string;
  title: string;
  detail: string;
  tag?: string;
  tone?: DiagramAccentTone;
}

export interface DataMetricSpec {
  value: string;
  unit?: string;
  label: string;
  detail: string;
  footnote?: string;
  tone: DiagramAccentTone;
  /** Optional 0–100 bar or ring percentage for crisp SVG visual gauge */
  barPercent?: number;
}

export interface SplitItemSpec {
  tag: string;
  title: string;
  detail: string;
  tone?: DiagramAccentTone;
}

export interface VisualModelCalloutSpec {
  badge: string;
  title: string;
  detail: string;
  tone: DiagramAccentTone;
}

export interface DiagramSpec {
  kicker?: string;
  title: string;
  subtitle?: string;
  /** Subtle page paper surface variation */
  surface?: DiagramSurfaceKind;
  /** Optional Tufte-style top-right editorial margin note */
  marginNote?: string;
  takeaway?: string;
  /** For diagram-comparison */
  comparison?: {
    left: ComparisonColumnSpec;
    right: ComparisonColumnSpec;
    centerBadge?: string;
    /** Optional row-by-row aligned dimension labels matching left.points / right.points */
    dimensions?: string[];
  };
  /** For diagram-flow */
  flow?: {
    variant?: 'horizontal' | 'stepped';
    nodes: FlowNodeSpec[];
    footnote?: string;
  };
  /** For diagram-mindmap */
  mindmap?: {
    centerTitle: string;
    centerSubtitle?: string;
    branches: MindmapBranchSpec[];
  };
  /** For diagram-matrix */
  matrix?: {
    variant?: 'grid' | 'bento';
    columns?: 2 | 3;
    cards: MatrixCardSpec[];
  };
  /** For diagram-timeline */
  timeline?: {
    events: TimelineEventSpec[];
    trendLabel?: string;
  };
  /** For diagram-data */
  data?: {
    variant?: 'bento' | 'columns';
    metrics: DataMetricSpec[];
    callout?: string;
  };
  /** For diagram-quote */
  quote?: {
    text: string;
    highlightPhrase?: string;
    source: string;
    commentary?: string;
    secondaryNote?: string;
    chapterBadge?: string;
    tone?: DiagramAccentTone;
  };
  /** For diagram-split (asymmetric 40/60 editorial spread) */
  split?: {
    leftTheme?: 'dark' | 'warm';
    heroStat?: string;
    heroUnit?: string;
    heroLabel: string;
    heroBody: string;
    heroTags?: string[];
    tone?: DiagramAccentTone;
    items: SplitItemSpec[];
  };
  /** For diagram-visual (bespoke conceptual SVG illustrations + editorial annotations) */
  visual?: {
    model: VisualModelKind;
    svgLabels?: Record<string, string>;
    callouts: VisualModelCalloutSpec[];
  };
}

export interface VideoSceneOverlay {
  chapterTag?: string;
  headline?: string;
  subtitleText?: string;
  quoteZh?: string;
  quoteEn?: string;
  quoteSource?: string;
  statItems?: Array<{
    label: string;
    value: string;
    highlight?: boolean;
  }>;
}

export interface VideoStoryboardScene {
  sceneId: string;
  actId: string;
  startSegmentId: string;
  endSegmentId: string;
  /** Optional 0-based beat index within startSegmentId (solo podcast beat-level cuts) */
  startBeatIndex?: number;
  /** Optional 0-based beat index within endSegmentId (inclusive, solo podcast beat-level cuts) */
  endBeatIndex?: number;
  /** Optional spoken phrase inside startSegmentId#startBeatIndex for mid-beat on-word cuts */
  startPhrase?: string;
  /** Resolved directly from podcast timings.json */
  startSec: number;
  endSec: number;
  layout: VideoSceneLayout;
  motion: KenBurnsMotion;
  /** Camera motion amplitude tier for cinema-documentary Ken Burns */
  motionIntensity?: MotionIntensity;
  /** Optional static slide or cinema cut transition when entering this scene */
  transition?: VideoTransitionKind;
  /** Structured cinematography shot card used to synthesize imagePrompt */
  shotCard?: DirectorShotCard;
  /** When true, reuses an existing verified imageFile (e.g. visual callback) without regenerating */
  reuseExistingFrame?: boolean;
  /** Illustration prompt for GPT Image 2.5 (used for vivid scene interlude slides) */
  imagePrompt?: string;
  /** Relative filename under artifacts/<slug>/video/frames/, e.g. "scene-02.png" */
  imageFile?: string;
  /** SHA-256 prefix of (styleBible + imagePrompt) for incremental re-roll caching */
  promptHash?: string;
  /** Declarative HTML+SVG architecture/infographic payload */
  diagram?: DiagramSpec;
  overlay?: VideoSceneOverlay;
}

export interface DeclarativeVideoScene {
  sceneId: string;
  actId: string;
  startSegmentId: string;
  endSegmentId: string;
  startBeatIndex?: number;
  endBeatIndex?: number;
  startPhrase?: string;
  layout: VideoSceneLayout;
  motion: KenBurnsMotion;
  motionIntensity?: MotionIntensity;
  transition?: VideoTransitionKind;
  shotCard?: DirectorShotCard;
  reuseExistingFrame?: boolean;
  imagePrompt?: string;
  imageFile?: string;
  diagram?: DiagramSpec;
  overlay?: VideoSceneOverlay;
}

export type VideoStyleMode = 'hybrid-ppt' | 'cinema-documentary';
export type VideoSubtitleStyle = 'pill' | 'cinema';

export interface BookVideoPlan {
  bookSlug: string;
  /** Optional plan variant suffix such as 'pilot' */
  variant?: string;
  /** Whether this plan addresses dual-host segments or solo beat-level segments */
  audioSource?: VideoAudioSource;
  styleMode?: VideoStyleMode;
  subtitleStyle?: VideoSubtitleStyle;
  styleBible?: VideoStyleBible;
  continuity?: BookContinuityBible;
  scenes: DeclarativeVideoScene[];
}

export interface VideoStoryboard {
  schemaVersion: '1.0' | '2.0';
  bookSlug: string;
  variant?: string;
  bookTitle: string;
  episodeTitle: string;
  audioSource?: VideoAudioSource;
  audioVoice?: SoloVoiceGender;
  /** Filename under artifacts/<slug>/podcast/, e.g. "solo-fish.mp3" or "fish.mp3" */
  audioFile?: string;
  /** Filename under artifacts/<slug>/podcast/, e.g. "solo-fish.timings.json" */
  timingsFile?: string;
  styleMode?: VideoStyleMode;
  subtitleStyle?: VideoSubtitleStyle;
  audioProvider: PodcastTtsProvider;
  aspectRatio: VideoAspectRatio;
  fps: number;
  width: number;
  height: number;
  totalDurationSec: number;
  generatedAt: string;
  styleBible: VideoStyleBible;
  continuity?: BookContinuityBible;
  scenes: VideoStoryboardScene[];
}
