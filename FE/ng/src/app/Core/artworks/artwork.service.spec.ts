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

  describe('Artwork images', () => {
  const service = new ArtworkService();

  function readWidths(srcset: string): number[] {
    return srcset.split(',').map((entry) => {
      const descriptor = entry.trim().split(/\s+/).at(-1);

      return Number.parseInt(descriptor ?? '', 10);
    });
  }

  it('contiene le dimensioni originali delle immagini', () => {
    for (const artwork of service.getAll()) {
      expect(artwork.imageWidth).toBeGreaterThan(0);
      expect(artwork.imageHeight).toBeGreaterThan(0);
    }
  });

  it('utilizza WebP come immagine principale', () => {
    for (const artwork of service.getAll()) {
      expect(artwork.imageUrl).toMatch(/\.webp$/);
      expect(artwork.imageUrl).toContain(
        `/generated/artworks/${artwork.slug}/`,
      );
    }
  });

  it('genera le stesse risoluzioni per AVIF e WebP', () => {
    for (const artwork of service.getAll()) {
      expect(readWidths(artwork.wallAvifSrcset)).toEqual(
        readWidths(artwork.wallWebpSrcset),
      );
    }
  });

  it('non ingrandisce artificialmente le immagini della parete', () => {
    for (const artwork of service.getAll()) {
      const widths = readWidths(artwork.wallWebpSrcset);

      expect(
        widths.every((width) => width <= artwork.imageWidth),
      ).toBe(true);
    }
  });

  it('rispetta le risoluzioni previste per il corridoio', () => {
    for (const artwork of service.getGallery()) {
      const expected = [
        ...new Set(
          [240, 480, 960].map((width) =>
            Math.min(width, artwork.imageWidth),
          ),
        ),
      ];

      expect(readWidths(artwork.wallWebpSrcset)).toEqual(
        expected,
      );
    }
  });

  it('rispetta le risoluzioni previste per la parete in vendita', () => {
    for (const artwork of service.getAll().filter((a) => a.forSale)) {
      const expected = [
        ...new Set(
          [320, 640, 960, 1280].map((width) =>
            Math.min(width, artwork.imageWidth),
          ),
        ),
      ];

      expect(readWidths(artwork.wallWebpSrcset)).toEqual(
        expected,
      );
    }
  });

  it('limita lo zoom del corridoio a 2560 pixel', () => {
    for (const artwork of service.getGallery()) {
      expect(artwork.zoomImageWidth).toBe(
        Math.min(artwork.imageWidth, 2560),
      );
    }
  });

  it('fornisce le varianti WebP per lo zoom', () => {
    for (const artwork of service.getAll()) {
      expect(artwork.zoomImageUrl).toMatch(/\.webp$/);

      expect(
        Math.max(...readWidths(artwork.zoomWebpSrcset)),
      ).toBe(artwork.zoomImageWidth);
    }
  });

  it('genera le miniature soltanto per i quadri acquistabili', () => {
    for (const artwork of service.getAll()) {
      if (artwork.forSale && artwork.status === 'available') {
        expect(artwork.thumbnailUrl).toMatch(/\.webp$/);
      } else {
        expect(artwork.thumbnailUrl).toBeNull();
      }
    }
  });

  it('utilizza la foto HQ per lo zoom quando disponibile', () => {
    for (const artwork of service.getAll()) {
      if (artwork.highQualityImageUrl !== null) {
        expect(artwork.highQualityImageUrl).toBe(
          artwork.zoomImageUrl,
        );
      }
    }
  });
});
});