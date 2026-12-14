import { useEffect, useRef } from "react";

const shapes = {
  idle: [3, 255, 175],
  pyramid: [3, 265, 315],
  training: [4, 12, 49],
  unranked: [5, 210, 167],
  ranked: [7, 327, 32],
} as const;
export type OrbitMode = keyof typeof shapes;
const tau = Math.PI * 2;

// Sample a torus knot in 3D. Each hoop lies in the plane perpendicular
// to the tangent. Painting from back to front gives the ribbon its crossings.
function draw(ctx: CanvasRenderingContext2D, phase: number, mode: OrbitMode, tilt: number, pixels: number) {
  const [lobes, start, end] = shapes[mode];
  const angle = phase * .23 - .35;
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  function point(t: number) {
    const radius = .57 + .216 * Math.cos(lobes * t);
    const y = radius * Math.sin(2 * t + angle);
    const z = .35 * Math.sin(lobes * t);
    return {
      x: radius * Math.cos(2 * t + angle),
      y: y * cos - z * sin,
      z: y * sin + z * cos,
    };
  }
  const count = Math.max(60, Math.min(216, Math.round(pixels * .56)));
  const hoops = Array.from({ length: count }, (_, i) => {
    const t = (i + (phase * 4) % 1) * tau / count;
    const p = point(t);
    const next = point(t + .001);
    const dx = next.x - p.x;
    const dy = next.y - p.y;
    const dz = next.z - p.z;
    const width = .147 + .032 * Math.cos(t * lobes - phase);
    const hue = start + (end - start) * (.5 + .5 * Math.sin(2 * t + phase * .4));
    return { ...p, width, hue, rotation: Math.atan2(dy, dx), ratio: Math.abs(dz) / Math.hypot(dx, dy, dz) };
  });
  hoops.sort((a, b) => a.z - b.z);
  ctx.lineWidth = Math.max(.005, 1.65 / pixels);
  ctx.fillStyle = "#101127";
  for (const hoop of hoops) {
    ctx.beginPath();
    ctx.ellipse(hoop.x, hoop.y, hoop.width * hoop.ratio, hoop.width, hoop.rotation, 0, tau);
    ctx.fill();
    ctx.strokeStyle = `hsl(${hoop.hue} 93% ${68 + hoop.z * 30}%)`;
    ctx.stroke();
  }
}

export function Orbit({ mode }: { mode: OrbitMode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current;
    const ctx = node?.getContext("2d");
    const frame = node?.closest<HTMLElement>(".app-frame");
    if (!ctx || !node || !frame) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let animation = 0;
    let last = 0;
    let pixels = Math.max(1, node.clientWidth);
    let tilt = .4;
    let target = .4;
    function paint(time: number) {
      if (!node || !ctx || !frame) return;
      const animate = !reduced.matches && frame.dataset.motionLevel === "full" && frame.dataset.background === "full";
      if (animate && visible && !document.hidden) animation = requestAnimationFrame(paint);
      if (time && time - last < 32) return;
      last = time;
      tilt = animate ? tilt + (target - tilt) * .09 : .4;
      ctx.resetTransform();
      ctx.clearRect(0, 0, node.width, node.height);
      const size = node.width / 2;
      ctx.translate(size, size);
      ctx.scale(size, size);
      draw(ctx, animate ? time / 1000 : 0, mode, tilt, pixels);
    }
    function refresh() {
      cancelAnimationFrame(animation);
      last = -Infinity;
      paint(performance.now());
    }
    function move(event: PointerEvent) {
      if (event.pointerType === "mouse" && node) {
        const bounds = node.getBoundingClientRect();
        target = .4 + (event.clientY - bounds.top - bounds.height / 2) / bounds.height;
      }
    }
    const reset = () => { target = .4; };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      refresh();
    });
    observer.observe(node);
    const resize = new ResizeObserver(() => {
      pixels = Math.max(1, node.clientWidth);
      refresh();
    });
    resize.observe(node);
    const settings = new MutationObserver(refresh);
    settings.observe(frame, { attributes: true, attributeFilter: ["data-motion-level", "data-background", "data-quality"] });
    reduced.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", reset);
    return () => {
      resize.disconnect();
      observer.disconnect();
      settings.disconnect();
      cancelAnimationFrame(animation);
      reduced.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", reset);
    };
  }, [mode]);
  return <canvas className="orbit-art" data-shape={mode} ref={canvas} width={760} height={760} aria-hidden="true" />;
}
