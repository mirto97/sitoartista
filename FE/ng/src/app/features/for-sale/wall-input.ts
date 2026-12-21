import type { WalkController } from '../../lib/scene-walk';
import type { WhiteWallConfig } from '../../lib/white-wall-config';
import { WallZoom } from './wall-zoom';
import { bindZoomInput } from './wall-zoom-input';

const WHEEL_GAP_MS = 80;
const WHEEL_RESET_MS = 250;
const LINE_PX = 16;
const SWIPE_MS = 600;
const SWIPE_RATIO = 1.5;

interface SwipeStart {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly time: number;
}

export function bindWallInput(
  scene: HTMLElement,
  controller: Pick<WalkController, 'busy' | 'go'>,
  input: WhiteWallConfig['input'],
  zoom?: WallZoom,
): () => void {
  const doc = scene.ownerDocument;
  const win = doc.defaultView!;
  const abort = new win.AbortController();
  const { signal } = abort;

  if (zoom) {
    bindZoomInput(scene, zoom, () => controller.busy, signal);
  }

  let total = 0;
  let lastWheel = 0;
  let held = false;
  let swipe: SwipeStart | null = null;

  const blocked = (event: Event): boolean =>
    !!zoom?.active() ||
    event.defaultPrevented ||
    !!doc.querySelector('dialog[open]') ||
    (event.target instanceof Element &&
      !!event.target.closest(
        'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
      ));

  // Navigazione da tastiera.
  doc.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
        return;
      }

      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        blocked(event)
      ) {
        return;
      }

      event.preventDefault();

      controller.go(event.key === 'ArrowRight' ? 1 : -1);
    },
    { signal },
  );

  // Navigazione tramite rotellina e trackpad.
  scene.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey || event.metaKey || blocked(event)) {
        return;
      }

      event.preventDefault();

      const now = performance.now();
      const gap = now - lastWheel;

      lastWheel = now;

      // Scarta gli eventi durante il passo e la coda inerziale.
      if (controller.busy) {
        total = 0;
        held = true;
        return;
      }

      if (held && gap < WHEEL_GAP_MS) return;

      held = false;

      if (gap > WHEEL_RESET_MS) {
        total = 0;
      }

      const { deltaX, deltaY, deltaMode } = event;

      const delta =
        Math.abs(deltaY) >= Math.abs(deltaX) ? deltaY : deltaX;

      total +=
        deltaMode === WheelEvent.DOM_DELTA_LINE
          ? delta * LINE_PX
          : delta;

      if (Math.abs(total) < input.wheelStep) return;

      const direction = total > 0 ? 1 : -1;

      total = 0;
      held = true;

      controller.go(direction);
    },
    { passive: false, signal },
  );

  // Avvio dello swipe.
  scene.addEventListener(
    'pointerdown',
    (event) => {
      // Un secondo puntatore annulla lo swipe.
      if (swipe || !event.isPrimary) {
        swipe = null;
        return;
      }

      if (event.button !== 0 || controller.busy || blocked(event)) {
        return;
      }

      if (
        !(event.target instanceof Element) ||
        event.target.closest('button, a, dialog')
      ) {
        return;
      }

      swipe = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        time: performance.now(),
      };
    },
    { signal },
  );

  // Annullamento del gesto da parte del browser.
  win.addEventListener(
    'pointercancel',
    (event) => {
      if (swipe?.id === event.pointerId) {
        swipe = null;
      }
    },
    { signal },
  );

  // Verifica distanza, direzione e durata dello swipe.
  win.addEventListener(
    'pointerup',
    (event) => {
      if (!swipe || swipe.id !== event.pointerId) return;

      const start = swipe;
      swipe = null;

      if (blocked(event) || performance.now() - start.time > SWIPE_MS) {
        return;
      }

      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;

      if (
        Math.abs(dx) < input.swipePx ||
        Math.abs(dx) <= SWIPE_RATIO * Math.abs(dy)
      ) {
        return;
      }

      controller.go(dx < 0 ? 1 : -1);
    },
    { signal },
  );

  return () => abort.abort();
}