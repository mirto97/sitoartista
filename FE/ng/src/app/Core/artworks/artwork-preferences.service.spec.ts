import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import {
  ARTWORK_PREFERENCES_STORAGE,
  ArtworkPreferencesService,
} from './artwork-preferences.service';

import {
  PreferencesStorage,
  STORAGE_KEY,
  VERSION,
} from '../../lib/artwork-preferences';

function memoryStorage(
  initial: Record<string, string> = {},
): PreferencesStorage {
  const data = new Map(Object.entries(initial));

  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

function setup(
  storage: PreferencesStorage | null = memoryStorage(),
): ArtworkPreferencesService {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: ARTWORK_PREFERENCES_STORAGE,
        useValue: storage,
      },
    ],
  });

  return TestBed.inject(ArtworkPreferencesService);
}

describe('ArtworkPreferencesService', () => {
  it('inizializza le preferenze vuote', () => {
    const service = setup();

    expect(service.state()).toEqual({
      favorites: [],
      cart: [],
      seen: [],
    });
  });

  it('legge le preferenze salvate dal sito originale', () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({
        v: VERSION,
        piace: ['ulivi'],
        carrello: ['mare'],
        visti: ['ulivi', 'mare'],
      }),
    });

    const service = setup(storage);

    expect(service.favorites()).toEqual(['ulivi']);
    expect(service.cart()).toEqual(['mare']);
    expect(service.seen()).toEqual(['ulivi', 'mare']);
  });

  it('aggiunge e rimuove un preferito', () => {
    const service = setup();

    expect(service.toggleFavorite('ulivi')).toBe(true);
    expect(service.isFavorite('ulivi')).toBe(true);
    expect(service.favoritesCount()).toBe(1);

    expect(service.toggleFavorite('ulivi')).toBe(false);
    expect(service.isFavorite('ulivi')).toBe(false);
    expect(service.favoritesCount()).toBe(0);
  });

  it('aggiunge e rimuove un quadro dal carrello', () => {
    const service = setup();

    expect(service.toggleCart('mare')).toBe(true);
    expect(service.isInCart('mare')).toBe(true);
    expect(service.cartCount()).toBe(1);

    expect(service.toggleCart('mare')).toBe(false);
    expect(service.isInCart('mare')).toBe(false);
    expect(service.cartCount()).toBe(0);
  });

  it('rimuove esplicitamente un quadro dal carrello', () => {
    const service = setup();

    service.toggleCart('ulivi');
    service.toggleCart('mare');

    expect(service.removeFromCart('ulivi')).toBe(true);
    expect(service.removeFromCart('ulivi')).toBe(false);
    expect(service.cart()).toEqual(['mare']);
  });

  it('svuota il carrello senza modificare le altre preferenze', () => {
    const service = setup();

    service.toggleFavorite('ulivi');
    service.toggleCart('ulivi');
    service.toggleCart('mare');
    service.markSeen('ulivi');

    expect(service.clearCart()).toBe(true);
    expect(service.clearCart()).toBe(false);

    expect(service.cart()).toEqual([]);
    expect(service.favorites()).toEqual(['ulivi']);
    expect(service.seen()).toEqual(['ulivi']);
  });

  it('registra un quadro visitato una sola volta', () => {
    const service = setup();

    expect(service.markSeen('ulivi')).toBe(true);
    expect(service.markSeen('ulivi')).toBe(false);
    expect(service.hasSeen('ulivi')).toBe(true);
    expect(service.seenCount()).toBe(1);
  });

  it('non accetta slug vuoti', () => {
    const service = setup();

    expect(service.markSeen('')).toBe(false);
    expect(service.toggleFavorite('')).toBe(false);
    expect(service.toggleCart('')).toBe(false);

    expect(service.state()).toEqual({
      favorites: [],
      cart: [],
      seen: [],
    });
  });

  it('salva le preferenze nel formato originale', () => {
    const storage = memoryStorage();
    const service = setup(storage);

    service.toggleFavorite('ulivi');
    service.toggleCart('mare');
    service.markSeen('ulivi');

    expect(JSON.parse(storage.getItem(STORAGE_KEY)!)).toEqual({
      v: VERSION,
      piace: ['ulivi'],
      carrello: ['mare'],
      visti: ['ulivi'],
    });
  });

  it('mantiene le preferenze dopo la ricreazione del servizio', () => {
    const service = setup();

    service.toggleFavorite('ulivi');
    service.toggleCart('mare');
    service.markSeen('ulivi');

    const restored = TestBed.runInInjectionContext(
      () => new ArtworkPreferencesService(),
    );

    expect(restored.state()).toEqual(service.state());
  });

  it('legge le preferenze precedenti alla gestione dei visitati', () => {
    const service = setup(
      memoryStorage({
        [STORAGE_KEY]: JSON.stringify({
          v: VERSION,
          piace: ['mare'],
          carrello: [],
        }),
      }),
    );

    expect(service.favorites()).toEqual(['mare']);
    expect(service.seen()).toEqual([]);
  });

  it('rimuove duplicati e valori non validi dai dati salvati', () => {
    const service = setup(
      memoryStorage({
        [STORAGE_KEY]: JSON.stringify({
          v: VERSION,
          piace: ['ulivi', 'ulivi', '', 42, null],
          carrello: 'mare',
          visti: ['mare', 'mare'],
        }),
      }),
    );

    expect(service.favorites()).toEqual(['ulivi']);
    expect(service.cart()).toEqual([]);
    expect(service.seen()).toEqual(['mare']);
  });

  it.each([
    'not json',
    'null',
    '[]',
    '{"v":0,"piace":["ulivi"]}',
    '{"v":2,"piace":["ulivi"]}',
  ])('ignora dati non validi o versioni sconosciute: %s', (raw) => {
    const service = setup(
      memoryStorage({
        [STORAGE_KEY]: raw,
      }),
    );

    expect(service.state()).toEqual({
      favorites: [],
      cart: [],
      seen: [],
    });
  });

  it('funziona anche senza localStorage', () => {
    const service = setup(null);

    service.toggleFavorite('ulivi');
    service.toggleCart('mare');
    service.markSeen('ulivi');

    expect(service.isFavorite('ulivi')).toBe(true);
    expect(service.isInCart('mare')).toBe(true);
    expect(service.hasSeen('ulivi')).toBe(true);
  });

  it('gestisce gli errori di lettura e scrittura dello storage', () => {
    const service = setup({
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    });

    expect(service.favorites()).toEqual([]);

    expect(service.toggleFavorite('ulivi')).toBe(true);
    expect(service.isFavorite('ulivi')).toBe(true);

    expect(service.toggleCart('mare')).toBe(true);
    expect(service.isInCart('mare')).toBe(true);

    expect(service.markSeen('ulivi')).toBe(true);
    expect(service.hasSeen('ulivi')).toBe(true);
  });
});