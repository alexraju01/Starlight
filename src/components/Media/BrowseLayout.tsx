import PageHeader from '@/components/Layout/PageHeader';
import { FilterFrame } from '@/components/Navigation/FilteredView';
import { MediaMode } from '@/types/mediaMode';
import { api } from '@/utils/api';

import BrowseToolbar from './BrowseToolbar';

interface Props {
  mediaMode: MediaMode;
  heading: string;
  tagline: string;
  /** The filtered results. */
  children: React.ReactNode;
}

/** Shared /movie and /tv frame: header and sticky filters, which stay put as filters change. */
export default async function BrowseLayout({ mediaMode, heading, tagline, children }: Props) {
  const { genres } = await api.genre.getGenres(mediaMode);

  return (
    <div className="animate-fadeIn pb-[48px] lg:pb-[72px]">
      <PageHeader title={heading} description={tagline} />

      <div className="bg-secondary/95 border-b border-white/[0.06] py-[16px] backdrop-blur-xl lg:sticky lg:top-[var(--nav-h)] lg:z-30 lg:mt-[16px]">
        <div className="page-gutter">
          <BrowseToolbar basePath={mediaMode === MediaMode.TV ? '/tv' : '/movie'} genres={genres} />
        </div>
      </div>

      <FilterFrame>{children}</FilterFrame>
    </div>
  );
}
