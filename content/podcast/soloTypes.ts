import type { PodcastAct, PodcastTtsProvider } from './types';

export type SoloVoiceGender = 'male' | 'female';

export type SoloBeatRole =
  | 'narrative'
  | 'question'
  | 'pivot'
  | 'emphasis'
  | 'quote'
  | 'aside'
  | 'reflection';

export interface SoloBeat {
  /** Spoken Chinese text for one rhythmic beat, allowing inline [pause:short|medium] and [cue:*] markers */
  text: string;
  /** Semantic delivery role guiding tempo, emphasis, and readability annotations */
  role: SoloBeatRole;
  /** Relative speaking rate adjustment (%) for this beat, e.g. -10 to +8 */
  ratePercent: number;
  /** Explicit deterministic silence (ms) inserted after this beat before the next beat */
  pauseAfterMs: number;
  /** Optional Fish S2 sampling temperature override (default ~0.82) */
  temperature?: number;
  /** Optional Edge TTS pitch override for this beat (e.g. '+3Hz', '-2Hz') */
  edgePitch?: string;
}

export interface SoloPodcastSegment {
  id: string;
  actId: string;
  actTitle: string;
  /** Fine-grained beats within one coherent paragraph/thought unit */
  beats: SoloBeat[];
  /** Source anchors back to 论证地图 / 洞见概览 / Key20 */
  sourceRefs: string[];
  /** Optional director note describing the rhythm arc of this segment */
  directionNote?: string;
}

export interface SoloHostProfile {
  voice: SoloVoiceGender;
  name: string;
  role: string;
  personaNote: string;
  edgeVoice: string;
  edgeBasePitch: string;
  fishReferenceId: string;
  fishVoiceTitle: string;
  /** Optional Fish Audio model header override (defaults to 's3-pro-free') */
  fishModel?: string;
  /** Optional Fish-only rate offset (%) to calibrate the voice's natural storytelling tempo */
  fishRateOffset?: number;
  /** Base Fish temperature when a beat does not specify its own */
  fishBaseTemperature: number;
  fishTopP: number;
}

export interface SoloPodcastEpisode {
  id: string;
  bookSlug: string;
  bookTitle: string;
  episodeTitle: string;
  subtitle: string;
  productionNotes: string[];
  host: SoloHostProfile;
  acts: PodcastAct[];
  segments: SoloPodcastSegment[];
}

export interface SoloBeatTiming {
  segmentId: string;
  beatIndex: number;
  role: SoloBeatRole;
  ratePercent: number;
  pauseAfterMs: number;
  startSec: number;
  endSec: number;
  durationSec: number;
}

export interface SoloSegmentTiming {
  segmentId: string;
  startSec: number;
  endSec: number;
  durationSec: number;
}

export interface SoloTimingsPayload {
  bookSlug: string;
  format: 'solo';
  voice: SoloVoiceGender;
  provider: PodcastTtsProvider;
  modelName: string;
  generatedAt: string;
  durationSec: number;
  timings: SoloSegmentTiming[];
  beatTimings: SoloBeatTiming[];
}
