import { DEFAULT_SORT, SortOption, parseSort } from '@/constants/browse';

/**
 * Filtered views are cached pages. `/movie?genre=28&sort=newest` keeps its URL, but
 * next.config.ts maps it to the route `/movie/browse/28-newest`: a page that read
 * `searchParams` itself would be rendered again for every single request.
 *
 * A view is `<filter>-<sort>`; the filter is "all", a genre id or a media type.
 */
export const DEFAULT_VIEW = `all-${DEFAULT_SORT}`;

export function parseView(view: string): { filter: string; sort: SortOption } {
  const [filter, sort] = view.split('-');
  return { filter: filter || 'all', sort: parseSort(sort) };
}
