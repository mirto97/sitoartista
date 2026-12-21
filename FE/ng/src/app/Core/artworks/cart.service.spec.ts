import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from '../../../../node_modules/rxjs/dist/types';
import { describe, expect, it, vi } from 'vitest';

import { ArtworkService } from './artwork.service';

import {
  ARTWORK_PREFERENCES_STORAGE,
  ArtworkPreferencesService,
} from './artwork-preferences.service';

import {
  PurchaseRequestApiService,
  PurchaseRequestResult,
  PurchaseRequestSubmission,
} from '../api/purchase-request-api.service';

import {
  CartRequestForm,
  CartService,
} from './cart.service';

const FORM: CartRequestForm = {
  name: 'Mario',
  email: 'mario@example.com',
  message: '',
  page: '/in-vendita',
  startedAt: 1_700_000_000_000,
  website: '',
};

function setup(
  result: PurchaseRequestResult = { kind: 'success' },
) {
  const submit = vi.fn(
    (_submission: PurchaseRequestSubmission) =>
      of(result),
  );

  TestBed.configureTestingModule({
    providers: [
      {
        provide: ARTWORK_PREFERENCES_STORAGE,
        useValue: null,
      },
      {
        provide: PurchaseRequestApiService,
        useValue: { submit },
      },
    ],
  });

  const catalog = TestBed.inject(ArtworkService);

  return {
    service: TestBed.inject(CartService),
    preferences: TestBed.inject(ArtworkPreferencesService),
    available: catalog.getAvailableForSale(),
    catalog,
    submit,
  };
}

describe('CartService', () => {
  it('inizializza il carrello vuoto', () => {
    const { service } = setup();

    expect(service.items()).toEqual([]);
    expect(service.count()).toBe(0);
    expect(service.total()).toBeNull();
    expect(service.isEmpty()).toBe(true);
  });

  it('aggiunge un quadro disponibile', () => {
    const { service, available } = setup();
    const artwork = available[0];

    expect(service.add(artwork.slug)).toBe(true);
    expect(service.contains(artwork.slug)).toBe(true);
    expect(service.items()).toEqual([artwork]);
    expect(service.count()).toBe(1);
    expect(service.isEmpty()).toBe(false);
  });

  it('non aggiunge due volte lo stesso quadro', () => {
    const { service, available } = setup();
    const { slug } = available[0];

    expect(service.add(slug)).toBe(true);
    expect(service.add(slug)).toBe(false);
    expect(service.count()).toBe(1);
  });

  it('non aggiunge quadri inesistenti', () => {
    const { service } = setup();

    expect(service.add('slug-inesistente')).toBe(false);
    expect(service.count()).toBe(0);
  });

  it('non aggiunge quadri non in vendita', () => {
    const { service, catalog } = setup();
    const artwork = catalog.getGallery()[0];

    expect(service.add(artwork.slug)).toBe(false);
    expect(service.count()).toBe(0);
  });

  it('aggiunge e rimuove un quadro tramite toggle', () => {
    const { service, available } = setup();
    const { slug } = available[0];

    expect(service.toggle(slug)).toBe(true);
    expect(service.toggle(slug)).toBe(false);
    expect(service.isEmpty()).toBe(true);
  });

  it('ordina i quadri per numero', () => {
    const { service, available } = setup();

    service.add(available[1].slug);
    service.add(available[0].slug);

    expect(service.items()).toEqual([
      available[0],
      available[1],
    ]);
  });

  it('aggiorna il totale quando cambia il carrello', () => {
    const { service, available } = setup();
    const artwork = available[0];

    service.add(artwork.slug);

    expect(service.total()).toBe(artwork.priceEur);

    service.remove(artwork.slug);

    expect(service.total()).toBeNull();
  });

  it('reagisce alle modifiche delle preferenze', () => {
    const { service, preferences, available } = setup();

    preferences.toggleCart(available[0].slug);

    expect(service.count()).toBe(1);
  });

  it('individua e rimuove i quadri non più disponibili', () => {
    const { service, preferences, available } = setup();

    service.add(available[0].slug);
    preferences.toggleCart('quadro-rimosso');

    expect(service.missingSlugs())
      .toEqual(['quadro-rimosso']);

    expect(service.count()).toBe(1);

    expect(service.removeUnavailable())
      .toEqual(['quadro-rimosso']);

    expect(preferences.cart())
      .toEqual([available[0].slug]);

    expect(service.missingSlugs()).toEqual([]);
  });

  it('ricava il titolo di un quadro dal catalogo', () => {
    const { service, available } = setup();
    const artwork = available[0];

    expect(service.titleForSlug(artwork.slug))
      .toBe(artwork.title);
  });

  it('ricava il titolo di riserva dallo slug', () => {
    const { service } = setup();

    expect(service.titleForSlug('quadro-rimosso'))
      .toBe('Quadro rimosso');
  });

  it('non invia una richiesta con carrello vuoto', async () => {
    const { service, submit } = setup();

    const result = await firstValueFrom(
      service.submit(FORM),
    );

    expect(result).toEqual({
      kind: 'invalid',
      errors: {
        artworks: 'required',
      },
    });

    expect(submit).not.toHaveBeenCalled();
  });

  it('non invia una richiesta con email non valida', async () => {
    const { service, available, submit } = setup();

    service.add(available[0].slug);

    const result = await firstValueFrom(
      service.submit({
        ...FORM,
        email: 'non-valida',
      }),
    );

    expect(result).toEqual({
      kind: 'invalid',
      errors: {
        email: 'email_invalid',
      },
    });

    expect(submit).not.toHaveBeenCalled();
  });

  it('invia gli slug dei quadri selezionati', async () => {
    const { service, available, submit } = setup();
    const { slug } = available[0];

    service.add(slug);

    await firstValueFrom(service.submit(FORM));

    expect(submit).toHaveBeenCalledWith({
      name: FORM.name,
      email: FORM.email,
      message: null,
      artworks: [slug],
      page: FORM.page,
      startedAt: FORM.startedAt,
      website: FORM.website,
    });
  });

  it('svuota il carrello dopo un invio riuscito', async () => {
    const { service, preferences, available } = setup();
    const { slug } = available[0];

    preferences.toggleFavorite(slug);
    preferences.markSeen(slug);

    service.add(slug);

    expect(
      await firstValueFrom(service.submit(FORM)),
    ).toEqual({ kind: 'success' });

    expect(service.isEmpty()).toBe(true);
    expect(preferences.cart()).toEqual([]);
    expect(preferences.favorites()).toEqual([slug]);
    expect(preferences.seen()).toEqual([slug]);
  });

  it('mantiene il carrello in caso di errore', async () => {
    const { service, available } = setup({
      kind: 'error',
    });

    const { slug } = available[0];

    service.add(slug);

    await firstValueFrom(service.submit(FORM));

    expect(service.contains(slug)).toBe(true);
  });

  it('mantiene il carrello in caso di rate limit', async () => {
    const { service, available } = setup({
      kind: 'rate_limited',
    });

    service.add(available[0].slug);

    expect(
      await firstValueFrom(service.submit(FORM)),
    ).toEqual({ kind: 'rate_limited' });

    expect(service.count()).toBe(1);
  });

  it('rimuove soltanto i quadri rifiutati dal Worker', async () => {
    const result: PurchaseRequestResult = {
      kind: 'unavailable',
      slugs: [],
    };

    const { service, available, submit } = setup(result);

    const first = available[0].slug;
    const second = available[1].slug;

    submit.mockReturnValue(
      of({
        kind: 'unavailable',
        slugs: [first],
      }),
    );

    service.add(first);
    service.add(second);

    await firstValueFrom(service.submit(FORM));

    expect(service.contains(first)).toBe(false);
    expect(service.contains(second)).toBe(true);
    expect(service.count()).toBe(1);
  });
});