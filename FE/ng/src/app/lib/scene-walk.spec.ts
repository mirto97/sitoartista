import { describe, expect, it, vi } from 'vitest';
import { WalkController, walkState, type WalkRunner } from './scene-walk';

describe('WalkController', () => {
  function setup(index = 0) {
    const run = vi.fn<WalkRunner>();
    const arrival = vi.fn();
    const walk = new WalkController(3, run, arrival, index);

    return {
      walk,
      run,
      arrival,
      finish: (i = 0) => run.mock.calls[i][2](),
    };
  }

  it('rifiuta un catalogo vuoto e limita la posizione iniziale', () => {
    expect(() => new WalkController(0, vi.fn(), vi.fn())).toThrow(RangeError);
    expect(setup(-1).walk.index).toBe(0);
    expect(setup(8).walk.index).toBe(2);
  });

  it('rispetta gli estremi e accetta solo passi singoli', () => {
    const { walk, run } = setup();

    for (const delta of [-1, 0, 0.5, 2]) {
      expect(walk.go(delta)).toBe(false);
    }

    expect(run).not.toHaveBeenCalled();
    expect(setup(2).walk.go(1)).toBe(false);
    expect(walk.go(1)).toBe(true);
    expect(run).toHaveBeenCalledWith(
      0,
      1,
      expect.any(Function),
      'step',
    );
  });

  it('ignora altri comandi durante il passo e aggiorna solo all’arrivo', () => {
    const { walk, run, arrival, finish } = setup(1);

    walk.go(1);

    expect(walk.busy).toBe(true);
    expect(walk.index).toBe(1);
    expect(walk.go(-1)).toBe(false);
    expect(walk.go(1)).toBe(false);
    expect(walk.jump(0)).toBe(false);
    expect(arrival).not.toHaveBeenCalled();

    finish();

    expect(walk.index).toBe(2);
    expect(walk.busy).toBe(false);
    expect(run).toHaveBeenCalledTimes(1);
    expect(arrival).toHaveBeenCalledWith(2);
  });

  it('ignora un completamento ripetuto anche durante il passo successivo', () => {
    const { walk, finish, arrival } = setup();

    walk.go(1);
    finish();

    walk.go(-1);
    finish();

    expect(walk.busy).toBe(true);
    expect(arrival).toHaveBeenCalledTimes(1);

    finish(1);

    expect(walk.index).toBe(0);
  });

  it('applica lo stesso blocco ai salti del corridoio', () => {
    const { walk, run, finish } = setup();

    for (const target of [-1, 0, 1.5, 3]) {
      expect(walk.jump(target)).toBe(false);
    }

    expect(walk.jump(2)).toBe(true);
    expect(run).toHaveBeenCalledWith(
      0,
      2,
      expect.any(Function),
      'jump',
    );
    expect(walk.go(1)).toBe(false);

    finish();

    expect(walk.index).toBe(2);
  });

  it('si sblocca se il movimento non parte', () => {
    const { walk, run } = setup();

    run.mockImplementationOnce(() => {
      throw new Error('test');
    });

    expect(() => walk.go(1)).toThrow('test');
    expect(walk.busy).toBe(false);
    expect(walk.index).toBe(0);
    expect(walk.go(1)).toBe(true);
  });
});

describe('walkState', () => {
  it.each([
    [10, 110],
    [110, 10],
  ])('ricentra lo sfondo da %i a %i', (from, to) => {
    const start = walkState(0, from, to, 0.4, 0.85);
    const end = walkState(1, from, to, 0.4, 0.85);

    expect(start.cameraCm).toBe(from);
    expect(start.outgoingCm).toBeCloseTo(0);
    expect(start.mix).toBe(0);

    expect(end.cameraCm).toBe(to);
    expect(end.incomingCm).toBeCloseTo(0);
    expect(end.mix).toBe(1);
  });

  it('interpola i due sfondi con la stessa velocità e una dissolvenza graduale', () => {
    const state = walkState(0.5, 0, 100, 0.4, 0.8);

    expect(state.cameraCm).toBe(50);
    expect(state.outgoingCm).toBe(50);
    expect(state.incomingCm).toBe(-50);
    expect(state.mix).toBeCloseTo(0.15625);
  });
});