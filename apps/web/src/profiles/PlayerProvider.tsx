import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { OwnProfile, ProfileUpdate } from "@mindclash/shared";
import { useAuth } from "../auth/AuthProvider";
import { ApiClientError } from "../api-client";
import { profileApi } from "./profile-api";

type ProfileStore = {
  profile?: OwnProfile;
  error?: string;
  busy: boolean;
  reload: () => void;
  save: (input: ProfileUpdate) => Promise<OwnProfile>;
};
const context = createContext<ProfileStore | null>(null);
type Snapshot = { owner: string; profile?: OwnProfile; error?: string };

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { state, refresh, signedOut } = useAuth();
  const user = state.status === "authenticated" ? state.user : undefined;
  const owner = user?.id;
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [pendingOwner, setPendingOwner] = useState<string>();
  const request = useRef<AbortController | null>(null);
  const pending = useRef(new Set<string>());
  const generation = useRef(0);
  const discardSession = useCallback(() => {
    generation.current++;
    request.current?.abort();
    setSnapshot(undefined);
    signedOut();
  }, [signedOut]);
  const store = useCallback((next: OwnProfile) => {
    setSnapshot((previous) =>
      previous?.owner === next.id &&
      (previous.profile?.revision ?? -1) > next.revision
        ? previous
        : { owner: next.id, profile: next },
    );
  }, []);
  const reload = useCallback(() => {
    if (!owner) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    void profileApi.current(owner, controller.signal).then(
      (next) => {
        if (!controller.signal.aborted && next.id === owner) store(next);
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        if (
          error instanceof ApiClientError &&
          (error.status === 401 || error.code === "PROFILE_CHANGED")
        ) {
          discardSession();
          if (error.code === "PROFILE_CHANGED") void refresh();
          return;
        }
        setSnapshot((previous) => ({
          owner,
          profile: previous?.owner === owner ? previous.profile : undefined,
          error:
            error instanceof Error
              ? error.message
              : "Profil konnte nicht geladen werden.",
        }));
      },
    );
  }, [owner, store, refresh, discardSession]);

  useEffect(() => {
    reload();
    if (owner) window.addEventListener("focus", reload);
    return () => {
      generation.current++;
      request.current?.abort();
      window.removeEventListener("focus", reload);
    };
  }, [owner, reload, user?.username, user?.displayName]);

  async function save(input: ProfileUpdate) {
    if (!owner)
      throw new Error("Melde dich an, um deine Auswahl zu speichern.");
    if (pending.current.has(owner))
      throw new Error("Eine Änderung wird bereits gespeichert.");
    const currentGeneration = generation.current;
    pending.current.add(owner);
    setPendingOwner(owner);
    request.current?.abort();
    try {
      const result = await profileApi.update(owner, input);
      if (result.id !== owner) throw new ApiClientError("invalid");
      if (generation.current === currentGeneration) {
        store(result);
        if (result.displayName !== user?.displayName) void refresh();
      }
      return result;
    } catch (error) {
      if (
        generation.current === currentGeneration &&
        error instanceof ApiClientError
      ) {
        if (error.status === 401) discardSession();
        else if (error.code === "PROFILE_CHANGED") reload();
      }
      throw error;
    } finally {
      pending.current.delete(owner);
      setPendingOwner((current) => (current === owner ? undefined : current));
    }
  }

  const active = snapshot?.owner === owner ? snapshot : undefined;
  return (
    <context.Provider
      value={{
        profile: active?.profile,
        error: active?.error,
        busy: Boolean(owner && pendingOwner === owner),
        reload,
        save,
      }}
    >
      {children}
    </context.Provider>
  );
}

export function usePlayer() {
  const player = useContext(context);
  if (!player) throw new Error("PlayerProvider fehlt");
  return player;
}
