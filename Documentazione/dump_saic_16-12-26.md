# Dump SAIC — delta sessione 3 (FE Angular)

**Data archivio: 16-12-2026; sessione avviata il 15-12-2026.** Base: `dump_saic_15-12-26.md`. Questo file è esclusivamente il delta della conversazione «3. fe proseguo», non una versione cumulativa. L'utente unirà i dump separatamente. Per i file non riportati resta valido il dump precedente; in caso di conflitto prevalgono le modifiche di questo file. Il nome è stato scelto per non sovrascrivere l'archivio del 15-12.

## 0. Istruzioni di ripresa e stato effettivo

- Obiettivo invariato: migrare il FE Astro a Angular 21 senza modificare il Worker, i contratti HTTP, i contenuti, le chiavi storage o le regole business. Standalone, OnPush, zoneless, Signals, Reactive Forms, Vitest; Windows/PowerShell e VS Code. L'utente decide, l'assistente esegue. Nomi inglesi e commenti italiani sintetici; codice inline, per blocchi, con percorsi e comandi di generazione. Motivare prima il perché. Non inventare né anticipare refactor non concordati. Dump solo delta, archivio esteso, non riassunto.
- Base e ZIP originale `sito-artista-main.zip` sono disponibili nella sessione. Lo ZIP contiene effettivamente i moduli Astro della parete bianca. **Non è stato fornito uno snapshot aggiornato di `FE/ng`**: i sorgenti qui sotto sono le versioni proposte in chat con le correzioni note, non una lettura del disco dell'utente. Formattazione talvolta compattata, contenuto funzionale conservato. Non inventare ulteriori modifiche locali. Verificare sempre contro il codice effettivo in caso di errore.
- Budget CSS e quattro TODO Contatti/navigazione chiusi; test passati per conferma dell'utente. Geometria pura, draw cover, configurazioni e generazione asset introdotte. Prima scena `/in-vendita` navigabile a riposo, non ancora equivalente all'originale. Nessuna installazione GSAP eseguita in questa sessione. Animali, zoom, carrello e movimento camera non ancora integrati.
- Ultimo problema: quadro con dimensioni 0×0, frecce e quadro in alto, scroll verticale. Ultimo fix proposto: scala e linea occhi calcolate in TypeScript e impostate come custom properties in pixel; utente ha risposto «ok adesso fammi il delta dump». Non c'è un nuovo screenshot o log dopo tale fix: accettato, ma non verificato visivamente. **Ripartire dalla verifica grafica e dallo scroll, prima di GSAP.**
- L'assistente in sessione ha indicato di avere confrontato i file originali; a stesura archivio sono stati effettivamente aperti nello ZIP `src/data/muro-bianco-scena.json`, `src/lib/quadro-dettagli.mjs`, `src/lib/draw-cover.mjs`, `src/lib/muro-bianco.mjs`. I valori del JSON coincidono con quelli riportati. Non considerare verificata integralmente ogni affermazione di parità visiva/algoritmica: la scena è ancora provvisoria e manca confronto browser con Astro.

## 1. Verifiche, comandi e decisioni trasversali

### 1.1 Budget CSS

L'utente ha esplicitamente confermato «l'ho fatto, proseguiamo» alla proposta già nel dump precedente. In `FE/ng/angular.json`, budget production `anyComponentStyle`:

```json
{
  "type": "anyComponentStyle",
  "maximumWarning": "8kB",
  "maximumError": "16kB"
}
```

Prima 4/8 kB; warning cart drawer 4.32 kB. Non modificare altri budget. Motivazione: scene più complesse, mantenere soglie senza tagli artificiali.

### 1.2 VS Code e TypeScript

Consiglio fornito (non confermato come modifica del repository): `.vscode/settings.json` con `editor.tabSize: 2`, `editor.insertSpaces: true`, `editor.detectIndentation: false`; Prettier `tabWidth: 2`, `useTabs: false`. Ctrl+, apre Settings; Shift+Alt+F formatta, Ctrl+K Ctrl+F selezione. Non registrare questi file come effettivamente modificati.

**Correzione effettiva dell'utente:** con `noPropertyAccessFromIndexSignature: true` i record dinamici `Record<string, unknown>` richiedono `config['key']`, non `config.key`. Conservare dot notation per proprietà dichiarate da interfacce. L'utente ha incollato la versione corretta di `ambient-animals-config.ts` (riportata integralmente §7). In `scene-config-validation.ts` la proposta originaria usava destructuring `{ min, max }`, valido; eventuali altre correzioni locali non comunicate non sono note.

### 1.3 Test e verifiche effettive

Comandi da `FE/ng`: `npm test` (watch), `npm run build`, `npm start`, `npm run generate:scenes`. Uscire dal watch con q/Ctrl+C prima di altri comandi se necessario.

| Blocco | Stato | Conteggio indicato in chat |
|---|---|---|
| Ctrl+clic | Utente: test passati | +7 |
| reset contatti | Primo run fallito sui 2 nuovi test; fix sincronizzazione; poi passati | 24 file, 205 test dopo fix |
| navigazione query/fragment | Utente: test passati | +6, 211 attesi |
| validazione API contatti | Utente: test passati | +15, 226 attesi |
| displayedSize | Utente: test passati | +19, 245 attesi |
| draw-cover | Utente «ok sgo» (via libera) | +23, 268 attesi |
| white-wall-geometry | Utente «ok go» | dichiarati +18, 286 attesi; ricontando gli `it` qui riportati sono 17, non assumere il totale |
| dipendenze condivise | Utente ha corretto accesso ai record e dato via libera | +23 dichiarati |
| configurazione parete | Utente «ok go» | +11, 320 attesi secondo conteggio precedente |
| asset | Utente «ok gp» | generazione e build richieste, non inviato log |
| componente riposo | screenshot reale, quadro 0×0, scroll | +6 test proposti, nessun log finale |

Unico log numerico completo ricevuto in questa sessione: `Testo incollato.txt` (15-12-2026 22:43 locale). Generazione 288 stringhe, 20 quadri pubblicati, 8 in vendita. Vitest 4.1.12; 24 file, 23 passati / 1 fallito; 203 passati / 2 falliti (205 totali). Entrambi i fallimenti erano nei nuovi test reset: success null e pulsante ancora disabled. Correzione in §3. L'utente ha poi confermato i test passati. I numeri successivi sono conteggi attesi, non output indipendentemente osservati. Non dire che il browser o la build finale sono stati verificati quando non lo sono stati.

## 2. TODO Contatti 1 — Ctrl+clic (chiuso)

Motivo: preservare apertura in altra scheda/finestra e comportamento nativo. Solo clic primario non modificato intercettato. Guard anche per evento già annullato. Nessuna modifica HTML.

### `src/app/layout/contact-dialog/contact-dialog-trigger.directive.ts` (sostituzione integrale)

```ts
import { Directive, ElementRef, inject } from '@angular/core';
import { ContactDialogService } from './contact-dialog.service';

@Directive({
  selector: 'a[appContactDialogTrigger]',
  host: { '(click)': 'open($event)' },
})
export class ContactDialogTriggerDirective {
  private readonly dialog = inject(ContactDialogService);
  private readonly element = inject<ElementRef<HTMLAnchorElement>>(ElementRef).nativeElement;

  protected open(event: MouseEvent): void {
    // Mantiene il comportamento nativo dei clic modificati.
    if (
      event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
      event.metaKey || event.shiftKey || event.altKey
    ) {
      return;
    }
    event.preventDefault();
    this.dialog.open(this.element);
  }
}
```

### `src/app/layout/contact-dialog/contact-dialog-trigger.directive.spec.ts` (aggiunte al describe esistente)

```ts
it.each<MouseEventInit>([
  { ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true },
  { button: 1 }, { button: 2 },
])('mantiene il comportamento nativo del clic: %j', async (options) => {
  const fixture = TestBed.createComponent(HostComponent);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const link = root.querySelector('a')!;
  const service = TestBed.inject(ContactDialogService);
  let preventedByDirective: boolean | undefined;
  // Evita la navigazione effettiva durante il test.
  root.addEventListener('click', (event) => {
    preventedByDirective = event.defaultPrevented;
    event.preventDefault();
  }, { once: true });
  link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...options }));
  expect(preventedByDirective).toBe(false);
  expect(service.isOpen()).toBe(false);
});

it('rispetta un evento già annullato', async () => {
  const fixture = TestBed.createComponent(HostComponent);
  await fixture.whenStable();
  const link = (fixture.nativeElement as HTMLElement).querySelector('a')!;
  const service = TestBed.inject(ContactDialogService);
  const event = new MouseEvent('click', { bubbles: true, cancelable: true });
  event.preventDefault();
  link.dispatchEvent(event);
  expect(service.isOpen()).toBe(false);
});
```

## 3. TODO Contatti 2 — Reset durante richiesta (chiuso)

Se pannello chiuso/riaperto durante POST, il reset non deve azzerare i campi mentre la precedente richiesta può ancora aggiornare il form. Scelta: mantenere stato fino alla risposta, impedire invii multipli. Non cancellare l'HTTP (il Worker potrebbe aver già salvato il messaggio). A riapertura senza richiesta in corso il reset resta normale. Nessun contratto API cambiato.

### `src/app/shared/contact-form/contact-form.component.ts`

Sostituire il solo metodo `reset` (altre modifiche nello stesso file al §5):

```ts
/** Ripristina lo stato iniziale se non è in corso un invio. */
reset(): void {
  if (this.submitting()) {
    return;
  }
  this.form.reset();
  this.fieldErrors.set({});
  this.statusCopyKey.set(null);
  this.sent.set(false);
  this.startedAt = Date.now();
}
```

### `src/app/layout/contact-dialog/contact-dialog.component.ts`

Solo commento aggiornato in effect apertura:

```ts
// Ripristina il form all'apertura, salvo invii ancora in corso.
untracked(() => this.contactForm()?.reset());
```

### `src/app/shared/contact-form/contact-form.component.spec.ts`

Import aggiornato `import { Observable, of, Subject } from 'rxjs';`. Aggiunte al describe. **Versione finale corretta**: `await Promise.resolve()` dopo `response.complete()` in entrambi i test. Il primo tentativo falliva perché la continuation della Promise di `firstValueFrom()` non era ancora eseguita quando `whenStable()` verificava la stabilità del template. Non modificare il componente per risolvere tale failure di sincronizzazione.

```ts
it('mantiene lo stato del form durante un invio e impedisce invii multipli', async () => {
  const { fixture, root, submit, fill, submitForm, text } = await setup();
  const response = new Subject<ContactResult>();
  submit.mockReturnValue(response.asObservable());
  fillValid(fill);
  await submitForm();
  fixture.componentInstance.reset();
  await fixture.whenStable();
  expect(root.querySelector<HTMLInputElement>('#test-contact-name')!.value).toBe('Mario');
  expect(root.querySelector<HTMLButtonElement>('.contact-form__submit')!.disabled).toBe(true);
  await submitForm();
  expect(submit).toHaveBeenCalledTimes(1);
  response.next({ kind: 'success' });
  response.complete();
  await Promise.resolve();
  await fixture.whenStable();
  expect(text('.contact-form__success')).toBe('Grazie! Ho ricevuto il tuo messaggio e ti risponderò presto.');
  fixture.componentInstance.reset();
  await fixture.whenStable();
  expect(root.querySelector<HTMLInputElement>('#test-contact-name')!.value).toBe('');
  expect(root.querySelector('.contact-form__success')).toBeNull();
});

it('mantiene i dati e consente un nuovo invio dopo una richiesta fallita', async () => {
  const { fixture, root, submit, fill, submitForm, text } = await setup();
  const response = new Subject<ContactResult>();
  submit.mockReturnValue(response.asObservable());
  fillValid(fill);
  await submitForm();
  fixture.componentInstance.reset();
  response.next({ kind: 'error' });
  response.complete();
  await Promise.resolve();
  await fixture.whenStable();
  expect(root.querySelector<HTMLInputElement>('#test-contact-name')!.value).toBe('Mario');
  expect(root.querySelector<HTMLButtonElement>('.contact-form__submit')!.disabled).toBe(false);
  expect(text('.contact-form__status')).toBe('Qualcosa non ha funzionato. Riprova tra qualche minuto.');
  submit.mockReturnValue(of({ kind: 'success' }));
  await submitForm();
  expect(submit).toHaveBeenCalledTimes(2);
  expect(root.querySelector('.contact-form__success')).not.toBeNull();
});
```

## 4. TODO navigazione — Query parameters (chiuso)

Motivo: query e fragment non cambiano l'identità della pagina. `isCurrent` di Contatti li ignorava già; `RouterLinkActive` con `{ exact: true }` no. Non cambiare HTML o `isCurrent`.

### `src/app/layout/site-nav/site-nav.component.ts`

Aggiungere `IsActiveMatchOptions` agli import `@angular/router`, sostituire `exactMatch`:

```ts
// Identifica la pagina indipendentemente da parametri e frammenti.
protected readonly exactMatch: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'ignored',
  matrixParams: 'ignored',
  fragment: 'ignored',
};
```

Nota: `isCurrent` resta basato su split `[?#]`, non uniformato anche per matrix params; non è stato richiesto altro intervento.

### `src/app/layout/site-nav/site-nav.component.spec.ts` (modifiche)

```ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { SiteNavComponent } from './site-nav.component';

@Component({ template: '' })
class TestPageComponent {}
```

Sostituire `render` nel describe, mantenere i 3 test preesistenti:

```ts
async function render() {
  TestBed.configureTestingModule({
    imports: [SiteNavComponent],
    providers: [provideRouter([
      { path: 'home', component: TestPageComponent },
      { path: 'in-vendita', component: TestPageComponent },
      { path: 'contatti', component: TestPageComponent },
    ])],
  });
  const fixture = TestBed.createComponent(SiteNavComponent);
  await fixture.whenStable();
  return { fixture, root: fixture.nativeElement as HTMLElement, router: TestBed.inject(Router) };
}

it.each([
  '/in-vendita', '/in-vendita?filter=oil', '/in-vendita#artwork', '/in-vendita?filter=oil#artwork',
])('evidenzia la pagina corrente con URL %s', async (url) => {
  const { fixture, root, router } = await render();
  await router.navigateByUrl(url);
  await fixture.whenStable();
  const active = root.querySelectorAll('a[aria-current="page"]');
  expect(active.length).toBe(1);
  expect(active[0].getAttribute('href')).toBe('/in-vendita');
});

it('evidenzia Contatti anche con parametri e frammento', async () => {
  const { fixture, root, router } = await render();
  await router.navigateByUrl('/contatti?ref=home#form');
  await fixture.whenStable();
  const active = root.querySelectorAll('a[aria-current="page"]');
  expect(active.length).toBe(1);
  expect(active[0].getAttribute('href')).toBe('/contatti');
});

it('aggiorna la voce attiva dopo una navigazione', async () => {
  const { fixture, root, router } = await render();
  await router.navigateByUrl('/contatti');
  await fixture.whenStable();
  await router.navigateByUrl('/home?ref=contact');
  await fixture.whenStable();
  const active = root.querySelectorAll('a[aria-current="page"]');
  expect(active.length).toBe(1);
  expect(active[0].getAttribute('href')).toBe('/home');
});
```

## 5. TODO API Contatti — Validazione errori (chiuso)

Il cast precedente non verificava i valori a runtime; stesso schema del PurchaseRequestApiService già presente. Rifiutare intera risposta se malformed, array, vuota, campo sconosciuto o codice non ammesso per quel campo. Fallback kind error. Ulteriore correzione proposta e testata: `page` non è un controllo visibile, quindi mostrare errore generico se non valida (sia validazione locale che Worker); nessuna nuova chiave copy.

### `src/app/core/api/contact-api.service.ts` — sostituire `readFieldErrors`

```ts
/** Verifica i campi e i codici di errore restituiti dal Worker. */
function readFieldErrors(body: unknown): ContactFieldErrors | null {
  if (typeof body !== 'object' || body === null || !('errors' in body) ||
      typeof body.errors !== 'object' || body.errors === null || Array.isArray(body.errors)) {
    return null;
  }
  const errors: ContactFieldErrors = {};
  for (const [field, code] of Object.entries(body.errors)) {
    switch (field) {
      case 'name':
      case 'message':
        if (code !== 'required' && code !== 'too_long') return null;
        errors[field] = code;
        break;
      case 'email':
        if (code !== 'required' && code !== 'too_long' && code !== 'email_invalid') return null;
        errors.email = code;
        break;
      case 'page':
        if (code !== 'too_long') return null;
        errors.page = code;
        break;
      default:
        return null;
    }
  }
  return Object.keys(errors).length > 0 ? errors : null;
}
```

### `src/app/core/api/contact-api.service.spec.ts` — aggiunte

```ts
it.each([
  null, {}, { errors: null }, { errors: [] }, { errors: {} }, { errors: 'required' },
  { errors: { unknown: 'required' } }, { errors: { name: 'unknown' } },
  { errors: { name: 'email_invalid' } }, { errors: { email: 123 } },
  { errors: { message: null } }, { errors: { page: 'required' } },
  { errors: { email: 'email_invalid', name: 'unknown' } },
])('rifiuta una risposta di errore non valida: %j', async (body) => {
  const result = await submitAndReply((request) =>
    request.flush(body, { status: 400, statusText: 'Bad Request' }),
  );
  expect(result).toEqual({ kind: 'error' });
});

it('accetta più errori di campo validi nella stessa risposta', async () => {
  const errors = { name: 'required', email: 'email_invalid', message: 'too_long', page: 'too_long' };
  const result = await submitAndReply((request) =>
    request.flush({ ok: false, errors }, { status: 400, statusText: 'Bad Request' }),
  );
  expect(result).toEqual({ kind: 'invalid', errors });
});
```

### `src/app/shared/contact-form/contact-form.component.ts` — ulteriori due modifiche

Nel metodo `submit`, blocco `if (!valid)`:

```ts
if (!valid) {
  this.fieldErrors.set(pickErrors(errors));
  if (errors.page) {
    this.statusCopyKey.set('contact.error');
  }
  return;
}
```

In `applyResult`, ramo `invalid`:

```ts
case 'invalid':
  this.fieldErrors.set(result.errors);
  if (result.errors.page) {
    this.statusCopyKey.set('contact.error');
  }
  break;
```

### `src/app/shared/contact-form/contact-form.component.spec.ts` — aggiunta finale

```ts
it('mostra un errore generico se il Worker rifiuta il campo page', async () => {
  const { fill, submitForm, text } = await setup({ kind: 'invalid', errors: { page: 'too_long' } });
  fillValid(fill);
  await submitForm();
  expect(text('.contact-form__status')).toBe('Qualcosa non ha funzionato. Riprova tra qualche minuto.');
});
```

## 6. Geometria pura — dimensioni, cover, parete

### 6.1 `src/app/lib/artwork-details.ts` (aggiunta)

Import aggiornato `import { Artwork, ArtworkDimensions, ArtworkShape } from '../data/artwork.model';`. Conservare gli altri formatter e `metadataLine` del dump precedente.

D105, da `src/lib/quadro-dettagli.mjs`: la foto determina forma e orientamento, lato dichiarato maggiore determina scala; tondo con diametro dichiarato; fallback 60 cm. `w/h` mantenuti per compatibilità con moduli geometrici. Non migrare `checkProporzioni()` qui: usata per gli upload, non per la scena. `sizeCm` e `visibleOnWall` originali non duplicati (`displayedSize` e `ArtworkService`).

```ts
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
      : width > 0 ? width : height > 0 ? height : DEFAULT_ARTWORK_SIZE_CM;
    return { w: diameter, h: diameter };
  }
  const longSide = hasDimensions ? Math.max(width, height) : DEFAULT_ARTWORK_SIZE_CM;
  const ratio = aspect > 0 ? aspect : 1;
  return ratio >= 1 ? { w: longSide, h: longSide / ratio } : { w: longSide * ratio, h: longSide };
}
```

### `src/app/lib/artwork-details.spec.ts` (aggiunta)

Import aggiungere `displayedSize` a `formatPrice, formatDimension, metadataLine`. Mantenere i test precedenti.

```ts
describe('displayedSize', () => {
  const artworks = [
    ['battito', 15, 20, 1080, 807],
    ['cagnolino', 20, 15, 1440, 1920],
    ['quiete', 70, 60, 1671, 1970],
    ['maiko', 70, 60, 1730, 2018],
    ['neve', 40, 50, 2048, 1656],
    ['musa', 80, 60, 1440, 974],
    ['danzatrici', 100, 80, 1440, 1003],
    ['parigi', 32, 38, 1637, 2048],
    ['strada', 50, 70, 1612, 2015],
  ] as const;
  it.each(artworks)('mantiene proporzioni, orientamento e scala: %s', (_, width, height, imageWidth, imageHeight) => {
    const aspect = imageWidth / imageHeight;
    const size = displayedSize({ width, height }, aspect);
    expect(size.w / size.h).toBeCloseTo(aspect, 9);
    expect(Math.max(size.w, size.h)).toBeCloseTo(Math.max(width, height), 9);
    expect(size.w >= size.h).toBe(imageWidth >= imageHeight);
  });
  it('utilizza il diametro dichiarato per un quadro tondo', () => {
    expect(displayedSize({ width: 50, height: 50 }, 1, 'round')).toEqual({ w: 50, h: 50 });
  });
  it('utilizza la dimensione maggiore per un quadro tondo', () => {
    expect(displayedSize({ width: 40, height: 50 }, 1.3, 'round')).toEqual({ w: 50, h: 50 });
  });
  it('gestisce un quadro tondo con la sola larghezza', () => {
    expect(displayedSize({ width: 50 }, 1, 'round')).toEqual({ w: 50, h: 50 });
  });
  it('gestisce un quadro tondo con la sola altezza', () => {
    expect(displayedSize({ height: 50 }, 1, 'round')).toEqual({ w: 50, h: 50 });
  });
  it('utilizza un diametro di 60 cm in assenza di dimensioni', () => {
    expect(displayedSize(null, 1.3, 'round')).toEqual({ w: 60, h: 60 });
  });
  it('gestisce un quadro orizzontale senza dimensioni', () => {
    expect(displayedSize(null, 2)).toEqual({ w: 60, h: 30 });
  });
  it('gestisce un quadro verticale senza dimensioni', () => {
    expect(displayedSize(null, 0.5)).toEqual({ w: 30, h: 60 });
  });
  it('mantiene quadrata una fotografia quadrata', () => {
    expect(displayedSize({ width: 40, height: 30 }, 1)).toEqual({ w: 40, h: 40 });
  });
  it('gestisce proporzioni non valide', () => {
    expect(displayedSize(null, 0)).toEqual({ w: 60, h: 60 });
  });
  it('mantiene le dimensioni quando coincidono con le proporzioni', () => {
    expect(displayedSize({ width: 24, height: 30 }, 0.8)).toEqual({ w: 24, h: 30 });
  });
});
```

### 6.2 `src/app/lib/draw-cover.ts` (nuovo, integrale)

Da `src/lib/draw-cover.mjs`: simulare object-fit cover e object-position con arrotondamento pixel CSS come Chromium; riutilizzo nella futura Home canvas e parete. `naturalWidth` può essere density-corrected da srcset; recuperare descrittore `w` del candidato corrente in img e picture; ricostruire altezza dal master. Nessuna dipendenza aggiuntiva.

```ts
export interface ImageSize {
  readonly width: number;
  readonly height: number;
}
export interface CoverPlacement extends ImageSize {
  readonly x: number;
  readonly y: number;
}

// Riproduce object-fit: cover e object-position in pixel CSS.
export function computeCoverPlacement(
  imageWidth: number, imageHeight: number, boxWidth: number, boxHeight: number,
  focalXPercent = 50, focalYPercent = 50,
): CoverPlacement {
  const scale = Math.max(boxWidth / imageWidth, boxHeight / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  // Riproduce l'arrotondamento del browser ed elimina lo zero negativo.
  const snap = (value: number): number => Math.round(value) || 0;
  return {
    x: snap((boxWidth - width) * (focalXPercent / 100)),
    y: snap((boxHeight - height) * (focalYPercent / 100)),
    width: snap(width), height: snap(height),
  };
}

// Associa gli URL dei candidati srcset ai rispettivi descrittori di larghezza.
export function parseSrcsetWidths(srcset: string | null | undefined, baseUrl: string): Map<string, number> {
  const widths = new Map<string, number>();
  for (const entry of (srcset ?? '').split(',')) {
    const [url, descriptor] = entry.trim().split(/\s+/);
    const match = /^(\d+)w$/.exec(descriptor ?? '');
    if (url && match) widths.set(new URL(url, baseUrl).href, Number(match[1]));
  }
  return widths;
}

// Individua la larghezza effettiva del file decodificato dal browser.
export function decodedWidth(image: HTMLImageElement): number {
  const naturalWidth = image.naturalWidth || image.width;
  const current = image.currentSrc;
  if (!current) return naturalWidth;
  const candidates: (string | null)[] = [image.srcset];
  const picture = image.parentElement;
  if (picture?.tagName === 'PICTURE') {
    for (const source of picture.querySelectorAll('source')) {
      candidates.push(source.getAttribute('srcset'));
    }
  }
  const currentUrl = new URL(current, current).href;
  for (const srcset of candidates) {
    const width = parseSrcsetWidths(srcset, current).get(currentUrl);
    if (width) return width;
  }
  return naturalWidth;
}

// Ricostruisce le dimensioni effettive usando le proporzioni della sorgente.
export function resolveSourceSize(image: HTMLImageElement, masterSize?: ImageSize): ImageSize {
  const width = decodedWidth(image);
  const naturalWidth = image.naturalWidth || image.width;
  const naturalHeight = image.naturalHeight || image.height;
  const aspect = masterSize ? masterSize.height / masterSize.width : naturalHeight / naturalWidth;
  return { width, height: Math.round(width * aspect) };
}

// Disegna l'immagine sul canvas mantenendo il posizionamento CSS.
export function drawImageCover(
  ctx: Pick<CanvasRenderingContext2D, 'drawImage'>,
  image: HTMLImageElement, boxWidth: number, boxHeight: number, unit: number,
  focalXPercent = 50, focalYPercent = 50, masterSize?: ImageSize,
): void {
  const size = resolveSourceSize(image, masterSize);
  const place = computeCoverPlacement(size.width, size.height, boxWidth, boxHeight, focalXPercent, focalYPercent);
  ctx.drawImage(image, place.x * unit, place.y * unit, place.width * unit, place.height * unit);
}
```

### `src/app/lib/draw-cover.spec.ts` (nuovo, integrale)

```ts
import { describe, expect, it, vi } from 'vitest';
import { computeCoverPlacement, decodedWidth, drawImageCover, parseSrcsetWidths, resolveSourceSize } from './draw-cover';

const FOCAL = { x: 47, y: 42 };
const MASTER = { width: 5504, height: 3072 };
const EXTERIOR_SRCSET = [480, 768, 1024, 1440, 1920, 2560, 3840]
  .map((width) => `/_astro/esterno.${width}.avif ${width}w`).join(', ');
const CANDIDATES = [
  { label: '480 px, viewport 360 px, DPR 1', file: 480, naturalWidth: 360, naturalHeight: 201, height: 268 },
  { label: '768 px, viewport 360 px, DPR 2', file: 768, naturalWidth: 359, naturalHeight: 201, height: 429 },
  { label: '1440 px, viewport 1440 px, DPR 1', file: 1440, naturalWidth: 1440, naturalHeight: 804, height: 804 },
  { label: '3840 px, viewport 1440 px, DPR 2', file: 3840, naturalWidth: 1440, naturalHeight: 803, height: 2143 },
] as const;
type Candidate = (typeof CANDIDATES)[number];

// Simula le proprietà di un'immagine già decodificata.
function createImage(currentSrc: string, naturalWidth: number, naturalHeight: number, srcset = ''): HTMLImageElement {
  const image = document.createElement('img');
  Object.defineProperties(image, {
    currentSrc: { value: currentSrc },
    naturalWidth: { value: naturalWidth },
    naturalHeight: { value: naturalHeight },
  });
  image.srcset = srcset;
  return image;
}
function createCandidateImage(candidate: Candidate, inPicture = false): HTMLImageElement {
  const image = createImage(`https://site.test/_astro/esterno.${candidate.file}.avif`, candidate.naturalWidth, candidate.naturalHeight, inPicture ? '' : EXTERIOR_SRCSET);
  if (inPicture) {
    const picture = document.createElement('picture');
    const otherSource = document.createElement('source');
    otherSource.srcset = '/img/other.webp 900w';
    const source = document.createElement('source');
    source.srcset = EXTERIOR_SRCSET;
    picture.append(otherSource, source, image);
  }
  return image;
}

describe('computeCoverPlacement', () => {
  it('ritaglia lateralmente rispettando il punto focale', () => {
    expect(computeCoverPlacement(2000, 1000, 400, 400, 0, 50)).toEqual({ x: 0, y: 0, width: 800, height: 400 });
    expect(computeCoverPlacement(2000, 1000, 400, 400, 100, 50).x).toBe(-400);
    expect(computeCoverPlacement(2000, 1000, 400, 400, 50, 50).x).toBe(-200);
  });
  it('non ritaglia immagini con le stesse proporzioni del contenitore', () => {
    expect(computeCoverPlacement(400, 400, 200, 200)).toEqual({ x: 0, y: 0, width: 200, height: 200 });
  });
  it('copre sempre l’intero contenitore', () => {
    const images = [[768, 429], [1440, 804], [3840, 2143], [2000, 1117]];
    const boxes = [[360, 644], [1440, 744], [3440, 1265], [768, 900]];
    for (const [iw, ih] of images) {
      for (const [bw, bh] of boxes) {
        const place = computeCoverPlacement(iw, ih, bw, bh, FOCAL.x, FOCAL.y);
        expect(place.x).toBeLessThanOrEqual(0);
        expect(place.y).toBeLessThanOrEqual(0);
        expect(place.x + place.width).toBeGreaterThanOrEqual(bw);
        expect(place.y + place.height).toBeGreaterThanOrEqual(bh);
      }
    }
  });
  // Rettangoli misurati in Chromium nel progetto originale.
  it('riproduce il posizionamento a 360 px con DPR 2', () => {
    expect(computeCoverPlacement(768, 429, 360, 644, FOCAL.x, FOCAL.y)).toEqual({ x: -373, y: 0, width: 1153, height: 644 });
  });
  it('riproduce il posizionamento a 1440 px con DPR 1', () => {
    expect(computeCoverPlacement(1440, 804, 1440, 744, FOCAL.x, FOCAL.y)).toEqual({ x: 0, y: -25, width: 1440, height: 804 });
  });
  it('riproduce il posizionamento a 1440 px con DPR 2', () => {
    expect(computeCoverPlacement(3840, 2143, 1440, 744, FOCAL.x, FOCAL.y)).toEqual({ x: 0, y: -25, width: 1440, height: 804 });
  });
});

describe('Responsive image size', () => {
  for (const candidate of CANDIDATES) {
    it.each([false, true])(`${candidate.label}: dimensioni effettive, picture=%s`, (inPicture) => {
      const image = createCandidateImage(candidate, inPicture);
      expect(decodedWidth(image)).toBe(candidate.file);
      expect(resolveSourceSize(image, MASTER)).toEqual({ width: candidate.file, height: candidate.height });
    });
  }
  it('distingue le dimensioni decodificate da quelle della sorgente', () => {
    const image = createCandidateImage(CANDIDATES[1]);
    expect(resolveSourceSize(image, MASTER).width).not.toBe(MASTER.width);
  });
  it('distingue naturalWidth dalla larghezza effettiva con DPR 2', () => {
    const image = createCandidateImage(CANDIDATES[1]);
    expect(image.naturalWidth).toBe(359);
    expect(decodedWidth(image)).toBe(768);
  });
  it('mantiene la larghezza naturale senza descrittori di larghezza', () => {
    const sketch = createImage('https://site.test/img/reveal/sketch-2000.webp', 2000, 1117);
    expect(decodedWidth(sketch)).toBe(2000);
    const image = createImage('https://site.test/img/reveal/sketch-900.webp', 900, 503);
    const picture = document.createElement('picture');
    const source = document.createElement('source');
    source.srcset = '/img/reveal/sketch-900.webp';
    picture.append(source, image);
    expect(decodedWidth(image)).toBe(900);
  });
  it('utilizza le proporzioni naturali in assenza della sorgente', () => {
    const image = createImage('', 900, 500);
    expect(resolveSourceSize(image)).toEqual({ width: 900, height: 500 });
  });
});

describe('drawImageCover', () => {
  it.each(CANDIDATES)('$label: mantiene il posizionamento indipendentemente dal file', (candidate) => {
    const image = createCandidateImage(candidate, true);
    const drawImage = vi.fn();
    drawImageCover({ drawImage }, image, 360, 644, 2, FOCAL.x, FOCAL.y, MASTER);
    expect(drawImage).toHaveBeenCalledTimes(1);
    const call = drawImage.mock.calls[0];
    const [source, x, y, width, height] = call;
    expect(call).toHaveLength(5);
    expect(source).toBe(image);
    expect(x).toBeLessThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(0);
    expect(x + width).toBeGreaterThanOrEqual(720);
    expect(y + height).toBeGreaterThanOrEqual(1288);
    expect(Math.abs(x + 746)).toBeLessThanOrEqual(4);
    expect(Math.abs(width - 2306)).toBeLessThanOrEqual(6);
    expect(height).toBe(1288);
  });
});

describe('parseSrcsetWidths', () => {
  it('legge i descrittori di larghezza ignorando gli altri candidati', () => {
    const widths = parseSrcsetWidths('/a.avif 480w, /b.avif 2x, /c.avif', 'https://site.test/');
    expect([...widths.entries()]).toEqual([['https://site.test/a.avif', 480]]);
  });
});
```

### 6.3 `src/app/lib/white-wall-geometry.ts` (nuovo, integrale)

Da `muro-bianco.mjs`: math pura, in cm e pixel, una sola fonte di verità per future animazioni. Nessun GSAP/DOM qui. `frontalForbiddenBands` senza `yOf` inutilizzato. `validateMuroScena` separata in §8.

```ts
import { computeCoverPlacement, CoverPlacement, ImageSize } from './draw-cover';

export interface Point { readonly x: number; readonly y: number; }
export interface Size { readonly w: number; readonly h: number; }
export interface SceneViewport { readonly W: number; readonly H: number; }
export interface ZoomState extends Point { readonly scale: number; }
export interface WallItem { readonly wCm: number; readonly labelPx: number; }
export interface WallOrientation {
  readonly image: ImageSize;
  readonly focus: readonly [number, number];
  readonly band: { readonly beamBottom: number; readonly skirtingTop: number; };
}
export interface CoverBand { readonly beamBottomY: number; readonly skirtingTopY: number; readonly place: CoverPlacement | null; }
export interface EyeMap { readonly eyeY: number; readonly yOf: (heightCm: number) => number; readonly hOf: (y: number) => number; }
export interface CameraPosition { readonly cx: number; readonly cy: number; }
export interface CameraTarget extends CameraPosition { readonly s0: number; }
export interface CameraState extends CameraPosition { readonly s: number; }
export interface ZoomHintState {
  readonly seen: boolean;
  readonly alreadyZoomed: boolean;
  readonly idleMs: number;
  readonly offered: boolean;
  readonly visible: boolean;
}
export interface VerticalBounds { readonly top: number; readonly bottom: number; }
export type HeightBand = readonly [number, number];
export const ZOOM_HINT_DELAY_MS = 7000;
export const ZOOM_HINT_DURATION_MS = 8000;
const MAX_ZOOM_SCALE = 8;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
function lerp(from: number, to: number, progress: number): number {
  return from + (to - from) * progress;
}

// Zoom e navigazione
/** Limita lo spostamento del quadro evitando spazi vuoti ai bordi. */
export function clampPan(pan: Point, scale: number, fitted: Size, viewport: Size): Point {
  const limit = (size: number, view: number): number => Math.max(0, (size * scale - view) / 2);
  const lx = limit(fitted.w, viewport.w);
  const ly = limit(fitted.h, viewport.h);
  return { x: clamp(pan.x, -lx, lx) + 0, y: clamp(pan.y, -ly, ly) + 0 };
}
/** Limita lo zoom alla risoluzione effettiva della fotografia. */
export function maxScale(originalWidthPx: number, fittedWidthPx: number, devicePixelRatio = 1, maxDpr = 2): number {
  if (!(originalWidthPx > 0) || !(fittedWidthPx > 0)) return 1;
  const dpr = Math.min(devicePixelRatio > 0 ? devicePixelRatio : 1, maxDpr > 0 ? maxDpr : 2);
  return Math.min(MAX_ZOOM_SCALE, originalWidthPx / (fittedWidthPx * dpr));
}
/** Verifica se la risoluzione consente uno zoom significativo. */
export function isZoomOffered(max: number, minimum = 1.5): boolean {
  return max >= minimum;
}
/** Mostra il suggerimento una sola volta, dopo una sosta sul quadro. */
export function shouldShowZoomHint(state: ZoomHintState): boolean {
  return !state.seen && !state.alreadyZoomed && state.offered && state.visible && state.idleMs >= ZOOM_HINT_DELAY_MS;
}
/** Mantiene fermo il punto sotto il puntatore durante lo zoom. */
export function zoomAround(state: ZoomState, point: Point, scale: number): ZoomState {
  const ratio = scale / state.scale;
  return { scale, x: point.x - (point.x - state.x) * ratio, y: point.y - (point.y - state.y) * ratio };
}
/** Limita la navigazione agli estremi della parete. */
export function nextIndex(current: number, delta: number, count: number): number {
  if (count <= 0) return 0;
  return clamp(current + delta, 0, count - 1);
}

// Geometria della parete
/** Calcola il fattore di conversione da centimetri a pixel. */
export function wallScale(view: SceneViewport, maxCm: Size, fill: Size): number {
  if (!(maxCm.h > 0) || !(maxCm.w > 0)) return 1;
  return Math.min((fill.h * view.H) / maxCm.h, (fill.w * view.W) / maxCm.w);
}
/** Posiziona i quadri lasciando quelli adiacenti fuori dall'inquadratura. */
export function wallPositions(items: readonly WallItem[], view: SceneViewport, k: number, marginPx: number): number[] {
  const positions: number[] = [];
  let x = 0;
  for (let i = 0; i < items.length; i++) {
    positions.push(x);
    const next = items[i + 1];
    if (!next) break;
    const current = items[i];
    const wide = Math.max(current.wCm * k, next.wCm * k, current.labelPx, next.labelPx);
    x += (view.W / 2 + wide / 2 + marginPx) / k;
  }
  return positions;
}
/** Individua i limiti verticali della parete rispetto allo sfondo. */
export function coverBand(orientation: WallOrientation | null, view: SceneViewport): CoverBand {
  if (!orientation) return { beamBottomY: 0, skirtingTopY: 0.88 * view.H, place: null };
  const place = computeCoverPlacement(orientation.image.width, orientation.image.height, view.W, view.H, orientation.focus[0], orientation.focus[1]);
  return { beamBottomY: place.y + orientation.band.beamBottom * place.height, skirtingTopY: place.y + orientation.band.skirtingTop * place.height, place };
}
/** Converte le altezze reali della parete in coordinate verticali. */
export function eyeMap(eyeLine: number, view: SceneViewport, k: number, eyeHeightCm: number): EyeMap {
  const eyeY = eyeLine * view.H;
  return { eyeY, yOf: (heightCm) => eyeY - (heightCm - eyeHeightCm) * k, hOf: (y) => eyeHeightCm - (y - eyeY) / k };
}
/** Sposta lo sfondo mantenendo la copertura della scena. */
export function stripShift(cameraCm: number, k: number, copyWidthPx: number): number {
  return clamp(-cameraCm * k, -copyWidthPx, copyWidthPx);
}

// Movimento della camera
/** Interpola posizione e scala della camera durante lo zoom. */
export function zoomCamera(progress: number, rest: CameraPosition, target: CameraTarget): CameraState {
  return { cx: lerp(rest.cx, target.cx, progress), cy: lerp(rest.cy, target.cy, progress), s: target.s0 ** progress };
}
/** Compone la trasformazione CSS della camera. */
export function cameraCss({ cx, cy, s }: CameraState, px: number, py: number): string {
  return `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px) ` + `scale(${s.toFixed(5)}) ` + `translate(${(-px).toFixed(2)}px, ${(-py).toFixed(2)}px)`;
}
/** Dimensiona il quadro all'interno dell'inquadratura disponibile. */
export function fitSize(aspect: number, view: SceneViewport, margin: Size): Size {
  const ratio = aspect > 0 ? aspect : 1;
  let w = view.W * margin.w;
  let h = w / ratio;
  if (h > view.H * margin.h) { h = view.H * margin.h; w = h * ratio; }
  return { w, h };
}

// Zone interdette agli animali
/** Calcola e unisce le fasce di altezza occupate dai controlli della scena. */
export function frontalForbiddenBands(
  rects: readonly (VerticalBounds | null)[], hOf: EyeMap['hOf'], radiusCm: number,
  k: number, band: HeightBand | null, marginPx: number,
): HeightBand[] {
  const reach = radiusCm * k + marginPx;
  const bands = rects.filter((rect): rect is VerticalBounds => rect !== null)
    .map((rect): [number, number] => [hOf(rect.bottom + reach), hOf(rect.top - reach)])
    .sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const [a, b] of bands) {
    const last = merged[merged.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else merged.push([a, b]);
  }
  if (!band) return merged;
  return merged.map(([a, b]): HeightBand => [Math.max(a, band[0]), Math.min(b, band[1])]).filter(([a, b]) => a <= b);
}
```

### `src/app/lib/white-wall-geometry.spec.ts` (nuovo, integrale)

```ts
import { describe, expect, it } from 'vitest';
import {
  cameraCss, clampPan, coverBand, eyeMap, fitSize, frontalForbiddenBands,
  isZoomOffered, maxScale, nextIndex, shouldShowZoomHint, stripShift, wallPositions,
  wallScale, zoomAround, zoomCamera, ZOOM_HINT_DELAY_MS, ZOOM_HINT_DURATION_MS,
  WallOrientation, ZoomHintState,
} from './white-wall-geometry';

describe('clampPan', () => {
  const fitted = { w: 400, h: 300 };
  const viewport = { w: 800, h: 600 };
  it('mantiene centrato il quadro a scala 1', () => {
    expect(clampPan({ x: 90, y: -50 }, 1, fitted, viewport)).toEqual({ x: 0, y: 0 });
  });
  it('limita lo spostamento ai bordi del quadro', () => {
    expect(clampPan({ x: 999, y: -999 }, 4, fitted, viewport)).toEqual({ x: 400, y: -300 });
    expect(clampPan({ x: 120, y: 80 }, 4, fitted, viewport)).toEqual({ x: 120, y: 80 });
  });
  it('mantiene centrato un asse che non riempie la scena', () => {
    expect(clampPan({ x: 500, y: 500 }, 2.5, fitted, viewport)).toEqual({ x: 100, y: 75 });
    expect(clampPan({ x: 50, y: 20 }, 1.5, fitted, { w: 1000, h: 200 })).toEqual({ x: 0, y: 20 });
  });
});

describe('maxScale', () => {
  it('rispetta la risoluzione, il DPR e il limite massimo di zoom', () => {
    expect(maxScale(2048, 400, 1)).toBe(5.12);
    expect(maxScale(2048, 400, 2)).toBe(2.56);
    expect(maxScale(2048, 400, 3)).toBe(2.56);
    expect(maxScale(960, 330, 3)).toBeLessThan(1.5);
    expect(maxScale(960, 330, 3)).toBeCloseTo(1.45, 2);
    expect(maxScale(2048, 400, 3, 3)).toBe(2048 / 1200);
    expect(maxScale(6000, 1000, 1)).toBe(6);
    expect(maxScale(6000, 500, 1)).toBe(8);
    expect(maxScale(1500, 1000, 1)).toBe(1.5);
    expect(maxScale(800, 1000, 1)).toBeLessThan(1);
    expect(maxScale(0, 800, 1)).toBe(1);
    expect(maxScale(4000, 800, 0)).toBe(5);
  });
});

describe('isZoomOffered', () => {
  it('offre lo zoom soltanto al raggiungimento della soglia', () => {
    expect(isZoomOffered(1.5, 1.5)).toBe(true);
    expect(isZoomOffered(1.49, 1.5)).toBe(false);
    expect(isZoomOffered(5.12)).toBe(true);
  });
});

describe('shouldShowZoomHint', () => {
  it('mostra il suggerimento una sola volta nelle condizioni previste', () => {
    const state: ZoomHintState = { seen: false, alreadyZoomed: false, idleMs: ZOOM_HINT_DELAY_MS, offered: true, visible: true };
    expect(shouldShowZoomHint(state)).toBe(true);
    expect(shouldShowZoomHint({ ...state, idleMs: ZOOM_HINT_DELAY_MS - 1 })).toBe(false);
    expect(shouldShowZoomHint({ ...state, seen: true })).toBe(false);
    expect(shouldShowZoomHint({ ...state, alreadyZoomed: true })).toBe(false);
    expect(shouldShowZoomHint({ ...state, offered: false })).toBe(false);
    expect(shouldShowZoomHint({ ...state, visible: false })).toBe(false);
    expect(ZOOM_HINT_DELAY_MS).toBe(7000);
    expect(ZOOM_HINT_DURATION_MS).toBe(8000);
  });
});

describe('zoomAround', () => {
  it('mantiene fermo il punto sotto il puntatore', () => {
    const state = { scale: 1, x: 0, y: 0 };
    const point = { x: 100, y: -50 };
    const next = zoomAround(state, point, 3);
    expect(next).toEqual({ scale: 3, x: -200, y: 100 });
    expect([(point.x - next.x) / next.scale, (point.y - next.y) / next.scale]).toEqual([
      (point.x - state.x) / state.scale, (point.y - state.y) / state.scale,
    ]);
  });
  it('mantiene il punto anche in presenza di uno spostamento precedente', () => {
    expect(zoomAround({ scale: 2, x: 40, y: 0 }, { x: 0, y: 0 }, 4)).toEqual({ scale: 4, x: 80, y: 0 });
    const state = { scale: 2, x: -60, y: 30 };
    const point = { x: 200, y: 100 };
    const next = zoomAround(state, point, 5);
    expect((point.x - next.x) / next.scale).toBeCloseTo((point.x - state.x) / state.scale, 9);
    expect((point.y - next.y) / next.scale).toBeCloseTo((point.y - state.y) / state.scale, 9);
  });
});

describe('nextIndex', () => {
  it('mantiene la navigazione entro gli estremi della parete', () => {
    expect(nextIndex(0, -1, 8)).toBe(0);
    expect(nextIndex(0, 1, 8)).toBe(1);
    expect(nextIndex(7, 1, 8)).toBe(7);
    expect(nextIndex(3, -1, 8)).toBe(2);
    expect(nextIndex(2, 1, 0)).toBe(0);
  });
});

describe('wallScale', () => {
  it('dimensiona la parete in base al vincolo più restrittivo', () => {
    const fill = { h: 0.52, w: 0.72 };
    expect(wallScale({ W: 1440, H: 900 }, { w: 100, h: 70 }, fill)).toBeCloseTo((0.52 * 900) / 70, 9);
    expect(wallScale({ W: 390, H: 844 }, { w: 100, h: 70 }, fill)).toBeCloseTo((0.72 * 390) / 100, 9);
    expect(wallScale({ W: 390, H: 844 }, { w: 0, h: 0 }, fill)).toBe(1);
  });
});

describe('wallPositions', () => {
  const sizes = [
    { wCm: 24, hCm: 30, labelPx: 240 }, { wCm: 100, hCm: 70, labelPx: 240 },
    { wCm: 50, hCm: 50, labelPx: 300 }, { wCm: 30, hCm: 90, labelPx: 240 },
    { wCm: 60, hCm: 40, labelPx: 240 },
  ];
  it('posiziona il primo quadro a zero e gli altri in ordine crescente', () => {
    const positions = wallPositions(sizes, { W: 1440, H: 900 }, 6.686, 32);
    expect(positions[0]).toBe(0);
    expect(positions).toHaveLength(sizes.length);
    for (let i = 1; i < positions.length; i++) expect(positions[i]).toBeGreaterThan(positions[i - 1]);
    expect(wallPositions([], { W: 1, H: 1 }, 1, 0)).toEqual([]);
    expect(wallPositions([sizes[0]], { W: 1, H: 1 }, 1, 0)).toEqual([0]);
  });
  it('mantiene tutti gli altri quadri fuori dalla scena a riposo', () => {
    const viewports = [{ W: 1440, H: 900 }, { W: 390, H: 844 }, { W: 360, H: 640 }, { W: 3440, H: 1440 }];
    const maxCm = { w: Math.max(...sizes.map((size) => size.wCm)), h: Math.max(...sizes.map((size) => size.hCm)) };
    for (const view of viewports) {
      const k = wallScale(view, maxCm, { h: 0.52, w: 0.72 });
      const items = sizes.map((size) => ({ wCm: size.wCm, labelPx: Math.max(size.labelPx, size.wCm * k) }));
      const positions = wallPositions(items, view, k, 32);
      for (let at = 0; at < items.length; at++) {
        for (let j = 0; j < items.length; j++) {
          if (j === at) continue;
          const center = view.W / 2 + (positions[j] - positions[at]) * k;
          const half = Math.max(items[j].wCm * k, items[j].labelPx) / 2;
          const outside = center + half <= 0 || center - half >= view.W;
          expect(outside).toBe(true);
        }
      }
    }
  });
});

describe('coverBand', () => {
  // Parametri dello sfondo orizzontale originale.
  const orientation: WallOrientation = {
    image: { width: 5504, height: 3072 }, focus: [50, 50], band: { beamBottom: 0.0703, skirtingTop: 0.9222 },
  };
  it('mantiene i limiti della parete allineati allo sfondo', () => {
    const same = coverBand(orientation, { W: 1600, H: 900 });
    expect(Math.abs(same.beamBottomY - 0.0703 * 900)).toBeLessThan(1.5);
    expect(Math.abs(same.skirtingTopY - 0.9222 * 900)).toBeLessThan(1.5);
    const tall = coverBand(orientation, { W: 500, H: 900 });
    expect(Math.abs(tall.beamBottomY - 0.0703 * 900)).toBeLessThan(1.5);
    const wide = coverBand(orientation, { W: 2400, H: 900 });
    expect(wide.beamBottomY).toBeLessThan(0.0703 * 900);
    expect(coverBand(null, { W: 100, H: 200 })).toEqual({ beamBottomY: 0, skirtingTopY: 176, place: null });
  });
});

describe('eyeMap', () => {
  it('converte le altezze in coordinate verticali e viceversa', () => {
    const { eyeY, yOf, hOf } = eyeMap(0.42, { W: 1440, H: 900 }, 6, 155);
    expect(eyeY).toBe(378);
    expect(yOf(155)).toBe(378);
    expect(yOf(165)).toBe(318);
    expect(yOf(145)).toBe(438);
    for (const height of [90, 155, 201.5]) expect(hOf(yOf(height))).toBeCloseTo(height, 9);
  });
});

describe('stripShift', () => {
  it('sposta lo sfondo in direzione opposta alla camera', () => {
    expect(stripShift(100, 6, 1500)).toBe(-600);
    expect(stripShift(-100, 6, 1500)).toBe(600);
    expect(stripShift(1000, 6, 1500)).toBe(-1500);
    expect(stripShift(-1000, 6, 1500)).toBe(1500);
    expect(Math.abs(stripShift(0, 6, 1500))).toBe(0);
  });
});

describe('zoomCamera', () => {
  it('interpola la camera con una progressione geometrica della scala', () => {
    const rest = { cx: 720, cy: 378 };
    const target = { cx: 720, cy: 450, s0: 4 };
    const start = zoomCamera(0, rest, target);
    expect(start).toEqual({ cx: 720, cy: 378, s: 1 });
    expect(cameraCss(start, rest.cx, rest.cy)).toBe('translate(720.00px, 378.00px) scale(1.00000) translate(-720.00px, -378.00px)');
    expect(zoomCamera(1, rest, target)).toEqual({ cx: 720, cy: 450, s: 4 });
    const half = zoomCamera(0.5, rest, target);
    expect(half.s).toBe(2);
    expect(half.cy).toBe(414);
    const from = { cx: 700, cy: 460, s0: 9 };
    expect(zoomCamera(0, rest, from)).toEqual({ cx: 720, cy: 378, s: 1 });
    expect(zoomCamera(1, rest, from).s).toBe(9);
  });
});

describe('fitSize', () => {
  it('dimensiona il quadro rispettando i margini della scena', () => {
    const margin = { w: 0.96, h: 0.92 };
    const view = { W: 1000, H: 800 };
    expect(fitSize(2, view, margin)).toEqual({ w: 960, h: 480 });
    const tall = fitSize(0.5, view, margin);
    expect(tall.h).toBeCloseTo(736, 9);
    expect(tall.w).toBeCloseTo(368, 9);
    expect(fitSize(0, { W: 100, H: 100 }, { w: 1, h: 1 })).toEqual({ w: 100, h: 100 });
  });
});

describe('frontalForbiddenBands', () => {
  it('calcola, unisce e limita le fasce interdette ai gechi', () => {
    const k = 6;
    const radius = 10;
    const margin = 12;
    const { yOf, hOf } = eyeMap(0.42, { W: 1440, H: 900 }, k, 155);
    const arrow = { top: 378 - 24, bottom: 378 + 24 };
    const bands = frontalForbiddenBands([arrow, arrow], hOf, radius, k, null, margin);
    expect(bands).toHaveLength(1);
    const reach = radius * k + margin;
    expect(bands[0][1]).toBeCloseTo(hOf(378 - 24 - reach), 9);
    expect(bands[0][0]).toBeCloseTo(hOf(378 + 24 + reach), 9);
    const hits = (height: number): boolean => yOf(height) + reach > arrow.top && yOf(height) - reach < arrow.bottom;
    for (let height = 60; height <= 260; height += 0.5) {
      const inside = bands.some(([a, b]) => height >= a && height <= b);
      if (Math.abs(height - bands[0][0]) > 0.01 && Math.abs(height - bands[0][1]) > 0.01) {
        expect(inside).toBe(hits(height));
      }
    }
    const title = { top: 20, bottom: 50 };
    const separated = frontalForbiddenBands([title, arrow, null], hOf, radius, k, null, margin);
    expect(separated).toHaveLength(2);
    expect(separated[0][0]).toBeLessThan(separated[0][1]);
    expect(separated[0][1]).toBeLessThan(separated[1][0]);
    const merged = frontalForbiddenBands([arrow, { top: 300, bottom: 420 }], hOf, radius, k, null, margin);
    expect(merged).toHaveLength(1);
    const clipped = frontalForbiddenBands([title, arrow], hOf, radius, k, [110, 195], margin);
    expect(clipped).toHaveLength(1);
    expect(clipped.every(([a, b]) => a >= 110 && b <= 195)).toBe(true);
  });
});
```

## 7. Configurazioni condivise (ADR-010)

Easing e validazione animali separati da parete, riutilizzabili in corridoio e studio. Scheduler e animazioni effettive rimandate. Nomi interni inglesi, `attivi`→`enabled`, `durataMs`→`durationMs`, `farfalle`→`butterflies`, `gechi`→`geckos`, `niente`→`none`. Validazione unknown a runtime, in aggiunta a TS.

### `src/app/lib/scene-easings.ts`

```ts
export type EasingFunction = (progress: number) => number;
export const EASINGS = {
  linear: (t) => t,
  easeInOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  easeInOutQuad: (t) => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2,
  easeInOutCubic: (t) => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
} satisfies Record<string, EasingFunction>;
export type EasingName = keyof typeof EASINGS;
// Verifica che la curva sia tra quelle supportate.
export function isEasingName(value: unknown): value is EasingName {
  return typeof value === 'string' && Object.hasOwn(EASINGS, value);
}
```

### `src/app/lib/scene-easings.spec.ts`

```ts
import { describe, expect, it } from 'vitest';
import { EASINGS, isEasingName } from './scene-easings';

describe('EASINGS', () => {
  it.each(Object.entries(EASINGS))('%s rispetta estremi, simmetria e monotonia', (_, easing) => {
    expect(easing(0)).toBeCloseTo(0, 9);
    expect(easing(0.5)).toBeCloseTo(0.5, 9);
    expect(easing(1)).toBeCloseTo(1, 9);
    let previous = easing(0);
    for (let i = 1; i <= 100; i++) {
      const progress = i / 100;
      const current = easing(progress);
      expect(current).toBeGreaterThanOrEqual(previous);
      expect(current).toBeGreaterThanOrEqual(0);
      expect(current).toBeLessThanOrEqual(1);
      expect(current + easing(1 - progress)).toBeCloseTo(1, 9);
      previous = current;
    }
  });
  it('riconosce soltanto le curve supportate', () => {
    for (const name of Object.keys(EASINGS)) expect(isEasingName(name)).toBe(true);
    expect(isEasingName('bounce')).toBe(false);
    expect(isEasingName('constructor')).toBe(false);
    expect(isEasingName('toString')).toBe(false);
    expect(isEasingName(null)).toBe(false);
  });
});
```

### `src/app/lib/scene-config-validation.ts`

```ts
export interface NumericRange { readonly min: number; readonly max: number; }
export function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>) : null;
}
export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}
export function isFraction(value: unknown): value is number {
  return isFiniteNumber(value) && value >= 0 && value <= 1;
}
// Verifica gli estremi e il limite inferiore di un intervallo.
export function isValidRange(value: unknown, lowerBound = 0): value is NumericRange {
  const range = asRecord(value);
  if (!range) return false;
  const { min, max } = range;
  return isFiniteNumber(min) && isFiniteNumber(max) && min >= lowerBound && min <= max;
}
```

### `src/app/lib/ambient-animals-config.ts` — versione corretta dall'utente

```ts
import {
  asRecord,
  isFiniteNumber,
  isValidRange,
  NumericRange,
} from './scene-config-validation';

export const ANIMAL_KINDS = [
  'butterflies',
  'geckos',
  'none',
] as const;

export type AnimalKind = (typeof ANIMAL_KINDS)[number];

export interface AmbientAnimalsConfig {
  readonly enabled: boolean;
  readonly startDelayMs: number;
  readonly gapMs: NumericRange;
  readonly durationMs: NumericRange;
  readonly weights: Readonly<Record<AnimalKind, number>>;

  readonly reducedMotion: {
    readonly appearDelayMs: number;
    readonly fadeMs: number;
  };
}

// Verifica la configurazione condivisa degli animali delle scene.
export function validateAmbientAnimals(
  value: unknown,
): string[] {
  const config = asRecord(value);

  if (!config) {
    return ['animals missing'];
  }

  const errors: string[] = [];

  const error = (message: string): void => {
    errors.push(`animals.${message}`);
  };

  if (typeof config['enabled'] !== 'boolean') {
    error('enabled must be true or false');
  }

  if (
    !isFiniteNumber(config['startDelayMs']) ||
    config['startDelayMs'] < 0
  ) {
    error('startDelayMs must be >= 0');
  }

  if (!isValidRange(config['gapMs'])) {
    error('gapMs needs 0 <= min <= max');
  }

  if (!isValidRange(config['durationMs'], 1000)) {
    error('durationMs needs 1000 <= min <= max');
  }

  const weights = asRecord(config['weights']);

  for (const kind of ANIMAL_KINDS) {
    const weight = weights?.[kind];

    if (!isFiniteNumber(weight) || weight < 0) {
      error(`weights.${kind} must be >= 0`);
    }
  }

  const reducedMotion = asRecord(config['reducedMotion']);

  for (const key of ['appearDelayMs', 'fadeMs'] as const) {
    const duration = reducedMotion?.[key];

    if (!isFiniteNumber(duration) || duration < 0) {
      error(`reducedMotion.${key} must be >= 0`);
    }
  }

  return errors;
}
```

### `src/app/lib/ambient-animals-config.spec.ts`

```ts
import { describe, expect, it } from 'vitest';
import { AmbientAnimalsConfig, validateAmbientAnimals } from './ambient-animals-config';

const CONFIG: AmbientAnimalsConfig = {
  enabled: true, startDelayMs: 2500, gapMs: { min: 5000, max: 12000 }, durationMs: { min: 25000, max: 50000 },
  weights: { butterflies: 2, geckos: 3, none: 2 }, reducedMotion: { appearDelayMs: 1200, fadeMs: 300 },
};

describe('validateAmbientAnimals', () => {
  it('accetta la configurazione originale', () => {
    expect(validateAmbientAnimals(CONFIG)).toEqual([]);
  });
  it('accetta la disattivazione degli animali', () => {
    expect(validateAmbientAnimals({ ...CONFIG, enabled: false })).toEqual([]);
  });
  it('accetta pesi pari a zero', () => {
    expect(validateAmbientAnimals({ ...CONFIG, weights: { butterflies: 0, geckos: 0, none: 0 } })).toEqual([]);
  });
  it.each([null, undefined, [], 'invalid'])('rifiuta una configurazione mancante o non valida: %j', (value) => {
    expect(validateAmbientAnimals(value)).toEqual(['animals missing']);
  });
  it.each([
    { changes: { enabled: 'yes' }, prefix: 'animals.enabled' },
    { changes: { startDelayMs: -1 }, prefix: 'animals.startDelayMs' },
    { changes: { gapMs: { min: 5000, max: 1000 } }, prefix: 'animals.gapMs' },
    { changes: { durationMs: { min: 500, max: 900 } }, prefix: 'animals.durationMs' },
    { changes: { durationMs: { min: 9000, max: 2000 } }, prefix: 'animals.durationMs' },
    { changes: { weights: { butterflies: 2, geckos: 3 } }, prefix: 'animals.weights.none' },
    { changes: { weights: { ...CONFIG.weights, geckos: -2 } }, prefix: 'animals.weights.geckos' },
    { changes: { weights: { ...CONFIG.weights, butterflies: NaN } }, prefix: 'animals.weights.butterflies' },
    { changes: { reducedMotion: { ...CONFIG.reducedMotion, appearDelayMs: -1 } }, prefix: 'animals.reducedMotion.appearDelayMs' },
    { changes: { reducedMotion: { ...CONFIG.reducedMotion, fadeMs: -1 } }, prefix: 'animals.reducedMotion.fadeMs' },
  ])('rileva una configurazione errata: $prefix', ({ changes, prefix }) => {
    const errors = validateAmbientAnimals({ ...CONFIG, ...changes });
    expect(errors.some((error) => error.startsWith(prefix))).toBe(true);
  });
  it('rileva più errori contemporaneamente', () => {
    const errors = validateAmbientAnimals({ ...CONFIG, enabled: null, startDelayMs: -1 });
    expect(errors).toHaveLength(2);
  });
});
```

## 8. Configurazione della parete bianca

`muro-bianco-scena.json` originale portato a oggetto TS tipizzato (nessuna modifica dei valori numerici; verifica diretta del JSON durante il dump). Scelta: controlli TypeScript e validazione runtime in build, separati dal componente. Nomi inglesi: `orizzontale/verticale`→`horizontal/vertical`, `animali`→`animals`, `gechi`→`geckos`, `passaggio`→`butterflyPassage`, `minimoOfferto`→`minimumOffered`, `dprMassimo`→`maxDpr`. I file PNG mantengono i nomi originali. Dipende da §6 e §7.

### `src/app/lib/white-wall-config.ts`

```ts
import { AmbientAnimalsConfig, validateAmbientAnimals } from './ambient-animals-config';
import { EasingName, isEasingName } from './scene-easings';
import { asRecord, isFiniteNumber, isFraction, isValidRange, NumericRange } from './scene-config-validation';
import { Size, WallOrientation } from './white-wall-geometry';

export const WALL_ORIENTATIONS = ['horizontal', 'vertical'] as const;
export type WallOrientationName = (typeof WALL_ORIENTATIONS)[number];

export interface WallOrientationConfig extends WallOrientation {
  readonly image: WallOrientation['image'] & { readonly file: string; };
  readonly eyeLine: number;
  readonly fill: Size;
}
export interface SceneMotionConfig {
  readonly durationMs: number;
  readonly easing: EasingName;
  readonly reducedMotionMs: number;
}
export interface WallWalkConfig extends SceneMotionConfig {
  readonly crossfadeStart: number;
  readonly crossfadeEnd: number;
}
export interface WallZoomConfig extends SceneMotionConfig {
  readonly uiFadeMs: number;
  readonly minimumOffered: number;
  readonly maxDpr: number;
  readonly fitMargin: Size;
}
export interface ButterflyPassageConfig {
  readonly count: NumericRange;
  readonly sizePx: Readonly<Record<WallOrientationName, number>>;
  readonly speedPxS: NumericRange;
  readonly heightShare: readonly [number, number];
  readonly waveAmpPx: number;
  readonly waveHz: number;
  readonly staggerMs: NumericRange;
  readonly walkFollow: number;
  readonly keepOutMarginPx: number;
  readonly fadeOutMs: number;
  readonly fadeInMs: number;
}
export interface WhiteWallConfig {
  readonly orientations: Readonly<Record<WallOrientationName, WallOrientationConfig>>;
  readonly eyeHeightCm: number;
  readonly spacing: { readonly marginPx: number; };
  readonly input: { readonly swipePx: number; readonly wheelStep: number; };
  readonly walk: WallWalkConfig;
  readonly zoom: WallZoomConfig;
  readonly animals: AmbientAnimalsConfig;
  readonly geckos: { readonly keepOut: { readonly marginPx: number; }; readonly labelMarginCm: number; };
  readonly butterflyPassage: ButterflyPassageConfig;
}

function isPositive(value: unknown): value is number {
  return isFiniteNumber(value) && value > 0;
}
function isNonNegative(value: unknown): value is number {
  return isFiniteNumber(value) && value >= 0;
}
function isPositiveInteger(value: unknown): boolean {
  return isPositive(value) && Number.isInteger(value);
}
function isPositiveFraction(value: unknown): boolean {
  return isFraction(value) && value > 0;
}
function isOrderedFractionPair(start: unknown, end: unknown): boolean {
  return isFraction(start) && isFraction(end) && start < end;
}
function isValidShareSize(value: unknown): boolean {
  const size = asRecord(value);
  return isPositiveFraction(size?.['w']) && isPositiveFraction(size?.['h']);
}

// Verifica la configurazione di un orientamento della parete.
function validateOrientation(name: WallOrientationName, value: unknown): string[] {
  const config = asRecord(value);
  const prefix = `orientations.${name}`;
  if (!config) return [`${prefix} missing`];
  const errors: string[] = [];
  const error = (message: string): void => { errors.push(`${prefix}.${message}`); };
  const image = asRecord(config['image']);
  const file = image?.['file'];
  if (typeof file !== 'string' || !file.endsWith('.png')) {
    error('image.file must be a .png file name');
  }
  if (!isPositiveInteger(image?.['width']) || !isPositiveInteger(image?.['height'])) {
    error('image.width and height must be positive integers');
  }
  const focus = config['focus'];
  if (!Array.isArray(focus) || focus.length !== 2 || !focus.every((value) => isFiniteNumber(value) && value >= 0 && value <= 100)) {
    error('focus must be [x, y] in 0-100');
  }
  const band = asRecord(config['band']);
  if (!isOrderedFractionPair(band?.['beamBottom'], band?.['skirtingTop'])) {
    error('band needs 0 <= beamBottom < skirtingTop <= 1');
  }
  const eyeLine = config['eyeLine'];
  if (!isFraction(eyeLine) || eyeLine <= 0 || eyeLine >= 1) {
    error('eyeLine must be in (0, 1)');
  }
  if (!isValidShareSize(config['fill'])) {
    error('fill.h and fill.w must be in (0, 1]');
  }
  return errors;
}

// Verifica i parametri comuni delle animazioni della camera.
function validateMotion(name: 'walk' | 'zoom', config: Record<string, unknown> | null): string[] {
  const errors: string[] = [];
  if (!isPositive(config?.['durationMs'])) errors.push(`${name}.durationMs must be positive`);
  if (!isEasingName(config?.['easing'])) errors.push(`${name}.easing is not supported`);
  if (!isNonNegative(config?.['reducedMotionMs'])) errors.push(`${name}.reducedMotionMs must be >= 0`);
  return errors;
}

// Verifica la configurazione del passaggio delle farfalle.
function validateButterflyPassage(value: unknown): string[] {
  const config = asRecord(value);
  const errors: string[] = [];
  const error = (message: string): void => { errors.push(`butterflyPassage.${message}`); };
  const count = config?.['count'];
  if (!isValidRange(count, 1)) {
    error('count needs 1 <= min <= max');
  } else if (!Number.isInteger(count.min) || !Number.isInteger(count.max)) {
    error('count must be integers');
  }
  const size = asRecord(config?.['sizePx']);
  for (const name of WALL_ORIENTATIONS) {
    if (!isPositive(size?.[name])) error(`sizePx.${name} must be positive`);
  }
  if (!isValidRange(config?.['speedPxS'], 1)) error('speedPxS needs 1 <= min <= max');
  const heightShare = config?.['heightShare'];
  if (!Array.isArray(heightShare) || heightShare.length !== 2 || !isOrderedFractionPair(heightShare[0], heightShare[1])) {
    error('heightShare must be [lo, hi] in [0, 1]');
  }
  for (const key of ['waveAmpPx', 'keepOutMarginPx', 'fadeOutMs', 'fadeInMs'] as const) {
    if (!isNonNegative(config?.[key])) error(`${key} must be >= 0`);
  }
  if (!isPositive(config?.['waveHz'])) error('waveHz must be positive');
  if (!isValidRange(config?.['staggerMs'])) error('staggerMs needs 0 <= min <= max');
  if (!isFraction(config?.['walkFollow'])) error('walkFollow must be in [0, 1]');
  return errors;
}

// Verifica l'intera configurazione della parete bianca.
export function validateWhiteWallConfig(value: unknown): string[] {
  const config = asRecord(value);
  if (!config) return ['config missing'];
  const errors: string[] = [];
  const orientations = asRecord(config['orientations']);
  for (const name of WALL_ORIENTATIONS) {
    errors.push(...validateOrientation(name, orientations?.[name]));
  }
  if (!isPositive(config['eyeHeightCm'])) errors.push('eyeHeightCm must be positive');
  const spacing = asRecord(config['spacing']);
  if (!isNonNegative(spacing?.['marginPx'])) errors.push('spacing.marginPx must be >= 0');
  const input = asRecord(config['input']);
  for (const key of ['swipePx', 'wheelStep'] as const) {
    if (!isPositive(input?.[key])) errors.push(`input.${key} must be positive`);
  }
  const walk = asRecord(config['walk']);
  errors.push(...validateMotion('walk', walk));
  if (!isOrderedFractionPair(walk?.['crossfadeStart'], walk?.['crossfadeEnd'])) {
    errors.push('walk.crossfadeStart < crossfadeEnd, both in [0, 1]');
  }
  const zoom = asRecord(config['zoom']);
  errors.push(...validateMotion('zoom', zoom));
  if (!isNonNegative(zoom?.['uiFadeMs'])) errors.push('zoom.uiFadeMs must be >= 0');
  for (const key of ['minimumOffered', 'maxDpr'] as const) {
    const number = zoom?.[key];
    if (!isFiniteNumber(number) || number < 1) errors.push(`zoom.${key} must be >= 1`);
  }
  if (!isValidShareSize(zoom?.['fitMargin'])) errors.push('zoom.fitMargin.w and h must be in (0, 1]');
  errors.push(...validateAmbientAnimals(config['animals']));
  const geckos = asRecord(config['geckos']);
  const keepOut = asRecord(geckos?.['keepOut']);
  if (!isNonNegative(keepOut?.['marginPx'])) errors.push('geckos.keepOut.marginPx must be >= 0');
  if (!isNonNegative(geckos?.['labelMarginCm'])) errors.push('geckos.labelMarginCm must be >= 0');
  errors.push(...validateButterflyPassage(config['butterflyPassage']));
  return errors;
}
```

### `src/app/data/white-wall-scene.ts`

```ts
import { WhiteWallConfig } from '../lib/white-wall-config';

export const WHITE_WALL_SCENE: WhiteWallConfig = {
  orientations: {
    horizontal: {
      image: { file: 'A-0.4-01-parete-bianca.png', width: 5504, height: 3072 },
      focus: [50, 50],
      band: { beamBottom: 0.0703, skirtingTop: 0.9222 },
      eyeLine: 0.42,
      fill: { h: 0.52, w: 0.72 },
    },
    vertical: {
      image: { file: 'A-0.4-01-parete-bianca-verticale.png', width: 3072, height: 5504 },
      focus: [50, 50],
      band: { beamBottom: 0.1421, skirtingTop: 0.8477 },
      eyeLine: 0.42,
      fill: { h: 0.52, w: 0.72 },
    },
  },
  eyeHeightCm: 155,
  spacing: { marginPx: 32 },
  input: { swipePx: 40, wheelStep: 30 },
  walk: {
    durationMs: 3000, easing: 'easeInOutSine', crossfadeStart: 0.4, crossfadeEnd: 0.85, reducedMotionMs: 400,
  },
  zoom: {
    durationMs: 1800, easing: 'easeInOutSine', reducedMotionMs: 250, uiFadeMs: 250,
    minimumOffered: 1.5, maxDpr: 2, fitMargin: { w: 0.96, h: 0.92 },
  },
  animals: {
    enabled: true, startDelayMs: 2500, gapMs: { min: 5000, max: 12000 }, durationMs: { min: 25000, max: 50000 },
    weights: { butterflies: 2, geckos: 3, none: 2 }, reducedMotion: { appearDelayMs: 1200, fadeMs: 300 },
  },
  geckos: { keepOut: { marginPx: 12 }, labelMarginCm: 6 },
  butterflyPassage: {
    count: { min: 1, max: 2 }, sizePx: { horizontal: 40, vertical: 26 }, speedPxS: { min: 90, max: 160 },
    heightShare: [0.1, 0.85], waveAmpPx: 18, waveHz: 0.35, staggerMs: { min: 600, max: 1800 },
    walkFollow: 0.6, keepOutMarginPx: 16, fadeOutMs: 250, fadeInMs: 400,
  },
};
```

### `src/app/lib/white-wall-config.spec.ts`

```ts
import { describe, expect, it } from 'vitest';
import { WHITE_WALL_SCENE } from '../data/white-wall-scene';
import { validateWhiteWallConfig } from './white-wall-config';

describe('validateWhiteWallConfig', () => {
  it('accetta la configurazione della scena', () => {
    expect(validateWhiteWallConfig(WHITE_WALL_SCENE)).toEqual([]);
  });
  it('rifiuta una configurazione mancante', () => {
    expect(validateWhiteWallConfig(null)).toEqual(['config missing']);
  });
  it('rileva più errori nella stessa configurazione', () => {
    const config = {
      ...WHITE_WALL_SCENE,
      walk: { ...WHITE_WALL_SCENE.walk, easing: 'bounce' },
      orientations: {
        ...WHITE_WALL_SCENE.orientations,
        vertical: { ...WHITE_WALL_SCENE.orientations.vertical, band: { beamBottom: 0.9, skirtingTop: 0.1 } },
      },
      butterflyPassage: { ...WHITE_WALL_SCENE.butterflyPassage, count: undefined },
      animals: { ...WHITE_WALL_SCENE.animals, weights: { ...WHITE_WALL_SCENE.animals.weights, geckos: -1 } },
    };
    const errors = validateWhiteWallConfig(config);
    for (const prefix of ['walk.easing', 'orientations.vertical.band', 'butterflyPassage.count', 'animals.weights.geckos']) {
      expect(errors.some((error) => error.startsWith(prefix))).toBe(true);
    }
  });
  it.each([
    { key: 'minimumOffered', value: 0.5 }, { key: 'minimumOffered', value: undefined }, { key: 'minimumOffered', value: 'invalid' },
    { key: 'maxDpr', value: 0.5 }, { key: 'maxDpr', value: undefined }, { key: 'maxDpr', value: 'invalid' },
  ])('rifiuta un parametro zoom non valido: $key, $value', ({ key, value }) => {
    const errors = validateWhiteWallConfig({ ...WHITE_WALL_SCENE, zoom: { ...WHITE_WALL_SCENE.zoom, [key]: value } });
    expect(errors.some((error) => error.startsWith(`zoom.${key}`))).toBe(true);
  });
  it('rifiuta un punto focale fuori dai limiti', () => {
    const errors = validateWhiteWallConfig({
      ...WHITE_WALL_SCENE,
      orientations: {
        ...WHITE_WALL_SCENE.orientations,
        horizontal: { ...WHITE_WALL_SCENE.orientations.horizontal, focus: [101, 50] },
      },
    });
    expect(errors.some((error) => error.startsWith('orientations.horizontal.focus'))).toBe(true);
  });
  it('rifiuta un numero non intero di farfalle', () => {
    const errors = validateWhiteWallConfig({
      ...WHITE_WALL_SCENE, butterflyPassage: { ...WHITE_WALL_SCENE.butterflyPassage, count: { min: 1.5, max: 2 } },
    });
    expect(errors).toContain('butterflyPassage.count must be integers');
  });
});
```

## 9. Generazione asset parete (ADR-010)

Scelta: riutilizzare Sharp devDependency e cache tramite hash. `tsx` nuova devDependency per importare i moduli TS dal generatore MJS, evitare duplicazione validazione/config. Non entra nel bundle. Comando `npm install -D tsx` (versione e lockfile locali non comunicati). Input `assets/approved` nella root `FE/ng`, mantenere PNG originali intatti. Dimensioni 5504×3072 e 3072×5504. Larghezze orizzontale 768/1024/1440/1920/2560/3840, verticale 480/768/1024/1440/2048, AVIF+WebP, attese 22 varianti. Nessun ingrandimento. Config/dimensioni errate interrompono build; immagine assente log warning e fallback CSS. `imageUrl` = variante WebP più grande. Cleanup solo cartella dedicata della scena, file temporaneo per scrittura immagini, TS generato aggiornato solo a cambiamento contenuto. Nessuna immagine binaria o codice generato archiviati: rigenerare. Nessun test automatico nuovo per questo blocco.

### `src/app/data/scene-background.model.ts`

```ts
export interface SceneBackground {
  readonly width: number;
  readonly height: number;
  readonly imageUrl: string;
  readonly avifSrcset: string;
  readonly webpSrcset: string;
}
```

### `scripts/generate-scenes.mjs`

```js
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

import { WHITE_WALL_SCENE } from '../src/app/data/white-wall-scene.ts';
import { validateWhiteWallConfig } from '../src/app/lib/white-wall-config.ts';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const SOURCE_DIR = join(ROOT, 'assets', 'approved');
const OUTPUT_DIR = join(ROOT, 'public', 'generated', 'scenes');
const DATA_DIR = join(ROOT, 'src', 'app', 'data');
const WHITE_WALL_WIDTHS = {
  horizontal: [768, 1024, 1440, 1920, 2560, 3840],
  vertical: [480, 768, 1024, 1440, 2048],
};

// Evita ingrandimenti artificiali e risoluzioni duplicate.
function fitWidths(widths, originalWidth) {
  return [...new Set(widths.map((width) => Math.min(width, originalWidth)))].sort((a, b) => a - b);
}
function toSrcset(images) {
  return images.map(({ url, width }) => `${url} ${width}w`).join(', ');
}

// Genera una variante riutilizzando gli asset già presenti.
async function generateVariant({ buffer, sourceHash, orientation, width, format, outputDir, baseUrl, usedFiles }) {
  const fingerprint = createHash('sha256')
    .update(JSON.stringify([sourceHash, width, format, sharp.versions, 'scene-background-v1']))
    .digest('hex').slice(0, 20);
  const filename = `${orientation}-${width}-${fingerprint}.${format}`;
  const output = join(outputDir, filename);
  if (!existsSync(output)) {
    const temp = `${output}.${process.pid}.tmp`;
    try {
      await sharp(buffer).resize({ width, withoutEnlargement: true }).toFormat(format).toFile(temp);
      renameSync(temp, output);
    } finally {
      rmSync(temp, { force: true });
    }
  }
  usedFiles.add(filename);
  return { url: `${baseUrl}/${filename}`, width };
}

// Genera gli asset responsive di un orientamento.
async function generateBackground({ scene, orientation, image, widths, outputDir, baseUrl, usedFiles }) {
  const sourcePath = join(SOURCE_DIR, image.file);
  if (!existsSync(sourcePath)) {
    console.warn(`[${scene}] Sfondo ${orientation} mancante: ${image.file}. ` + 'Verrà utilizzata la parete CSS.');
    return null;
  }
  const buffer = readFileSync(sourcePath);
  const metadata = await sharp(buffer).metadata();
  if (metadata.width !== image.width || metadata.height !== image.height) {
    throw new Error(`[${scene}] Dimensioni non valide per ${image.file}: ` + `${metadata.width}x${metadata.height}, ` + `attese ${image.width}x${image.height}`);
  }
  const sourceHash = createHash('sha256').update(buffer).digest('hex');
  const targetWidths = fitWidths(widths, image.width);
  async function variants(format) {
    const images = [];
    for (const width of targetWidths) {
      images.push(await generateVariant({ buffer, sourceHash, orientation, width, format, outputDir, baseUrl, usedFiles }));
    }
    return images;
  }
  console.log(`[${scene}] Elaborazione sfondo: ${orientation}`);
  const avif = await variants('avif');
  const webp = await variants('webp');
  return { width: image.width, height: image.height, imageUrl: webp.at(-1).url, avifSrcset: toSrcset(avif), webpSrcset: toSrcset(webp) };
}

// Aggiorna il file generato soltanto se il contenuto cambia.
function writeGeneratedFile(path, content) {
  if (existsSync(path) && readFileSync(path, 'utf8') === content) return;
  writeFileSync(path, content, 'utf8');
}

async function generateWhiteWall() {
  const errors = validateWhiteWallConfig(WHITE_WALL_SCENE);
  if (errors.length > 0) {
    throw new Error(`Configurazione parete bianca non valida:\n${errors.join('\n')}`);
  }
  const scene = 'white-wall';
  const outputDir = join(OUTPUT_DIR, scene);
  const baseUrl = `/generated/scenes/${scene}`;
  mkdirSync(outputDir, { recursive: true });
  const usedFiles = new Set();
  const backgrounds = {};
  for (const [orientation, config] of Object.entries(WHITE_WALL_SCENE.orientations)) {
    backgrounds[orientation] = await generateBackground({
      scene, orientation, image: config.image, widths: WHITE_WALL_WIDTHS[orientation], outputDir, baseUrl, usedFiles,
    });
  }
  // Rimuove esclusivamente gli asset obsoleti della scena.
  for (const entry of readdirSync(outputDir)) {
    if (!usedFiles.has(entry)) rmSync(join(outputDir, entry), { recursive: true, force: true });
  }
  const content = `// File generato automaticamente. Non modificare.

import type { SceneBackground } from './scene-background.model';
import type { WallOrientationName } from '../lib/white-wall-config';

export const WHITE_WALL_BACKGROUNDS: Readonly<
  Record<WallOrientationName, SceneBackground | null>
> = ${JSON.stringify(backgrounds, null, 2)};
`;
  writeGeneratedFile(join(DATA_DIR, 'white-wall-backgrounds.generated.ts'), content);
  console.log(`[${scene}] ${usedFiles.size} varianti responsive disponibili`);
}
await generateWhiteWall();
```

### `package.json` e `.gitignore` (modifiche parziali)

```json
"generate:scenes": "tsx scripts/generate-scenes.mjs",
"generate": "npm run generate:copy && npm run generate:artworks && npm run generate:scenes"
```

`prestart`, `prebuild`, `pretest`, `prewatch` invariati (chiamano già generate). `.gitignore`: aggiungere `/public/generated/scenes/`. Esclusione `*.generated.ts` già presente. Output `public/generated/scenes/white-wall/` e `src/app/data/white-wall-backgrounds.generated.ts` (record orientamento→SceneBackground o null).

Comandi:

```powershell
npm install -D tsx
npm run generate:scenes
npm test
npm run build
```

Output atteso, non log effettivo:

```text
[white-wall] Elaborazione sfondo: horizontal
[white-wall] Elaborazione sfondo: vertical
[white-wall] 22 varianti responsive disponibili
```

L'utente ha dato via libera al componente; screenshot prova almeno uno sfondo effettivamente servito. Non abbiamo log delle varianti, della build o dell'installazione.

## 10. Primo componente Angular della parete bianca — scena a riposo

Scelta temporanea condivisa: prima scena statica navigabile, poi movimento camera GSAP, zoom e animali. Non considerare questa versione equivalente a `in-vendita.astro` originale. Il catalogo è quello di `ArtworkService.getForSale()`, con misure in cm, metadati e prezzo/stati, immagini responsive, sfondo CSS fallback. I quadri non correnti sono nascosti e sovrapposti, non ancora posizionati lungo il muro. `nextIndex` limita navigazione. ResizeObserver aggiornato alla geometria TS dopo il bug (vedi §11). Non duplicare preferenze/cart service. Cleanup al destroy. Nessun GSAP installato.

Comando proposto:

```powershell
ng g c features/for-sale/for-sale-page --type=component --flat --change-detection=OnPush
```

### `src/app/features/for-sale/for-sale-page.component.ts` — ultima versione proposta, con fix finale incluso

```ts
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { ArtworkService } from '../../core/artworks/artwork.service';
import { StringsService } from '../../core/strings/strings.service';
import { Artwork } from '../../data/artwork.model';
import { WHITE_WALL_SCENE } from '../../data/white-wall-scene';
import { WHITE_WALL_BACKGROUNDS } from '../../data/white-wall-backgrounds.generated';
import { displayedSize, formatPrice, metadataLine } from '../../lib/artwork-details';
import { coverBand, nextIndex, Size, wallScale, eyeMap } from '../../lib/white-wall-geometry';

interface WallArtwork {
  readonly artwork: Artwork;
  readonly size: Size;
  readonly metadata: string;
  readonly priceCard: string | null;
}

@Component({
  selector: 'app-for-sale-page',
  imports: [RouterLink],
  templateUrl: './for-sale-page.component.html',
  styleUrl: './for-sale-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForSalePageComponent {
  private readonly artworkService = inject(ArtworkService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly strings = inject(StringsService);
  protected readonly config = WHITE_WALL_SCENE;
  protected readonly backgrounds = WHITE_WALL_BACKGROUNDS;
  protected readonly horizontal = this.config.orientations.horizontal;
  protected readonly vertical = this.config.orientations.vertical;

  protected readonly fallbackBackground = this.backgrounds.horizontal ?? this.backgrounds.vertical;

  protected readonly paintings: readonly WallArtwork[] = this.artworkService.getForSale().map((artwork) => ({
    artwork,
    size: displayedSize(artwork.dimensionsCm, artwork.imageWidth / artwork.imageHeight, artwork.shape),
    metadata: metadataLine(artwork, this.strings.t('quadro.dimensioni')),
    priceCard: this.getPriceCard(artwork),
  }));

  protected readonly maxCm: Size = {
    w: Math.max(1, ...this.paintings.map(({ size }) => size.w)),
    h: Math.max(1, ...this.paintings.map(({ size }) => size.h)),
  };
  protected readonly currentIndex = signal(0);
  protected readonly beamBottom = signal(0);
  protected readonly hasPrevious = computed(() => this.currentIndex() > 0);
  protected readonly hasNext = computed(() => this.currentIndex() < this.paintings.length - 1);
  protected readonly positionText = computed(() =>
    this.strings.t('vendita.posizione', { n: this.currentIndex() + 1, totale: this.paintings.length }),
  );
  private readonly sceneRef = viewChild.required<ElementRef<HTMLElement>>('scene');

  constructor() {
    afterNextRender(() => this.observeScene());
  }
  protected navigate(delta: number): void {
    this.currentIndex.update((current) => nextIndex(current, delta, this.paintings.length));
  }
  private getPriceCard(artwork: Artwork): string | null {
    switch (artwork.status) {
      case 'reserved':
        return this.strings.t('quadro.riservato');
      case 'sold':
        return this.strings.t('quadro.venduto');
      case 'available':
        return artwork.priceVisible && artwork.priceEur !== null && artwork.priceEur >= 0
          ? this.strings.t('quadro.prezzo', { prezzo: formatPrice(artwork.priceEur) })
          : null;
    }
  }

  // Aggiorna la geometria dello sfondo al ridimensionamento.
  private observeScene(): void {
    const scene = this.sceneRef().nativeElement;
    const portraitQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(orientation: portrait)') : null;

    const update = (): void => {
      const view = { W: scene.clientWidth, H: scene.clientHeight };
      if (view.W <= 0 || view.H <= 0) {
        return;
      }
      const orientation = portraitQuery?.matches ? 'vertical' : 'horizontal';
      const config = this.config.orientations[orientation];
      const k = wallScale(view, this.maxCm, config.fill);
      const { eyeY } = eyeMap(config.eyeLine, view, k, this.config.eyeHeightCm);
      const band = coverBand(this.backgrounds[orientation] ? config : null, view);
      scene.style.setProperty('--k', `${k}px`);
      scene.style.setProperty('--eye', `${eyeY}px`);
      this.beamBottom.set(Math.max(0, Math.round(band.beamBottomY)));
    };

    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    observer?.observe(scene);
    portraitQuery?.addEventListener('change', update);
    update();
    this.destroyRef.onDestroy(() => {
      observer?.disconnect();
      portraitQuery?.removeEventListener('change', update);
    });
  }
}
```

### `src/app/features/for-sale/for-sale-page.component.html` (integrale)

```html
<section
  #scene
  class="wall"
  tabindex="-1"
  [class.wall--empty]="paintings.length === 0"
  [class.wall--missing-horizontal]="!backgrounds.horizontal"
  [class.wall--missing-vertical]="!backgrounds.vertical"
  [style.--max-w-cm]="maxCm.w"
  [style.--max-h-cm]="maxCm.h"
  [style.--beam-bottom.px]="beamBottom()"
  [style.--eye-horizontal]="horizontal.eyeLine"
  [style.--eye-vertical]="vertical.eyeLine"
  [style.--fill-h-horizontal]="horizontal.fill.h"
  [style.--fill-w-horizontal]="horizontal.fill.w"
  [style.--fill-h-vertical]="vertical.fill.h"
  [style.--fill-w-vertical]="vertical.fill.w"
  [style.--focus-horizontal]="horizontal.focus[0] + '% ' + horizontal.focus[1] + '%'"
  [style.--focus-vertical]="vertical.focus[0] + '% ' + vertical.focus[1] + '%'"
>
  @if (paintings.length === 0) {
    <div class="wall__empty">
      <h1>{{ strings.t('vendita.titolo') }}</h1>
      <p>{{ strings.t('vendita.vuoto') }}</p>
      <a routerLink="/ingresso">
        {{ strings.t('stub.back') }}
      </a>
    </div>
  } @else {
    <div class="wall__camera">
      <div class="wall__css-background" aria-hidden="true"></div>
      @if (fallbackBackground; as background) {
        <div class="wall__background" aria-hidden="true">
          <picture>
            @if (backgrounds.vertical; as verticalBackground) {
              <source media="(orientation: portrait)" type="image/avif" [srcset]="verticalBackground.avifSrcset" sizes="100vw" />
              <source media="(orientation: portrait)" type="image/webp" [srcset]="verticalBackground.webpSrcset" sizes="100vw" />
            }
            @if (backgrounds.horizontal; as horizontalBackground) {
              <source type="image/avif" [srcset]="horizontalBackground.avifSrcset" sizes="100vw" />
              <source type="image/webp" [srcset]="horizontalBackground.webpSrcset" sizes="100vw" />
            }
            <img
              class="wall__background-image"
              [src]="background.imageUrl"
              [srcset]="background.webpSrcset"
              [width]="background.width"
              [height]="background.height"
              sizes="100vw"
              alt=""
              loading="eager"
              decoding="async"
              draggable="false"
            />
          </picture>
        </div>
      }
      <div class="wall__paintings">
        @for (painting of paintings; track painting.artwork.slug; let i = $index) {
          <article
            class="wall__item"
            [class.wall__item--current]="i === currentIndex()"
            [class.wall__item--round]="painting.artwork.shape === 'round'"
            [attr.aria-label]="painting.artwork.title"
            [attr.aria-hidden]="i !== currentIndex() ? 'true' : null"
            [style.--w-cm]="painting.size.w"
            [style.--h-cm]="painting.size.h"
          >
            <div class="wall__artwork">
              <picture>
                <source type="image/avif" [srcset]="painting.artwork.wallAvifSrcset" sizes="(min-width: 900px) 40vw, 72vw" />
                <source type="image/webp" [srcset]="painting.artwork.wallWebpSrcset" sizes="(min-width: 900px) 40vw, 72vw" />
                <img
                  class="wall__artwork-image"
                  [src]="painting.artwork.imageUrl"
                  [alt]="painting.artwork.alt"
                  [width]="painting.artwork.imageWidth"
                  [height]="painting.artwork.imageHeight"
                  [loading]="i < 2 ? 'eager' : 'lazy'"
                  decoding="async"
                  draggable="false"
                />
              </picture>
              @if (painting.priceCard !== null) {
                <span class="wall__price">{{ painting.priceCard }}</span>
              }
            </div>
            <div class="wall__label">
              <h2 class="wall__name">{{ painting.artwork.title }}</h2>
              @if (painting.metadata) {
                <p class="wall__metadata">{{ painting.metadata }}</p>
              }
            </div>
          </article>
        }
      </div>
    </div>
    <h1 class="wall__title">{{ strings.t('vendita.titolo') }}</h1>
    <button
      type="button"
      class="wall__arrow wall__arrow--previous"
      [hidden]="!hasPrevious()"
      [attr.aria-label]="strings.t('vendita.precedente')"
      (click)="navigate(-1)"
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
        <path d="M15 5l-7 7 7 7" />
      </svg>
    </button>
    <button
      type="button"
      class="wall__arrow wall__arrow--next"
      [hidden]="!hasNext()"
      [attr.aria-label]="strings.t('vendita.successivo')"
      (click)="navigate(1)"
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
        <path d="M9 5l7 7-7 7" />
      </svg>
    </button>
    <p class="wall__status" role="status" aria-live="polite">{{ positionText() }}</p>
  }
</section>
```

### `src/app/features/for-sale/for-sale-page.component.css` — ultima versione proposta, con fix finale incluso

```css
:host {
  display: flex;
  flex: 1;
  min-width: 0;
}
.wall {
  container-type: size;
  position: relative;
  flex: 1;
  min-height: 520px;
  overflow: hidden;
  background: var(--wall);
  color: var(--color-ink);
  touch-action: pan-y;

  --eye-line: var(--eye-horizontal);
  --focus: var(--focus-horizontal);
  --fill-h: var(--fill-h-horizontal);
  --fill-w: var(--fill-w-horizontal);
}
@media (orientation: portrait) {
  .wall {
    --eye-line: var(--eye-vertical);
    --focus: var(--focus-vertical);
    --fill-h: var(--fill-h-vertical);
    --fill-w: var(--fill-w-vertical);
  }
}
.wall:focus { outline: none; }

/* Camera e scala espositiva comune a tutti i quadri. */
.wall__camera {
  position: absolute;
  inset: 0;
  transform-origin: 0 0;
}

/* Parete di fallback. */
.wall__css-background {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, var(--wall) 0%, var(--wall) 35%, var(--wall-shadow) 100%);
}
.wall__css-background::before,
.wall__css-background::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  pointer-events: none;
}
.wall__css-background::before {
  bottom: 12cqh;
  height: 2.5cqh;
  background: var(--baseboard);
  box-shadow: 0 -1px 0 color-mix(in srgb, var(--wall-shadow) 80%, transparent), 0 1px 3px rgb(0 0 0 / 0.12);
}
.wall__css-background::after {
  bottom: 0;
  height: 12cqh;
  background:
    repeating-linear-gradient(90deg, transparent 0 11.6vw, rgb(0 0 0 / 0.18) 11.6vw calc(11.6vw + 2px)),
    linear-gradient(180deg, color-mix(in srgb, var(--floor) 80%, black) 0%, var(--floor) 40%);
}

/* Sfondo fotografico responsive. */
.wall__background {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.wall__background picture,
.wall__artwork picture {
  display: block;
  width: 100%;
  height: 100%;
}
.wall__background-image,
.wall__artwork-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  user-select: none;
  -webkit-user-drag: none;
}
.wall__background-image { object-position: var(--focus); }
@media (orientation: portrait) {
  .wall--missing-vertical .wall__background { display: none; }
}
@media (orientation: landscape) {
  .wall--missing-horizontal .wall__background { display: none; }
}

/* Quadri. */
.wall__paintings { position: absolute; inset: 0; }
.wall__item {
  position: absolute;
  left: 50%;
  top: var(--eye);
  width: calc(var(--w-cm) * var(--k));
  height: calc(var(--h-cm) * var(--k));
  transform: translate(-50%, -50%);
  visibility: hidden;
}
.wall__item--current { visibility: visible; }
.wall__artwork {
  position: absolute;
  inset: 0;
  background: var(--wall-shadow);
  box-shadow: 0.9cqw 1.2cqw 2.2cqw rgb(60 40 30 / 0.28), 0.15cqw 0.2cqw 0.4cqw rgb(60 40 30 / 0.3);
}
.wall__item--round .wall__artwork,
.wall__item--round .wall__artwork-image { border-radius: 50%; }

/* Cartellino del prezzo. */
.wall__price {
  position: absolute;
  right: 0;
  bottom: 0;
  transform: translate(25%, 25%);
  padding: 0.35em 0.7em;
  border-radius: 0.4em;
  background: var(--price-tag-bg);
  color: var(--price-tag-text);
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: clamp(0.875rem, 1.9cqw, 1.25rem);
  line-height: 1.2;
  white-space: nowrap;
  box-shadow: 0 2px 6px rgb(0 0 0 / 0.28);
  pointer-events: none;
}

/* Didascalia del quadro. */
.wall__label {
  position: absolute;
  top: calc(100% + 1.1rem);
  left: 50%;
  transform: translateX(-50%);
  width: max(100%, 15rem);
  max-width: 80cqw;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  text-align: center;
}
.wall__name {
  margin: 0;
  font-size: clamp(1rem, 2.1cqw, 1.25rem);
  line-height: 1.25;
  color: var(--color-wood);
}
.wall__metadata { margin: 0; font-size: 0.8125rem; color: var(--color-text-muted); }

/* Controlli della scena. */
.wall__title {
  position: absolute;
  top: max(2.5cqh, calc(var(--beam-bottom, 0px) + 0.6rem));
  left: 4cqw;
  margin: 0;
  font-size: clamp(1rem, 2.4cqw, 1.5rem);
  z-index: 2;
}
.wall__arrow {
  position: absolute;
  top: var(--eye);
  transform: translateY(-50%);
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: color-mix(in srgb, var(--color-paper) 88%, transparent);
  color: var(--color-wood);
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.25);
  cursor: pointer;
  z-index: 3;
}
.wall__arrow[hidden] { display: none; }
.wall__arrow svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.wall__arrow--previous { left: 2cqw; }
.wall__arrow--next { right: 2cqw; }
.wall__status {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 3.5cqh;
  margin: 0;
  text-align: center;
  z-index: 2;
  font-size: 0.875rem;
  color: #fff7ec;
  text-shadow: 0 1px 3px rgb(0 0 0 / 0.6);
  pointer-events: none;
}

/* Catalogo vuoto. */
.wall--empty {
  display: grid;
  place-items: center;
  padding: var(--space-4);
  text-align: center;
}
.wall__empty { max-width: 32rem; }
```

### `src/app/app.routes.ts` — sostituzione esclusivamente della rotta `in-vendita`

```ts
{
  path: 'in-vendita',
  loadComponent: () => import('./features/for-sale/for-sale-page.component').then((module) => module.ForSalePageComponent),
  title: titleFrom('vendita.titolo'),
  data: { layout: { fullBleed: true } },
},
```

Non cambiare layout globale per ora; header/footer mantenuti. La rotta non è più stub.

### `src/app/features/for-sale/for-sale-page.component.spec.ts` (integrale, come proposta)

Primo spec della scena con catalogo fittizio, non dipende dal numero di quadri reali. 6 test DOM; non verifica dimensioni/layout browser. Fixture e stringhe sono quelle proposte in chat, non garantite identiche alle eventuali correzioni locali. Nessun log del test specifico è stato inviato.

```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';

import { ArtworkService } from '../../core/artworks/artwork.service';
import { Artwork } from '../../data/artwork.model';
import { ForSalePageComponent } from './for-sale-page.component';

const ARTWORK: Artwork = {
  number: 1,
  title: 'Primo quadro',
  slug: 'first',
  year: 2025,
  technique: 'Olio su tela',
  dimensionsCm: { width: 40, height: 30 },
  tags: [],
  shape: 'rectangular',
  imageUrl: '/first.webp',
  imageWidth: 1200,
  imageHeight: 900,
  wallAvifSrcset: '/first.avif 1200w',
  wallWebpSrcset: '/first.webp 1200w',
  zoomImageUrl: '/first-zoom.webp',
  zoomWebpSrcset: '/first-zoom.webp 1200w',
  zoomImageWidth: 1200,
  highQualityImageUrl: null,
  thumbnailUrl: null,
  alt: 'Fotografia del primo quadro',
  temporaryPhoto: false,
  forSale: true,
  priceEur: 1200,
  priceVisible: true,
  status: 'available',
  soldAt: null,
  onOffer: false,
  publishedAt: '2025-01-01',
  storyMarkdown: '',
};

const SECOND_ARTWORK: Artwork = {
  ...ARTWORK,
  number: 2,
  title: 'Secondo quadro',
  slug: 'second',
  shape: 'round',
  status: 'reserved',
  priceEur: null,
};

describe('ForSalePageComponent', () => {
  async function render(artworks: readonly Artwork[] = [ARTWORK, SECOND_ARTWORK]) {
    TestBed.configureTestingModule({
      imports: [ForSalePageComponent],
      providers: [
        provideRouter([]),
        { provide: ArtworkService, useValue: { getForSale: () => artworks } },
      ],
    });
    const fixture = TestBed.createComponent(ForSalePageComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const current = () => root.querySelector('.wall__item--current');
    const text = (selector: string) => root.querySelector(selector)?.textContent?.trim() ?? null;
    const previous = () => root.querySelector<HTMLButtonElement>('.wall__arrow--previous')!;
    const next = () => root.querySelector<HTMLButtonElement>('.wall__arrow--next')!;
    return { fixture, root, current, text, previous, next };
  }
  it('mostra il messaggio previsto quando il catalogo è vuoto', async () => {
    const { root, text } = await render([]);
    expect(text('.wall__empty p')).toBe('Al momento non ho quadri in vendita. Torna a trovarmi presto!');
    expect(root.querySelector('.wall__item')).toBeNull();
    expect(root.querySelector('.wall__arrow')).toBeNull();
    expect(root.querySelector('.wall__empty a')?.getAttribute('href')).toBe('/ingresso');
  });
  it('mostra inizialmente il primo quadro', async () => {
    const { root, current, previous, next, text } = await render();
    expect(root.querySelectorAll('.wall__item')).toHaveLength(2);
    expect(current()?.getAttribute('aria-label')).toBe(ARTWORK.title);
    expect(root.querySelectorAll('.wall__item[aria-hidden="true"]')).toHaveLength(1);
    expect(previous().hidden).toBe(true);
    expect(next().hidden).toBe(false);
    expect(text('.wall__status')).toBe('Quadro 1 di 2');
  });
  it('naviga tra i quadri rispettando gli estremi', async () => {
    const { fixture, current, previous, next, text } = await render();
    next().click();
    await fixture.whenStable();
    expect(current()?.getAttribute('aria-label')).toBe(SECOND_ARTWORK.title);
    expect(current()?.classList.contains('wall__item--round')).toBe(true);
    expect(previous().hidden).toBe(false);
    expect(next().hidden).toBe(true);
    expect(text('.wall__status')).toBe('Quadro 2 di 2');
    previous().click();
    await fixture.whenStable();
    expect(current()?.getAttribute('aria-label')).toBe(ARTWORK.title);
    expect(previous().hidden).toBe(true);
    expect(text('.wall__status')).toBe('Quadro 1 di 2');
  });
  it('mostra prezzo e metadati del quadro', async () => {
    const { current } = await render();
    expect(current()?.querySelector('.wall__price')?.textContent?.trim()).toBe('1.200 €');
    expect(current()?.querySelector('.wall__metadata')?.textContent?.trim()).toBe('2025 · Olio su tela · 40 × 30 cm');
  });
  it('non mostra il cartellino quando il prezzo è nascosto', async () => {
    const { current, previous, next } = await render([{ ...ARTWORK, priceVisible: false }]);
    expect(current()?.querySelector('.wall__price')).toBeNull();
    expect(previous().hidden).toBe(true);
    expect(next().hidden).toBe(true);
  });
  it('mostra lo stato dei quadri riservati e venduti', async () => {
    const { root } = await render([SECOND_ARTWORK, { ...ARTWORK, status: 'sold' }]);
    const cards = Array.from(root.querySelectorAll('.wall__price'), (card) => card.textContent?.trim());
    expect(cards).toEqual(['Riservato', 'Venduto']);
  });
});
```

## 11. Ultimo debug browser e fix geometrico (punto preciso di ripresa)

### Evidenza effettiva

Dopo `npm start`, screenshot Edge su `localhost:4200/in-vendita` del 15-12-2026 ore 23:47 (`Screenshot 2026-12-15 234719.webp`): header e menu visibili, voce In vendita attiva; sfondo fotografico caricato, ma quadro non visibile, cartellino giallo troncato sotto header, nome «I facchini di Santa Rosa», metadata «Acrilico su tela · 40 × 32 cm» in alto, freccia destra tagliata in alto, status «Quadro 1 di 8» in basso e scroll verticale. Non confondere questo con scena completata.

Per misurare, l'assistente ha dato lo script DevTools seguente (sola lettura); Edge ha mostrato avviso Self-XSS, spiegato all'utente che deve controllare il codice prima di incollarlo. Non serve disattivare la protezione. Comando diagnostico originale:

```js
console.table(
  [
    'main',
    'app-for-sale-page',
    '.wall',
    '.wall__camera',
    '.wall__item--current',
    '.wall__arrow--next',
  ].map((selector) => {
    const el = document.querySelector(selector);
    const css = getComputedStyle(el);
    return {
      element: selector,
      width: el.clientWidth,
      height: el.clientHeight,
      top: css.top,
      eyeLine: css.getPropertyValue('--eye-line'),
      eye: css.getPropertyValue('--eye'),
      k: css.getPropertyValue('--k'),
    };
  }),
);
```

Screenshot console `Screenshot 2026-12-15 235034.webp`:

| element | width | height | top | eyeLine | eye/k |
|---|---:|---:|---|---|---|
| main | 780 | 520 | auto | vuoto | vuoti |
| app-for-sale-page | 780 | 520 | auto | vuoto | vuoti |
| .wall | 780 | 520 | 0px | 0.42 | vuoti |
| .wall__camera | 780 | 520 | 0px | 0.42 | espressioni calc/min presenti |
| .wall__item--current | **0** | **0** | 0px | 0.42 | espressioni calc/min presenti |
| .wall__arrow--next | 48 | 48 | 0px | 0.42 | vuoti |

Le custom properties `--k`/`--eye` erano definite nella camera, non direttamente nella scena. Le espressioni CSS erano:

```css
.wall__camera {
  position: absolute;
  inset: 0;
  transform-origin: 0 0;
  --k: min(
    calc(var(--fill-h) * 100cqh / var(--max-h-cm)),
    calc(var(--fill-w) * 100cqw / var(--max-w-cm))
  );
  --eye: calc(var(--eye-line) * 100cqh);
}
```

Freccia inizialmente `top: calc(var(--eye-line) * 100cqh);`. Il problema di geometria è confermato dalle misure, ma la causa specifica delle unità container a zero non è stata dimostrata; non dare per certo che sia il browser o l'host Angular. `container-type: size` e layout vanno ancora verificati. Il `main` già in dump precedente usa `.full-bleed { padding: 0; min-height: 0; flex: 1; display: flex; }`, `body` è flex column min-height 100svh, `app-root` display contents, header/footer nel layout; nessuna modifica a questi file in questa sessione.

### Fix finale proposto (già integrato in §10)

Motivazione: riusare i calcoli geometrici puri testati come unica fonte di verità; eliminare dipendenza da `cqw/cqh` per scala e linea occhi, usare pixel calcolati dal ResizeObserver e custom properties sulla scena, condivise da quadro e frecce. Aggiungere import `wallScale`, `eyeMap`; sostituire solo callback `update` con quella del TS in §10; rimuovere `--k` e `--eye` dal blocco camera; `top: var(--eye)` alle frecce. Non modificare per ora le altre regole e variabili CSS né l'HTML. Con 520 px di altezza, eyeY attesa 218,4 px. Il valore di `--k` è in pixel per cm; width/height del quadro sono `calc(var(--w-cm) * var(--k))` e `calc(var(--h-cm) * var(--k))`.

**Stato:** utente ha risposto «ok adesso fammi il delta dump di questa conversazione come già sai». Non è stata inviata evidenza post-fix. Prima di procedere, chiedere/controllare resa attuale, misure e scroll; non affermare che il fix è riuscito. L'ultimo codice noto del componente e CSS è riportato con il fix applicato, per evitare di ripristinare per errore la versione a 0×0.

## 12. TODO aggiornati e prossimo passo

### Chiusi in sessione

- [x] Budget CSS 8/16 kB.
- [x] Ctrl+clic contatti.
- [x] Race reset durante invio contatti, con correzione dei test.
- [x] Query parameters e fragment nel menu.
- [x] Validazione errori API contatti e messaggio per errore `page`.
- [x] Geometria pura e moduli configurazione introdotti; test del primo blocco esplicitamente confermati, per gli altri via libera dell'utente senza log dettagliato.
- [x] Pipeline asset introdotta e prima pagina `/in-vendita` accessibile; non confondere con completamento della scena o verifica di tutte le varianti.

### Priorità immediata

- [ ] Verifica visiva post-fix con desktop/mobile, controllare che quadro e frecce non siano più a zero. Se occorre ripetere tabella DevTools; confrontare posizione e dimensioni effettive. Verificare anche la resa delle unità `cqw`/`cqh` rimaste (ombre, titolo, label, status, fallback CSS, frecce orizzontali).
- [ ] Eliminare scroll indesiderato e far sì che la scena occupi esattamente lo spazio disponibile del layout come Astro, senza tagliare header/footer o rompere le altre rotte. `min-height: 520px`, flex sizing, container query e header/footer sono da verificare, non cambiare arbitrariamente il layout. Confrontare `in-vendita.astro` e layout originale, anche `forceCollapsedNav` e comportamento della scena. L'utente non ha approvato una soluzione per lo scroll.
- [ ] Confermare test del componente e build; verificare corrispondenza del modello `Artwork`, chiavi copy, token CSS, fallback assente, formato prezzi e stato sold/reserved. La prima implementazione DOM non è una replica visiva verificata. Non assumere che il numero di test atteso equivalga a un log reale.

### Parete bianca, dopo verifica a riposo

- [ ] Analizzare codice reale originale `src/pages/in-vendita.astro`, `src/lib/muro-bianco-client.mjs`, `src/lib/muro-bianco.mjs`, `src/data/muro-bianco-scena.json`, test e dipendenze; GSAP solo dopo via libera dell'utente. Implementare posizione reale con `wallPositions`, camera e strip di sfondo, crossfade, walk, step e input; non limitarsi a mostrare/nascondere quadri. Adattare i test originali di markup dove pertinente.
- [ ] Zoom, pan, limiti risoluzione e hint; uso `zoomWebpSrcset`, `zoomImageUrl`, `zoomImageWidth`, HQ se presente. Wheel, swipe, keyboard, touch, pointer e reduced motion come originale. Preferenze/visti/like, controlli scena e UI in zoom da analizzare e migrare, senza duplicare localStorage.
- [ ] Animali: scheduler condiviso, gechi, farfalle, passaggio, keep-out, fascia tra trave e battiscopa, configurazione esistente §7–8; ottimizzazione asset animali ancora da fare. Non introdurre logica casuale non verificata contro originale.
- [ ] Montare una sola istanza `CartDrawerComponent` nella scena; input `zoomOpen`, `fallbackFocus`, metodi pubblici `open`/`close`. Usare `CartService.add/toggle/remove/contains` e `ArtworkPreferencesService`. Verificare visivamente contro Astro e gestire cleanup al cambio rotta di listener/observer/timer/rAF/GSAP/subscription. `ArtworkService.getForSale` include riservati e venduti recenti; carrello solo `getAvailableForSale()`.

### TODO preesistenti non ancora chiusi (riportati per continuità, non nuovo lavoro)

- [ ] Carrello persistito con soli slug non più disponibili: trigger nascosto se `cart.isEmpty()` e `removeUnavailable` scatta all'apertura; verificare caso e soluzione in integrazione.
- [ ] Mutazioni carrello durante POST (success chiama `clear()` su tutto), chiusura/riapertura durante invio, cancellazione subscription all'uscita scena; controllare prima di cambiare comportamento. `useGrouping: true` da confrontare con runtime per numeri a quattro cifre; verificare drawer e focus, Esc, backdrop, animazioni, accessibilità in browser originale e Angular.
- [ ] Fixture indipendenti dal catalogo reale nelle spec esistenti: alcune richiedono almeno due acquistabili e uno non in vendita. Nuovo spec scena usa fixture, non risolve il resto. Test generator schema/immagini; sync catalogo e asset al deploy e dopo upload. Parser front matter limitato allo schema originale; FE e Worker devono restare sincronizzati. Nessun CMS/API nuova decisa.
- [ ] Integrazione reale `/api/contact`, `/api/richiesta`, Origin, dev proxy, same-origin Cloudflare, fallback SPA. Test mock non sono end-to-end. Honeypot `website`, minimo 3 s `started_at`, risposta 201 anche quando Worker scarta spam: invariati.
- [ ] Restano `/i-miei-quadri`, `/dimmi-il-tuo-quadro`, `/home`, `/ingresso`, `/accedi` (stub anche originale), service worker/preload/asset scene/modalità lavori in corso/deploy. Ordine dopo In vendita da discutere. Nessuna nuova decisione su Spring, Git LFS, hosting, CMS, account, Stripe.

## 13. Limiti dell'archivio e decisioni da non trasformare in fatti

- Nessuno snapshot locale Angular, nessun accesso al browser dell'utente. Non ho eseguito npm test/build nella sua macchina. Le correzioni di test e codice comunicate dall'utente sono registrate; non sono note modifiche non comunicate.
- Alcune dichiarazioni precedenti dell'assistente (parità completa con Astro, conteggi attesi, verifiche dei test) erano più forti di quanto documentato dai log; usare evidenza reale e sorgente originale. Durante questo dump i valori originali della configurazione e i moduli puri sono stati letti dallo ZIP, non è stata eseguita una verifica completa del componente. La causa dello scroll e del valore cqh a zero resta aperta.
- Scelte introdotte dall'assistente e accettate come blocchi di lavoro: separazione helper di validazione, config TS invece di JSON, tsx per pipeline, WebP più grande come fallback, primo componente statico e poi geometria TS. Non sono nuovi requisiti del sito originale. Mantenere i contratti esterni. Non applicare altre modifiche durante il dump.
- In nuova conversazione caricare base e questo delta (oppure archivio unificato dall'utente) e ZIP originale. Non ricominciare la migrazione né chiedere di nuovo i dati già presenti. Riprendere da §11–12, previa conferma dell'utente sul prossimo intervento.
