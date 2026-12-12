import { useI18n } from "../i18n/LanguageProvider";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Crosshair,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import { IconButton } from "../components/ui";
import { layoutGalaxy } from "./galaxy-layout";
import { WorldArt, type CategoryProgress } from "./WorldArt";
import type { CatalogEntry } from "./catalog";
import { Highlight } from "./CategoryViews";
import {
  cameraAt,
  gestureFrame,
  origin,
  pointerPosition,
  viewAtOrigin,
  zoomLimits,
  type Point,
} from "./galaxy-camera";
const panStep = 75;

export function KnowledgePlanet({
  entry,
  position,
  selected,
  favorite,
  disabled = false,
  progress,
  query,
  onSelect,
  onFocus,
}: {
  entry: CatalogEntry;
  position: Point;
  selected: boolean;
  favorite: boolean;
  disabled?: boolean;
  progress?: CategoryProgress;
  query: string;
  onSelect: () => void;
  onFocus: () => void;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      data-sound="planet"
      className="ku-planet"
      style={{ left: position.x, top: position.y }}
      data-category={entry.node.slug}
      aria-pressed={selected}
      disabled={disabled}
      aria-label={entry.node.name + (favorite ? ", " + t("Favorit") : "")}
      onClick={(event) => {
        event.currentTarget.focus();
        onSelect();
      }}
      onFocus={onFocus}
    >
      <WorldArt entry={entry} favorite={favorite} />
      <span className="ku-planet-name">
        <Highlight value={entry.node.name} query={query} />
      </span>
      {(progress?.percent !== undefined || progress?.mastery) && (
        <span className="ku-planet-progress">
          {progress.percent !== undefined && <span>{progress.percent} %</span>}{" "}
          {progress.mastery}
        </span>
      )}
    </button>
  );
}

export function KnowledgeGalaxy({
  entries,
  selected,
  favorites,
  query,
  onSelect,
}: {
  entries: readonly CatalogEntry[];
  selected?: string;
  favorites: ReadonlySet<string>;
  query: string;
  onSelect: (entry: CatalogEntry) => void;
}) {
  const { t, label } = useI18n();
  const map = useMemo(() => layoutGalaxy(entries), [entries]);
  const viewport = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 1110, height: 566 });
  const [camera, setCamera] = useState(viewAtOrigin);
  const [dragging, setDragging] = useState(false);
  const pointers = useRef(new Map<number, Point>());
  const activeGesture = useRef(false);
  const suppressTap = useRef(false);
  useEffect(() => {
    const node = viewport.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry)
        setSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const fit = Math.max(
    0.56,
    Math.min(1.15, size.width / map.width, size.height / map.height),
  );
  const scale = fit * camera.zoom;
  const clamp = useCallback(
    (offset: Point, zoom: number): Point => {
      const bound = (delta: number, layer: number, frame: number) => {
        const limit = Math.max(0, (layer * fit * zoom + frame) / 2 - 48);
        return Math.max(-limit, Math.min(limit, delta));
      };
      return {
        x: bound(offset.x, map.width, size.width),
        y: bound(offset.y, map.height, size.height),
      };
    },
    [fit, map.width, map.height, size.width, size.height],
  );
  useEffect(() => {
    const node = viewport.current;
    if (!node) return;
    function wheel(event: WheelEvent) {
      if (!node || !event.altKey || event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      const anchor = pointerPosition(node, event.clientX, event.clientY);
      const change = event.deltaY < 0 ? 0.12 : -0.12;
      setCamera((current) => {
        const next = cameraAt(current, current.zoom + change, anchor);
        return { ...next, offset: clamp(next.offset, next.zoom) };
      });
    }
    node.addEventListener("wheel", wheel, { passive: false });
    return () => node.removeEventListener("wheel", wheel);
  }, [clamp]);
  function zoom(change: number) {
    setCamera((current) => {
      const next = cameraAt(current, current.zoom + change);
      return { ...next, offset: clamp(next.offset, next.zoom) };
    });
  }
  function pan(x: number, y: number) {
    setCamera((current) => ({
      ...current,
      offset: clamp(
        { x: current.offset.x + x, y: current.offset.y + y },
        current.zoom,
      ),
    }));
  }
  function center(position?: Point) {
    setCamera((current) => ({
      ...current,
      offset: position
        ? clamp(
            {
              x: (map.width / 2 - position.x) * fit * current.zoom,
              y: (map.height / 2 - position.y) * fit * current.zoom,
            },
            current.zoom,
          )
        : origin,
    }));
  }
  function reveal(position: Point) {
    const x = (position.x - map.width / 2) * scale + camera.offset.x;
    const y = (position.y - map.height / 2) * scale + camera.offset.y;
    if (Math.abs(x) > size.width / 2 - 35 || Math.abs(y) > size.height / 2 - 38)
      center(position);
  }
  function startDrag(event: PointerEvent<HTMLDivElement>) {
    const active = pointers.current;
    const onPlanet =
      event.target instanceof Element &&
      Boolean(event.target.closest("button"));
    if (!active.size) suppressTap.current = false;
    if (
      event.button !== 0 ||
      active.size >= 2 ||
      (active.size > 0 && event.pointerType !== "touch") ||
      (onPlanet && event.pointerType !== "touch")
    )
      return;
    active.set(
      event.pointerId,
      pointerPosition(event.currentTarget, event.clientX, event.clientY),
    );
    if (!onPlanet || active.size === 2) beginGesture(event.currentTarget);
    if (active.size === 2) suppressTap.current = true;
  }
  function beginGesture(node: HTMLDivElement) {
    for (const id of pointers.current.keys())
      if (!node.hasPointerCapture(id)) node.setPointerCapture(id);
    activeGesture.current = true;
    setDragging(true);
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const active = pointers.current;
    const previous = active.get(event.pointerId);
    if (!previous) return;
    const point = pointerPosition(
      event.currentTarget,
      event.clientX,
      event.clientY,
    );
    const moved = Math.hypot(point.x - previous.x, point.y - previous.y);
    if (!activeGesture.current) {
      if (moved < 8) return;
      beginGesture(event.currentTarget);
    }
    if (moved > 0) suppressTap.current = true;
    const before = gestureFrame(active.values());
    active.set(event.pointerId, point);
    const after = gestureFrame(active.values());
    if (!before || !after) return;
    const ratio = before.distance ? after.distance / before.distance : 1;
    setCamera((current) => {
      const next = cameraAt(
        current,
        current.zoom * ratio,
        before.center,
        after.center,
      );
      return { ...next, offset: clamp(next.offset, next.zoom) };
    });
  }
  function stop(event: PointerEvent<HTMLDivElement>) {
    if (
      event.type === "lostpointercapture" &&
      event.target !== event.currentTarget
    )
      return;
    if (pointers.current.delete(event.pointerId) && !pointers.current.size) {
      activeGesture.current = false;
      setDragging(false);
    }
  }
  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    const commands: Record<string, () => void> = {
      "+": () => zoom(0.25),
      "-": () => zoom(-0.25),
      ArrowLeft: () => pan(-panStep, 0),
      ArrowRight: () => pan(panStep, 0),
      ArrowUp: () => pan(0, -panStep),
      ArrowDown: () => pan(0, panStep),
      Home: () => setCamera(viewAtOrigin),
    };
    const command = commands[event.key];
    if (command) {
      event.preventDefault();
      command();
    }
  }
  const picked = map.groups
    .flatMap((group) => group.planets)
    .find(({ entry }) => entry.node.id === selected);

  return (
    <div className="ku-atlas">
      <div className="ku-map-heading">
        <strong>{t("Galaxiekarte")}</strong>
        <span>
          {t(
            "Ziehen zum Verschieben · Zwei Finger oder Alt + Mausrad zum Zoomen",
          )}
        </span>
      </div>
      <div
        ref={viewport}
        className="ku-viewport"
        data-dragging={dragging}
        tabIndex={0}
        role="region"
        aria-label={t("Navigierbare Galaxiekarte")}
        onPointerDown={startDrag}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onClickCapture={(event) => {
          if (suppressTap.current && event.detail) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onKeyDown={onKey}
      >
        <div
          className="ku-map"
          style={{
            width: map.width,
            height: map.height,
            transform: `translate(calc(-50% + ${camera.offset.x}px), calc(-50% + ${camera.offset.y}px)) scale(${scale})`,
          }}
        >
          <svg
            className="ku-orbits"
            viewBox={`0 0 ${map.width} ${map.height}`}
            aria-hidden="true"
          >
            <ellipse
              cx={map.core.x}
              cy={map.core.y}
              rx="471"
              ry={Math.min(map.height * 0.43, 320)}
            />
            <ellipse
              cx={map.core.x}
              cy={map.core.y}
              rx="278"
              ry={Math.min(map.height * 0.33, 250)}
            />
            <circle cx={map.core.x} cy={map.core.y} r="53" />
            {map.groups.flatMap(({ sector, planets }) =>
              planets.map(({ entry, x, y }) => (
                <path
                  key={entry.node.id}
                  d={`M${map.core.x} ${map.core.y} Q${x} ${map.core.y} ${x} ${y}`}
                  style={{ stroke: sector.color }}
                  className={
                    selected === entry.node.id
                      ? "ku-orbit-active"
                      : "ku-orbit-line"
                  }
                />
              )),
            )}
          </svg>
          <span
            className="ku-core"
            style={{ left: map.core.x, top: map.core.y }}
          >
            <img
              src="/branding/mindclash-symbol.svg"
              width="44"
              height="44"
              alt=""
            />
            <span>{t("Wissenskern")}</span>
          </span>
          {map.groups.map(({ sector, x, y, planets }) => (
            <div
              key={sector.id}
              className="ku-sector"
              style={{ "--sector": sector.color } as CSSProperties}
            >
              <span
                className="ku-sector-label"
                style={{ left: x + 20, top: y }}
              >
                {label(sector.label)}
              </span>
              {planets.map(({ entry, ...position }) => (
                <KnowledgePlanet
                  key={entry.node.id}
                  entry={entry}
                  position={position}
                  selected={selected === entry.node.id}
                  favorite={favorites.has(entry.node.id)}
                  query={query}
                  onSelect={() => onSelect(entry)}
                  onFocus={() => reveal(position)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div
        className="ku-map-tools"
        role="group"
        aria-label={t("Karte steuern")}
      >
        <IconButton
          variant="outline"
          label={t("Verkleinern")}
          disabled={camera.zoom <= zoomLimits.min}
          onClick={() => zoom(-0.25)}
        >
          <Minus size={16} />
        </IconButton>
        <output className="ku-zoom" aria-label={t("Zoom")}>
          {Math.round(camera.zoom * 100)} %
        </output>
        <IconButton
          variant="outline"
          label={t("Vergrössern")}
          disabled={camera.zoom >= zoomLimits.max}
          onClick={() => zoom(0.25)}
        >
          <Plus size={16} />
        </IconButton>
        <IconButton
          variant="outline"
          label={t("Karte nach links verschieben")}
          onClick={() => pan(-panStep, 0)}
        >
          <ArrowLeft size={16} />
        </IconButton>
        <IconButton
          variant="outline"
          label={t("Karte nach rechts verschieben")}
          onClick={() => pan(panStep, 0)}
        >
          <ArrowRight size={16} />
        </IconButton>
        <IconButton
          variant="outline"
          label={t("Karte nach oben verschieben")}
          onClick={() => pan(0, -panStep)}
        >
          <ArrowUp size={16} />
        </IconButton>
        <IconButton
          variant="outline"
          label={t("Karte nach unten verschieben")}
          onClick={() => pan(0, panStep)}
        >
          <ArrowDown size={16} />
        </IconButton>
        <IconButton
          variant="outline"
          label={t("Karte zentrieren")}
          onClick={() => center(picked)}
        >
          <Crosshair size={16} />
        </IconButton>
        <IconButton
          variant="outline"
          label={t("Karte zurücksetzen")}
          onClick={() => setCamera(viewAtOrigin)}
        >
          <RotateCcw size={16} />
        </IconButton>
      </div>
    </div>
  );
}
