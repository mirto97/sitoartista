import { describe, expect, it } from 'vitest';
import {
  formatPrice,
  formatDimension,
  metadataLine,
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