import { describe, expect, it } from 'vitest';
import {
  ArtworkService,
  isVisibleOnSaleWall,
} from './artwork.service';

describe('ArtworkService', () => {
  const service = new ArtworkService();

  it('restituisce un catalogo non vuoto', () => {
    expect(service.getAll().length).toBeGreaterThan(0);
  });

  it('restituisce i quadri ordinati per numero', () => {
    const numbers = service.getAll().map(
      (artwork) => artwork.number,
    );

    expect(numbers).toEqual(
      [...numbers].sort((a, b) => a - b),
    );
  });

  it('non contiene slug duplicati', () => {
    const artworks = service.getAll();

    const slugs = new Set(
      artworks.map((artwork) => artwork.slug),
    );

    expect(slugs.size).toBe(artworks.length);
  });

  it('non contiene numeri duplicati', () => {
    const artworks = service.getAll();

    const numbers = new Set(
      artworks.map((artwork) => artwork.number),
    );

    expect(numbers.size).toBe(artworks.length);
  });

  it('restituisce soltanto i quadri non in vendita nel corridoio', () => {
    const expected = service
      .getAll()
      .filter((artwork) => !artwork.forSale);

    expect(service.getGallery()).toEqual(expected);
  });

  it('non mostra quadri del corridoio nella pagina In vendita', () => {
    expect(
      service
        .getForSale()
        .every((artwork) => artwork.forSale),
    ).toBe(true);
  });

  it('restituisce soltanto i quadri disponibili per il carrello', () => {
    const expected = service.getAll().filter(
      (artwork) =>
        artwork.forSale && artwork.status === 'available',
    );

    expect(service.getAvailableForSale()).toEqual(expected);
  });

  it('non espone i prezzi nascosti o dei quadri non in vendita', () => {
    const artworks = service.getAll().filter(
      (artwork) =>
        !artwork.priceVisible || !artwork.forSale,
    );

    expect(
      artworks.every((artwork) => artwork.priceEur === null),
    ).toBe(true);
  });

  it('trova un quadro tramite slug', () => {
    const artwork = service.getAll()[0];

    expect(service.findBySlug(artwork.slug)).toEqual(artwork);
  });

  it('restituisce undefined per uno slug inesistente', () => {
    expect(
      service.findBySlug('slug-inesistente'),
    ).toBeUndefined();
  });

  it('trova un quadro tramite numero', () => {
    const artwork = service.getAll()[0];

    expect(service.findByNumber(artwork.number)).toEqual(
      artwork,
    );
  });

  it('restituisce undefined per un numero inesistente', () => {
    expect(service.findByNumber(-1)).toBeUndefined();
  });
});

describe('isVisibleOnSaleWall', () => {
  const buildDate = new Date('2026-12-01T00:00:00Z');

  it('mostra un quadro disponibile', () => {
    expect(
      isVisibleOnSaleWall(
        { status: 'available', soldAt: null },
        buildDate,
      ),
    ).toBe(true);
  });

  it('mostra un quadro riservato', () => {
    expect(
      isVisibleOnSaleWall(
        { status: 'reserved', soldAt: null },
        buildDate,
      ),
    ).toBe(true);
  });

  it('mostra un quadro venduto senza data di vendita', () => {
    expect(
      isVisibleOnSaleWall(
        { status: 'sold', soldAt: null },
        buildDate,
      ),
    ).toBe(true);
  });

  it('mostra un quadro venduto da meno di 30 giorni', () => {
    expect(
      isVisibleOnSaleWall(
        { status: 'sold', soldAt: '2026-11-15' },
        buildDate,
      ),
    ).toBe(true);
  });

  it('mostra un quadro venduto esattamente 30 giorni prima', () => {
    expect(
      isVisibleOnSaleWall(
        { status: 'sold', soldAt: '2026-11-01' },
        buildDate,
      ),
    ).toBe(true);
  });

  it('nasconde un quadro venduto da oltre 30 giorni', () => {
    expect(
      isVisibleOnSaleWall(
        { status: 'sold', soldAt: '2026-10-31' },
        buildDate,
      ),
    ).toBe(false);
  });
});