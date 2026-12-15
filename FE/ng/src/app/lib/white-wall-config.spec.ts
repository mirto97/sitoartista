import { describe, expect, it } from 'vitest';
import { WHITE_WALL_SCENE } from '../data/white-wall-scene';
import { validateWhiteWallConfig } from './white-wall-config';

describe('validateWhiteWallConfig', () => {
  it('accetta la configurazione della scena', () => {
    expect(validateWhiteWallConfig(WHITE_WALL_SCENE)).toEqual([]);
  });

  it('rifiuta una configurazione mancante', () => {
    expect(validateWhiteWallConfig(null)).toEqual([
      'config missing',
    ]);
  });

  it('rileva più errori nella stessa configurazione', () => {
    const config = {
      ...WHITE_WALL_SCENE,
      walk: {
        ...WHITE_WALL_SCENE.walk,
        easing: 'bounce',
      },
      orientations: {
        ...WHITE_WALL_SCENE.orientations,
        vertical: {
          ...WHITE_WALL_SCENE.orientations.vertical,
          band: {
            beamBottom: 0.9,
            skirtingTop: 0.1,
          },
        },
      },
      butterflyPassage: {
        ...WHITE_WALL_SCENE.butterflyPassage,
        count: undefined,
      },
      animals: {
        ...WHITE_WALL_SCENE.animals,
        weights: {
          ...WHITE_WALL_SCENE.animals.weights,
          geckos: -1,
        },
      },
    };

    const errors = validateWhiteWallConfig(config);

    for (const prefix of [
      'walk.easing',
      'orientations.vertical.band',
      'butterflyPassage.count',
      'animals.weights.geckos',
    ]) {
      expect(
        errors.some((error) => error.startsWith(prefix)),
      ).toBe(true);
    }
  });

  it.each([
    { key: 'minimumOffered', value: 0.5 },
    { key: 'minimumOffered', value: undefined },
    { key: 'minimumOffered', value: 'invalid' },
    { key: 'maxDpr', value: 0.5 },
    { key: 'maxDpr', value: undefined },
    { key: 'maxDpr', value: 'invalid' },
  ])('rifiuta un parametro zoom non valido: $key, $value', ({
    key,
    value,
  }) => {
    const errors = validateWhiteWallConfig({
      ...WHITE_WALL_SCENE,
      zoom: {
        ...WHITE_WALL_SCENE.zoom,
        [key]: value,
      },
    });

    expect(
      errors.some((error) => error.startsWith(`zoom.${key}`)),
    ).toBe(true);
  });

  it('rifiuta un punto focale fuori dai limiti', () => {
    const errors = validateWhiteWallConfig({
      ...WHITE_WALL_SCENE,
      orientations: {
        ...WHITE_WALL_SCENE.orientations,
        horizontal: {
          ...WHITE_WALL_SCENE.orientations.horizontal,
          focus: [101, 50],
        },
      },
    });

    expect(
      errors.some((error) =>
        error.startsWith('orientations.horizontal.focus'),
      ),
    ).toBe(true);
  });

  it('rifiuta un numero non intero di farfalle', () => {
    const errors = validateWhiteWallConfig({
      ...WHITE_WALL_SCENE,
      butterflyPassage: {
        ...WHITE_WALL_SCENE.butterflyPassage,
        count: {
          min: 1.5,
          max: 2,
        },
      },
    });

    expect(errors).toContain(
      'butterflyPassage.count must be integers',
    );
  });
});