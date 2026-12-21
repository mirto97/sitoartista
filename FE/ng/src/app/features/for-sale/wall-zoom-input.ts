import type { Point } from '../../lib/white-wall-geometry';
import type { WallZoom } from './wall-zoom';

const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);

const middle = (a: Point, b: Point) => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

export function bindZoomInput(
  scene: HTMLElement,
  zoom: WallZoom,
  busy: () => boolean,
  signal: AbortSignal,
): void {
  const doc = scene.ownerDocument;
  const win = doc.defaultView!;

  const points = new Map<number, Point>();

  type Tap = {
    point: Point;
    time: number;
  };

  let start: Tap | null = null;
  let last: Tap | null = null;
  let span = 0;

  const artwork = (event: Event) =>
    event.target instanceof Element
      ? event.target.closest<HTMLElement>(
          '.wall__item--current .wall__artwork',
        )
      : null;

  // Converte le coordinate del puntatore rispetto al centro della scena.
  const centered = (p: Point) => {
    const rect = scene.getBoundingClientRect();

    return {
      x: p.x - rect.left - rect.width / 2,
      y: p.y - rect.top - rect.height / 2,
    };
  };

  const blocked = (e: Event) =>
    e.defaultPrevented ||
    busy() ||
    !!doc.querySelector('dialog[open]');

  // Tastiera durante lo zoom.
  doc.addEventListener(
    'keydown',
    (e) => {
      if (!zoom.active() || blocked(e)) return;

      if (
        !['Escape', 'Tab', 'ArrowLeft', 'ArrowRight'].includes(e.key)
      ) {
        return;
      }

      e.preventDefault();

      if (e.key === 'Escape') {
        zoom.close();
      }

      if (e.key === 'Tab') {
        scene.querySelector<HTMLButtonElement>('.wall__reduce')?.focus();
      }
    },
    { signal },
  );

  // Rotellina e trackpad.
  scene.addEventListener(
    'wheel',
    (e) => {
      if (blocked(e)) return;

      const modified = e.ctrlKey || e.metaKey;

      if (!zoom.active()) {
        if (!modified || !artwork(e) || !zoom.offered()) return;

        e.preventDefault();
        zoom.open();

        return;
      }

      e.preventDefault();

      if (modified) {
        const rate = e.deltaMode === 1 ? 0.05 : 0.01;

        zoom.change(
          Math.exp(-e.deltaY * rate),
          centered({ x: e.clientX, y: e.clientY }),
        );
      } else {
        zoom.change(
          1,
          { x: 0, y: 0 },
          { x: -e.deltaX, y: -e.deltaY },
        );
      }
    },
    { passive: false, signal },
  );

  // Registrazione dei puntatori.
  scene.addEventListener(
    'pointerdown',
    (e) => {
      if (
        blocked(e) ||
        e.button !== 0 ||
        !(e.target instanceof Element)
      ) {
        return;
      }

      if (e.target.closest('button, a, input, textarea, select, dialog')) {
        return;
      }

      if (zoom.active() && zoom.phase() !== 'open') {
        e.preventDefault();
        zoom.skip();

        return;
      }

      if (!zoom.active() && (!artwork(e) || !zoom.offered())) {
        return;
      }

      const point = {
        x: e.clientX,
        y: e.clientY,
      };

      points.set(e.pointerId, point);

      if (points.size === 1) {
        start = {
          point,
          time: performance.now(),
        };
      } else {
        start = last = null;

        const [a, b] = [...points.values()];

        span = Math.max(1, distance(a, b));
      }
    },
    { signal },
  );

  // Trascinamento e pinch.
  win.addEventListener(
    'pointermove',
    (e) => {
      const prev = points.get(e.pointerId);

      if (!prev) return;

      const next = {
        x: e.clientX,
        y: e.clientY,
      };

      points.set(e.pointerId, next);

      if (blocked(e)) return;

      if (points.size === 1) {
        zoom.change(1, prev, next);
        return;
      }

      if (points.size !== 2) return;

      const other = [...points.values()].find(
        (p) => p !== next,
      )!;

      const length = distance(next, other);

      if (!zoom.active()) {
        if (length > span * 1.12) {
          zoom.open();
        }

        return;
      }

      zoom.change(
        length / Math.max(1, distance(prev, other)),
        centered(middle(prev, other)),
        centered(middle(next, other)),
      );
    },
    { signal },
  );

  win.addEventListener(
    'pointercancel',
    (e) => {
      if (points.delete(e.pointerId)) {
        start = last = null;
      }
    },
    { signal },
  );

  // Riconoscimento del doppio clic e del doppio tap.
  win.addEventListener(
    'pointerup',
    (e) => {
      if (!points.delete(e.pointerId) || !start || points.size) {
        return;
      }

      const now = performance.now();

      const point = {
        x: e.clientX,
        y: e.clientY,
      };

      if (
        blocked(e) ||
        now - start.time >= 300 ||
        distance(start.point, point) >= 10
      ) {
        last = null;
        return;
      }

      if (
        !last ||
        now - last.time > 350 ||
        distance(last.point, point) > 30
      ) {
        last = { point, time: now };
        return;
      }

      last = null;

      if (zoom.active()) {
        zoom.toggle(centered(point));
      } else {
        const rect = artwork(e)?.getBoundingClientRect();

        if (!rect?.width || !rect.height) return;

        zoom.open({
          x: (point.x - rect.left) / rect.width - 0.5,
          y: (point.y - rect.top) / rect.height - 0.5,
        });
      }
    },
    { signal },
  );
}