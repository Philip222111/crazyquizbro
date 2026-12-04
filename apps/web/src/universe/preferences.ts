import { useState } from "react";

export const favoriteKey = "mindclash.universe.favorites";
const loadoutKey = "mindclash.universe.loadout";
const viewKey = "mindclash.universe.view";
export const selectionLimit = 5;
export const comparisonLimit = 3;
const storedId = /^[a-f0-9-]{36}$/i;
export type View = "galaxy" | "cards" | "list";

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}
function write(key: string, data: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    /* Changes still apply during this visit. */
  }
}
function ids(key: string, limit: number) {
  const list = read(key);
  if (!Array.isArray(list)) return [];
  return [
    ...new Set(
      list.filter(
        (id): id is string => typeof id === "string" && storedId.test(id),
      ),
    ),
  ].slice(0, limit);
}
function accountKey(key: string, accountId?: string) {
  return accountId ? key + "." + accountId : key;
}

export function readFavoriteIds(accountId?: string) {
  return ids(accountKey(favoriteKey, accountId), 2000);
}
export function toggleId(ids: readonly string[], id: string, limit: number) {
  if (ids.includes(id)) return ids.filter((entry) => entry !== id);
  return ids.length >= limit ? [...ids] : [...ids, id];
}

export function useUniversePreferences(accountId?: string) {
  const favoriteStorage = accountKey(favoriteKey, accountId);
  const loadoutStorage = accountKey(loadoutKey, accountId);
  const [favoriteIds, setFavorites] = useState(() =>
    readFavoriteIds(accountId),
  );
  const [loadout, setLoadout] = useState(() =>
    ids(loadoutStorage, selectionLimit),
  );
  const [view, setView] = useState<View>(() => {
    const saved = read(viewKey);
    if (saved === "galaxy" || saved === "cards" || saved === "list")
      return saved;
    return matchMedia("(max-width: 640px)").matches ? "cards" : "galaxy";
  });
  return {
    favoriteIds,
    loadout,
    view,
    changeView(next: View) {
      setView(next);
      write(viewKey, next);
    },
    toggleFavorite(id: string) {
      const next = toggleId(favoriteIds, id, 2000);
      setFavorites(next);
      write(favoriteStorage, next);
    },
    toggleLoadout(id: string) {
      const next = toggleId(loadout, id, selectionLimit);
      setLoadout(next);
      write(loadoutStorage, next);
    },
    resetLoadout() {
      setLoadout([]);
      write(loadoutStorage, []);
    },
  };
}
