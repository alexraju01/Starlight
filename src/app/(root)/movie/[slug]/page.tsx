import { Metadata } from 'next';

import MediaDetailsPage from '@/components/Media/MediaOverview/MediaDetailsPage';
import { MediaMode } from '@/types/mediaMode';
import { buildMediaMetadata, getMediaOrNotFound } from '@/utils/mediaPage';

/**
 * Cached at Vercel's edge and re-rendered at most once a week. No pages are built ahead of
 * time: each one is rendered on its first visit, then served from the cache.
 */
export const revalidate = 604800;
export async function generateStaticParams() {
  return [];
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const media = await getMediaOrNotFound(MediaMode.MOVIE, slug);
  return buildMediaMetadata(media, MediaMode.MOVIE);
}

export default async function DetailsPage({ params }: PageProps) {
  const { slug } = await params;
  return <MediaDetailsPage mediaMode={MediaMode.MOVIE} slug={slug} />;
}
