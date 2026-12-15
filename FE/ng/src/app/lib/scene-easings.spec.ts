import { describe, expect, it } from 'vitest';
import { EASINGS, isEasingName } from './scene-easings';

describe('EASINGS', () => {
  it.each(Object.entries(EASINGS))(
    '%s rispetta estremi, simmetria e monotonia',
    (_, easing) => {
      expect(easing(0)).toBeCloseTo(0, 9);
      expect(easing(0.5)).toBeCloseTo(0.5, 9);
      expect(easing(1)).toBeCloseTo(1, 9);

      let previous = easing(0);

      for (let i = 1; i <= 100; i++) {
        const progress = i / 100;
        const current = easing(progress);

        expect(current).toBeGreaterThanOrEqual(previous);
        expect(current).toBeGreaterThanOrEqual(0);
        expect(current).toBeLessThanOrEqual(1);

        expect(current + easing(1 - progress)).toBeCloseTo(1, 9);

        previous = current;
      }
    },
  );

  it('riconosce soltanto le curve supportate', () => {
    for (const name of Object.keys(EASINGS)) {
      expect(isEasingName(name)).toBe(true);
    }

    expect(isEasingName('bounce')).toBe(false);
    expect(isEasingName('constructor')).toBe(false);
    expect(isEasingName('toString')).toBe(false);
    expect(isEasingName(null)).toBe(false);
  });
});