import {
  FILTER_MODES,
  type EpisodeResult,
  type FilterMode,
} from '../types/catalog';
import {
  getEpisodeByNumber,
  getLeastCommentedEpisode,
  getLeastViewedEpisode,
  getMostCommentedEpisode,
  getMostViewedEpisode,
  getPopularEpisode,
  getUnpopularEpisode,
  loadCatalog,
} from './catalog';
import { randomInRange } from './utils';

export const UI_MODE_TO_FILTER: Record<string, FilterMode> = {
  Random: FILTER_MODES.RANDOM,
  'Most Liked': FILTER_MODES.MOST_LIKED,
  'Least Liked': FILTER_MODES.LEAST_LIKED,
  'Most Viewed': FILTER_MODES.MOST_VIEWED,
  'Least Viewed': FILTER_MODES.LEAST_VIEWED,
  'Most Commented': FILTER_MODES.MOST_COMMENTED,
  'Least Commented': FILTER_MODES.LEAST_COMMENTED,
};

export type PickEpisodeParams =
  | {
    mode: typeof FILTER_MODES.RANDOM;
    fromEpisodeNumber: number;
    tillEpisodeNumber: number;
  }
  | {
    mode: Exclude<FilterMode, typeof FILTER_MODES.RANDOM>;
    cutoff: number;
  };

export type PickEpisodeResult = {
  mode: FilterMode;
  episode: EpisodeResult | null;
};

export async function pickEpisode(
  uiMode: string,
  fromEpisodeNumber: number,
  tillEpisodeNumber: number,
  cutoff: number,
): Promise<PickEpisodeResult> {
  const mode = UI_MODE_TO_FILTER[uiMode];

  if (!mode) {
    throw new Error(`Unsupported mode: ${uiMode}`);
  }

  const indexes = await loadCatalog();

  if (mode === FILTER_MODES.RANDOM) {
    const randomEpisodeNumber = randomInRange(fromEpisodeNumber, tillEpisodeNumber);

    return {
      mode,
      episode: getEpisodeByNumber(indexes, randomEpisodeNumber),
    };
  }

  const episode = (() => {
    switch (mode) {
      case FILTER_MODES.MOST_LIKED:
        return getPopularEpisode(indexes, cutoff);
      case FILTER_MODES.LEAST_LIKED:
        return getUnpopularEpisode(indexes, cutoff);
      case FILTER_MODES.MOST_VIEWED:
        return getMostViewedEpisode(indexes, cutoff);
      case FILTER_MODES.LEAST_VIEWED:
        return getLeastViewedEpisode(indexes, cutoff);
      case FILTER_MODES.MOST_COMMENTED:
        return getMostCommentedEpisode(indexes, cutoff);
      case FILTER_MODES.LEAST_COMMENTED:
        return getLeastCommentedEpisode(indexes, cutoff);
      default:
        return null;
    }
  })();

  return { mode, episode };
}
