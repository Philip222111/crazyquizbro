import {
  useEffect,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type RefObject,
} from "react";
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
  locale: string,
) {
  const previous = useRef({ path, locale });
  useLayoutEffect(() => {
    const navigation = previous.current.path !== path;
    const changed = navigation || previous.current.locale !== locale;
    previous.current = { path, locale };
    const element = node.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!changed || motion !== "full" || reduced.matches || !element?.animate)
      return;
    const css = getComputedStyle(element);
    const duration = Number.parseFloat(css.getPropertyValue("--motion-page"));
    // Start before paint. A locale change keeps the current tree and focus.
    if (navigation) element.dataset.entering = "true";
    const animation = element.animate(
      [{ opacity: navigation ? 0.86 : 0.92 }, { opacity: 1 }],
      {
        duration,
        easing: css.getPropertyValue("--ease-out").trim(),
        id: navigation ? "mindclash-route" : "mindclash-locale",
      },
    );
    animation.onfinish = () => delete element.dataset.entering;
    const cancel = () => {
      animation.onfinish = null;
      animation.cancel();
      delete element.dataset.entering;
    };
    reduced.addEventListener("change", cancel);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      cancel();
      reduced.removeEventListener("change", cancel);
      document.removeEventListener("visibilitychange", cancel);
    };
  }, [node, path, motion, locale]);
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
