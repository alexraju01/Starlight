import { MediaMode } from '@/types/mediaMode';

import type { Media } from '@/types';
import type { MediaWithDetails } from '@/types/global';

/** A movie's title or a show's name. */
export const displayName = (media: Media): string =>
  media.media_type === MediaMode.MOVIE ? media.title : media.name;

/** Release date for a movie, first air date for a show. */
export const getMediaDate = (media: Media): string =>
  media.media_type === MediaMode.MOVIE ? media.release_date : media.first_air_date;

/** Stable list key: movies and shows can share numeric ids. */
export const mediaKey = (media: Pick<Media, 'media_type' | 'id'>): string =>
  `${media.media_type}-${media.id}`;

/**
 * The fields a media card reads (and My List stores). Lists send only these to the browser:
 * TMDB list results also carry overviews and other unused fields, which were around a third
 * of a list page's data.
 */
export interface ListItem {
  id: number;
  media_type: MediaMode;
  title?: string;
  name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  /** TV: loaded after render for lists (see `useSeasonCounts`), known on details pages. */
  number_of_seasons?: number;
}

/** Card fields of a list result or a details response (whose genres are objects). */
export const toListItem = (media: MediaWithDetails): ListItem => ({
  id: media.id,
  media_type: media.media_type,
  ...(media.media_type === MediaMode.MOVIE
    ? { title: media.title, release_date: media.release_date }
    : { name: media.name, first_air_date: media.first_air_date }),
  poster_path: media.poster_path,
  backdrop_path: media.backdrop_path,
  vote_average: media.vote_average,
  vote_count: media.vote_count,
  genre_ids: media.genre_ids?.length ? media.genre_ids : (media.genres?.map((g) => g.id) ?? []),
});

/** List items have every field a card reads, so they render with the regular media components. */
export const asMedia = (item: ListItem) => item as unknown as MediaWithDetails;
