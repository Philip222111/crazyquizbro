import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { coreApi } from "./core-api";

const off = { training: false, online: false, checking: true, failed: false };
const CoreFeatures = createContext(off);
export const useCoreFeatures = () => useContext(CoreFeatures);

export function CoreFeatureProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(off);
  useEffect(() => {
    let request: AbortController | undefined;
    const refresh = () => {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      void coreApi.features(controller.signal).then(
        (features) => {
          if (!controller.signal.aborted)
            setState({ ...features, checking: false, failed: false });
        },
        () => {
          if (!controller.signal.aborted)
            setState({ ...off, checking: false, failed: true });
        },
      );
    };
    refresh();
    window.addEventListener("online", refresh);
    const interval = setInterval(refresh, 30_000);
    return () => {
      request?.abort();
      window.removeEventListener("online", refresh);
      clearInterval(interval);
    };
  }, []);
  return (
    <CoreFeatures.Provider value={state}>{children}</CoreFeatures.Provider>
  );
}
