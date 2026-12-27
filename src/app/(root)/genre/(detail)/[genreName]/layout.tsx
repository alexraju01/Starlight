import { Metadata } from 'next';
import { Suspense } from 'react';

import GenreHero from '@/components/Genre/GenreHero';
import GenreToolbar from '@/components/Genre/GenreToolbar';
import RelatedGenres from '@/components/Genre/RelatedGenres';
import TopTenRow from '@/components/Genre/TopTenRow';
import { FilterFrame } from '@/components/Navigation/FilteredView';
import SectionHeading from '@/components/Navigation/SectionHeading';
import { moodOf } from '@/constants/genreMoods';
import { genreTint } from '@/constants/genreTints';
import { SITE_NAME } from '@/constants/site';
import { GenreIds } from '@/types';
import { MediaMode } from '@/types/mediaMode';
import { api } from '@/utils/api';
import { getGenreOrNotFound } from '@/utils/genrePage';
import { getImageUrl } from '@/utils/image/getImageUrl';

interface Props {
  params: Promise<{ genreName: string }>;
  /** The filtered grid. */
  children: React.ReactNode;
}

/** "movies", "TV shows" or "movies and TV shows". */
const describeTypes = (ids: GenreIds) =>
  [ids.movie && 'movies', ids.tv && 'TV shows'].filter(Boolean).join(' and ');

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { genreName } = await params;
  const { name, ids } = await getGenreOrNotFound(genreName);
  const media = await api.media.getGenreMedia(ids);
  const image =
    getImageUrl(media.find((m) => m.backdrop_path)?.backdrop_path, 'backdrop', 'w780') || undefined;

  const kinds = describeTypes(ids);
  const title = `Best ${name} ${kinds.replace('movies', 'Movies').replace('TV shows', 'TV Shows')} to Watch`;
  const description = `The best ${name.toLowerCase()} ${kinds} to watch right now: this week's top 10, top-rated picks and new releases, with trailers. Updated daily on ${SITE_NAME}.`;

  return {
    title,
    description,
    alternates: { canonical: `/genre/${genreName}` },
    keywords: [`${name} movies`, `${name} tv shows`, `${name} genre`],
    openGraph: { title, description, type: 'website', images: image ? [{ url: image }] : [] },
    twitter: { card: 'summary_large_image', title, description, images: image ? [image] : [] },
  };
}

/** Everything on a genre page except the filtered grid, so it stays put as filters change. */
export default async function GenreLayout({ params, children }: Props) {
  const { genreName: slug } = await params;
  const { name, ids } = await getGenreOrNotFound(slug);

  // Ranked per type: popularity isn't comparable across the two. Same (cached) requests as the grid.
  const [topMovies, topShows] = await Promise.all([
    ids.movie ? api.media.getMedia(MediaMode.MOVIE, 1, [ids.movie]).catch(() => []) : [],
    ids.tv ? api.media.getMedia(MediaMode.TV, 1, [ids.tv]).catch(() => []) : [],
  ]);
  const heroTitles = topMovies.length > 0 ? topMovies : topShows;
  const tint = genreTint(name);

  return (
    <div className="animate-fadeIn pb-[56px] lg:pb-[96px]">
      <GenreHero
        name={name}
        tint={tint}
        moodTitle={moodOf(name)?.title}
        kinds={describeTypes(ids)}
        topTitles={heroTitles}
      />

      <div className="page-gutter pt-[32px] pb-[40px] lg:pt-[48px] lg:pb-[56px]">
        <TopTenRow genreName={name} tint={tint} movies={topMovies} shows={topShows} />
      </div>

      {/* Own wrapper so the sticky filter bar un-sticks once the grid ends. */}
      <div>
        <div className="page-gutter mb-[16px] lg:mb-[20px]">
          <SectionHeading id="browse-heading">Browse all {name}</SectionHeading>
        </div>
        <div className="bg-secondary/95 border-y border-white/[0.06] py-[16px] backdrop-blur-xl lg:sticky lg:top-[var(--nav-h)] lg:z-30">
          <div className="page-gutter flex flex-col gap-[12px] sm:flex-row sm:items-center sm:justify-between">
            <GenreToolbar slug={slug} hasBothTypes={Boolean(ids.movie && ids.tv)} />
          </div>
        </div>

        <section aria-labelledby="browse-heading" className="page-gutter pt-[24px] lg:pt-[32px]">
          <FilterFrame>{children}</FilterFrame>
        </section>
      </div>

      <div className="page-gutter pt-[56px] lg:pt-[88px]">
        <Suspense fallback={null}>
          <RelatedGenres genreName={name} />
        </Suspense>
      </div>
    </div>
  );
}
