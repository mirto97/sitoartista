import { computeCoverPlacement, CoverPlacement, ImageSize } from './draw-cover';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Size {
  readonly w: number;
  readonly h: number;
}

export interface SceneViewport {
  readonly W: number;
  readonly H: number;
}

export interface ZoomState extends Point {
  readonly scale: number;
}

export interface WallItem {
  readonly wCm: number;
  readonly labelPx: number;
}

export interface WallOrientation {
  readonly image: ImageSize;
  readonly focus: readonly [number, number];
  readonly band: {
    readonly beamBottom: number;
    readonly skirtingTop: number;
  };
}

export interface CoverBand {
  readonly beamBottomY: number;
  readonly skirtingTopY: number;
  readonly place: CoverPlacement | null;
}

export interface EyeMap {
  readonly eyeY: number;
  readonly yOf: (heightCm: number) => number;
  readonly hOf: (y: number) => number;
}

export interface CameraPosition {
  readonly cx: number;
  readonly cy: number;
}

export interface CameraTarget extends CameraPosition {
  readonly s0: number;
}

export interface CameraState extends CameraPosition {
  readonly s: number;
}

export interface ZoomHintState {
  readonly seen: boolean;
  readonly alreadyZoomed: boolean;
  readonly idleMs: number;
  readonly offered: boolean;
  readonly visible: boolean;
}

export interface VerticalBounds {
  readonly top: number;
  readonly bottom: number;
}

export type HeightBand = readonly [number, number];

export const ZOOM_HINT_DELAY_MS = 7000;
export const ZOOM_HINT_DURATION_MS = 8000;

const MAX_ZOOM_SCALE = 8;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function lerp(from: number, to: number, progress: number): number {
  return from + (to - from) * progress;
}

// Zoom e navigazione

/** Limita lo spostamento del quadro evitando spazi vuoti ai bordi. */
export function clampPan(
  pan: Point,
  scale: number,
  fitted: Size,
  viewport: Size,
): Point {
  const limit = (size: number, view: number): number =>
    Math.max(0, (size * scale - view) / 2);

  const lx = limit(fitted.w, viewport.w);
  const ly = limit(fitted.h, viewport.h);

  return {
    x: clamp(pan.x, -lx, lx) + 0,
    y: clamp(pan.y, -ly, ly) + 0,
  };
}

/** Limita lo zoom alla risoluzione effettiva della fotografia. */
export function maxScale(
  originalWidthPx: number,
  fittedWidthPx: number,
  devicePixelRatio = 1,
  maxDpr = 2,
): number {
  if (!(originalWidthPx > 0) || !(fittedWidthPx > 0)) {
    return 1;
  }

  const dpr = Math.min(
    devicePixelRatio > 0 ? devicePixelRatio : 1,
    maxDpr > 0 ? maxDpr : 2,
  );

  return Math.min(
    MAX_ZOOM_SCALE,
    originalWidthPx / (fittedWidthPx * dpr),
  );
}

/** Verifica se la risoluzione consente uno zoom significativo. */
export function isZoomOffered(max: number, minimum = 1.5): boolean {
  return max >= minimum;
}

/** Mostra il suggerimento una sola volta, dopo una sosta sul quadro. */
export function shouldShowZoomHint(state: ZoomHintState): boolean {
  return (
    !state.seen &&
    !state.alreadyZoomed &&
    state.offered &&
    state.visible &&
    state.idleMs >= ZOOM_HINT_DELAY_MS
  );
}

/** Mantiene fermo il punto sotto il puntatore durante lo zoom. */
export function zoomAround(
  state: ZoomState,
  point: Point,
  scale: number,
): ZoomState {
  const ratio = scale / state.scale;

  return {
    scale,
    x: point.x - (point.x - state.x) * ratio,
    y: point.y - (point.y - state.y) * ratio,
  };
}

/** Limita la navigazione agli estremi della parete. */
export function nextIndex(
  current: number,
  delta: number,
  count: number,
): number {
  if (count <= 0) {
    return 0;
  }

  return clamp(current + delta, 0, count - 1);
}

// Geometria della parete

/** Calcola il fattore di conversione da centimetri a pixel. */
export function wallScale(
  view: SceneViewport,
  maxCm: Size,
  fill: Size,
): number {
  if (!(maxCm.h > 0) || !(maxCm.w > 0)) {
    return 1;
  }

  return Math.min(
    (fill.h * view.H) / maxCm.h,
    (fill.w * view.W) / maxCm.w,
  );
}

/** Posiziona i quadri lasciando quelli adiacenti fuori dall'inquadratura. */
export function wallPositions(
  items: readonly WallItem[],
  view: SceneViewport,
  k: number,
  marginPx: number,
): number[] {
  const positions: number[] = [];
  let x = 0;

  for (let i = 0; i < items.length; i++) {
    positions.push(x);

    const next = items[i + 1];

    if (!next) {
      break;
    }

    const current = items[i];

    const wide = Math.max(
      current.wCm * k,
      next.wCm * k,
      current.labelPx,
      next.labelPx,
    );

    x += (view.W / 2 + wide / 2 + marginPx) / k;
  }

  return positions;
}

/** Individua i limiti verticali della parete rispetto allo sfondo. */
export function coverBand(
  orientation: WallOrientation | null,
  view: SceneViewport,
): CoverBand {
  if (!orientation) {
    return {
      beamBottomY: 0,
      skirtingTopY: 0.88 * view.H,
      place: null,
    };
  }

  const place = computeCoverPlacement(
    orientation.image.width,
    orientation.image.height,
    view.W,
    view.H,
    orientation.focus[0],
    orientation.focus[1],
  );

  return {
    beamBottomY:
      place.y + orientation.band.beamBottom * place.height,
    skirtingTopY:
      place.y + orientation.band.skirtingTop * place.height,
    place,
  };
}

/** Converte le altezze reali della parete in coordinate verticali. */
export function eyeMap(
  eyeLine: number,
  view: SceneViewport,
  k: number,
  eyeHeightCm: number,
): EyeMap {
  const eyeY = eyeLine * view.H;

  return {
    eyeY,
    yOf: (heightCm) => eyeY - (heightCm - eyeHeightCm) * k,
    hOf: (y) => eyeHeightCm - (y - eyeY) / k,
  };
}

/** Sposta lo sfondo mantenendo la copertura della scena. */
export function stripShift(
  cameraCm: number,
  k: number,
  copyWidthPx: number,
): number {
  return clamp(-cameraCm * k, -copyWidthPx, copyWidthPx);
}

// Movimento della camera

/** Interpola posizione e scala della camera durante lo zoom. */
export function zoomCamera(
  progress: number,
  rest: CameraPosition,
  target: CameraTarget,
): CameraState {
  return {
    cx: lerp(rest.cx, target.cx, progress),
    cy: lerp(rest.cy, target.cy, progress),
    s: target.s0 ** progress,
  };
}

/** Compone la trasformazione CSS della camera. */
export function cameraCss(
  { cx, cy, s }: CameraState,
  px: number,
  py: number,
): string {
  return (
    `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px) ` +
    `scale(${s.toFixed(5)}) ` +
    `translate(${(-px).toFixed(2)}px, ${(-py).toFixed(2)}px)`
  );
}

/** Dimensiona il quadro all'interno dell'inquadratura disponibile. */
export function fitSize(
  aspect: number,
  view: SceneViewport,
  margin: Size,
): Size {
  const ratio = aspect > 0 ? aspect : 1;

  let w = view.W * margin.w;
  let h = w / ratio;

  if (h > view.H * margin.h) {
    h = view.H * margin.h;
    w = h * ratio;
  }

  return { w, h };
}

// Zone interdette agli animali

/** Calcola e unisce le fasce di altezza occupate dai controlli della scena. */
export function frontalForbiddenBands(
  rects: readonly (VerticalBounds | null)[],
  hOf: EyeMap['hOf'],
  radiusCm: number,
  k: number,
  band: HeightBand | null,
  marginPx: number,
): HeightBand[] {
  const reach = radiusCm * k + marginPx;

  const bands = rects
    .filter((rect): rect is VerticalBounds => rect !== null)
    .map(
      (rect): [number, number] => [
        hOf(rect.bottom + reach),
        hOf(rect.top - reach),
      ],
    )
    .sort((a, b) => a[0] - b[0]);

  const merged: [number, number][] = [];

  for (const [a, b] of bands) {
    const last = merged[merged.length - 1];

    if (last && a <= last[1]) {
      last[1] = Math.max(last[1], b);
    } else {
      merged.push([a, b]);
    }
  }

  if (!band) {
    return merged;
  }

  return merged
    .map(
      ([a, b]): HeightBand => [
        Math.max(a, band[0]),
        Math.min(b, band[1]),
      ],
    )
    .filter(([a, b]) => a <= b);
}