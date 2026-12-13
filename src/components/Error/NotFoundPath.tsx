'use client';

import Fuse from 'fuse.js';
import { useMemo, useSyncExternalStore } from 'react';

import Link from '@/components/ui/IntentLink';
import { TOP_LEVEL_ROUTES } from '@/constants/route';
import { stripLeadingSlash } from '@/utils/stringUtils';

import type { Route } from 'next';

const noSubscribe = () => () => {};
const browserPath = () => window.location.pathname;
/** The 404 page is pre-rendered once at build time, so the server can't know the address. */
const serverPath = () => null;

/** "We couldn't find /moviez" plus a fuzzy "Did you mean /movie?" for typos in the first segment. */
export default function NotFoundPath() {
  // Read in the browser only: the pre-rendered page would otherwise say "/_not-found" first.
  const pathname = useSyncExternalStore(noSubscribe, browserPath, serverPath);
  const cleanPath = pathname === null ? null : stripLeadingSlash(pathname);

  const suggestion = useMemo(() => {
    const firstSegment = cleanPath?.split('/')[0];
    if (!firstSegment) return null;
    const fuse = new Fuse(TOP_LEVEL_ROUTES, { threshold: 0.4 });
    return fuse.search(firstSegment)[0]?.item ?? null;
  }, [cleanPath]);

  return (
    <>
      <p className="mt-[12px] max-w-[52ch] text-[15px] leading-[1.6] text-white/60 lg:text-[16px]">
        We couldn’t find{' '}
        {cleanPath === null ? (
          'that page'
        ) : (
          <code className="rounded-[6px] bg-white/[0.08] px-[6px] py-[2px] font-mono text-[14px] break-all text-white/85">
            /{cleanPath}
          </code>
        )}
        . It may have moved, or the link may be broken.
      </p>
      {suggestion && (
        <p className="mt-[12px] text-[15px] text-white/60">
          Did you mean{' '}
          <Link
            href={`/${suggestion}` as Route}
            className="font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
          >
            /{suggestion}
          </Link>
          ?
        </p>
      )}
    </>
  );
}
