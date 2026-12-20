import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { bindWallInput } from './wall-input';

describe('bindWallInput', () => {
  const controller = {
    busy: false,
    go: vi.fn(() => true),
  };

  let scene: HTMLElement;
  let dispose: () => void;
  let now: number;

  beforeEach(() => {
    now = 0;

    vi.spyOn(performance, 'now').mockImplementation(() => now);

    controller.busy = false;
    controller.go.mockClear();

    scene = document.createElement('section');
    document.body.append(scene);

    dispose = bindWallInput(scene, controller, {
      wheelStep: 30,
      swipePx: 40,
    });
  });

  afterEach(() => {
    dispose();
    scene.remove();
    vi.restoreAllMocks();
  });

  function key(
    value: string,
    options: KeyboardEventInit = {},
    target: EventTarget = document,
  ) {
    return target.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: value,
        bubbles: true,
        cancelable: true,
        ...options,
      }),
    );
  }

  function wheel(deltaY: number, options: WheelEventInit = {}) {
    return scene.dispatchEvent(
      new WheelEvent('wheel', {
        deltaY,
        cancelable: true,
        ...options,
      }),
    );
  }

  function pointer(type: string, x: number, y = 0, id = 1) {
    const target = type === 'pointerdown' ? scene : window;

    target.dispatchEvent(
      new PointerEvent(type, {
        pointerId: id,
        isPrimary: id === 1,
        clientX: x,
        clientY: y,
      }),
    );
  }

  it('naviga con le sole frecce orizzontali senza modificatori', () => {
    expect(key('ArrowRight')).toBe(false);

    key('ArrowLeft');

    expect(key('ArrowDown')).toBe(true);
    expect(key('ArrowRight', { altKey: true })).toBe(true);

    expect(controller.go.mock.calls).toEqual([[1], [-1]]);
  });

  it('lascia i comandi ai campi di testo e ai dialoghi aperti', () => {
    scene.innerHTML = '<input><dialog></dialog>';

    expect(
      key('ArrowRight', {}, scene.querySelector('input')!),
    ).toBe(true);

    scene.querySelector('dialog')!.open = true;

    expect(key('ArrowRight')).toBe(true);
    expect(wheel(50)).toBe(true);
    expect(controller.go).not.toHaveBeenCalled();
  });

  it('somma i delta sull’asse dominante e converte le righe', () => {
    expect(wheel(10, { deltaX: -20 })).toBe(false);

    expect(controller.go).not.toHaveBeenCalled();

    wheel(-1, { deltaMode: 1 });

    expect(controller.go.mock.calls).toEqual([[-1]]);
  });

  it('azzera i delta dopo una pausa e lascia libero lo zoom del browser', () => {
    wheel(20);

    now = 251;

    wheel(15);

    expect(wheel(50, { ctrlKey: true })).toBe(true);
    expect(wheel(50, { metaKey: true })).toBe(true);

    expect(controller.go).not.toHaveBeenCalled();
  });

  it('scarta la coda inerziale anche dopo l’arrivo', () => {
    wheel(30);

    controller.busy = true;
    now = 3000;

    wheel(60);

    controller.busy = false;
    now += 79;

    wheel(60);

    expect(controller.go).toHaveBeenCalledTimes(1);

    now += 80;

    wheel(-30);

    expect(controller.go.mock.calls).toEqual([[1], [-1]]);
  });

  it('naviga in entrambi i versi anche al limite di tempo e distanza', () => {
    pointer('pointerdown', 80);

    now = 600;

    pointer('pointerup', 40);

    pointer('pointerdown', 20);
    pointer('pointerup', 90);

    expect(controller.go.mock.calls).toEqual([[1], [-1]]);
  });

  it('ignora gesti corti, diagonali o lenti', () => {
    pointer('pointerdown', 0);
    pointer('pointerup', 39);

    pointer('pointerdown', 0);
    pointer('pointerup', 60, 40);

    pointer('pointerdown', 0);

    now = 601;

    pointer('pointerup', 100);

    expect(controller.go).not.toHaveBeenCalled();
  });

  it('annulla lo swipe con un secondo dito o pointercancel', () => {
    pointer('pointerdown', 0);
    pointer('pointerdown', 10, 0, 2);
    pointer('pointerup', 100);

    pointer('pointerdown', 0);
    pointer('pointercancel', 30);
    pointer('pointerup', 100);

    expect(controller.go).not.toHaveBeenCalled();
  });

  it('rimuove i listener anche durante un gesto', () => {
    pointer('pointerdown', 0);

    dispose();

    pointer('pointerup', 100);

    expect(key('ArrowLeft')).toBe(true);
    expect(wheel(50)).toBe(true);
    expect(controller.go).not.toHaveBeenCalled();
  });
});