import {
  computed,
  inject,
  Injectable,
  InjectionToken,
  signal,
} from '@angular/core';

import {
  ArtworkPreferences,
  PreferencesStorage,
  browserStorage,
  readPreferences,
  writePreferences,
} from '../../lib/artwork-preferences';

export const ARTWORK_PREFERENCES_STORAGE =
  new InjectionToken<PreferencesStorage | null>(
    'ARTWORK_PREFERENCES_STORAGE',
    {
      providedIn: 'root',
      factory: browserStorage,
    },
  );

@Injectable({
  providedIn: 'root',
})
export class ArtworkPreferencesService {
  private readonly storage = inject(ARTWORK_PREFERENCES_STORAGE);

  private readonly preferences = signal<ArtworkPreferences>(
    readPreferences(this.storage),
  );

  readonly state = this.preferences.asReadonly();

  readonly favorites = computed(() => this.state().favorites);
  readonly cart = computed(() => this.state().cart);
  readonly seen = computed(() => this.state().seen);

  readonly favoritesCount = computed(() => this.favorites().length);
  readonly cartCount = computed(() => this.cart().length);
  readonly seenCount = computed(() => this.seen().length);

  // Preferiti

  isFavorite(slug: string): boolean {
    return this.favorites().includes(slug);
  }

  toggleFavorite(slug: string): boolean {
    return this.toggle('favorites', slug);
  }

  // Carrello

  isInCart(slug: string): boolean {
    return this.cart().includes(slug);
  }

  toggleCart(slug: string): boolean {
    return this.toggle('cart', slug);
  }

  removeFromCart(slug: string): boolean {
    if (!this.isInCart(slug)) {
      return false;
    }

    this.save({
      ...this.state(),
      cart: this.cart().filter((item) => item !== slug),
    });

    return true;
  }

  clearCart(): boolean {
    if (this.cart().length === 0) {
      return false;
    }

    this.save({
      ...this.state(),
      cart: [],
    });

    return true;
  }

  // Quadri visitati

  hasSeen(slug: string): boolean {
    return this.seen().includes(slug);
  }

  markSeen(slug: string): boolean {
    if (!slug || this.hasSeen(slug)) {
      return false;
    }

    this.save({
      ...this.state(),
      seen: [...this.seen(), slug],
    });

    return true;
  }

  // Gestione interna dello stato

  private toggle(
    key: 'favorites' | 'cart',
    slug: string,
  ): boolean {
    if (!slug) {
      return false;
    }

    const current = this.state();
    const items = current[key];
    const exists = items.includes(slug);

    this.save({
      ...current,
      [key]: exists
        ? items.filter((item) => item !== slug)
        : [...items, slug],
    });

    return !exists;
  }

  private save(preferences: ArtworkPreferences): void {
    this.preferences.set(preferences);
    writePreferences(this.storage, preferences);
  }
}