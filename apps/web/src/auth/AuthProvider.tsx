import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AuthUser } from "@mindclash/shared";
import { ApiClientError } from "../api-client";
import { authApi } from "./auth-api";

type AuthState =
  | { status: "initializing" }
  | { status: "guest"; trainingPlayer?: AuthUser }
  | { status: "error" }
  | { status: "authenticated"; user: AuthUser };
type AuthContext = {
  emailHint: { current: string };
  state: AuthState;
  refresh: () => Promise<void>;
  authenticated: (user: AuthUser) => void;
  signedOut: () => void;
  logout: () => Promise<void>;
};
const context = createContext<AuthContext | null>(null);

function sessionState(user: AuthUser): AuthState {
  return user.guest
    ? { status: "guest", trainingPlayer: user }
    : { status: "authenticated", user };
}

export function AuthProvider({
  children,
  keepSessionOnNetworkError = false,
}: {
  children: ReactNode;
  keepSessionOnNetworkError?: boolean;
}) {
  const emailHint = useRef("");
  const [state, setState] = useState<AuthState>({ status: "initializing" });
  const active = useRef<AbortController | null>(null);
  const change = useCallback((next: AuthState) => {
    active.current?.abort();
    setState(next);
  }, []);
  const refresh = useCallback(
    async (background = false) => {
      if (background && active.current) return;
      active.current?.abort();
      const controller = new AbortController();
      active.current = controller;
      try {
        const user = await authApi.me(controller.signal);
        if (!controller.signal.aborted)
          setState((current) => {
            if (background && current.status === "authenticated") {
              const prior = current.user;
              if (
                prior.id === user.id &&
                prior.username === user.username &&
                prior.displayName === user.displayName &&
                prior.role === user.role &&
                prior.nameChange === user.nameChange
              )
                return current;
            }
            return sessionState(user);
          });
      } catch (error) {
        if (controller.signal.aborted) return;
        setState((current) => {
          if (error instanceof ApiClientError && error.status === 401)
            return { status: "guest" };
          if (
            (background || keepSessionOnNetworkError) &&
            (current.status === "authenticated" ||
              (current.status === "guest" && current.trainingPlayer)) &&
            error instanceof ApiClientError &&
            (error.kind === "timeout" ||
              error.kind === "network" ||
              (error.status ?? 0) >= 500)
          )
            return current;
          return { status: "error" };
        });
      } finally {
        if (active.current === controller) active.current = null;
      }
    },
    [keepSessionOnNetworkError],
  );
  useEffect(() => {
    void refresh();
    const onFocus = () => {
      void refresh();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      active.current?.abort();
    };
  }, [refresh]);
  // Read the active account after interaction. Timers alone must not keep
  // unattended sessions alive or poll in hidden tabs.
  useEffect(() => {
    if (state.status !== "authenticated") return;
    let interacted = false;
    const activity = () => {
      interacted = true;
    };
    const timer = window.setInterval(() => {
      if (!interacted || document.hidden || !navigator.onLine) return;
      interacted = false;
      void refresh(true);
    }, 30_000);
    window.addEventListener("pointerdown", activity, { passive: true });
    window.addEventListener("keydown", activity);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pointerdown", activity);
      window.removeEventListener("keydown", activity);
    };
  }, [state.status, refresh]);
  const signedOut = useCallback(() => change({ status: "guest" }), [change]);
  return (
    <context.Provider
      value={{
        state,
        emailHint,
        refresh,
        authenticated: (user) => change(sessionState(user)),
        signedOut,
        logout: async () => {
          const account =
            state.status === "authenticated"
              ? state.user.id
              : state.status === "guest"
                ? state.trainingPlayer?.id
                : undefined;
          if (account) await authApi.accountAction(account, "logout");
          signedOut();
        },
      }}
    >
      {children}
    </context.Provider>
  );
}

export function useAuth() {
  const auth = useContext(context);
  if (!auth) throw new Error("AuthProvider fehlt");
  return auth;
}
