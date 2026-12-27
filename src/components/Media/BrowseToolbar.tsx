'use client';

import clsx from 'clsx';
import { useSelectedLayoutSegment } from 'next/navigation';

import DragScrollList from '@/components/ui/DragScrollList';
import Link from '@/components/ui/IntentLink';
import { SegmentedLinks } from '@/components/ui/Segmented';
import { SORT_OPTIONS } from '@/constants/browse';
import { Genre } from '@/types';
import { browseHref } from '@/utils/browseHref';
import { DEFAULT_VIEW, parseView } from '@/utils/browseView';

interface Props {
  basePath: '/movie' | '/tv';
  genres: Genre[];
}

const chip =
  'inline-flex h-[36px] shrink-0 items-center rounded-full border px-[16px] text-[14px] font-medium whitespace-nowrap transition-colors';

/** Genre chips + sort control, as links: filtered views are shareable and server-rendered. */
export default function BrowseToolbar({ basePath, genres }: Props) {
  // The layout around the results isn't re-rendered when a filter changes, so read it here.
  const { filter, sort: activeSort } = parseView(useSelectedLayoutSegment() ?? DEFAULT_VIEW);
  const activeGenreId = genres.find((g) => String(g.id) === filter)?.id ?? null;
  const genreChips = [{ id: null, name: 'All' }, ...genres];

  return (
    <div className="flex flex-col gap-[12px] lg:flex-row lg:items-center lg:gap-[32px]">
      <nav aria-label="Filter by genre" className="min-w-0 lg:flex-1">
        <DragScrollList className="-mx-[16px] flex gap-[8px] overflow-x-auto px-[16px] [scrollbar-width:none] sm:-mx-[24px] sm:px-[24px] lg:mx-0 lg:[mask-image:linear-gradient(to_right,#000_calc(100%-48px),transparent)] lg:px-0 [&::-webkit-scrollbar]:hidden">
          {genreChips.map((genre) => {
            const isActive = genre.id === activeGenreId;
            return (
              <li key={genre.id ?? 'all'}>
                <Link
                  href={browseHref(basePath, genre.id, activeSort)}
                  scroll={false}
                  aria-current={isActive ? 'page' : undefined}
                  className={clsx(
                    chip,
                    isActive
                      ? 'border-primary bg-primary text-white'
                      : 'border-white/12 bg-white/[0.04] text-white/75 hover:border-white/30 hover:bg-white/10 hover:text-white',
                  )}
                >
                  {genre.name}
                </Link>
              </li>
            );
          })}
        </DragScrollList>
      </nav>

      <SegmentedLinks
        label="Sort by"
        options={SORT_OPTIONS.map((option) => ({
          key: option.value,
          label: option.label,
          href: browseHref(basePath, activeGenreId, option.value),
          active: option.value === activeSort,
        }))}
      />
    </div>
  );
}
