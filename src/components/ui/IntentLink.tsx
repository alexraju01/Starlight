'use client';

import Link from 'next/link';
import { useState } from 'react';

/**
 * `next/link` that prefetches only once the visitor shows interest in it (hover, touch or
 * keyboard focus), not as soon as it scrolls into view. Pages have dozens of card links: by
 * default each one prefetched its page, so a single visit asked the server for ~100 pages.
 * Use it like `Link`.
 */
export default function IntentLink({
  onMouseEnter,
  onTouchStart,
  onFocus,
  ...props
}: React.ComponentProps<typeof Link>) {
  const [wanted, setWanted] = useState(false);

  return (
    <Link
      {...props}
      // `null` is Next's default prefetching, started as soon as this re-renders.
      prefetch={wanted ? null : false}
      onMouseEnter={(e) => {
        setWanted(true);
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        setWanted(true);
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        setWanted(true);
        onFocus?.(e);
      }}
    />
  );
}
