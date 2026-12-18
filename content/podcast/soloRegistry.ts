import { AMUSING_SOLO_PODCAST } from './soloEpisodes/amusingSolo.ts';
import { SURFACES_SOLO_PODCAST } from './soloEpisodes/surfacesSolo.ts';
import { XIANGTU_SOLO_PODCAST } from './soloEpisodes/xiangtuSolo.ts';
import type { SoloPodcastEpisode } from './soloTypes.ts';

export const SOLO_PODCAST_EPISODES: SoloPodcastEpisode[] = [
  AMUSING_SOLO_PODCAST,
  XIANGTU_SOLO_PODCAST,
  SURFACES_SOLO_PODCAST,
];

export function getSoloPodcastEpisodeByBookSlug(
  bookSlug: string
): SoloPodcastEpisode | undefined {
  return SOLO_PODCAST_EPISODES.find((ep) => ep.bookSlug === bookSlug);
}

export { AMUSING_SOLO_PODCAST, SURFACES_SOLO_PODCAST, XIANGTU_SOLO_PODCAST };
