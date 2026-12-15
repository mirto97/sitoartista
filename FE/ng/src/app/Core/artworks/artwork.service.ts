import { Injectable } from '@angular/core';
import { Artwork } from '../../data/artwork.model';
import {
  ARTWORKS,
  CATALOG_BUILD_DATE,
} from '../../data/artworks.generated';

const DAY_MS = 24 * 60 * 60 * 1000;
const SOLD_VISIBILITY_DAYS = 30;

// Un quadro venduto rimane sulla parete per 30 giorni dalla vendita.
export function isVisibleOnSaleWall(
  artwork: Pick<Artwork, 'status' | 'soldAt'>,
  buildDate: Date,
): boolean {
  if (artwork.status !== 'sold' || !artwork.soldAt) {
    return true;
  }

  const sold = new Date(artwork.soldAt).getTime();

  if (!Number.isFinite(sold)) {
    return true;
  }

  return (
    buildDate.getTime() - sold <=
    SOLD_VISIBILITY_DAYS * DAY_MS
  );
}

@Injectable({
  providedIn: 'root',
})
export class ArtworkService {
  private readonly artworks = ARTWORKS;

  private readonly buildDate = new Date(CATALOG_BUILD_DATE);

  // Tutti i quadri pubblicati, ordinati per numero.
  getAll(): readonly Artwork[] {
    return this.artworks;
  }

  // Quadri appartenenti al corridoio.
  getGallery(): readonly Artwork[] {
    return this.artworks.filter((artwork) => !artwork.forSale);
  }

  // Quadri visibili sulla parete bianca.
  getForSale(): readonly Artwork[] {
    return this.artworks.filter(
      (artwork) =>
        artwork.forSale &&
        isVisibleOnSaleWall(artwork, this.buildDate),
    );
  }

  // Quadri acquistabili secondo le regole del Worker.
  getAvailableForSale(): readonly Artwork[] {
    return this.artworks.filter(
      (artwork) =>
        artwork.forSale && artwork.status === 'available',
    );
  }

  findBySlug(slug: string): Artwork | undefined {
    return this.artworks.find(
      (artwork) => artwork.slug === slug,
    );
  }

  findByNumber(number: number): Artwork | undefined {
    return this.artworks.find(
      (artwork) => artwork.number === number,
    );
  }
}