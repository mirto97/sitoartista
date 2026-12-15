import { describe, expect, it } from 'vitest';

import {
  calculateCartTotal,
  resolveCart,
  titleFromSlug,
} from './cart';

const CATALOG = [
  {
    slug: 'maiko',
    number: 13,
    title: 'Maiko',
    priceEur: 200,
  },
  {
    slug: 'everest',
    number: 3,
    title: 'Everest',
    priceEur: 150.5,
  },
  {
    slug: 'nascosto',
    number: 7,
    title: 'Nascosto',
    priceEur: null,
  },
];

describe('resolveCart', () => {
  it('ordina i quadri per numero', () => {
    const result = resolveCart(
      ['maiko', 'everest'],
      CATALOG,
    );

    expect(result.items.map((item) => item.slug))
      .toEqual(['everest', 'maiko']);
  });

  it('individua i quadri non più disponibili', () => {
    const result = resolveCart(
      ['maiko', 'venduto', 'rimosso'],
      CATALOG,
    );

    expect(result.missingSlugs)
      .toEqual(['venduto', 'rimosso']);
  });

  it('ignora gli slug duplicati', () => {
    const result = resolveCart(
      ['maiko', 'maiko'],
      CATALOG,
    );

    expect(result.items).toHaveLength(1);
  });

  it('gestisce un carrello vuoto', () => {
    expect(resolveCart([], CATALOG)).toEqual({
      items: [],
      missingSlugs: [],
    });
  });

  it('gestisce un catalogo vuoto', () => {
    expect(resolveCart(['maiko'], [])).toEqual({
      items: [],
      missingSlugs: ['maiko'],
    });
  });
});

describe('calculateCartTotal', () => {
  it('calcola il totale dei prezzi', () => {
    expect(
      calculateCartTotal([CATALOG[0], CATALOG[1]]),
    ).toBe(350.5);
  });

  it('restituisce null se un prezzo non è pubblico', () => {
    expect(
      calculateCartTotal([CATALOG[0], CATALOG[2]]),
    ).toBeNull();
  });

  it('restituisce null per un carrello vuoto', () => {
    expect(calculateCartTotal([])).toBeNull();
  });

  it('arrotonda correttamente ai centesimi', () => {
    expect(
      calculateCartTotal([
        { priceEur: 0.1 },
        { priceEur: 0.2 },
      ]),
    ).toBe(0.3);
  });

  it('accetta un prezzo pari a zero', () => {
    expect(
      calculateCartTotal([{ priceEur: 0 }]),
    ).toBe(0);
  });
});

describe('titleFromSlug', () => {
  it('ricava un titolo leggibile dallo slug', () => {
    expect(titleFromSlug('lago-di-braies'))
      .toBe('Lago di braies');
  });

  it('gestisce uno slug senza trattini', () => {
    expect(titleFromSlug('maiko')).toBe('Maiko');
  });
});