import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { errorLabel } from "../match/api";

// A key must include the account and every input identifying the resource.
// Keep stale values on a same-key retry only. Even A → B → A gets a new scope.
export function useRead<T>(
  read: (signal: AbortSignal) => Promise<T>,
  key: string,
  poll: number | ((value?: T) => number) = 0,
) {
  const fetchData = useEffectEvent(read);
  const scope = useMemo(() => ({ key }), [key]);
  const [state, setState] = useState<{
    scope: typeof scope;
    value?: T;
    error?: string;
  }>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!scope.key) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pending = false;
    let last: T | undefined;
    async function refresh() {
      if (pending || controller.signal.aborted || (poll && document.hidden))
        return;
      pending = true;
      try {
        const value = await fetchData(controller.signal);
        last = value;
        if (!controller.signal.aborted) setState({ scope, value });
      } catch (error) {
        if (!controller.signal.aborted)
          setState((previous) => ({
            scope,
            value: previous?.scope === scope ? previous.value : undefined,
            error: errorLabel(error),
          }));
      } finally {
        pending = false;
        if (poll && !controller.signal.aborted && !document.hidden)
          timer = setTimeout(
            () => void refresh(),
            typeof poll === "number" ? poll : poll(last),
          );
      }
    }
    function visibility() {
      clearTimeout(timer);
      if (!document.hidden) void refresh();
    }
    if (poll) document.addEventListener("visibilitychange", visibility);
    void refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [scope, attempt, poll]);
  return {
    ...(state?.scope === scope ? state : undefined),
    reload: () => retry((value) => value + 1),
  };
}
