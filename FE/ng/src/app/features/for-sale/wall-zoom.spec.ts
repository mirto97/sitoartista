import { gsap } from 'gsap';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { WHITE_WALL_SCENE } from '../../data/white-wall-scene';
import { WallZoom } from './wall-zoom';

describe('WallZoom', () => {
  function setup(width = 3200) {
    vi.stubGlobal('devicePixelRatio', 1);
    vi.stubGlobal('matchMedia', () => ({ matches: false }));

    const zoom = new WallZoom(WHITE_WALL_SCENE.zoom);
    const camera = document.createElement('div');

    zoom.layout(
      camera,
      { W: 1000, H: 800 },
      336,
      { w: 40, h: 32 },
      5,
      width,
    );

    const spy = vi.spyOn(gsap, 'to');

    const tween = () =>
      spy.mock.results.at(-1)!.value as gsap.core.Tween;

    return { zoom, camera, tween };
  }

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('esclude una foto con risoluzione insufficiente', () => {
    const { zoom } = setup(1200);

    expect(zoom.offered()).toBe(false);

    zoom.open();

    expect(zoom.active()).toBe(false);
  });

  it('ripristina la camera alla chiusura', () => {
    const { zoom, camera } = setup();

    zoom.open();

    expect(zoom.phase()).toBe('in');

    zoom.skip();

    expect(zoom.phase()).toBe('open');
    expect(camera.style.transform).toContain('scale(4.60000)');

    zoom.close();

    expect(zoom.phase()).toBe('out');

    zoom.skip();

    expect(zoom.active()).toBe(false);
    expect(camera.style.transform).toBe('');
  });

  it('limita scala e pan in base alla fotografia', () => {
    const { zoom, camera } = setup();

    zoom.open();
    zoom.skip();

    const origin = { x: 0, y: 0 };

    zoom.change(100, origin, { x: 5000, y: 5000 });

    expect(camera.style.transform).toContain('scale(16.00000)');

    expect(camera.style.transform).toContain(
      'translate(1600.00px, 1280.00px)',
    );

    zoom.toggle(origin);

    expect(camera.style.transform).toContain('scale(4.60000)');
  });

  it('apre sul dettaglio selezionato con il doppio tocco', () => {
    const { zoom, camera } = setup();

    zoom.open({ x: 0.25, y: 0 });
    zoom.skip();

    expect(camera.style.transform).toContain('scale(11.50000)');

    expect(camera.style.transform).toContain(
      'translate(155.00px, 400.00px)',
    );
  });

  it('rispetta la preferenza di movimento ridotto', () => {
    const { zoom, camera, tween } = setup();

    vi.stubGlobal('matchMedia', () => ({ matches: true }));

    zoom.open();

    const animation = tween();

    animation.pause().progress(0.5);

    expect(camera.style.opacity).toBe('0');

    animation.progress(1).kill();

    expect(camera.style.opacity).toBe('');
  });

  it('interrompe il movimento alla distruzione', () => {
    const { zoom, tween } = setup();

    zoom.open();

    const kill = vi.spyOn(tween(), 'kill');

    zoom.destroy();

    expect(kill).toHaveBeenCalledOnce();
  });
});