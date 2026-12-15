import { Artwork } from '../data/artwork.model';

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