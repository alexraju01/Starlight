import FilteredView from '@/components/Navigation/FilteredView';
import { buttonClass } from '@/components/ui/buttonStyles';
import Link from '@/components/ui/IntentLink';
import { SORT_OPTIONS } from '@/constants/browse';
import { MediaMode } from '@/types/mediaMode';
import { api } from '@/utils/api';
import { browseHref } from '@/utils/browseHref';
import { parseView } from '@/utils/browseView';

import MediaList from './MediaList';

interface Props {
  mediaMode: MediaMode;
  heading: string;
  /** e.g. "28-newest" (see `parseView`). */
  view: string;
}

/** One filtered view of /movie or /tv: a label such as "Top Rated · Action" and its grid. */
export default async function BrowseResults({ mediaMode, heading, view }: Props) {
  const { filter, sort } = parseView(view);
  const { genres, genresMap } = await api.genre.getGenres(mediaMode);
  // Unknown genre ids (stale links, typos) are ignored rather than showing nothing.
  const genre = genres.find((g) => String(g.id) === filter);
  const media = await api.media.getMedia(mediaMode, 1, genre ? [genre.id] : undefined, sort);

  const label = [SORT_OPTIONS.find((o) => o.value === sort)?.label, genre?.name]
    .filter(Boolean)
    .join(' · ');

  return (
    <FilteredView>
      <section aria-labelledby="results-heading" className="page-gutter pt-[24px] lg:pt-[32px]">
        <h2
          id="results-heading"
          className="mb-[16px] text-[14px] font-medium tracking-[0.02em] text-white/50 lg:mb-[24px]"
        >
          {label}
        </h2>
        <MediaList
          initialMedia={media}
          genreMap={genresMap}
          mediaMode={mediaMode}
          genreId={genre?.id ?? null}
          sort={sort}
          emptyState={
            <div className="flex flex-col items-center gap-[12px] py-[80px] text-center">
              <p className="text-[20px] font-semibold text-white">
                No {heading.toLowerCase()} match these filters
              </p>
              <p className="text-[15px] text-white/55">Try another genre or sort order.</p>
              <Link
                href={browseHref(mediaMode === MediaMode.TV ? '/tv' : '/movie', null, sort)}
                scroll={false}
                className={buttonClass('ghost', 'sm', 'mt-[8px]')}
              >
                Show all {heading.toLowerCase()}
              </Link>
            </div>
          }
        />
      </section>
    </FilteredView>
  );
}
