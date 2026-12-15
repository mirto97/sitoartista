import { describe, expect, it } from 'vitest';
import {
  cameraCss,
  clampPan,
  coverBand,
  eyeMap,
  fitSize,
  frontalForbiddenBands,
  isZoomOffered,
  maxScale,
  nextIndex,
  shouldShowZoomHint,
  stripShift,
  wallPositions,
  wallScale,
  zoomAround,
  zoomCamera,
  ZOOM_HINT_DELAY_MS,
  ZOOM_HINT_DURATION_MS,
  WallOrientation,
  ZoomHintState,
} from './white-wall-geometry';

describe('clampPan', () => {
  const fitted = { w: 400, h: 300 };
  const viewport = { w: 800, h: 600 };

  it('mantiene centrato il quadro a scala 1', () => {
    expect(
      clampPan({ x: 90, y: -50 }, 1, fitted, viewport),
    ).toEqual({ x: 0, y: 0 });
  });

  it('limita lo spostamento ai bordi del quadro', () => {
    expect(
      clampPan({ x: 999, y: -999 }, 4, fitted, viewport),
    ).toEqual({ x: 400, y: -300 });

    expect(
      clampPan({ x: 120, y: 80 }, 4, fitted, viewport),
    ).toEqual({ x: 120, y: 80 });
  });

  it('mantiene centrato un asse che non riempie la scena', () => {
    expect(
      clampPan({ x: 500, y: 500 }, 2.5, fitted, viewport),
    ).toEqual({ x: 100, y: 75 });

    expect(
      clampPan(
        { x: 50, y: 20 },
        1.5,
        fitted,
        { w: 1000, h: 200 },
      ),
    ).toEqual({ x: 0, y: 20 });
  });
});

describe('maxScale', () => {
  it('rispetta la risoluzione, il DPR e il limite massimo di zoom', () => {
    expect(maxScale(2048, 400, 1)).toBe(5.12);
    expect(maxScale(2048, 400, 2)).toBe(2.56);
    expect(maxScale(2048, 400, 3)).toBe(2.56);

    expect(maxScale(960, 330, 3)).toBeLessThan(1.5);
    expect(maxScale(960, 330, 3)).toBeCloseTo(1.45, 2);

    expect(maxScale(2048, 400, 3, 3)).toBe(2048 / 1200);

    expect(maxScale(6000, 1000, 1)).toBe(6);
    expect(maxScale(6000, 500, 1)).toBe(8);
    expect(maxScale(1500, 1000, 1)).toBe(1.5);

    expect(maxScale(800, 1000, 1)).toBeLessThan(1);

    expect(maxScale(0, 800, 1)).toBe(1);
    expect(maxScale(4000, 800, 0)).toBe(5);
  });
});

describe('isZoomOffered', () => {
  it('offre lo zoom soltanto al raggiungimento della soglia', () => {
    expect(isZoomOffered(1.5, 1.5)).toBe(true);
    expect(isZoomOffered(1.49, 1.5)).toBe(false);
    expect(isZoomOffered(5.12)).toBe(true);
  });
});

describe('shouldShowZoomHint', () => {
  it('mostra il suggerimento una sola volta nelle condizioni previste', () => {
    const state: ZoomHintState = {
      seen: false,
      alreadyZoomed: false,
      idleMs: ZOOM_HINT_DELAY_MS,
      offered: true,
      visible: true,
    };

    expect(shouldShowZoomHint(state)).toBe(true);

    expect(
      shouldShowZoomHint({
        ...state,
        idleMs: ZOOM_HINT_DELAY_MS - 1,
      }),
    ).toBe(false);

    expect(
      shouldShowZoomHint({ ...state, seen: true }),
    ).toBe(false);

    expect(
      shouldShowZoomHint({ ...state, alreadyZoomed: true }),
    ).toBe(false);

    expect(
      shouldShowZoomHint({ ...state, offered: false }),
    ).toBe(false);

    expect(
      shouldShowZoomHint({ ...state, visible: false }),
    ).toBe(false);

    expect(ZOOM_HINT_DELAY_MS).toBe(7000);
    expect(ZOOM_HINT_DURATION_MS).toBe(8000);
  });
});

describe('zoomAround', () => {
  it('mantiene fermo il punto sotto il puntatore', () => {
    const state = { scale: 1, x: 0, y: 0 };
    const point = { x: 100, y: -50 };

    const next = zoomAround(state, point, 3);

    expect(next).toEqual({ scale: 3, x: -200, y: 100 });

    expect([
      (point.x - next.x) / next.scale,
      (point.y - next.y) / next.scale,
    ]).toEqual([
      (point.x - state.x) / state.scale,
      (point.y - state.y) / state.scale,
    ]);
  });

  it('mantiene il punto anche in presenza di uno spostamento precedente', () => {
    expect(
      zoomAround(
        { scale: 2, x: 40, y: 0 },
        { x: 0, y: 0 },
        4,
      ),
    ).toEqual({ scale: 4, x: 80, y: 0 });

    const state = { scale: 2, x: -60, y: 30 };
    const point = { x: 200, y: 100 };
    const next = zoomAround(state, point, 5);

    expect(
      (point.x - next.x) / next.scale,
    ).toBeCloseTo((point.x - state.x) / state.scale, 9);

    expect(
      (point.y - next.y) / next.scale,
    ).toBeCloseTo((point.y - state.y) / state.scale, 9);
  });
});

describe('nextIndex', () => {
  it('mantiene la navigazione entro gli estremi della parete', () => {
    expect(nextIndex(0, -1, 8)).toBe(0);
    expect(nextIndex(0, 1, 8)).toBe(1);
    expect(nextIndex(7, 1, 8)).toBe(7);
    expect(nextIndex(3, -1, 8)).toBe(2);
    expect(nextIndex(2, 1, 0)).toBe(0);
  });
});

describe('wallScale', () => {
  it('dimensiona la parete in base al vincolo più restrittivo', () => {
    const fill = { h: 0.52, w: 0.72 };

    expect(
      wallScale(
        { W: 1440, H: 900 },
        { w: 100, h: 70 },
        fill,
      ),
    ).toBeCloseTo((0.52 * 900) / 70, 9);

    expect(
      wallScale(
        { W: 390, H: 844 },
        { w: 100, h: 70 },
        fill,
      ),
    ).toBeCloseTo((0.72 * 390) / 100, 9);

    expect(
      wallScale(
        { W: 390, H: 844 },
        { w: 0, h: 0 },
        fill,
      ),
    ).toBe(1);
  });
});

describe('wallPositions', () => {
  const sizes = [
    { wCm: 24, hCm: 30, labelPx: 240 },
    { wCm: 100, hCm: 70, labelPx: 240 },
    { wCm: 50, hCm: 50, labelPx: 300 },
    { wCm: 30, hCm: 90, labelPx: 240 },
    { wCm: 60, hCm: 40, labelPx: 240 },
  ];

  it('posiziona il primo quadro a zero e gli altri in ordine crescente', () => {
    const positions = wallPositions(
      sizes,
      { W: 1440, H: 900 },
      6.686,
      32,
    );

    expect(positions[0]).toBe(0);
    expect(positions).toHaveLength(sizes.length);

    for (let i = 1; i < positions.length; i++) {
      expect(positions[i]).toBeGreaterThan(positions[i - 1]);
    }

    expect(
      wallPositions([], { W: 1, H: 1 }, 1, 0),
    ).toEqual([]);

    expect(
      wallPositions([sizes[0]], { W: 1, H: 1 }, 1, 0),
    ).toEqual([0]);
  });

  it('mantiene tutti gli altri quadri fuori dalla scena a riposo', () => {
    const viewports = [
      { W: 1440, H: 900 },
      { W: 390, H: 844 },
      { W: 360, H: 640 },
      { W: 3440, H: 1440 },
    ];

    const maxCm = {
      w: Math.max(...sizes.map((size) => size.wCm)),
      h: Math.max(...sizes.map((size) => size.hCm)),
    };

    for (const view of viewports) {
      const k = wallScale(
        view,
        maxCm,
        { h: 0.52, w: 0.72 },
      );

      const items = sizes.map((size) => ({
        wCm: size.wCm,
        labelPx: Math.max(size.labelPx, size.wCm * k),
      }));

      const positions = wallPositions(items, view, k, 32);

      for (let at = 0; at < items.length; at++) {
        for (let j = 0; j < items.length; j++) {
          if (j === at) {
            continue;
          }

          const center =
            view.W / 2 + (positions[j] - positions[at]) * k;

          const half = Math.max(
            items[j].wCm * k,
            items[j].labelPx,
          ) / 2;

          const outside =
            center + half <= 0 || center - half >= view.W;

          expect(outside).toBe(true);
        }
      }
    }
  });
});

describe('coverBand', () => {
  // Parametri dello sfondo orizzontale originale.
  const orientation: WallOrientation = {
    image: { width: 5504, height: 3072 },
    focus: [50, 50],
    band: {
      beamBottom: 0.0703,
      skirtingTop: 0.9222,
    },
  };

  it('mantiene i limiti della parete allineati allo sfondo', () => {
    const same = coverBand(
      orientation,
      { W: 1600, H: 900 },
    );

    expect(
      Math.abs(same.beamBottomY - 0.0703 * 900),
    ).toBeLessThan(1.5);

    expect(
      Math.abs(same.skirtingTopY - 0.9222 * 900),
    ).toBeLessThan(1.5);

    const tall = coverBand(
      orientation,
      { W: 500, H: 900 },
    );

    expect(
      Math.abs(tall.beamBottomY - 0.0703 * 900),
    ).toBeLessThan(1.5);

    const wide = coverBand(
      orientation,
      { W: 2400, H: 900 },
    );

    expect(wide.beamBottomY).toBeLessThan(0.0703 * 900);

    expect(
      coverBand(null, { W: 100, H: 200 }),
    ).toEqual({
      beamBottomY: 0,
      skirtingTopY: 176,
      place: null,
    });
  });
});

describe('eyeMap', () => {
  it('converte le altezze in coordinate verticali e viceversa', () => {
    const { eyeY, yOf, hOf } = eyeMap(
      0.42,
      { W: 1440, H: 900 },
      6,
      155,
    );

    expect(eyeY).toBe(378);
    expect(yOf(155)).toBe(378);
    expect(yOf(165)).toBe(318);
    expect(yOf(145)).toBe(438);

    for (const height of [90, 155, 201.5]) {
      expect(hOf(yOf(height))).toBeCloseTo(height, 9);
    }
  });
});

describe('stripShift', () => {
  it('sposta lo sfondo in direzione opposta alla camera', () => {
    expect(stripShift(100, 6, 1500)).toBe(-600);
    expect(stripShift(-100, 6, 1500)).toBe(600);

    expect(stripShift(1000, 6, 1500)).toBe(-1500);
    expect(stripShift(-1000, 6, 1500)).toBe(1500);

    expect(Math.abs(stripShift(0, 6, 1500))).toBe(0);
  });
});

describe('zoomCamera', () => {
  it('interpola la camera con una progressione geometrica della scala', () => {
    const rest = { cx: 720, cy: 378 };
    const target = { cx: 720, cy: 450, s0: 4 };

    const start = zoomCamera(0, rest, target);

    expect(start).toEqual({
      cx: 720,
      cy: 378,
      s: 1,
    });

    expect(
      cameraCss(start, rest.cx, rest.cy),
    ).toBe(
      'translate(720.00px, 378.00px) scale(1.00000) translate(-720.00px, -378.00px)',
    );

    expect(zoomCamera(1, rest, target)).toEqual({
      cx: 720,
      cy: 450,
      s: 4,
    });

    const half = zoomCamera(0.5, rest, target);

    expect(half.s).toBe(2);
    expect(half.cy).toBe(414);

    const from = { cx: 700, cy: 460, s0: 9 };

    expect(zoomCamera(0, rest, from)).toEqual({
      cx: 720,
      cy: 378,
      s: 1,
    });

    expect(zoomCamera(1, rest, from).s).toBe(9);
  });
});

describe('fitSize', () => {
  it('dimensiona il quadro rispettando i margini della scena', () => {
    const margin = { w: 0.96, h: 0.92 };
    const view = { W: 1000, H: 800 };

    expect(fitSize(2, view, margin)).toEqual({
      w: 960,
      h: 480,
    });

    const tall = fitSize(0.5, view, margin);

    expect(tall.h).toBeCloseTo(736, 9);
    expect(tall.w).toBeCloseTo(368, 9);

    expect(
      fitSize(0, { W: 100, H: 100 }, { w: 1, h: 1 }),
    ).toEqual({ w: 100, h: 100 });
  });
});

describe('frontalForbiddenBands', () => {
  it('calcola, unisce e limita le fasce interdette ai gechi', () => {
    const k = 6;
    const radius = 10;
    const margin = 12;

    const { yOf, hOf } = eyeMap(
      0.42,
      { W: 1440, H: 900 },
      k,
      155,
    );

    const arrow = {
      top: 378 - 24,
      bottom: 378 + 24,
    };

    const bands = frontalForbiddenBands(
      [arrow, arrow],
      hOf,
      radius,
      k,
      null,
      margin,
    );

    expect(bands).toHaveLength(1);

    const reach = radius * k + margin;

    expect(bands[0][1]).toBeCloseTo(
      hOf(378 - 24 - reach),
      9,
    );

    expect(bands[0][0]).toBeCloseTo(
      hOf(378 + 24 + reach),
      9,
    );

    const hits = (height: number): boolean =>
      yOf(height) + reach > arrow.top &&
      yOf(height) - reach < arrow.bottom;

    for (let height = 60; height <= 260; height += 0.5) {
      const inside = bands.some(
        ([a, b]) => height >= a && height <= b,
      );

      if (
        Math.abs(height - bands[0][0]) > 0.01 &&
        Math.abs(height - bands[0][1]) > 0.01
      ) {
        expect(inside).toBe(hits(height));
      }
    }

    const title = { top: 20, bottom: 50 };

    const separated = frontalForbiddenBands(
      [title, arrow, null],
      hOf,
      radius,
      k,
      null,
      margin,
    );

    expect(separated).toHaveLength(2);
    expect(separated[0][0]).toBeLessThan(separated[0][1]);
    expect(separated[0][1]).toBeLessThan(separated[1][0]);

    const merged = frontalForbiddenBands(
      [arrow, { top: 300, bottom: 420 }],
      hOf,
      radius,
      k,
      null,
      margin,
    );

    expect(merged).toHaveLength(1);

    const clipped = frontalForbiddenBands(
      [title, arrow],
      hOf,
      radius,
      k,
      [110, 195],
      margin,
    );

    expect(clipped).toHaveLength(1);

    expect(
      clipped.every(([a, b]) => a >= 110 && b <= 195),
    ).toBe(true);
  });
});