import type { NextConfig } from 'next';

const SORT = '(?<sort>popular|top_rated|newest)';

/**
 * Maps a browse URL and its filters to a cached page, e.g. `/movie?genre=28&sort=newest` →
 * `/movie/browse/28-newest` (see src/utils/browseView.ts). Missing or invalid filters use the
 * defaults, and unknown query params are ignored, so they can't cause extra renders.
 */
const browseRewrites = (source: string, target: string, param: string, values: string) => {
  const filter = { type: 'query' as const, key: param, value: `(?<filter>${values})` };
  const sort = { type: 'query' as const, key: 'sort', value: SORT };
  return [
    { source, has: [filter, sort], destination: `${target}/:filter-:sort` },
    { source, has: [filter], destination: `${target}/:filter-popular` },
    { source, has: [sort], destination: `${target}/all-:sort` },
    { source, destination: `${target}/all-popular` },
  ];
};

const nextConfig: NextConfig = {
  // TMDB_API_KEY is read on the server only (see src/utils/fetchData.ts).
  // Do NOT expose it via `env` – that inlines the secret into client bundles.

  typedRoutes: true,

  turbopack: { root: __dirname },

  images: {
    imageSizes: [185, 342],
    unoptimized: true,

    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'image.tmdb.org',
        port: '',
        pathname: '/t/p/**',
      },
    ],
  },

  async rewrites() {
    return {
      beforeFiles: [
        ...browseRewrites('/movie', '/movie/browse', 'genre', '\\d{1,5}'),
        ...browseRewrites('/tv', '/tv/browse', 'genre', '\\d{1,5}'),
        ...browseRewrites('/genre/:name', '/genre/:name', 'type', 'movie|tv'),
      ],
      afterFiles: [],
      fallback: [],
    };
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
