'use client';

import clsx from 'clsx';

import SaveButton from '@/components/Library/SaveButton';
import Link from '@/components/ui/IntentLink';
import { ROUTES } from '@/constants/route';
import { useMediaContext } from '@/context/MediaContext';
import { useHoverPreview } from '@/hooks/useHoverPreview';
import { MediaWithDetails } from '@/types/global';
import { displayName, getMediaDate, toListItem } from '@/utils/media';

import MediaCardInfo from './MediaCardInfo';
import MediaVideoPlayer from './MediaVideoPlayer';
import PosterImage from './PosterImage';
import PreviewPrompt from './PreviewPrompt';

interface Props {
  item: MediaWithDetails;
  /** Last card on screen in its row: opens leftwards so it stays inside the row. */
  isLast?: boolean;
}

// Every animated offset needs a numeric resting value (`right-0`): `auto` can't be
// interpolated, so the card would jump out from under the cursor and flicker.
// `z-0` keeps each card's layers (save button z-60) inside the card, so a neighbour's
// button can't sit on top of an open preview (z-20).
// `--open-w` is the open width per breakpoint, shared by the width and the last card's offset.
const CARD_CLASSES = clsx(
  'relative right-0 z-0 h-full w-full rounded-[12px] border border-solid border-card-stroke bg-card-bg px-[12px] pt-[12px] transition-[width,right,z-index] duration-300',
  '[--open-w:70vw] sm:[--open-w:53vw] md:[--open-w:41vw] lg:[--open-w:38vw] xl:[--open-w:34vw] 2xl:[--open-w:26vw]',
  'group-hover:z-20 group-hover:h-auto group-hover:w-(--open-w)',
);

/** Poster card that grows into a muted trailer preview on mouse hover. */
export default function MediaCard({ item, isLast = false }: Props) {
  const { mediaMode, genres } = useMediaContext();
  const preview = useHoverPreview(mediaMode, item.id);
  const title = displayName(item);
  const href = ROUTES.MEDIA(mediaMode, item.id, title);
  const isUpcoming = Date.parse(getMediaDate(item)) > Date.now();

  return (
    <div
      ref={preview.slotRef}
      className="group relative w-full shrink-0"
      {...preview.hoverHandlers}
    >
      <div
        className={clsx(
          CARD_CLASSES,
          // Shift left by exactly the extra width (% = the slot's width).
          isLast && 'group-hover:right-[calc(var(--open-w)-100%)]',
        )}
      >
        <figure className="relative aspect-2/3 w-full overflow-hidden rounded-[8px] bg-white/5 transition-all duration-300 group-hover:aspect-video">
          <PosterImage src={item.poster_path} alt={title} />
          {preview.hasHovered && item.backdrop_path && (
            <PosterImage
              src={item.backdrop_path}
              alt=""
              variant="backdrop"
              className="opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          )}
          {/* Duplicate of the title link below, so hidden from keyboard and screen readers. */}
          <Link href={href} tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-[1]" />
          {/* Above the trailer and its click-to-mute layer (z-40/50). */}
          <SaveButton
            title={toListItem(item)}
            variant="icon"
            className="absolute top-[8px] left-[8px] z-[60]"
          />
          {preview.askPreviews && (
            <PreviewPrompt onAllow={preview.allowPreviews} onDecline={preview.declinePreviews} />
          )}
          {preview.showTrailer && preview.videoKey && (
            <MediaVideoPlayer
              videoKey={preview.videoKey}
              iframeId={`yt-player-${item.id}`}
              title={title}
              isMuted={preview.isMuted}
              onToggleMute={preview.toggleMute}
            />
          )}
          {isUpcoming && (
            <figcaption className="bg-primary pointer-events-none absolute top-[6px] right-[6px] z-10 rounded-[6px] px-[10px] py-[5px] text-[11px] leading-none font-semibold text-white">
              Upcoming
            </figcaption>
          )}
        </figure>

        <Link href={href} className="block rounded-[4px]">
          <MediaCardInfo item={item} title={title} genres={genres} />
        </Link>
      </div>
    </div>
  );
}
