import {
  useCallback,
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

function fade(element: HTMLElement, kind: "route" | "locale" | "panel") {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (
    reduced.matches ||
    document.hidden ||
    !element.animate ||
    !element.closest('[data-motion-level="full"]')
  )
    return;

  const css = getComputedStyle(element);
  const route = kind === "route";
  // Production CSS may minify 300ms to .3s. Web Animations expects ms.
  const duration = css
    .getPropertyValue(route ? "--motion-page" : "--motion-fade")
    .trim();
  const animation = element.animate(
    [{ opacity: kind === "locale" ? 0.35 : 0.08 }, { opacity: 1 }],
    {
      duration:
        Number.parseFloat(duration) * (duration.endsWith("ms") ? 1 : 1000),
      easing: css.getPropertyValue("--ease-fade").trim(),
      id: "mindclash-" + kind,
    },
  );
  if (route) element.dataset.entering = "true";
  function cancel() {
    animation.onfinish = null;
    animation.cancel();
    if (route) delete element.dataset.entering;
    reduced.removeEventListener("change", cancel);
    document.removeEventListener("visibilitychange", cancel);
  }
  animation.onfinish = cancel;
  reduced.addEventListener("change", cancel);
  document.addEventListener("visibilitychange", cancel);
  return cancel;
}

// Keep the tab bar, focus and the panel's React state intact during a switch.
export function usePanelFade(selection: string | number | boolean | undefined) {
  const node = useRef<HTMLElement | null>(null);
  const previous = useRef(selection);
  useLayoutEffect(() => {
    if (selection === previous.current) return;
    previous.current = selection;
    if (node.current) return fade(node.current, "panel");
  }, [selection]);
  return useCallback((element: HTMLElement | null) => {
    node.current = element;
  }, []);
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
    if (
      !changed ||
      motion !== "full" ||
      !element ||
      /^\/(match|quizshow)\//.test(path)
    )
      return;
    return fade(element, navigation ? "route" : "locale");
  }, [node, path, motion, locale]);
}

export function useVisualViewport(node: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const viewport = window.visualViewport;
    const host = node.current;
    if (!viewport || !host) return;
    // Some keyboards shrink both viewports (resizes-content), others only
    // the visual viewport. Remember the unobstructed height per orientation.
    let width = window.innerWidth;
    let available = window.innerHeight;
    const refresh = () => {
      const editable = document.activeElement?.matches(
        "input:is([type='text'],[type='search'],[type='password'],[type='email'],[type='tel'],[type='number'],[type='url'],:not([type])):not([readonly]),textarea:not([readonly]),[contenteditable=true]",
      );
      if (!editable || width !== window.innerWidth) {
        width = window.innerWidth;
        available = window.innerHeight;
      }
      host.dataset.keyboard = String(
        Boolean(
          editable &&
          viewport.scale < 1.1 &&
          Math.max(available, window.innerHeight) - viewport.height > 140,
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
