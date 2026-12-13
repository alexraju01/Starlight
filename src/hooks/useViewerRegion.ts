import { useEffect, useState } from 'react';

import { DEFAULT_REGION, isRegionCode } from '@/utils/region';

/** One request per page load at most (and the browser caches the answer for a day). */
let pending: Promise<string> | null = null;

const loadRegion = () =>
  (pending ??= fetch('/api/region')
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => (isRegionCode(data?.region) ? data.region : DEFAULT_REGION))
    .catch(() => DEFAULT_REGION));

/** The visitor's country code, or `null` until known (render the default region meanwhile). */
export function useViewerRegion(): string | null {
  const [region, setRegion] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    void loadRegion().then((code) => live && setRegion(code));
    return () => {
      live = false;
    };
  }, []);

  return region;
}
