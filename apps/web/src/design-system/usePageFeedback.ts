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
    // Gestaffelter Einstieg der Seitenblöcke (motion.css, #page[data-entering]).
    // Attribut neu setzen, damit wiederverwendete Blöcke erneut einsteigen.
    delete element.dataset.entering;
    void element.offsetWidth;
    element.dataset.entering = "true";
    const entering = window.setTimeout(
      () => delete element.dataset.entering,
      Number.parseFloat(css.getPropertyValue("--motion-enter")) +
        6 * Number.parseFloat(css.getPropertyValue("--motion-stagger")) +
        60,
    );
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
      window.clearTimeout(entering);
      delete element.dataset.entering;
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

/**
 * Blendet die Beschriftungen der Seitenleiste aus, solange sie nach dem
 * Aufklappen noch auf ihre volle Breite gleitet (motion.css). Bei reduzierter
 * oder ausgeschalteter Bewegung gibt es keine Gleitphase und nichts zu tun.
 */
export function revealRailAfterMotion(
  frame: HTMLElement | null,
  motion: DisplaySettings["motion"],
) {
  if (
    !frame ||
    motion !== "full" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const duration = Number.parseFloat(
    getComputedStyle(frame).getPropertyValue("--motion-card"),
  );
  frame.dataset.railMotion = "expand";
  window.clearTimeout(railTimers.get(frame));
  railTimers.set(
    frame,
    window.setTimeout(() => {
      delete frame.dataset.railMotion;
      railTimers.delete(frame);
    }, duration),
  );
}
const railTimers = new WeakMap<HTMLElement, number>();
