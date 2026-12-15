import { describe, expect, it } from 'vitest';
import {
  formatPrice,
  formatDimension,
  metadataLine,
  displayedSize,
} from './artwork-details';

describe('formatPrice', () => {
  it('formatta un prezzo intero', () => {
    expect(formatPrice(450)).toBe('450');
  });

  it('utilizza il separatore italiano delle migliaia', () => {
    expect(formatPrice(1250)).toBe('1.250');
  });

  it('mostra due cifre decimali quando necessarie', () => {
    expect(formatPrice(99.5)).toBe('99,50');
  });

  it('formatta un prezzo pari a zero', () => {
    expect(formatPrice(0)).toBe('0');
  });
});

describe('formatDimension', () => {
  it('formatta una dimensione intera', () => {
    expect(formatDimension(70)).toBe('70');
  });

  it('utilizza il separatore decimale italiano', () => {
    expect(formatDimension(30.5)).toBe('30,5');
  });
});

describe('metadataLine', () => {
  it('compone anno, tecnica e dimensioni', () => {
    expect(
      metadataLine({
        year: 2021,
        technique: 'Olio su tela',
        dimensionsCm: { width: 70, height: 50 },
      }),
    ).toBe('2021 · Olio su tela · 70 × 50 cm');
  });

  it('omette i dati mancanti', () => {
    expect(
      metadataLine({
        year: null,
        technique: 'Olio su tela',
        dimensionsCm: null,
      }),
    ).toBe('Olio su tela');
  });

  it('restituisce una stringa vuota senza informazioni', () => {
    expect(
      metadataLine({
        year: null,
        technique: null,
        dimensionsCm: null,
      }),
    ).toBe('');
  });

  it('rimuove gli spazi superflui dalla tecnica', () => {
    expect(
      metadataLine({
        year: 2021,
        technique: '  Olio su tela  ',
        dimensionsCm: null,
      }),
    ).toBe('2021 · Olio su tela');
  });

  it('ignora dimensioni non valide', () => {
    expect(
      metadataLine({
        year: 2021,
        technique: null,
        dimensionsCm: { width: 0, height: 50 },
      }),
    ).toBe('2021');
  });
});

describe('displayedSize', () => {
  const artworks = [
    ['battito', 15, 20, 1080, 807],
    ['cagnolino', 20, 15, 1440, 1920],
    ['quiete', 70, 60, 1671, 1970],
    ['maiko', 70, 60, 1730, 2018],
    ['neve', 40, 50, 2048, 1656],
    ['musa', 80, 60, 1440, 974],
    ['danzatrici', 100, 80, 1440, 1003],
    ['parigi', 32, 38, 1637, 2048],
    ['strada', 50, 70, 1612, 2015],
  ] as const;

  it.each(artworks)(
    'mantiene proporzioni, orientamento e scala: %s',
    (_, width, height, imageWidth, imageHeight) => {
      const aspect = imageWidth / imageHeight;

      const size = displayedSize({ width, height }, aspect);

      expect(size.w / size.h).toBeCloseTo(aspect, 9);
      expect(Math.max(size.w, size.h)).toBeCloseTo(
        Math.max(width, height),
        9,
      );
      expect(size.w >= size.h).toBe(imageWidth >= imageHeight);
    },
  );

  it('utilizza il diametro dichiarato per un quadro tondo', () => {
    expect(
      displayedSize({ width: 50, height: 50 }, 1, 'round'),
    ).toEqual({ w: 50, h: 50 });
  });

  it('utilizza la dimensione maggiore per un quadro tondo', () => {
    expect(
      displayedSize({ width: 40, height: 50 }, 1.3, 'round'),
    ).toEqual({ w: 50, h: 50 });
  });

  it('gestisce un quadro tondo con la sola larghezza', () => {
    expect(
      displayedSize({ width: 50 }, 1, 'round'),
    ).toEqual({ w: 50, h: 50 });
  });

  it('gestisce un quadro tondo con la sola altezza', () => {
    expect(
      displayedSize({ height: 50 }, 1, 'round'),
    ).toEqual({ w: 50, h: 50 });
  });

  it('utilizza un diametro di 60 cm in assenza di dimensioni', () => {
    expect(
      displayedSize(null, 1.3, 'round'),
    ).toEqual({ w: 60, h: 60 });
  });

  it('gestisce un quadro orizzontale senza dimensioni', () => {
    expect(displayedSize(null, 2)).toEqual({ w: 60, h: 30 });
  });

  it('gestisce un quadro verticale senza dimensioni', () => {
    expect(displayedSize(null, 0.5)).toEqual({ w: 30, h: 60 });
  });

  it('mantiene quadrata una fotografia quadrata', () => {
    expect(
      displayedSize({ width: 40, height: 30 }, 1),
    ).toEqual({ w: 40, h: 40 });
  });

  it('gestisce proporzioni non valide', () => {
    expect(displayedSize(null, 0)).toEqual({ w: 60, h: 60 });
  });

  it('mantiene le dimensioni quando coincidono con le proporzioni', () => {
    expect(
      displayedSize({ width: 24, height: 30 }, 0.8),
    ).toEqual({ w: 24, h: 30 });
  });
});