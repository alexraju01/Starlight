import { DEFAULT_REGION, isRegionCode } from '@/utils/region';

import type { NextRequest } from 'next/server';

/**
 * The visitor's country, from Vercel's geolocation header. Title pages are cached and
 * rendered for the UK; the browser asks this once a day to localise "Where to watch" and
 * age ratings. Reading the header here keeps it out of page renders, which would otherwise
 * make every page uncacheable.
 */
export function GET(request: NextRequest) {
  const country = request.headers.get('x-vercel-ip-country')?.toUpperCase();
  return Response.json(
    { region: isRegionCode(country) ? country : DEFAULT_REGION },
    { headers: { 'Cache-Control': 'private, max-age=86400' } },
  );
}
