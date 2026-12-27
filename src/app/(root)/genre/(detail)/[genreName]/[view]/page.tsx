import GenreMediaList from '@/components/Genre/GenreMediaList';
import FilteredView from '@/components/Navigation/FilteredView';
import { buttonClass } from '@/components/ui/buttonStyles';
import Link from '@/components/ui/IntentLink';
import { DEFAULT_SORT, SORT_OPTIONS } from '@/constants/browse';
import { GenreIds } from '@/types';
import { MediaMode } from '@/types/mediaMode';
import { api } from '@/utils/api';
import { genreHref } from '@/utils/browseHref';
import { parseView } from '@/utils/browseView';
import { getGenreOrNotFound } from '@/utils/genrePage';

/** Re-rendered at most once a day; each view is first rendered when someone visits it. */
export const revalidate = 86400;
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ genreName: string; view: string }>;
}

/** The filtered grid of a genre page. */
export default async function GenrePage({ params }: Props) {
  const { genreName: slug, view } = await params;
  const { filter, sort } = parseView(view);
  const { name, ids, genresMap } = await getGenreOrNotFound(slug);

  // A genre that exists for only one type has nothing to filter.
  const type =
    ids.movie && ids.tv && (filter === MediaMode.MOVIE || filter === MediaMode.TV) ? filter : null;
  const activeIds: GenreIds = type ? { [type]: ids[type] } : ids;
  const media = await api.media.getGenreMedia(activeIds, 1, sort);

  const label = [
    SORT_OPTIONS.find((o) => o.value === sort)?.label,
    type === MediaMode.MOVIE ? 'Movies' : type === MediaMode.TV ? 'TV Shows' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <FilteredView>
      <p className="mb-[16px] text-[14px] font-medium tracking-[0.02em] text-white/50 lg:mb-[24px]">
        {label}
      </p>
      <GenreMediaList
        initialMedia={media}
        genreIds={activeIds}
        sort={sort}
        genreMap={genresMap}
        emptyState={
          <div className="flex flex-col items-center gap-[12px] py-[80px] text-center">
            <p className="text-[20px] font-semibold text-white">Nothing to show here yet</p>
            <p className="text-[15px] text-white/55">Try a different sort order.</p>
            <Link
              href={genreHref(slug, 'all', DEFAULT_SORT)}
              scroll={false}
              className={buttonClass('ghost', 'sm', 'mt-[8px]')}
            >
              Show all {name}
            </Link>
          </div>
        }
      />
    </FilteredView>
  );
}
