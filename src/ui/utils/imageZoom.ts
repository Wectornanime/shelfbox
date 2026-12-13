export interface ZoomView {
  scale: number;
  x: number;
  y: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
export const ZOOM_FACTOR = 1.25;
export const INITIAL_ZOOM: ZoomView = { scale: 1, x: 0, y: 0 };

export function clampZoom(scale: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, scale));
}

export function clampZoomOffset(
  x: number,
  y: number,
  scale: number,
  size: Size,
): Point {
  const maxX = Math.max(0, (size.width * (scale - 1)) / 2);
  const maxY = Math.max(0, (size.height * (scale - 1)) / 2);

  return {
    x: Math.min(maxX, Math.max(-maxX, x)),
    y: Math.min(maxY, Math.max(-maxY, y)),
  };
}

export function applyZoom(
  view: ZoomView,
  nextScale: number,
  size: Size,
  anchor: Point = { x: 0, y: 0 },
): ZoomView {
  const scale = clampZoom(nextScale);
  const ratio = scale / view.scale;
  const offset = clampZoomOffset(
    anchor.x - (anchor.x - view.x) * ratio,
    anchor.y - (anchor.y - view.y) * ratio,
    scale,
    size,
  );

  return { scale, x: offset.x, y: offset.y };
}

export function panZoom(view: ZoomView, delta: Point, size: Size): ZoomView {
  const offset = clampZoomOffset(
    view.x + delta.x,
    view.y + delta.y,
    view.scale,
    size,
  );

  return { ...view, x: offset.x, y: offset.y };
}
