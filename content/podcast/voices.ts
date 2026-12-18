import type { SoloHostProfile, SoloVoiceGender } from './soloTypes';
import type { PodcastHostId, PodcastHostProfile } from './types';

/**
 * Single source of truth for legacy dual-host voice bindings.
 */
export const CANONICAL_VOICE_CONFIG = {
  A: {
    name: '林舟',
    edgeVoice: 'zh-CN-YunjianNeural',
    edgePitch: '+5Hz',
    fishReferenceId: 'ec48458814e3409196c795a3a6b32201',
    fishVoiceTitle: '主讲男声',
    fishRateOffset: 2,
    fishDefaultToneTag: '[pitch up] [confident]',
    fishTemperature: 0.82,
    fishTopP: 0.8,
  },
  B: {
    name: '苏晴',
    edgeVoice: 'zh-CN-XiaoxiaoNeural',
    edgePitch: '+0Hz',
    fishReferenceId: '048222d36be842f199ec8ac71993dce4',
    fishVoiceTitle: '金',
    fishTemperature: 0.8,
    fishTopP: 0.8,
  },
} as const;

export const DEFAULT_FISH_MODEL = 's3-pro-free';

/**
 * Single source of truth for solo podcast dual-voice presets (Male & Female selectable editions).
 * No forced global tone prefix is applied so beat-level emphasis, speed swings, and quiet drops retain full dynamic range.
 */
export const CANONICAL_SOLO_VOICES: Record<
  SoloVoiceGender,
  Omit<SoloHostProfile, 'role' | 'personaNote'>
> = {
  male: {
    voice: 'male',
    name: '林舟',
    edgeVoice: 'zh-CN-YunjianNeural',
    edgeBasePitch: '+2Hz',
    fishReferenceId: 'ec48458814e3409196c795a3a6b32201',
    fishVoiceTitle: '主讲男声',
    fishModel: DEFAULT_FISH_MODEL,
    fishRateOffset: -2,
    fishBaseTemperature: 0.82,
    fishTopP: 0.8,
  },
  female: {
    voice: 'female',
    name: '苏晴',
    edgeVoice: 'zh-CN-XiaoxiaoNeural',
    edgeBasePitch: '+0Hz',
    fishReferenceId: '048222d36be842f199ec8ac71993dce4',
    fishVoiceTitle: '金',
    fishModel: DEFAULT_FISH_MODEL,
    fishRateOffset: 2,
    fishBaseTemperature: 0.82,
    fishTopP: 0.8,
  },
};

export function createSoloHost(
  voice: SoloVoiceGender,
  overrides: Partial<Pick<SoloHostProfile, 'role' | 'personaNote' | 'fishRateOffset' | 'fishModel'>> = {}
): SoloHostProfile {
  const base = CANONICAL_SOLO_VOICES[voice];
  return {
    ...base,
    role: voice === 'male' ? '男声单人主讲 · 书房深读' : '女声单人主讲 · 书房深读',
    personaNote:
      voice === 'male'
        ? '温厚清醒、松弛有度的男性单人讲书人，善于通过单句变速、停顿留白与轻重音反差展开深度拆解。'
        : '温润清亮、富有洞察力的女性单人讲书人，擅长在细腻的生活切片与冷静的结构剖析之间自然切换节奏。',
    ...overrides,
  };
}

export function createPodcastHosts(overrides: {
  A: Pick<PodcastHostProfile, 'role' | 'personaNote'>;
  B: Pick<PodcastHostProfile, 'role' | 'personaNote'>;
}): Record<PodcastHostId, PodcastHostProfile> {
  return {
    A: {
      id: 'A',
      ...CANONICAL_VOICE_CONFIG.A,
      ...overrides.A,
    },
    B: {
      id: 'B',
      ...CANONICAL_VOICE_CONFIG.B,
      ...overrides.B,
    },
  };
}
