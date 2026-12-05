// Editor-area zoom (docs/spec.md §3.7). Integer percent, 50–300, in steps of 10.

export const ZOOM_MIN = 50;
export const ZOOM_MAX = 300;
export const ZOOM_STEP = 10;
export const ZOOM_DEFAULT = 100;

export type ZoomDir = 'in' | 'out' | 'reset';

/** Snaps the zoom to a multiple of 10 within the range */
export function clampZoom(z: number): number {
  if (!Number.isFinite(z)) return ZOOM_DEFAULT;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(z / ZOOM_STEP) * ZOOM_STEP));
}

export function nextZoom(z: number, dir: ZoomDir): number {
  if (dir === 'reset') return ZOOM_DEFAULT;
  return clampZoom(clampZoom(z) + (dir === 'in' ? ZOOM_STEP : -ZOOM_STEP));
}

/** Editor-area font size (px): 15px × zoom */
export const editorFontSize = (zoom: number): number => (15 * zoom) / 100;
