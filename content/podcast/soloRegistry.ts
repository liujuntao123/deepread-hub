import { SURFACES_SOLO_PODCAST } from './soloEpisodes/surfacesSolo.ts';
import type { SoloPodcastEpisode } from './soloTypes.ts';

export const SOLO_PODCAST_EPISODES: SoloPodcastEpisode[] = [
  SURFACES_SOLO_PODCAST,
];

export function getSoloPodcastEpisodeByBookSlug(
  bookSlug: string
): SoloPodcastEpisode | undefined {
  return SOLO_PODCAST_EPISODES.find((ep) => ep.bookSlug === bookSlug);
}

export { SURFACES_SOLO_PODCAST };
