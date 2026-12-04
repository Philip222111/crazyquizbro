import { useEffect, useRef, type MouseEvent, type RefObject } from "react";
import { audio } from "../audio/AudioService";
import { cues, type AudioCue } from "../audio/cues";
import type { DisplaySettings } from "../settings/display";

export function playControl(event: MouseEvent<HTMLElement>) {
  if (!event.nativeEvent.isTrusted || !(event.target instanceof Element))
    return;
  const actionable = event.target.closest<HTMLElement>(
    "a[href], button, summary",
  );
  if (!actionable || actionable.matches(":disabled,[aria-disabled='true']"))
    return;
  const sound = actionable.closest<HTMLElement>("[data-sound]")?.dataset.sound;
  if (sound === "off") return;
  const cue: AudioCue =
    sound && Object.hasOwn(cues, sound) ? (sound as AudioCue) : "button";
  if (
    actionable instanceof HTMLElement &&
    actionable.tagName === "SUMMARY" &&
    !sound
  ) {
    void audio.play(
      actionable.closest("details")?.open ? "menuClose" : "menuOpen",
    );
  } else {
    void audio.play(cue);
  }
}

export function useAudioPage(
  path: string,
  frame: RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    const visibility = () => {
      audio.setVisible(!document.hidden);
      if (frame.current) frame.current.dataset.hidden = String(document.hidden);
    };
    const release = () => audio.release();
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", release);
    visibility();
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", release);
      audio.release();
    };
  }, [frame]);
  useEffect(() => {
    audio.setScene(
      path === "/universe" || path.startsWith("/universe/")
        ? "universe"
        : "menu",
    );
  }, [path]);
}

export function usePageMotion(
  node: RefObject<HTMLElement | null>,
  path: string,
  motion: DisplaySettings["motion"],
) {
  const previous = useRef(path);
  useEffect(() => {
    const changed = previous.current !== path;
    previous.current = path;
    const element = node.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!changed || motion !== "full" || reduced.matches || !element?.animate)
      return;
    const css = getComputedStyle(element);
    const duration = Number.parseFloat(css.getPropertyValue("--motion-page"));
    const animation = element.animate(
      [
        { opacity: 0.86, transform: "translateY(4px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      {
        duration,
        easing: css.getPropertyValue("--ease-out").trim(),
        id: "mindclash-route",
      },
    );
    const cancel = () => {
      animation.cancel();
    };
    reduced.addEventListener("change", cancel);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      cancel();
      reduced.removeEventListener("change", cancel);
      document.removeEventListener("visibilitychange", cancel);
    };
  }, [node, path, motion]);
}

export function useVisualViewport(node: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const viewport = window.visualViewport;
    const host = node.current;
    if (!viewport || !host) return;
    const refresh = () => {
      const editable = document.activeElement?.matches(
        "input:is([type='text'],[type='search'],[type='password'],[type='email'],:not([type])),textarea,[contenteditable=true]",
      );
      host.dataset.keyboard = String(
        Boolean(
          editable &&
          viewport.scale < 1.1 &&
          window.innerHeight - viewport.height > 140,
        ),
      );
    };
    viewport.addEventListener("resize", refresh);
    document.addEventListener("focusin", refresh);
    document.addEventListener("focusout", refresh);
    return () => {
      viewport.removeEventListener("resize", refresh);
      document.removeEventListener("focusin", refresh);
      document.removeEventListener("focusout", refresh);
    };
  }, [node]);
}
