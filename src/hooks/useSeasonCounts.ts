import { useEffect, useSyncExternalStore } from 'react';

import { MediaWithDetails } from '@/types/global';
import { MediaMode } from '@/types/mediaMode';
import { getSeasonCountsAction } from '@/utils/serverActions/seasonCounts';

/*
 * Season counts for TV cards, loaded after the page renders (lists don't include them).
 * One shared store for the whole session: every row and grid on a page queues its missing
 * ids, the queue goes out as one call, and every card reads its own count – so counts
 * survive navigation and each show is only ever asked for once.
 */
const counts = new Map<number, number>();
const requested = new Set<number>();
const listeners = new Set<() => void>();

/** The most ids the server accepts per call (see `getSeasonCountsAction`). */
const MAX_IDS_PER_CALL = 60;
let queue: number[] = [];

/** Sends everything queued during this render as one call (or a few, if it's very long). */
function flush() {
  const ids = queue;
  queue = [];
  for (let i = 0; i < ids.length; i += MAX_IDS_PER_CALL) {
    const chunk = ids.slice(i, i + MAX_IDS_PER_CALL);
    getSeasonCountsAction(chunk)
      .then((result) => {
        Object.entries(result).forEach(([id, count]) => counts.set(Number(id), count));
        listeners.forEach((listener) => listener());
      })
      // Allow a retry on a later render; the badge simply stays hidden meanwhile.
      .catch(() => chunk.forEach((id) => requested.delete(id)));
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Requests season counts for the TV shows in `media` that don't already have one. */
export function useRequestSeasonCounts(media: MediaWithDetails[]) {
  const missing = media
    .filter((m) => m.media_type === MediaMode.TV && m.number_of_seasons == null)
    .map((m) => m.id)
    .filter((id) => !requested.has(id));
  const key = missing.join(',');

  useEffect(() => {
    const ids = key
      ? key
          .split(',')
          .map(Number)
          .filter((id) => !requested.has(id))
      : [];
    if (ids.length === 0) return;
    ids.forEach((id) => requested.add(id));
    // Effects of one render run together: the first to queue schedules the call.
    if (queue.length === 0) queueMicrotask(flush);
    queue.push(...ids);
  }, [key]);
}

/** The loaded season count for show `id` (null until loaded, or for non-TV cards). */
export function useSeasonCount(id: number | null): number | null {
  return useSyncExternalStore(
    subscribe,
    () => (id === null ? null : (counts.get(id) ?? null)),
    () => null,
  );
}
