import { Metadata } from 'next';

import BrowseLayout from '@/components/Media/BrowseLayout';
import { SITE_NAME } from '@/constants/site';
import { MediaMode } from '@/types/mediaMode';

export const metadata: Metadata = {
  // Filtered views (?genre=, ?sort=) are variations of this page, not separate pages.
  alternates: { canonical: '/movie' },
  title: 'Movies – Discover Popular & Trending Films',
  description: `Browse popular movies, trending films, and timeless classics on ${SITE_NAME}. Watch official trailers, explore movie details, and discover new releases.`,

  keywords: [
    'movies',
    'films',
    'trending movies',
    'popular movies',
    'movie trailers',
    'watch trailers',
    'latest films',
    'new movie releases',
  ],
};

export default function MoviesLayout({ children }: { children: React.ReactNode }) {
  return (
    <BrowseLayout
      mediaMode={MediaMode.MOVIE}
      heading="Movies"
      tagline="Discover blockbusters, hidden gems, and timeless classics — all in one place."
    >
      {children}
    </BrowseLayout>
  );
}
