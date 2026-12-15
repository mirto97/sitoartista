import { describe, expect, it } from 'vitest';
import {
  AmbientAnimalsConfig,
  validateAmbientAnimals,
} from './ambient-animals-config';

const CONFIG: AmbientAnimalsConfig = {
  enabled: true,
  startDelayMs: 2500,
  gapMs: { min: 5000, max: 12000 },
  durationMs: { min: 25000, max: 50000 },
  weights: {
    butterflies: 2,
    geckos: 3,
    none: 2,
  },
  reducedMotion: {
    appearDelayMs: 1200,
    fadeMs: 300,
  },
};

describe('validateAmbientAnimals', () => {
  it('accetta la configurazione originale', () => {
    expect(validateAmbientAnimals(CONFIG)).toEqual([]);
  });

  it('accetta la disattivazione degli animali', () => {
    expect(
      validateAmbientAnimals({
        ...CONFIG,
        enabled: false,
      }),
    ).toEqual([]);
  });

  it('accetta pesi pari a zero', () => {
    expect(
      validateAmbientAnimals({
        ...CONFIG,
        weights: {
          butterflies: 0,
          geckos: 0,
          none: 0,
        },
      }),
    ).toEqual([]);
  });

  it.each([null, undefined, [], 'invalid'])(
    'rifiuta una configurazione mancante o non valida: %j',
    (value) => {
      expect(validateAmbientAnimals(value)).toEqual([
        'animals missing',
      ]);
    },
  );

  it.each([
    {
      changes: { enabled: 'yes' },
      prefix: 'animals.enabled',
    },
    {
      changes: { startDelayMs: -1 },
      prefix: 'animals.startDelayMs',
    },
    {
      changes: { gapMs: { min: 5000, max: 1000 } },
      prefix: 'animals.gapMs',
    },
    {
      changes: { durationMs: { min: 500, max: 900 } },
      prefix: 'animals.durationMs',
    },
    {
      changes: { durationMs: { min: 9000, max: 2000 } },
      prefix: 'animals.durationMs',
    },
    {
      changes: { weights: { butterflies: 2, geckos: 3 } },
      prefix: 'animals.weights.none',
    },
    {
      changes: {
        weights: { ...CONFIG.weights, geckos: -2 },
      },
      prefix: 'animals.weights.geckos',
    },
    {
      changes: {
        weights: { ...CONFIG.weights, butterflies: NaN },
      },
      prefix: 'animals.weights.butterflies',
    },
    {
      changes: {
        reducedMotion: {
          ...CONFIG.reducedMotion,
          appearDelayMs: -1,
        },
      },
      prefix: 'animals.reducedMotion.appearDelayMs',
    },
    {
      changes: {
        reducedMotion: {
          ...CONFIG.reducedMotion,
          fadeMs: -1,
        },
      },
      prefix: 'animals.reducedMotion.fadeMs',
    },
  ])('rileva una configurazione errata: $prefix', ({
    changes,
    prefix,
  }) => {
    const errors = validateAmbientAnimals({
      ...CONFIG,
      ...changes,
    });

    expect(
      errors.some((error) => error.startsWith(prefix)),
    ).toBe(true);
  });

  it('rileva più errori contemporaneamente', () => {
    const errors = validateAmbientAnimals({
      ...CONFIG,
      enabled: null,
      startDelayMs: -1,
    });

    expect(errors).toHaveLength(2);
  });
});