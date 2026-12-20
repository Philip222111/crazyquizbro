import { useEffect, useEffectEvent, useRef } from "react";
import type { AudioService } from "./AudioService";

// A refreshed game may contain events that happened while this tab was away.
// Use the first snapshot on return as a baseline, without replaying its cues.
export function useGameAudio(
  service: AudioService,
  connected: boolean,
  enabled: boolean,
) {
  const baseline = useRef(true);
  const wasConnected = useRef(connected);
  useEffect(() => {
    function visibility() {
      if (document.hidden) baseline.current = true;
      service.setVisible(!document.hidden);
    }
    function release() {
      baseline.current = true;
      service.release();
    }
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", release);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", release);
      release();
    };
  }, [service]);
  useEffect(() => {
    if (!connected) baseline.current = true;
    if (wasConnected.current && !connected && enabled && !document.hidden)
      void service.play("connectionLost");
    wasConnected.current = connected;
  }, [service, connected, enabled]);
  return useEffectEvent(() => {
    if (document.hidden || !connected) return false;
    const signal = !baseline.current;
    baseline.current = false;
    return enabled && signal;
  });
}
