import { ListItem } from '@/utils/media';
import { preferences } from '@/utils/preferences';

/**
 * The visitor's own lists (My List, recently viewed), kept in this browser's localStorage:
 * no account, nothing leaves the device. Each list is a tiny external store for
 * `useSyncExternalStore`, kept in sync across tabs via the `storage` event.
 */

/** A title as the lists keep it: a card's fields, plus when it was saved or viewed (ms). */
export interface SavedTitle extends ListItem {
  savedAt: number;
}

export const sameTitle = (a: Pick<SavedTitle, 'id' | 'media_type'>, b: typeof a) =>
  a.id === b.id && a.media_type === b.media_type;

const EMPTY: SavedTitle[] = [];

export interface ListStore {
  subscribe: (listener: () => void) => () => void;
  /** `null` on the server: the list is only known in the browser. */
  getSnapshot: () => SavedTitle[];
  getServerSnapshot: () => null;
  /** Adds a title (or moves it to the front), stamped with the current time. */
  add: (title: ListItem) => void;
  remove: (title: Pick<SavedTitle, 'id' | 'media_type'>) => void;
  clear: () => void;
  /** Saves the in-memory list to the browser (after the visitor agrees). */
  persist: () => void;
  /** Empties the list and deletes it from the browser. */
  forget: () => void;
}

/**
 * `canStore`: while false the list lives in memory only (gone on reload or when the tab
 * closes) and nothing is written to the device.
 */
function createListStore(key: string, max: number, canStore = () => true): ListStore {
  let cache: SavedTitle[] | null = null;
  const listeners = new Set<() => void>();

  const read = (): SavedTitle[] => {
    if (!canStore()) return EMPTY;
    try {
      const parsed = JSON.parse(window.localStorage.getItem(key) ?? '[]');
      return Array.isArray(parsed) ? parsed : EMPTY;
    } catch {
      return EMPTY; // storage blocked (private mode) or corrupted
    }
  };

  const save = () => {
    try {
      window.localStorage.setItem(key, JSON.stringify(cache));
    } catch {
      // Storage full or blocked: keep the in-memory list for this visit.
    }
  };

  const write = (list: SavedTitle[]) => {
    cache = list.slice(0, max);
    if (canStore()) save();
    listeners.forEach((listener) => listener());
  };

  const onStorage = (event: StorageEvent) => {
    if (event.key !== key) return;
    cache = null;
    listeners.forEach((listener) => listener());
  };

  return {
    subscribe(listener) {
      if (listeners.size === 0) window.addEventListener('storage', onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener('storage', onStorage);
      };
    },
    getSnapshot: () => (cache ??= read()),
    getServerSnapshot: () => null,
    add(title) {
      const current = cache ?? read();
      write([{ ...title, savedAt: Date.now() }, ...current.filter((t) => !sameTitle(t, title))]);
    },
    remove(title) {
      write((cache ?? read()).filter((t) => !sameTitle(t, title)));
    },
    clear: () => write(EMPTY),
    persist() {
      cache ??= read();
      save();
    },
    forget() {
      cache = EMPTY;
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Blocked: nothing was stored.
      }
      listeners.forEach((listener) => listener());
    },
  };
}

export const myList = createListStore('starlight:my-list', 500);
/** Kept in memory until the visitor chooses to have it remembered between visits. */
export const recentlyViewed = createListStore(
  'starlight:recently-viewed',
  20,
  () => preferences.getSnapshot().history === true,
);

/** Turns remembering recently viewed titles on (keeps this visit's) or off (deletes them). */
export function setHistoryEnabled(enabled: boolean) {
  preferences.set({ history: enabled });
  if (enabled) recentlyViewed.persist();
  else recentlyViewed.forget();
}
