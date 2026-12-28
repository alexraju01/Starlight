import 'server-only';

type FetchDataOptions = {
  page?: number;
  disablePage?: boolean;
  signal?: AbortSignal;
  cache?: CachePolicy;
  query?: Record<string, string | number | boolean>;
};
/**
 * `with-page`: not stored on its own, only as part of the cached page that shows it. For data one
 * page uses: storing the response as well would double the writes to Vercel's cache, which are
 * limited. Unlike `no-store`, it doesn't make the page render on every request.
 */
type CachePolicy =
  | { type: 'no-store' }
  | { type: 'with-page' }
  | { type: 'revalidate'; seconds: number };

/**
 * Cache lifetimes (seconds) for `revalidate` policies. A page is re-rendered as often as its
 * shortest-lived request, including those of the 404 page, which is part of every route.
 */
export const TTL = {
  HOUR: 60 * 60,
  SIX_HOURS: 60 * 60 * 6,
  DAY: 60 * 60 * 24,
  WEEK: 60 * 60 * 24 * 7,
} as const;

const DEFAULT_CACHE: CachePolicy = { type: 'no-store' };

const resolveCacheOptions = (cache?: CachePolicy): RequestInit => {
  if (!cache || cache.type === 'no-store') {
    return { cache: 'no-store' };
  }
  // Next's default when a request says nothing about caching.
  if (cache.type === 'with-page') return {};
  return {
    next: { revalidate: cache.seconds },
  };
};

const TMDB_BASE_URL = 'https://api.themoviedb.org';
const TMDB_API_KEY = process.env.TMDB_API_KEY;

if (!TMDB_API_KEY) {
  throw new Error('TMDB_API_KEY is not defined in environment variables');
}

export async function fetchData<T>(
  version: string,
  endpoint: string,
  options: FetchDataOptions = {},
): Promise<T> {
  const { page = 1, disablePage = false, signal, cache = DEFAULT_CACHE, query } = options;

  const url = new URL(`/${version}/${endpoint}`, TMDB_BASE_URL);

  if (!disablePage) {
    url.searchParams.set('page', String(page));
  }

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${TMDB_API_KEY}`,
    },
    signal,
    ...resolveCacheOptions(cache),
  });

  if (!res.ok) {
    const errorBody = await safeParseJson(res);
    throw new FetchError(res.status, res.statusText, errorBody);
  }

  return res.json() as Promise<T>;
}

async function safeParseJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export class FetchError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    public body: unknown,
  ) {
    super(`Request failed: ${status} ${statusText}`);
  }
}
