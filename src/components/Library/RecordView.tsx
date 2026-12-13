'use client';

import { useEffect } from 'react';

import { recentlyViewed } from '@/utils/library';
import { ListItem } from '@/utils/media';
import { preferences } from '@/utils/preferences';

/**
 * Adds the title being viewed to "Recently viewed" – in memory until the visitor chooses
 * to have it remembered, and not at all if they said no. Renders nothing.
 */
export default function RecordView({ title }: { title: ListItem }) {
  useEffect(() => {
    if (preferences.getSnapshot().history !== false) recentlyViewed.add(title);
  }, [title]);

  return null;
}
