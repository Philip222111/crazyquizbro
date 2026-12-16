import { useLayoutEffect, useRef } from "react";

export type IndicatorState = "hidden" | "static" | "ready";

/**
 * Gleitende Auswahlmarkierung für Navigationen, Tabs und Umschalter.
 *
 * Das Element misst den aktiven Eintrag (`selector`) im übergeordneten
 * Container und gleitet dorthin. Dauer und
 * Easing stammen aus den Motion-Tokens; bei ausgeschalteter oder reduzierter
 * Bewegung springt die Markierung ohne Übergang. Solange keine Messung
 * gelingt (kein JavaScript, verdeckter Container, kein aktiver Eintrag),
 * erhält der Container kein `data-indicator="on"` und der aktive Eintrag
 * behält seine eigene Markierung.
 */
export function SlidingIndicator({
  selector,
  watch,
}: {
  /** Aktiver Eintrag innerhalb des Containers, z. B. `[aria-current="page"]`. */
  selector: string;
  /** Wert, dessen Änderung eine gleitende Bewegung auslöst. */
  watch: unknown;
}) {
  const node = useRef<HTMLSpanElement>(null);
  const shown = useRef(false);

  useLayoutEffect(() => {
    const indicator = node.current;
    const host = indicator?.parentElement;
    if (!indicator || !host) return;
    const marker = indicator;
    const container = host;

    function hide() {
      marker.dataset.state = "hidden" satisfies IndicatorState;
      delete container.dataset.indicator;
      shown.current = false;
    }

    function place(animate: boolean) {
      const target = container.querySelector<HTMLElement>(selector);
      const box = marker.offsetParent;
      if (!target || !(box instanceof HTMLElement)) return hide();
      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return hide();
      const origin = box.getBoundingClientRect();
      const x = rect.left - origin.left - box.clientLeft + box.scrollLeft;
      const y = rect.top - origin.top - box.clientTop + box.scrollTop;
      // Anteile statt Pixel: Ändert sich die Containergrösse, skaliert die
      // Markierung bis zur nächsten Messung mit und ragt nie über ihn hinaus.
      const across = (value: number) =>
        `${(value / (box.clientWidth || 1)) * 100}%`;
      const down = (value: number) =>
        `${(value / (box.clientHeight || 1)) * 100}%`;
      const smooth = animate && shown.current;
      if (!smooth) marker.dataset.state = "static" satisfies IndicatorState;
      marker.style.setProperty("--indicator-x", across(x));
      marker.style.setProperty("--indicator-y", down(y));
      marker.style.setProperty("--indicator-w", across(rect.width));
      marker.style.setProperty("--indicator-h", down(rect.height));
      if (!smooth) {
        // Den neuen Ort übernehmen, bevor Übergänge wieder gelten. Sonst
        // würde die erste Platzierung aus der Ecke des Containers gleiten.
        void marker.offsetWidth;
        marker.dataset.state = "ready" satisfies IndicatorState;
      }
      container.dataset.indicator = "on";
      shown.current = true;
    }

    place(true);
    if (typeof ResizeObserver === "undefined") return;
    // Grössenänderungen (Sidebar, Sprache, Viewport) übernimmt die Markierung
    // ohne Gleiten, damit sie keiner laufenden Layoutänderung hinterherzieht.
    // Läuft gerade ein Wechsel, etwa weil eine neue Seite eine Scrollleiste
    // einblendet, wird er sanft auf das neue Ziel umgelenkt statt abgebrochen.
    // Die erste Meldung je Element beschreibt nur den Ausgangszustand.
    const sizes = new WeakMap<Element, string>();
    const observer = new ResizeObserver((entries) => {
      let changed = false;
      for (const { target, contentRect } of entries) {
        const size = `${contentRect.width}x${contentRect.height}`;
        const previous = sizes.get(target);
        sizes.set(target, size);
        if (previous !== undefined && previous !== size) changed = true;
        if (previous === undefined && !shown.current) changed = true;
      }
      if (!changed) return;
      const gliding = marker
        .getAnimations?.()
        .some((animation) => animation.playState === "running");
      place(gliding === true);
    });
    observer.observe(container);
    const target = container.querySelector(selector);
    if (target) observer.observe(target);
    return () => observer.disconnect();
  }, [selector, watch]);

  return <span ref={node} className="ds-indicator" aria-hidden="true" />;
}
