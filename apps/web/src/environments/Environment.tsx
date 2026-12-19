import { memo, useEffect, useState, type CSSProperties } from "react";
import { useLocation } from "react-router-dom";
import { worldTheme } from "../design-system/themes";
import type { DisplaySettings } from "../settings/display";
import {
  getScene,
  sceneFor,
  planetFor,
  type SceneId,
  type Layer,
} from "./scenes";
import "./environment.css";

type Style = CSSProperties & Record<`--${string}`, string | number>;
type Asset = { id: SceneId; url: string; requested: string };
const width = 1672,
  height = 941;
const reduced = "(prefers-reduced-motion: reduce)";
function useMedia(query: string) {
  const [active, set] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const update = () => set(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return active;
}

function layerStyle(layer: Layer, index: number): Style {
  const {
    box: [x, y, w, h],
    seconds,
    dx = 0,
    dy = 0,
    tilt = 0,
    strength = 1,
    color,
  } = layer;
  // Reuse the decoded plate for feathered moving regions. CSS background
  // position percentages refer to the available space minus the image size.
  const sample = layer.effect === "drift" || layer.effect === "turn";
  return {
    left: (x / width) * 100 + "%",
    top: (y / height) * 100 + "%",
    width: (w / width) * 100 + "%",
    height: (h / height) * 100 + "%",
    ...(sample && {
      backgroundSize: (width / w) * 100 + "% " + (height / h) * 100 + "%",
      backgroundPosition:
        (x / (width - w)) * 100 + "% " + (y / (height - h)) * 100 + "%",
    }),
    "--dx": (dx / w) * 100 + "%",
    "--dy": (dy / h) * 100 + "%",
    "--angle": tilt + "deg",
    "--gain": strength,
    "--tone": color ?? "var(--tint)",
    "--period": seconds + "s",
    "--delay": -((index * 3.75 + 1) % seconds) + "s",
  };
}
const Effects = memo(function Effects({
  id,
  count,
  glow,
}: {
  id: SceneId;
  count: number;
  glow: boolean;
}) {
  const {
    layers,
    field: [x, y, w, h],
  } = getScene(id);
  return (
    <>
      {layers.map((layer, i) =>
        !glow &&
        ["glow", "scan", "beam", "ring"].includes(layer.effect) ? null : (
          <i
            key={i}
            className={"env-" + layer.effect}
            style={layerStyle(layer, i)}
          />
        ),
      )}
      {Array.from({ length: count }, (_, i) => {
        const size = 1.2 + ((i * 17) % 9) / 5;
        const sand = id === "pyramid";
        const style: Style = {
          left: ((x + w * ((i * 0.618034 + 0.34) % 1)) / width) * 100 + "%",
          top: ((y + h * ((i * 0.414214 + 0.6) % 1)) / height) * 100 + "%",
          width: size,
          height: size,
          "--dx": (sand ? 75 + (i % 6) * 9 : Math.sin(i * 7) * 21) + "px",
          "--dy": (sand ? -7 - (i % 9) : -20 - (i % 11) * 6) + "px",
          "--period": 11 + ((i * 7) % 15) + "s",
          "--delay": -((i * 5.43) % 19) + "s",
        };
        return <i className="env-mote" key={i} style={style} />;
      })}
    </>
  );
});

function Plate({
  asset,
  animate,
  compact,
  prefs,
  planet,
  incoming,
}: {
  asset: Asset;
  animate: boolean;
  compact: boolean;
  prefs: DisplaySettings;
  planet?: number[];
  incoming: boolean;
}) {
  const { id, url } = asset;
  const scene = getScene(id);
  const [fx, fy] = planet ?? [scene.focus, 50];
  const count = prefs.particles
    ? Math.ceil(
        scene.particles *
          (compact ? 0.32 : prefs.quality === "high" ? 1 : 0.67),
      )
    : 0;
  const style: Style = {
    "--plate": 'url("' + url + '")',
    "--tint": planet ? `var(--world-light, ${scene.tint})` : scene.tint,
    "--shade": scene.shade,
    "--focus": fx + "%",
    "--focus-x": fx + "cqw",
    "--fy": fy + "%",
    "--zoom": planet ? 1.18 : 1,
    "--fade": scene.fade + "ms",
    "--pan": scene.pan ? scene.pan + "s" : "0s",
  };
  return (
    <div
      className="env-plate"
      data-scene={id}
      data-incoming={incoming}
      style={style}
    >
      <div className="env-framing">
        <div className="env-image" data-pan={animate && !!scene.pan}>
          {animate && <Effects id={id} count={count} glow={prefs.glow} />}
        </div>
      </div>
    </div>
  );
}

// Hold the displayed scene until the next file decodes. Only one incoming
// plate can be composited at a time, even on rapid history navigation.
function SceneStack({
  id,
  prefs,
  planet,
  quiet,
}: {
  id: SceneId;
  prefs: DisplaySettings;
  planet?: number[];
  quiet: boolean;
}) {
  const compact = useMedia("(max-width: 720px)");
  const { pathname } = useLocation();
  const world = id === "worlds" && planet && pathname.split("/")[2];
  const reduce = useMedia(reduced);
  const animate =
    !quiet && !reduce && prefs.motion === "full" && prefs.background === "full";
  const small = compact;
  const url = "/environments/" + id + (small ? "-compact" : "") + ".webp";
  const [base, setBase] = useState<Asset>();
  const [incoming, setIncoming] = useState<Asset>();
  useEffect(() => {
    if (incoming || base?.requested === url) return;
    let live = true;
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    async function prepare() {
      try {
        await img.decode();
      } catch {
        if (!live) return;
        if (!small) {
          setBase(undefined);
          return;
        }
        img.src = "/environments/" + id + ".webp";
        try {
          await img.decode();
        } catch {
          if (live) setBase(undefined);
          return;
        }
      }
      if (!live) return;
      const next = { id, requested: url, url: img.getAttribute("src") ?? url };
      if (!base || !animate || base.url === next.url) setBase(next);
      else setIncoming(next);
    }
    void prepare();
    return () => {
      live = false;
    };
  }, [base, incoming, id, url, animate, small]);
  useEffect(() => {
    if (!incoming) return;
    function finish() {
      setBase(incoming);
      setIncoming(undefined);
    }
    if (!animate) {
      finish();
      return;
    }
    const timeout = window.setTimeout(finish, getScene(incoming.id).fade + 40);
    return () => window.clearTimeout(timeout);
  }, [incoming, animate]);
  if (!base) return null;
  return (
    <div
      className="environment"
      style={
        world
          ? ({ "--world-light": worldTheme(world).accent } as CSSProperties)
          : undefined
      }
      aria-hidden="true"
      data-animated={animate}
      data-quiet={quiet}
    >
      {[base, incoming].map(
        (asset) =>
          asset && (
            <Plate
              key={asset.url}
              asset={asset}
              animate={animate}
              prefs={prefs}
              compact={compact}
              planet={asset.id === "worlds" ? planet : undefined}
              incoming={asset === incoming}
            />
          ),
      )}
    </div>
  );
}

export function Environment({
  prefs,
  guestTraining = false,
  game,
}: {
  prefs: DisplaySettings;
  guestTraining?: boolean;
  game?: SceneId;
}) {
  const { pathname, search } = useLocation();
  const forced = useMedia("(forced-colors: active)");
  if (prefs.background === "off" || prefs.quality === "low" || forced)
    return null;
  const id = game ?? sceneFor(pathname, search, guestTraining);
  return (
    <SceneStack
      id={id}
      prefs={prefs}
      quiet={!!game}
      planet={id === "worlds" ? planetFor(pathname) : undefined}
    />
  );
}
