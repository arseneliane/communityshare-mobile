import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { savedStore, type SavedListing } from '@/data/local-db';
import type { Listing } from '@/data/models';

interface SavedCtx {
  items: SavedListing[];
  isSaved: (id: string) => boolean;
  toggle: (l: Listing) => Promise<boolean>;
  remove: (id: string) => Promise<void>;
  setNote: (id: string, note: string) => Promise<void>;
  reload: () => Promise<void>;
}

const Ctx = createContext<SavedCtx | null>(null);

export function SavedProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SavedListing[]>([]);

  const reload = useCallback(async () => setItems(await savedStore.all()), []);
  useEffect(() => {
    savedStore.all().then(setItems);
  }, []);

  const ids = useMemo(() => new Set(items.map((i) => i.id)), [items]);

  const value = useMemo<SavedCtx>(
    () => ({
      items,
      isSaved: (id) => ids.has(id),
      async toggle(l) {
        if (ids.has(l.id)) {
          await savedStore.remove(l.id);
          await reload();
          return false;
        }
        await savedStore.save(l);
        await reload();
        return true;
      },
      async remove(id) {
        await savedStore.remove(id);
        await reload();
      },
      async setNote(id, note) {
        await savedStore.setNote(id, note);
        await reload();
      },
      reload,
    }),
    [items, ids, reload],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSaved() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSaved must be used inside SavedProvider');
  return v;
}
