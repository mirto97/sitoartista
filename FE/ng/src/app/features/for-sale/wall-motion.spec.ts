import { gsap } from 'gsap';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { WHITE_WALL_SCENE } from '../../data/white-wall-scene';
import { WallMotion } from './wall-motion';

describe('WallMotion', () => {
  const config = WHITE_WALL_SCENE.walk;

  let motion: WallMotion;

  function setup(reduced = false) {
    vi.stubGlobal('matchMedia', () => ({ matches: reduced }));

    const scene = document.createElement('section');

    scene.innerHTML = `
      <div class="wall__strip"></div>
      <div class="wall__strip"></div>
      <div class="wall__paintings">
        <article class="wall__item"></article>
        <article class="wall__item"></article>
      </div>
    `;

    const wall = scene.querySelector<HTMLElement>('.wall__paintings')!;
    const items = wall.querySelectorAll<HTMLElement>('.wall__item');
    const strips = scene.querySelectorAll<HTMLElement>('.wall__strip');

    motion = new WallMotion(scene);

    const painting = { size: { w: 40, h: 32 } };

    motion.layout(
      { W: 800, H: 600 },
      5,
      [painting, painting],
      32,
      { x: 0, y: 0, width: 800, height: 600 },
      0,
    );

    const done = vi.fn();
    const start = vi.spyOn(gsap, 'to');

    return { wall, items, strips, done, start };
  }

  afterEach(() => {
    motion?.destroy();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('muove la parete, miscela gli sfondi e ripristina la scena', () => {
    const { wall, strips, done, start } = setup();
    const origin = wall.style.transform;

    motion.play(0, 1, config, done);

    const tween = start.mock.results[0].value as gsap.core.Tween;

    tween.pause().progress(0.5);

    expect(tween.duration()).toBe(config.durationMs / 1000);
    expect(wall.style.transform).not.toBe(origin);
    expect(Number(strips[1].style.opacity)).toBeGreaterThan(0);
    expect(Number(strips[1].style.opacity)).toBeLessThan(1);
    expect(done).not.toHaveBeenCalled();

    tween.progress(1).kill();

    expect(done).toHaveBeenCalledTimes(1);
    expect(strips[1].style.opacity).toBe('');
    expect(strips[0].style.transform).toBe('');
    expect(wall.style.willChange).toBe('');

    motion.play(1, 0, config, done);

    (start.mock.results[1].value as gsap.core.Tween).progress(1);

    expect(wall.style.transform).toBe(origin);
  });

  it('con movimento ridotto sovrappone i quadri senza traslazione visibile', () => {
    const { wall, items, done, start } = setup(true);
    const left = items[0].style.left;

    motion.play(0, 1, config, done);

    const position = wall.style.transform;
    const tween = start.mock.results[0].value as gsap.core.Tween;

    tween.pause().progress(0.5);

    expect(tween.duration()).toBe(config.reducedMotionMs / 1000);
    expect(wall.style.transform).toBe(position);
    expect(items[0].style.left).toBe(items[1].style.left);
    expect(Number(items[0].style.opacity)).toBeCloseTo(0.5);

    tween.progress(1).kill();

    expect(items[0].style.left).toBe(left);
    expect(items[0].style.opacity).toBe('');
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('completa subito se la dissolvenza ha durata zero', () => {
    const { done, start } = setup(true);

    motion.play(
      0,
      1,
      { ...config, reducedMotionMs: 0 },
      done,
    );

    expect(start).not.toHaveBeenCalled();
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('interrompe il tween alla distruzione senza confermare l’arrivo', () => {
    const { done, start } = setup();

    motion.play(0, 1, config, done);

    const tween = start.mock.results[0].value as gsap.core.Tween;
    const kill = vi.spyOn(tween, 'kill');

    motion.destroy();

    expect(kill).toHaveBeenCalledTimes(1);
    expect(done).not.toHaveBeenCalled();
  });
});