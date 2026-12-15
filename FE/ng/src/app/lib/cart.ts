export interface CartArtwork {
  readonly slug: string;
  readonly number: number;
  readonly title: string;
  readonly priceEur: number | null;
}

export interface CartSelection<T extends CartArtwork> {
  readonly items: readonly T[];
  readonly missingSlugs: readonly string[];
}

// Restituisce i quadri ordinati per numero e gli slug non più disponibili.
export function resolveCart<T extends CartArtwork>(
  slugs: readonly string[],
  catalog: readonly T[],
): CartSelection<T> {
  const bySlug = new Map(
    catalog.map((artwork) => [artwork.slug, artwork]),
  );

  const items: T[] = [];
  const missingSlugs: string[] = [];

  for (const slug of new Set(slugs)) {
    const artwork = bySlug.get(slug);

    if (artwork) {
      items.push(artwork);
    } else {
      missingSlugs.push(slug);
    }
  }

  items.sort((a, b) => a.number - b.number);

  return { items, missingSlugs };
}

// Il totale non viene mostrato se manca anche un solo prezzo.
export function calculateCartTotal(
  items: readonly Pick<CartArtwork, 'priceEur'>[],
): number | null {
  if (
    items.length === 0 ||
    items.some((item) => typeof item.priceEur !== 'number')
  ) {
    return null;
  }

  return Math.round(
    items.reduce(
      (sum, item) => sum + (item.priceEur ?? 0) * 100,
      0,
    ),
  ) / 100;
}

// Titolo di riserva per un quadro non più presente nel catalogo.
export function titleFromSlug(slug: string): string {
  const text = slug.replace(/-+/g, ' ').trim();

  return text.charAt(0).toUpperCase() + text.slice(1);
}