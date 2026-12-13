'use server';

import { parseSort } from '@/constants/browse';
import { GenreIds, PersonSummary, WatchOptions } from '@/types';
import { MediaWithDetails } from '@/types/global';
import { MediaMode } from '@/types/mediaMode';
import { api } from '@/utils/api';
import { logError } from '@/utils/logger';
import { isRegionCode } from '@/utils/region';

import { MAX_PAGE, MAX_QUERY_LENGTH, isMediaMode, isPositiveInt } from './validate';

export async function getMoreMediaAction(
  mediaMode: MediaMode,
  page: number,
  genreId?: number,
  sort?: string,
): Promise<MediaWithDetails[]> {
  if (!isMediaMode(mediaMode) || !isPositiveInt(page, MAX_PAGE)) return [];
  if (genreId !== undefined && !isPositiveInt(genreId)) return [];

  try {
    return await api.media.getMedia(
      mediaMode,
      page,
      genreId ? [genreId] : undefined,
      parseSort(sort),
    );
  } catch (error) {
    logError('getMoreMediaAction', error);
    // Generic message only: nothing internal reaches the client. Returning [] would read
    // as "no more titles" and hide the failure from the Load More error state.
    throw new Error('Could not load more titles');
  }
}

export async function fetchGenreMedia(genreIds: GenreIds, page: number, sort?: string) {
  const { movie, tv } = genreIds ?? {};
  const isValidId = (id: unknown) => id === undefined || isPositiveInt(id);
  if (!isValidId(movie) || !isValidId(tv) || (!movie && !tv) || !isPositiveInt(page, MAX_PAGE)) {
    return [];
  }

  try {
    return await api.media.getGenreMedia({ movie, tv }, page, parseSort(sort));
  } catch (error) {
    logError('fetchGenreMedia', error);
    throw new Error('Could not load more titles');
  }
}

/** Used by the navbar dropdown and the discover page (`page` for "Load more"). */
export async function searchMediaAction(query: string, page = 1) {
  if (typeof query !== 'string' || !isPositiveInt(page, MAX_PAGE)) return [];
  const trimmed = query.trim().slice(0, MAX_QUERY_LENGTH);
  if (!trimmed) return [];

  try {
    return await api.media.search(trimmed, page);
  } catch (error) {
    logError('searchMediaAction', error);
    throw new Error('Search is unavailable right now');
  }
}

export async function getAllGenresAction() {
  try {
    const { genresMap } = await api.genre.getAllGenres();
    return genresMap;
  } catch (error) {
    logError('getAllGenresAction', error);
    return {};
  }
}

/** "Because you looked at …": TMDB recommendations for one title (home page, client-side). */
export async function getRecommendationsAction(
  mediaMode: MediaMode,
  id: number,
): Promise<MediaWithDetails[]> {
  if (!isMediaMode(mediaMode) || !isPositiveInt(id)) return [];
  try {
    return await api.media.getSliderData(mediaMode, `${mediaMode}/${id}/recommendations`);
  } catch (error) {
    logError('getRecommendationsAction', error);
    return [];
  }
}

/** "Where to watch" in another country, for visitors outside the UK (pages are cached for the UK). */
export async function getWatchOptionsAction(
  mediaMode: MediaMode,
  id: number,
  region: string,
): Promise<WatchOptions | null> {
  if (!isMediaMode(mediaMode) || !isPositiveInt(id) || !isRegionCode(region)) return null;
  return api.media.getWatchOptions(mediaMode, id, region);
}

/** Navbar dropdown sizes: the suggestions the dropdown has room for. */
const SUGGESTED_TITLES = 5;
const SUGGESTED_PEOPLE = 3;

/**
 * Navbar search suggestions in one request: the top titles, and people with a photo
 * (name-only matches like "Dune Landenberg" for "dune" are noise here; the People page
 * search still finds everyone). If only the people search fails, titles still come back.
 */
export async function getSearchSuggestionsAction(
  query: string,
): Promise<{ titles: MediaWithDetails[]; people: PersonSummary[] }> {
  if (typeof query !== 'string') return { titles: [], people: [] };
  const trimmed = query.trim().slice(0, MAX_QUERY_LENGTH);
  if (trimmed.length < 2) return { titles: [], people: [] };

  try {
    const [titles, people] = await Promise.all([
      api.media.search(trimmed),
      api.person.search(trimmed).catch(() => []),
    ]);
    return {
      titles: titles.slice(0, SUGGESTED_TITLES),
      people: people.filter((p) => p.profilePath).slice(0, SUGGESTED_PEOPLE),
    };
  } catch (error) {
    logError('getSearchSuggestionsAction', error);
    throw new Error('Search is unavailable right now');
  }
}
