export const STORAGE_KEY = 'casa-di-ilaria.quadri';
export const VERSION = 1;

export type PreferencesStorage = Pick<Storage, 'getItem' | 'setItem'>;

export interface ArtworkPreferences {
  readonly favorites: readonly string[];
  readonly cart: readonly string[];
  readonly seen: readonly string[];
}

export function emptyPreferences(): ArtworkPreferences {
  return {
    favorites: [],
    cart: [],
    seen: [],
  };
}

// Elimina valori non validi e slug duplicati.
function normalizeSlugs(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return [
    ...new Set(
      value.filter(
        (slug): slug is string =>
          typeof slug === 'string' && slug.length > 0,
      ),
    ),
  ];
}

// Legge il formato originale mantenendo la compatibilità con Astro.
export function readPreferences(
  storage: PreferencesStorage | null,
): ArtworkPreferences {
  try {
    const raw = storage?.getItem(STORAGE_KEY);

    if (!raw) {
      return emptyPreferences();
    }

    const data = JSON.parse(raw);

    if (!data || data.v !== VERSION) {
      return emptyPreferences();
    }

    return {
      favorites: normalizeSlugs(data.piace),
      cart: normalizeSlugs(data.carrello),
      seen: normalizeSlugs(data.visti),
    };
  } catch {
    return emptyPreferences();
  }
}

// Mantiene invariati i nomi delle proprietà salvate nell'originale.
export function writePreferences(
  storage: PreferencesStorage | null,
  preferences: ArtworkPreferences,
): boolean {
  try {
    storage?.setItem(
      STORAGE_KEY,
      JSON.stringify({
        v: VERSION,
        piace: preferences.favorites,
        carrello: preferences.cart,
        visti: preferences.seen,
      }),
    );

    return storage !== null;
  } catch {
    return false;
  }
}

// Se localStorage non è utilizzabile, le preferenze restano in memoria.
export function browserStorage(): PreferencesStorage | null {
  try {
    const storage = window.localStorage;
    const probe = `${STORAGE_KEY}.probe`;

    storage.setItem(probe, '1');
    storage.removeItem(probe);

    return storage;
  } catch {
    return null;
  }
}