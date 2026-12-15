import { Artwork, ArtworkDimensions, ArtworkShape } from '../data/artwork.model';

const dimensionFormat = new Intl.NumberFormat('it-IT', {
  maximumFractionDigits: 1,
});

const integerPriceFormat = new Intl.NumberFormat('it-IT', {
  maximumFractionDigits: 0,
  useGrouping: true,
});

const decimalPriceFormat = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: true,
});

export function formatPrice(eur: number): string {
  const format = Number.isInteger(eur)
    ? integerPriceFormat
    : decimalPriceFormat;

  return format.format(eur);
}

export function formatDimension(value: number): string {
  return dimensionFormat.format(value);
}

// Compone la riga dei dettagli omettendo le informazioni mancanti.
export function metadataLine(
  artwork: Pick<Artwork, 'year' | 'technique' | 'dimensionsCm'>,
  dimensionsTemplate = '{larghezza} × {altezza} cm',
): string {
  const parts: string[] = [];

  if (Number.isInteger(artwork.year)) {
    parts.push(String(artwork.year));
  }

  if (artwork.technique?.trim()) {
    parts.push(artwork.technique.trim());
  }

  const dimensions = artwork.dimensionsCm;

  if (dimensions && dimensions.width > 0 && dimensions.height > 0) {
    parts.push(
      dimensionsTemplate
        .replace('{larghezza}', formatDimension(dimensions.width))
        .replace('{altezza}', formatDimension(dimensions.height)),
    );
  }

  return parts.join(' · ');
}

const DEFAULT_ARTWORK_SIZE_CM = 60;

export interface DisplayedArtworkSize {
  readonly w: number;
  readonly h: number;
}

/** Calcola le dimensioni espositive rispettando le proporzioni della fotografia. */
export function displayedSize(
  dimensions: Partial<ArtworkDimensions> | null | undefined,
  aspect: number,
  shape: ArtworkShape = 'rectangular',
): DisplayedArtworkSize {
  const width = Number(dimensions?.width);
  const height = Number(dimensions?.height);

  const hasDimensions = width > 0 && height > 0;

  if (shape === 'round') {
    const diameter = hasDimensions
      ? Math.max(width, height)
      : width > 0
        ? width
        : height > 0
          ? height
          : DEFAULT_ARTWORK_SIZE_CM;

    return { w: diameter, h: diameter };
  }

  const longSide = hasDimensions
    ? Math.max(width, height)
    : DEFAULT_ARTWORK_SIZE_CM;

  const ratio = aspect > 0 ? aspect : 1;

  return ratio >= 1
    ? { w: longSide, h: longSide / ratio }
    : { w: longSide * ratio, h: longSide };
}