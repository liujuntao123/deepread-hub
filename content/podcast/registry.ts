import type { PodcastEpisode } from './types';
import { AMUSING_FULL_PODCAST } from './episodes/amusing';
import { XIANGTU_FULL_PODCAST } from './episodes/xiangtuZhongguo';
import { SURFACES_AND_ESSENCES_FULL_PODCAST } from './episodes/surfacesAndEssences';

export { AMUSING_FULL_PODCAST, XIANGTU_FULL_PODCAST, SURFACES_AND_ESSENCES_FULL_PODCAST };

export const PODCAST_EPISODES: PodcastEpisode[] = [
  AMUSING_FULL_PODCAST,
  XIANGTU_FULL_PODCAST,
  SURFACES_AND_ESSENCES_FULL_PODCAST,
];

export const PODCAST_EPISODES_BY_BOOK: Record<string, PodcastEpisode> = Object.fromEntries(
  PODCAST_EPISODES.map((ep) => [ep.bookSlug, ep])
);

export function getPodcastEpisodeByBookSlug(
  bookSlug: string | null | undefined
): PodcastEpisode | undefined {
  if (!bookSlug) return undefined;
  return PODCAST_EPISODES_BY_BOOK[bookSlug];
}
