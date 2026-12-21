import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject } from '../../../../../node_modules/rxjs/dist/types';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CartDrawerComponent } from './cart-drawer.component';
import { ArtworkService } from '../../../core/artworks/artwork.service';
import { CartService } from '../../../core/artworks/cart.service';

import {
  ARTWORK_PREFERENCES_STORAGE,
  ArtworkPreferencesService,
} from '../../../core/artworks/artwork-preferences.service';

import {
  PurchaseRequestApiService,
  PurchaseRequestResult,
  PurchaseRequestSubmission,
} from '../../../core/api/purchase-request-api.service';

describe('CartDrawerComponent', () => {
  // Simula i metodi del dialog non implementati da jsdom.
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };

    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  });

  async function render(
    result: PurchaseRequestResult = { kind: 'success' },
  ) {
    const submit = vi.fn(
      (_submission: PurchaseRequestSubmission) => of(result),
    );

    TestBed.configureTestingModule({
      imports: [CartDrawerComponent],
      providers: [
        provideRouter([]),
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

    const fixture = TestBed.createComponent(
      CartDrawerComponent,
    );

    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const cart = TestBed.inject(CartService);
    const artworks = TestBed.inject(ArtworkService);

    return {
      fixture,
      root,
      cart,
      submit,
      available: artworks.getAvailableForSale(),
      preferences: TestBed.inject(ArtworkPreferencesService),
      dialog: root.querySelector('dialog')!,
      trigger: root.querySelector<HTMLButtonElement>(
        '.cart-button',
      )!,
    };
  }

  type Context = Awaited<ReturnType<typeof render>>;

  async function openWithArtwork(context: Context) {
    context.cart.add(context.available[0].slug);

    await context.fixture.whenStable();

    context.trigger.click();

    await context.fixture.whenStable();
  }

  function fillField(
    root: HTMLElement,
    id: string,
    value: string,
  ): void {
    const field = root.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      `#${id}`,
    )!;

    field.value = value;
    field.dispatchEvent(new Event('input'));
  }

  async function sendValidRequest(context: Context) {
    fillField(context.root, 'cart-name', 'Mario');
    fillField(context.root, 'cart-email', 'mario@example.com');

    context.root.querySelector('form')!.dispatchEvent(
      new Event('submit', {
        bubbles: true,
        cancelable: true,
      }),
    );

    await context.fixture.whenStable();
  }

  it('inizializza il pannello chiuso', async () => {
    const { dialog } = await render();

    expect(dialog.open).toBe(false);
  });

  it('nasconde il pulsante quando il carrello è vuoto', async () => {
    const { trigger } = await render();

    expect(trigger.hidden).toBe(true);
  });

  it('mostra il pulsante quando viene aggiunto un quadro', async () => {
    const { fixture, cart, available, trigger } = await render();

    cart.add(available[0].slug);

    await fixture.whenStable();

    expect(trigger.hidden).toBe(false);
    expect(trigger.getAttribute('aria-label'))
      .toBe('Carrello, 1 quadro');
  });

  it('aggiorna il contatore quando cambia il carrello', async () => {
    const { fixture, cart, available, trigger } = await render();

    cart.add(available[0].slug);
    cart.add(available[1].slug);

    await fixture.whenStable();

    expect(trigger.getAttribute('aria-label'))
      .toBe('Carrello, 2 quadri');
  });

  it('nasconde il pulsante durante lo zoom', async () => {
    const { fixture, cart, available, trigger } = await render();

    cart.add(available[0].slug);

    fixture.componentRef.setInput('zoomOpen', true);

    await fixture.whenStable();

    expect(trigger.hidden).toBe(true);
  });

  it('apre il pannello e mostra il quadro selezionato', async () => {
    const context = await render();

    await openWithArtwork(context);

    expect(context.dialog.open).toBe(true);

    expect(
      context.root.querySelector('.cart__row-title')
        ?.textContent?.trim(),
    ).toBe(context.available[0].title);
  });

  it('chiude il pannello tramite il pulsante', async () => {
    const context = await render();

    await openWithArtwork(context);

    context.root.querySelector<HTMLButtonElement>(
      '.cart__close',
    )!.click();

    await context.fixture.whenStable();

    expect(context.dialog.open).toBe(false);
  });

  it('chiude il pannello soltanto cliccando sullo sfondo', async () => {
    const context = await render();

    await openWithArtwork(context);

    context.root.querySelector<HTMLElement>(
      '.cart__panel',
    )!.click();

    expect(context.dialog.open).toBe(true);

    context.dialog.click();

    await context.fixture.whenStable();

    expect(context.dialog.open).toBe(false);
  });

  it('rimuove un quadro e mostra il carrello vuoto', async () => {
    const context = await render();

    await openWithArtwork(context);

    context.root.querySelector<HTMLButtonElement>(
      '.cart__remove',
    )!.click();

    await context.fixture.whenStable();

    expect(context.cart.isEmpty()).toBe(true);

    expect(
      context.root.querySelector<HTMLElement>(
        '#cart-empty',
      )!.hidden,
    ).toBe(false);

    expect(context.trigger.hidden).toBe(false);
  });

  it('nasconde il pulsante dopo aver chiuso il carrello vuoto', async () => {
    const context = await render();

    await openWithArtwork(context);

    context.cart.clear();

    context.fixture.componentInstance.close();

    await context.fixture.whenStable();

    expect(context.trigger.hidden).toBe(true);
  });

  it('rimuove i quadri non più disponibili all’apertura', async () => {
    const context = await render();

    context.preferences.toggleCart('quadro-rimosso');

    await openWithArtwork(context);

    expect(context.preferences.cart())
      .not.toContain('quadro-rimosso');

    expect(
      context.root.querySelector('.cart__notice')?.textContent,
    ).toContain('Quadro rimosso');
  });

  it('mostra gli errori senza inviare una richiesta non valida', async () => {
    const context = await render();

    await openWithArtwork(context);

    context.root.querySelector('form')!.dispatchEvent(
      new Event('submit'),
    );

    await context.fixture.whenStable();

    expect(
      context.root.querySelector('#cart-name-error')?.textContent,
    ).toBe('Campo obbligatorio');

    expect(
      context.root.querySelector('#cart-email-error')?.textContent,
    ).toBe('Campo obbligatorio');

    expect(context.submit).not.toHaveBeenCalled();
  });

  it('mostra il successo e svuota il carrello dopo l’invio', async () => {
    const context = await render();

    await openWithArtwork(context);
    await sendValidRequest(context);

    expect(context.submit).toHaveBeenCalledTimes(1);
    expect(context.cart.isEmpty()).toBe(true);

    expect(
      context.root.querySelector<HTMLElement>(
        '#cart-success',
      )!.hidden,
    ).toBe(false);
  });

  it('mantiene il carrello e mostra un avviso in caso di errore', async () => {
    const context = await render({ kind: 'error' });

    await openWithArtwork(context);
    await sendValidRequest(context);

    expect(context.cart.count()).toBe(1);

    expect(
      context.root.querySelector('.cart__notice')?.textContent,
    ).toBe(
      'Qualcosa non ha funzionato. Riprova tra qualche minuto.',
    );
  });

  it('mostra il messaggio previsto quando viene superato il rate limit', async () => {
    const context = await render({
      kind: 'rate_limited',
    });

    await openWithArtwork(context);
    await sendValidRequest(context);

    expect(context.cart.count()).toBe(1);

    expect(
      context.root.querySelector('.cart__notice')?.textContent,
    ).toBe(
      'Hai inviato troppi messaggi. Riprova più tardi.',
    );
  });

  it('rimuove un quadro rifiutato dal Worker e mostra il relativo avviso', async () => {
    const context = await render();

    const artwork = context.available[0];

    context.submit.mockReturnValue(
      of({
        kind: 'unavailable',
        slugs: [artwork.slug],
      }),
    );

    await openWithArtwork(context);
    await sendValidRequest(context);

    expect(context.cart.isEmpty()).toBe(true);

    expect(
      context.root.querySelector('.cart__notice')?.textContent,
    ).toContain(artwork.title);
  });

  it('impedisce invii multipli mentre una richiesta è in corso', async () => {
    const context = await render();
    const response = new Subject<PurchaseRequestResult>();

    context.submit.mockReturnValue(
      response.asObservable(),
    );

    await openWithArtwork(context);
    await sendValidRequest(context);

    const button = context.root.querySelector<HTMLButtonElement>(
      '.cart__submit',
    )!;

    expect(button.disabled).toBe(true);

    await sendValidRequest(context);

    expect(context.submit).toHaveBeenCalledTimes(1);

    response.next({ kind: 'success' });
    response.complete();

    await context.fixture.whenStable();

    expect(button.disabled).toBe(false);
    expect(context.cart.isEmpty()).toBe(true);
  });
});