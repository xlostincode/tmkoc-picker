export type Episode = {
  episode_number: number | null;
  title: string | null;
  description: string | null;
  url: string | null;
  platform: string;
  external_id: string;
  views: number | null;
  likes: number | null;
  comment_count: number | null;
};

export type EpisodeResult = Pick<
  Episode,
  'url' | 'episode_number' | 'title'
>;

export const FILTER_MODES = {
  RANDOM: 'random',
  MOST_LIKED: 'most_liked',
  LEAST_LIKED: 'least_liked',
  MOST_VIEWED: 'most_viewed',
  LEAST_VIEWED: 'least_viewed',
  MOST_COMMENTED: 'most_commented',
  LEAST_COMMENTED: 'least_commented',
} as const;

export type FilterMode = (typeof FILTER_MODES)[keyof typeof FILTER_MODES];
