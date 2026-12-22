import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { coreApi } from "./core-api";

const off = {
  training: false,
  online: false,
  checking: true,
  failed: false,
  retrying: false,
};
const CoreFeatures = createContext({ ...off, reload: () => {} });
export const useCoreFeatures = () => useContext(CoreFeatures);

export function CoreFeatureProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(off);
  const request = useRef<AbortController | null>(null);
  const reload = useCallback(() => {
    if (request.current || document.hidden) return;
    const controller = new AbortController();
    request.current = controller;
    setState((previous) =>
      previous.failed ? { ...previous, retrying: true } : previous,
    );
    void coreApi
      .features(controller.signal)
      .then(
        ({ training, online }) => {
          if (!controller.signal.aborted)
            setState({ ...off, training, online, checking: false });
        },
        () => {
          // Preserve in-progress configuration across a transient discovery failure.
          if (!controller.signal.aborted)
            setState((previous) => ({
              ...previous,
              checking: false,
              failed: true,
              retrying: false,
            }));
        },
      )
      .finally(() => {
        if (request.current === controller) request.current = null;
      });
  }, []);
  useEffect(() => {
    reload();
    window.addEventListener("online", reload);
    document.addEventListener("visibilitychange", reload);
    const interval = setInterval(reload, 30_000);
    return () => {
      request.current?.abort();
      request.current = null;
      window.removeEventListener("online", reload);
      document.removeEventListener("visibilitychange", reload);
      clearInterval(interval);
    };
  }, [reload]);
  return (
    <CoreFeatures.Provider value={{ ...state, reload }}>
      {children}
    </CoreFeatures.Provider>
  );
}
