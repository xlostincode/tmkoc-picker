import type { Episode, EpisodeResult } from '../types/catalog';
import { pickRandom } from './utils';

type CatalogIndexes = {
  episodeByNumber: Map<number, Episode>;
  episodes: Episode[];
};

let catalogPromise: Promise<CatalogIndexes> | null = null;

function buildIndexes(episodes: Episode[]): CatalogIndexes {
  const episodeByNumber = new Map<number, Episode>();

  for (const episode of episodes) {
    if (episode.episode_number != null) {
      episodeByNumber.set(episode.episode_number, episode);
    }
  }

  return { episodeByNumber, episodes };
}

export function loadCatalog() {
  if (!catalogPromise) {
    catalogPromise = fetch('/data/catalog.json')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load catalog: ${response.status}`);
        }

        return response.json() as Promise<Episode[]>;
      })
      .then(buildIndexes);
  }

  return catalogPromise;
}

export function getEpisodeByNumber(
  indexes: CatalogIndexes,
  episodeNumber: number,
): EpisodeResult | null {
  const episode = indexes.episodeByNumber.get(episodeNumber);
  if (!episode) {
    return null;
  }

  return {
    url: episode.url,
    episode_number: episode.episode_number,
    title: episode.title,
  };
}

type RankMetric = 'likes' | 'views' | 'comment_count';

function getRankedEpisode(
  indexes: CatalogIndexes,
  metric: RankMetric,
  order: 'asc' | 'desc',
  limit: number,
): EpisodeResult | null {
  const sorted = indexes.episodes
    .filter((ep) => ep.url != null && ep[metric] != null)
    .sort((left, right) => {
      const diff = (left[metric] as number) - (right[metric] as number);
      return order === 'desc' ? -diff : diff;
    });
  const topEpisodes = sorted.slice(0, limit);

  return pickRandom(topEpisodes);
}

export function getPopularEpisode(indexes: CatalogIndexes, limit: number) {
  return getRankedEpisode(indexes, 'likes', 'desc', limit);
}

export function getUnpopularEpisode(indexes: CatalogIndexes, limit: number) {
  return getRankedEpisode(indexes, 'likes', 'asc', limit);
}

export function getMostViewedEpisode(indexes: CatalogIndexes, limit: number) {
  return getRankedEpisode(indexes, 'views', 'desc', limit);
}

export function getLeastViewedEpisode(indexes: CatalogIndexes, limit: number) {
  return getRankedEpisode(indexes, 'views', 'asc', limit);
}

export function getMostCommentedEpisode(indexes: CatalogIndexes, limit: number) {
  return getRankedEpisode(indexes, 'comment_count', 'desc', limit);
}

export function getLeastCommentedEpisode(indexes: CatalogIndexes, limit: number) {
  return getRankedEpisode(indexes, 'comment_count', 'asc', limit);
}
