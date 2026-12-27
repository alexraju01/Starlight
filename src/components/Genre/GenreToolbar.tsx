'use client';

import { useSelectedLayoutSegment } from 'next/navigation';

import { SegmentedLinks } from '@/components/ui/Segmented';
import { SORT_OPTIONS } from '@/constants/browse';
import { MediaMode } from '@/types/mediaMode';
import { TypeFilter, genreHref } from '@/utils/browseHref';
import { DEFAULT_VIEW, parseView } from '@/utils/browseView';

const TYPES: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: MediaMode.MOVIE, label: 'Movies' },
  { value: MediaMode.TV, label: 'TV Shows' },
];

interface Props {
  slug: string;
  /** The genre exists for both movies and TV, so there's a type to choose. */
  hasBothTypes: boolean;
}

/** Type and sort filters of a genre page. */
export default function GenreToolbar({ slug, hasBothTypes }: Props) {
  // The layout around the grid isn't re-rendered when a filter changes, so read it here.
  const { filter, sort } = parseView(useSelectedLayoutSegment() ?? DEFAULT_VIEW);
  const type = (hasBothTypes && TYPES.find((t) => t.value === filter)?.value) || 'all';

  return (
    <>
      {hasBothTypes ? (
        <SegmentedLinks
          label="Show"
          options={TYPES.map(({ value, label }) => ({
            key: value,
            label,
            href: genreHref(slug, value, sort),
            active: value === type,
          }))}
        />
      ) : (
        <span />
      )}
      <SegmentedLinks
        label="Sort by"
        options={SORT_OPTIONS.map((option) => ({
          key: option.value,
          label: option.label,
          href: genreHref(slug, type, option.value),
          active: option.value === sort,
        }))}
      />
    </>
  );
}
