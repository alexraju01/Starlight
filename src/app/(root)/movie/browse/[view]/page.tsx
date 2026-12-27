import BrowseResults from '@/components/Media/BrowseResults';
import { MediaMode } from '@/types/mediaMode';
import { DEFAULT_VIEW } from '@/utils/browseView';

/** Re-rendered at most once a day. The default view is pre-built, others on their first visit. */
export const revalidate = 86400;
export function generateStaticParams() {
  return [{ view: DEFAULT_VIEW }];
}

export default async function Page({ params }: { params: Promise<{ view: string }> }) {
  const { view } = await params;
  return <BrowseResults mediaMode={MediaMode.MOVIE} heading="Movies" view={view} />;
}
