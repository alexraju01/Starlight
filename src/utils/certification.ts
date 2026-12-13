import { MediaWithDetails } from '@/types/global';
import { MediaMode } from '@/types/mediaMode';

import { DEFAULT_REGION } from './region';

/** TMDB release types, most representative first: theatrical, limited, digital, physical, TV. */
const RELEASE_TYPE_ORDER = [3, 2, 4, 5, 6, 1];

export interface Certification {
  /** e.g. "15", "PG-13", "TV-MA". */
  rating: string;
  /** ISO 3166-1 country the rating is from. */
  region: string;
}

/** Country code → age rating, e.g. `{ GB: "15", US: "R" }`. */
export type RatingsByRegion = Record<string, string>;

/** A film can be rated differently per release (e.g. limited 15, cinema 18): prefer the main one. */
const mainRating = (releases: { certification: string; type: number }[]): string | null => {
  const rated = releases.filter((r) => r.certification.trim());
  if (!rated.length) return null;
  const best = [...rated].sort(
    (a, b) => RELEASE_TYPE_ORDER.indexOf(a.type) - RELEASE_TYPE_ORDER.indexOf(b.type),
  )[0];
  return best.certification.trim();
};

/**
 * Every country's age rating for a title, worked out on the server: a small table the page
 * can carry, so the visitor's rating is picked in the browser without another request.
 */
export function ratingsByRegion(media: MediaWithDetails): RatingsByRegion {
  const entries: [string, string | null][] =
    media.media_type === MediaMode.TV
      ? (media.content_ratings?.results ?? []).map((r) => [r.iso_3166_1, r.rating.trim() || null])
      : (media.release_dates?.results ?? []).map((r) => [
          r.iso_3166_1,
          mainRating(r.release_dates),
        ]);
  return Object.fromEntries(entries.filter((entry): entry is [string, string] => !!entry[1]));
}

/** The rating in the visitor's country, else the UK's, else the US's. */
export function pickCertification(ratings: RatingsByRegion, region: string): Certification | null {
  for (const candidate of new Set([region, DEFAULT_REGION, 'US'])) {
    if (ratings[candidate]) return { rating: ratings[candidate], region: candidate };
  }
  return null;
}
