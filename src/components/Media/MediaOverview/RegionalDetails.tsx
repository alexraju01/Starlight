'use client';

import { createContext, useContext, useEffect, useState } from 'react';

import { useViewerRegion } from '@/hooks/useViewerRegion';
import { MediaMode, WatchOptions } from '@/types';
import { Certification, RatingsByRegion, pickCertification } from '@/utils/certification';
import { DEFAULT_REGION, regionName } from '@/utils/region';
import { getWatchOptionsAction } from '@/utils/serverActions/media';

interface RegionalValue {
  /** Country the watch options are for, e.g. "United Kingdom". */
  regionLabel: string;
  watchOptions: WatchOptions | null;
  certification: Certification | null;
}

const RegionalContext = createContext<RegionalValue | null>(null);

interface Props {
  mediaMode: MediaMode;
  id: number;
  /** Rendered on the server for the default region (the page is cached for everyone). */
  defaultWatchOptions: WatchOptions | null;
  ratings: RatingsByRegion;
  children: React.ReactNode;
}

/**
 * Localises a cached title page: shows the UK's providers and rating first, then the
 * visitor's own once their country is known (one small request, only outside the UK).
 */
export function RegionalDetailsProvider({
  mediaMode,
  id,
  defaultWatchOptions,
  ratings,
  children,
}: Props) {
  const region = useViewerRegion() ?? DEFAULT_REGION;
  const [local, setLocal] = useState<{ region: string; options: WatchOptions | null } | null>(null);

  useEffect(() => {
    if (region === DEFAULT_REGION) return;
    let live = true;
    getWatchOptionsAction(mediaMode, id, region)
      .then((options) => live && setLocal({ region, options }))
      .catch(() => {}); // Keep showing the UK's options.
    return () => {
      live = false;
    };
  }, [mediaMode, id, region]);

  const hasLocal = local?.region === region;
  const value: RegionalValue = {
    regionLabel: regionName(hasLocal ? region : DEFAULT_REGION),
    watchOptions: hasLocal ? local.options : defaultWatchOptions,
    certification: pickCertification(ratings, region),
  };

  return <RegionalContext value={value}>{children}</RegionalContext>;
}

export function useRegionalDetails(): RegionalValue {
  const value = useContext(RegionalContext);
  if (!value) throw new Error('useRegionalDetails must be used inside RegionalDetailsProvider');
  return value;
}

/** Hero badge, e.g. "15", after the star rating. */
export function AgeRatingBadge({ afterRating }: { afterRating: boolean }) {
  const { certification } = useRegionalDetails();
  if (!certification) return null;
  return (
    <li className="flex items-center gap-[12px]">
      {afterRating && <span aria-hidden="true" className="size-[4px] rounded-full bg-white/30" />}
      <span
        title={`Age rating (${certification.region})`}
        className="rounded-[4px] border border-white/40 px-[6px] py-[1px] text-[12px] leading-[1.4] font-semibold text-white lg:text-[13px]"
      >
        <span className="sr-only">Rated </span>
        {certification.rating}
      </span>
    </li>
  );
}

/** "Age rating: 15 (United Kingdom)" row of the Details card. */
export function AgeRatingFact({ className }: { className?: string }) {
  const { certification } = useRegionalDetails();
  if (!certification) return null;
  return (
    <div className={className}>
      <dt className="text-[12px] font-medium tracking-[0.06em] text-white/45 uppercase">
        Age rating
      </dt>
      <dd className="mt-[4px] text-[15px] leading-[1.45] text-white">
        {certification.rating} ({regionName(certification.region)})
      </dd>
    </div>
  );
}
