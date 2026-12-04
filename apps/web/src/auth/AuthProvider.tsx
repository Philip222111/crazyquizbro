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
  | { status: "guest" }
  | { status: "error" }
  | { status: "authenticated"; user: AuthUser };
type AuthContext = {
  state: AuthState;
  refresh: () => Promise<void>;
  authenticated: (user: AuthUser) => void;
  signedOut: () => void;
  logout: () => Promise<void>;
};
const context = createContext<AuthContext | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "initializing" });
  const active = useRef<AbortController | null>(null);
  const change = useCallback((next: AuthState) => {
    active.current?.abort();
    setState(next);
  }, []);
  const refresh = useCallback(async () => {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    try {
      const user = await authApi.me(controller.signal);
      if (!controller.signal.aborted)
        setState({ status: "authenticated", user });
    } catch (error) {
      if (controller.signal.aborted) return;
      setState({
        status:
          error instanceof ApiClientError && error.status === 401
            ? "guest"
            : "error",
      });
    } finally {
      if (active.current === controller) active.current = null;
    }
  }, []);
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
  const signedOut = () => change({ status: "guest" });
  return (
    <context.Provider
      value={{
        state,
        refresh,
        authenticated: (user) => change({ status: "authenticated", user }),
        signedOut,
        logout: async () => {
          await authApi.action("logout");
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
