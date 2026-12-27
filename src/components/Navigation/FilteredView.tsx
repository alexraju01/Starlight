'use client';

import { createContext, use, useEffect, useRef, useSyncExternalStore } from 'react';

const noSubscribe = () => () => {};

/** Whether the frame was already on screen, i.e. a new view means a filter changed. */
const FrameShown = createContext<React.RefObject<boolean> | null>(null);

/** Goes in the layout around filtered views (see `FilteredView`). */
export function FilterFrame({ children }: { children: React.ReactNode }) {
  const shown = useRef(false);
  useEffect(() => {
    shown.current = true;
  }, []);
  return <FrameShown value={shown}>{children}</FrameShown>;
}

/**
 * Root of a page (and its loading state) that swaps in place when a filter changes.
 *
 * Next.js scrolls to a new page's first element, which here is the results, not the top of the
 * screen. It can do so even with `scroll={false}`, because filter URLs are rewritten (see
 * next.config.ts). So: arriving from elsewhere, the first element is a marker at the top; on a
 * filter change there is nothing to scroll to, as Next skips elements without a box (`contents`).
 */
export default function FilteredView({ children }: { children: React.ReactNode }) {
  const shown = use(FrameShown);
  // Always an arrival in server HTML, and so while hydrating it (the frame hydrates first).
  const isArrival = useSyncExternalStore(
    noSubscribe,
    () => !shown?.current,
    () => true,
  );

  return (
    <>
      {isArrival && <div aria-hidden="true" className="absolute top-0 left-0 size-px" />}
      <div className="contents">{children}</div>
    </>
  );
}
