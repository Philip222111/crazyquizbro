import { showLevels } from "@mindclash/shared/quizshow";

export type Motion = "climb" | "fall" | "rest";
const edge = 2.14;
export function stepWidth(level: number) {
  return 102 - 2 * edge * level + "%";
}

// The track spans the board. Express horizontal travel in percent and height
// in steps, so even an orientation change keeps the boots on the same ledge.
export function position(step: number, x = 0, lift = 0) {
  return `translate(${10 + step * edge + x}%,${100 - ((step + lift) * 100) / showLevels.length}%)`;
}

function flight(climb: boolean, reached: number) {
  const start = climb ? reached - 1 : reached;
  const end = climb ? reached : 0;
  const frames: Keyframe[] = [];
  function pose(offset: number, step: number, x = 0, lift = 0) {
    frames.push({ offset, transform: position(step, x, lift) });
  }
  pose(0, start);
  pose(0.14, start, climb ? -0.8 : 0.55);
  // Ballistic flight. Moving away from the edge first lets the falling
  // pilot clear the lower treads. A first-round miss slips off the first lip.
  const landing = climb ? 0.79 : 0.73;
  const launch = climb ? 0.21 : 0.14;
  // The extra t(1-t) term turns linear descent into start * (1-t²).
  const height = climb ? 1.5 : 1.1 + start / 4;
  // Low falls need room for the outstretched arm on the left.
  const outward = climb ? -1.15 : Math.max(-5, 3 - start * 0.72);
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const arc = 4 * t * (1 - t);
    const x = outward * arc + (climb ? -0.8 : 0.55) * (1 - t);
    const step = start + (end - start) * t;
    pose(launch + (landing - launch) * t, step, x, height * arc);
  }
  const bounce = climb ? 0.2 : Math.min(1.04, 0.5 + start * 0.04);
  pose(climb ? 0.86 : 0.78, end);
  pose(climb ? 0.92 : 0.84, end, climb ? 0.24 : -0.6, bounce);
  pose(0.96, end);
  pose(1, end);
  return frames;
}

function tilt(climb: boolean) {
  const angles: [number, number][] = climb
    ? [
        [0, 0],
        [14, 8],
        [23, -5],
        [51, 9],
        [72, -5],
        [79, 0],
        [86, 10],
        [95, -3],
        [100, 0],
      ]
    : [
        [0, 0],
        [14, 9],
        [28, -13],
        [47, -38],
        [65, -24],
        [73, -5],
        [78, -22],
        [84, -10],
        [96, 5],
        [100, -7],
      ];
  return angles.map(([time, degrees]) => ({
    offset: time / 100,
    transform: `rotate(${degrees}deg)`,
    easing: "ease-in-out",
  }));
}

export function playPyramid(
  scene: HTMLElement,
  action: Exclude<Motion, "rest">,
  reached: number,
) {
  const board = scene.querySelector<HTMLElement>(".ascent");
  const track = scene.querySelector<HTMLElement>(".ascent-track");
  const pilot = scene.querySelector<HTMLElement>(".ascent-pilot");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (
    !board ||
    !track ||
    !pilot ||
    document.hidden ||
    reduced.matches ||
    !scene.closest('[data-motion="full"]') ||
    !board.animate
  )
    return;

  const climb = action === "climb";
  const delay = 450;
  const duration = climb ? 1320 : Math.min(1640, 1090 + reached * 48);
  const total = delay + duration + 580;
  const source = board.getBoundingClientRect();
  scene.style.setProperty("--flight-delay", delay + "ms");
  scene.style.setProperty("--flight-duration", duration + "ms");
  scene.style.setProperty(
    "--contact",
    delay + duration * (climb ? 0.79 : 0.73) + "ms",
  );
  scene.style.setProperty("--shot-duration", total + "ms");
  scene.dataset.action = action;
  const target = board.getBoundingClientRect();
  const dx = source.left + source.width / 2 - target.left - target.width / 2;
  const dy = source.top + source.height / 2 - target.top - target.height / 2;
  // If the in-page board is below the fold, start just inside the viewport.
  const y = Math.max(-innerHeight * 0.32, Math.min(innerHeight * 0.32, dy));
  const scale = Math.min(0.72, source.width / target.width);
  const home = `translate(${dx}px,${y}px) scale(${scale})`;
  const camera = board.animate(
    [
      { transform: home, easing: "cubic-bezier(.2,.75,.28,1)" },
      { transform: "none", offset: delay / total },
      {
        transform: "none",
        offset: 1 - 340 / total,
        easing: "cubic-bezier(.6,0,.55,1)",
      },
      { transform: home },
    ],
    total,
  );
  const timing: KeyframeAnimationOptions = { delay, duration, fill: "both" };
  track.animate(flight(climb, reached), timing);
  pilot.animate(tilt(climb), timing);

  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  function stop() {
    if (listeners.signal.aborted) return;
    listeners.abort();
    // A new server frame can interrupt the shot even while joint animations
    // are paused. Explicitly release their fill poses in WebKit as well.
    for (const animation of scene.getAnimations({ subtree: true }))
      animation.cancel();
    delete scene.dataset.action;
  }
  camera.addEventListener("finish", stop, options);
  document.addEventListener("visibilitychange", stop, options);
  reduced.addEventListener("change", stop, options);
  document.addEventListener("keydown", stop, options);
  scene.addEventListener("click", stop, options);
  return stop;
}
