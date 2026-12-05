// 편집 영역 배율 (PLAN 3.7). 퍼센트 정수, 50–300, 10 단위.

export const ZOOM_MIN = 50;
export const ZOOM_MAX = 300;
export const ZOOM_STEP = 10;
export const ZOOM_DEFAULT = 100;

export type ZoomDir = 'in' | 'out' | 'reset';

/** 배율을 범위 안의 10 단위 값으로 맞춘다 */
export function clampZoom(z: number): number {
  if (!Number.isFinite(z)) return ZOOM_DEFAULT;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(z / ZOOM_STEP) * ZOOM_STEP));
}

export function nextZoom(z: number, dir: ZoomDir): number {
  if (dir === 'reset') return ZOOM_DEFAULT;
  return clampZoom(clampZoom(z) + (dir === 'in' ? ZOOM_STEP : -ZOOM_STEP));
}

/** 편집 영역 글자 크기(px): 15px × 배율 */
export const editorFontSize = (zoom: number): number => (15 * zoom) / 100;
