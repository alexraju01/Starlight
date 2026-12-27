import { DEFAULT_SORT, SortOption } from '@/constants/browse';

import type { MediaMode } from '@/types/mediaMode';
import type { Route } from 'next';

export type TypeFilter = 'all' | MediaMode;

/** Adds filters to a path, leaving defaults out so the plain page keeps a clean URL. */
const withFilters = (path: string, filters: Record<string, string | null>): Route => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => value && params.set(key, value));
  const query = params.toString();
  return (query ? `${path}?${query}` : path) as Route;
};

const sortParam = (sort: SortOption) => (sort === DEFAULT_SORT ? null : sort);

/** `/movie?genre=28&sort=newest` */
export const browseHref = (basePath: '/movie' | '/tv', genreId: number | null, sort: SortOption) =>
  withFilters(basePath, { genre: genreId ? String(genreId) : null, sort: sortParam(sort) });

/** `/genre/drama?type=tv&sort=newest` */
export const genreHref = (slug: string, type: TypeFilter, sort: SortOption) =>
  withFilters(`/genre/${slug}`, { type: type === 'all' ? null : type, sort: sortParam(sort) });
