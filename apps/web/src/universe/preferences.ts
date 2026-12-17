import { useState } from "react";
import { playerLimits } from "@mindclash/shared";
import { usePlayer } from "../profiles/PlayerProvider";

export const favoriteKey = "mindclash.universe.favorites";
const loadoutKey = "mindclash.universe.loadout";
const viewKey = "mindclash.universe.view";
export const selectionLimit = playerLimits.loadout;
export const comparisonLimit = 3;
const storedId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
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

export function readLocalSelection(accountId?: string) {
  return {
    favorites: readFavoriteIds(accountId),
    loadout: ids(accountKey(loadoutKey, accountId), selectionLimit),
  };
}

export function clearLocalSelection(accountId?: string) {
  try {
    localStorage.removeItem(accountKey(favoriteKey, accountId));
    localStorage.removeItem(accountKey(loadoutKey, accountId));
  } catch {
    /* The server selection stays authoritative if storage is unavailable. */
  }
}
export function toggleId(ids: readonly string[], id: string, limit: number) {
  if (ids.includes(id)) return ids.filter((entry) => entry !== id);
  return ids.length >= limit ? [...ids] : [...ids, id];
}

export function useUniversePreferences(accountId?: string) {
  const player = usePlayer();
  const [localFavorites, setFavorites] = useState(() =>
    accountId ? [] : readFavoriteIds(),
  );
  const [localLoadout, setLoadout] = useState(() =>
    accountId ? [] : ids(loadoutKey, selectionLimit),
  );
  const [error, setError] = useState("");
  const favoriteIds = accountId
    ? (player.profile?.knowledge.favorites ?? [])
    : localFavorites;
  const loadout = accountId
    ? (player.profile?.knowledge.loadout ?? [])
    : localLoadout;
  const [view, setView] = useState<View>(() => {
    const saved = read(viewKey);
    if (saved === "galaxy" || saved === "cards" || saved === "list")
      return saved;
    return matchMedia("(max-width: 640px)").matches ? "cards" : "galaxy";
  });
  function changeAccount(key: "favorites" | "loadout", next: string[]) {
    if (!player.profile) {
      setError("Lade zuerst deine Kontoeinstellungen.");
      return;
    }
    if (player.busy) return;
    setError("");
    void player
      .save({ revision: player.profile.revision, knowledge: { [key]: next } })
      .catch((reason: unknown) => {
        setError(
          reason instanceof Error
            ? reason.message
            : "Die Auswahl konnte nicht gespeichert werden.",
        );
      });
  }
  return {
    favoriteIds,
    loadout,
    view,
    waitingForAccount: !!accountId && (!player.profile || player.busy),
    error: error || player.error,
    reload: player.reload,
    changeView(next: View) {
      setView(next);
      write(viewKey, next);
    },
    toggleFavorite(id: string) {
      const next = toggleId(
        favoriteIds,
        id,
        accountId ? playerLimits.favorites : 2000,
      );
      if (accountId) return changeAccount("favorites", next);
      setFavorites(next);
      write(favoriteKey, next);
    },
    toggleLoadout(id: string) {
      const next = toggleId(loadout, id, selectionLimit);
      if (accountId) return changeAccount("loadout", next);
      setLoadout(next);
      write(loadoutKey, next);
    },
    resetLoadout() {
      if (accountId) return changeAccount("loadout", []);
      setLoadout([]);
      write(loadoutKey, []);
    },
  };
}
