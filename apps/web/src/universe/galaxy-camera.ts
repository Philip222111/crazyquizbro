export type Point = { x: number; y: number };
export type Camera = { zoom: number; offset: Point };
export const origin: Point = { x: 0, y: 0 };
export const viewAtOrigin: Camera = { zoom: 1, offset: origin };
export const zoomLimits = { min: 0.75, max: 3 };

export function cameraAt(
  camera: Camera,
  zoom: number,
  from = origin,
  to = from,
): Camera {
  const next = Math.max(zoomLimits.min, Math.min(zoomLimits.max, zoom));
  const ratio = next / camera.zoom;
  return {
    zoom: next,
    offset: {
      x: to.x - (from.x - camera.offset.x) * ratio,
      y: to.y - (from.y - camera.offset.y) * ratio,
    },
  };
}

export function gestureFrame(points: Iterable<Point>) {
  const [first, second] = [...points];
  if (!first) return undefined;
  if (!second) return { center: first, distance: 0 };
  return {
    center: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    distance: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y)),
  };
}

export function pointerPosition(node: HTMLElement, x: number, y: number) {
  const rect = node.getBoundingClientRect();
  return {
    x: x - rect.left - rect.width / 2,
    y: y - rect.top - rect.height / 2,
  };
}
