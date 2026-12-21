# SAIC · Delta della sessione del 20–21 dicembre 2026

**Archivio del 21 dicembre 2026 · Frontend Angular · Pagina `/in-vendita`**

Questo file documenta esclusivamente gli interventi della conversazione successiva a `dump_saic_16-12-26.md`. Per risalire al codice precedente si usa prima il dump del 16 e, per le parti che non contiene, quello del 15. Il presente delta prevale per i file toccati. L’unione degli archivi resta a cura dell’utente.

## 1. Perimetro e cronologia

### 1.1 Punto di partenza verificato

Lo screenshot dell’utente su `localhost:4200/in-vendita` ha confermato che la scena a riposo visualizzava di nuovo quadro e freccia. Al centro compariva *I facchini di Santa Rosa*, con prezzo di 100 €, tecnica «Acrilico su tela», dimensioni 40 × 32 cm e indicatore «Quadro 1 di 8». Nell’inquadratura erano visibili intestazione e footer. L’utente ha approvato la resa. Il calcolo di scala e linea degli occhi in TypeScript appartiene al delta precedente. Lo screenshot documenta il caso desktop mostrato e non certifica l’assenza di scroll a qualsiasi altezza.

### 1.2 Ordine degli interventi

1. Prima consegna in `saic-parete-gsap.zip`, con quattro file nuovi, quattro file della pagina aggiornati, patch e istruzioni. Il movimento è stato portato sulla parete e sugli sfondi.
2. L’utente ha scelto di ricevere il codice inline per controllarlo prima della copia. Si è chiarito che il blocco già consegnato nello ZIP non andava riproposto. Su richiesta è stato mostrato il componente completo. Lo ZIP è una versione intermedia e riapplicarlo sovrascriverebbe gli interventi successivi.
3. Collegamento degli input della scena, verifica della transizione e risoluzione del test sul quadro in arrivo.
4. Zoom della camera e controlli del dettaglio, seguiti dal suggerimento temporizzato.
5. Montaggio del drawer esistente, selezione del quadro dalla parete e aggiornamento delle prove di integrazione.
6. Diagnosi del fallimento trasversale dei test in Windows. L’utente ha confermato la risoluzione dopo il riallineamento del percorso.

### 1.3 Ambito dei file

I percorsi sono relativi a `FE/ng`. Il § 5 archivia integralmente undici nuovi file e le quattro versioni aggiornate della pagina. Il § 2.5 riporta l’unica aggiunta al componente del carrello. Questi sono i sorgenti di riferimento della sessione ricostruiti e verificati nel progetto di prova, con possibili differenze di formattazione e di modifiche manuali locali. Non è disponibile una copia integrale del repository Angular dell’utente.

| Area | Modifica |
| --- | --- |
| Dipendenza | Per GSAP è stato indicato `npm install gsap@3.15.0` da `FE/ng`, conservando `package.json` e `package-lock.json`. Non sono disponibili i diff locali dei due file. |
| `src/app/lib/` | Nuovi `scene-walk.ts` e `scene-walk.spec.ts`. |
| `src/app/features/for-sale/` | Nuovi `wall-motion`, `wall-input`, `wall-zoom`, `wall-zoom-hint`, ciascuno con il proprio spec, e `wall-zoom-input.ts`. |
| `for-sale-page.component.*` | Aggiornati TypeScript, template, CSS e spec. |
| `cart-drawer/cart-drawer.component.ts` | Esposto lo stato di invio in sola lettura. |

La rotta, le funzioni geometriche, la configurazione, i servizi del carrello e delle preferenze, il catalogo, il copy e il contratto del Worker sono stati riutilizzati. Nessuna nuova configurazione del backend o delle API è stata introdotta. Le dipendenze impiegate soltanto per ricostruire e testare il frontend non fanno parte del delta applicativo.

## 2. Modifiche funzionali e motivazioni

### 2.1 Passo, posizione dei quadri e sfondo

Per evitare che clic successivi facciano avanzare il contatore prima della fine del movimento, `WalkController` separa la posizione confermata dalla destinazione. Riceve il numero di quadri, la funzione che esegue il movimento, la notifica di arrivo e un indice iniziale facoltativo. Con il catalogo vuoto la pagina evita di costruirlo. Un passo accetta soltanto −1 o +1, scarta gli estremi superati e rifiuta i comandi mentre è occupato. Anche `jump` usa il blocco, ma nessun nuovo comando di salto è stato collegato nella pagina. La callback di completamento è valida soltanto per il movimento che l’ha creata. Un errore sincrono del runner libera il blocco.

- `walkState` usa il progresso già trasformato dall’easing e calcola posizione della camera, traslazione relativa dei due sfondi e interpolazione della loro opacità.
- `WallMotion.layout` usa `wallPositions` tenendo conto delle dimensioni in centimetri, della larghezza della didascalia e della sporgenza del prezzo. Imposta i centri dei singoli elementi, centra il quadro corrente e posiziona le tre copie per ciascuna delle due strisce secondo il ritaglio cover.
- Il movimento normale usa GSAP per 3.000 ms con `easeInOutSine`. La dissolvenza delle strisce si svolge fra 0,40 e 0,85 del progresso. `stripShift` mantiene l’allineamento. A fine passo il codice ricentra e rimuove gli stili temporanei. In modalità movimento ridotto sovrappone i quadri e dissolve quello uscente in 400 ms. Una durata pari a zero conclude subito.
- `currentIndex` conserva la posizione precedente fino a `done()`. `targetIndex` identifica il quadro con classe `.wall__item--arriving`. All’arrivo cambiano stato, contatore e frecce. Se la freccia che aveva il focus scompare, il componente può trasferirlo a quella rimasta visibile senza sottrarlo a un altro controllo.
- Dopo il primo render, il componente osserva dimensioni, orientamento e caricamento dei caratteri. Salta la misurazione durante il movimento e la ripete all’arrivo. Conserva le variabili `--k` e `--eye` in pixel. La distruzione interrompe i tween e rimuove gli observer e i listener registrati.

### 2.2 Comandi della parete

Il collegamento degli input è separato dalla logica del passo, così frecce, tastiera, rotella e swipe rispettano gli stessi estremi e il medesimo blocco.

| Comando | Comportamento implementato |
| --- | --- |
| Tastiera | Frecce sinistra/destra senza modificatori. Non intercetta i comandi già gestiti, i campi di testo, i contenuti modificabili o un dialogo aperto. |
| Rotella e trackpad | Usa il delta sull’asse prevalente. Converte una riga in 16 px. Soglia configurata 30, pausa di 80 ms per distinguere la coda inerziale e azzeramento dell’accumulo dopo oltre 250 ms. Gli eventi nel passo non si accodano. |
| Swipe | Puntatore primario, distanza orizzontale di almeno 40 px, durata massima 600 ms e spostamento orizzontale maggiore di 1,5 volte quello verticale. Verso sinistra avanza. Secondo dito e `pointercancel` annullano il gesto. Esclusi pulsanti, link e dialoghi. |
| Zoom | Con zoom attivo la normale navigazione è sospesa. I gesti di dettaglio usano lo stesso `AbortSignal`. |

### 2.3 Zoom e qualità dell’immagine

La lente è disponibile soltanto quando la risoluzione del quadro consente un ingrandimento utile. `WallZoom.layout` usa `zoomImageWidth`, area disponibile al 96% in larghezza e al 92% in altezza, DPR limitato a 2 e soglia di offerta 1,5. Si trasforma la camera mantenendo separato lo spostamento orizzontale della parete.

- Fasi `idle`, `in`, `open`, `out`. La camera si anima in 1.800 ms, con variante a dissolvenza di 250 ms per movimento ridotto. La UI usa il tempo di dissolvenza configurato di 250 ms. Completare una transizione in corso e chiudere uno zoom già aperto sono due azioni distinte.
- La foto di base rimane sotto il livello di dettaglio `.wall__sharp`. Il secondo livello viene creato per il quadro corrente durante lo zoom e usa `zoomImageUrl`, `zoomWebpSrcset` e `sizes` dinamico. Rimane nascosto se il caricamento fallisce. La richiesta iniziale copre al massimo il dettaglio 2,5×, poi aumenta se la larghezza richiesta supera del 15% quella già impostata. In questa versione manca un ramo dedicato a `highQualityImageUrl`.
- La lente apre alla scala adattata. Doppio clic o doppio tocco aprono sul punto scelto oppure alternano dettaglio e vista adattata. Un tocco dura meno di 300 ms con spostamento inferiore a 10 px. Fra i due rilasci sono ammessi al massimo 350 ms e 30 px.
- Ctrl/Meta con rotella sopra l’opera può aprire lo zoom. A zoom aperto il gesto modifica la scala rispetto al puntatore. La rotella libera effettua il pan. Il trascinamento muove il dettaglio, il pinch a due dita aggiorna scala e centro. Per aprire con pinch si supera il 112% della distanza iniziale. `zoomAround` e `clampPan` vincolano il risultato.
- A zoom aperto Tab mantiene il focus sul comando di riduzione, Esc avvia la chiusura e le frecce orizzontali non cambiano quadro. Lo stato accessibile annuncia il titolo. Alla chiusura il focus torna alla lente oppure alla scena. Durante il resize si aggiornano geometria e limiti.

### 2.4 Suggerimento dello zoom

`bindZoomHint` utilizza il token esistente `ARTWORK_PREFERENCES_STORAGE` e la chiave `casa-di-ilaria.muro-aiuto` con valore `1`. Il suggerimento usa le stringhe `vendita.aiuto_zoom` e `vendita.aiuto_chiudi`.

- Dopo 7 secondi utili sul quadro, se lo zoom è disponibile, prova a collocare la scheda 12 px sotto la didascalia. Se manca spazio prima del contatore, prova sopra l’opera. Se interferisce con il titolo, si nasconde senza registrarla come vista.
- Dopo la visualizzazione si chiude automaticamente in 8 secondi oppure con pulsante o Esc. Se l’utente usa lo zoom prima della comparsa si registra la preferenza e si evita la spiegazione successiva.
- Il conteggio si sospende quando la scheda del browser è nascosta oppure un dialogo è aperto. Il cambio di quadro e la nuova misurazione riavviano il conteggio. `visibilitychange` e un `MutationObserver` sugli attributi `open` sincronizzano lo stato.
- Se lo storage non è accessibile, lo stato in memoria evita ripetizioni nella stessa visita. Alla distruzione si annullano timer, observer e listener.

### 2.5 Carrello e invio

È stato montato un solo `app-cart-drawer` nel ramo del catalogo non vuoto, prima di `.wall__camera`, per mantenere il pulsante e il pannello fuori dalle trasformazioni GSAP. `#cartDrawer` fornisce lo stato di invio. `[zoomOpen]="zoom.active()"` nasconde il trigger durante lo zoom e `[fallbackFocus]="scene"` permette di restituire il focus alla sezione se, dopo la rimozione dell’ultimo quadro, il trigger non è più visibile.

**Unica aggiunta in `src/app/features/for-sale/cart-drawer/cart-drawer.component.ts`**. Immediatamente dopo `protected readonly sending = signal(false);` è stata esposta la vista in sola lettura.

```ts
readonly isSending = this.sending.asReadonly();
```

Il servizio svuota l’intera selezione dopo un invio riuscito. Se l’utente chiude il pannello mentre attende la risposta, una nuova aggiunta dalla parete rischierebbe di essere cancellata. La pagina disabilita quindi il pulsante anche con drawer chiuso finché l’invio resta in corso. Il blocco riguarda questo controllo della pagina. Il metodo di invio del servizio è rimasto invariato.

- `WallArtwork.purchasable` viene calcolato con `cart.canAdd(artwork.slug)`. I quadri riservati o venduti restano visibili nel catalogo ma senza pulsante. Un prezzo nascosto non impedisce di selezionare un’opera disponibile.
- `cart.contains` controlla testo e `aria-pressed`. Il pulsante nella didascalia chiama `cart.toggle` e alterna «Aggiungi al carrello» e «Nel carrello». È disabilitato sui quadri non correnti, durante un passo, nello zoom e durante l’invio.
- Nel test della pagina sono stati isolati storage e API, mantenendo il vero `CartService`. Il doppio di `ArtworkService` fornisce `getForSale`, `getAvailableForSale` e `findBySlug`. Il § 5.5 riporta la variante di prova con `priceEur: null` nel caso di prezzo nascosto e le asserzioni aggiunte.
- **Caso ancora aperto**. Se nella selezione salvata rimangono esclusivamente slug non più disponibili, `cart.isEmpty()` può nascondere il trigger. La pulizia con `removeUnavailable()` avviene all’apertura. Questa sessione non ha cambiato quella regola.

## 3. Diagnostica e correzioni confermate dall’utente

### 3.1 Quadro in arrivo

Nel test di `ForSalePageComponent` «mantiene il quadro corrente fino all’arrivo e scarta i clic ripetuti», il controllo della classe `.wall__item--arriving` alla riga 114 della versione locale restituiva `undefined` anziché «Secondo quadro». Il log di quell’esecuzione riportava 32 file superati su 33, con 348 test superati e uno fallito su 349.

La versione di riferimento collega la classe a `i === targetIndex()`. Nel test, `WallMotion.prototype.play` viene sostituito con uno spy che lascia il passo in corso. Dopo due clic si aspetta `fixture.whenStable()` prima di leggere il DOM. Si verificano una sola chiamata, primo quadro ancora corrente, contatore invariato e secondo quadro in arrivo. Solo dopo si invoca `play.mock.calls[0][3]()` e si attende un altro aggiornamento prima di verificare contatore e scomparsa della classe. Il controllo sul pulsante del carrello disabilitato è stato aggiunto successivamente.

L’utente ha confermato «ok risolto». Non è stato fornito il diff locale della singola correzione. La sequenza sopra indica la versione funzionante archiviata, senza attribuire la causa a una modifica locale non documentata.

### 3.2 Angular NG0203 su Windows

Dopo l’integrazione del carrello il log condiviso riportava 13 file falliti e 22 superati su 35, con 95 test falliti e 271 superati su 366. Il problema investiva anche componenti e servizi estranei alla parete. Tra i token citati comparivano `Router`, `Console` e `HttpHandler`. Le tracce dello stesso errore usavano sia `FE/ng/node_modules/@angular/core` sia `fe/ng/node_modules/@angular/core`.

La prima verifica è stata eseguita da PowerShell nella cartella Angular.

```powershell
node -p "process.cwd()"
node -p "require('node:fs').realpathSync.native('.')"
```

| Comando | Finale del percorso restituito |
| --- | --- |
| `process.cwd()` | `…\Sito artista cipro ilaria\fe\ng` |
| `realpathSync.native('.')` | `…\Sito artista cipro ilaria\FE\ng` |

La differenza di maiuscole era reale. Il caricamento di Angular attraverso due identificatori di modulo diversi è la diagnosi compatibile con le tracce. Per riallineare il terminale al nome effettivo della cartella e ripulire la cache è stata fornita questa sequenza, partendo da `fe\ng`.

```powershell
Set-Location ..\..
Set-Location .\FE\ng
ng cache clean
ng test --watch=false
```

L’utente ha confermato «ok apposto». Non è stato incollato il riepilogo numerico del rilancio riuscito. Non attribuire al rilancio il conteggio del log precedente. È stato consigliato di riaprire anche VS Code dal percorso con `FE` maiuscolo. Non risulta necessaria una modifica ai provider o agli spec per questo incidente. Il cambio di percorso e la pulizia della cache sono stati suggeriti insieme, senza un esperimento che isolasse l’effetto dell’uno dall’altra.

## 4. Registro delle verifiche

### 4.1 Progetto di prova ricostruito

I controlli dell’assistente sono stati eseguiti su una ricostruzione parziale dai dump e dai materiali Astro. Catalogo di prova generato con 20 opere pubblicate e 8 in vendita. Compilazione Angular 21.2.28 con controlli TypeScript e template strict, Vitest 4.1.12 con jsdom e prove browser in Chromium. Il progetto di prova usa un avvio minimale della pagina. Il layout applicativo completo, il deploy e il Worker reale restano fuori da queste verifiche.

| Fase della ricostruzione | File di test superati | Test superati |
| --- | ---: | ---: |
| Passo e GSAP | 8 | 95 |
| Input | 9 | 104 |
| Zoom | 10 | 110 |
| Suggerimento | 11 | 119 |
| Ripristino delle dipendenze del carrello e dei relativi spec nella copia di prova | 17 | 205 |
| Integrazione finale della pagina con i due nuovi test | 17 | 207 |

Sono esecuzioni successive con insiemi di test in parte sovrapposti. Il totale della prima riga non riguarda i 95 fallimenti del log Windows. La differenza fra 119 e 205 comprende test preesistenti riportati nella copia di prova.

### 4.2 Copertura della scena

| Spec | Casi | Verifiche principali |
| --- | ---: | --- |
| `scene-walk.spec.ts` | 9 | Limiti e inizializzazione, passo e salto, callback obsolete, eccezione del runner, interpolazione nei due versi. |
| `wall-motion.spec.ts` | 4 | Trasformazioni e dissolvenza, ripristino degli stili, movimento ridotto, durata zero, distruzione. |
| `wall-input.spec.ts` | 9 | Tastiera e campi, rotella e inerzia, soglie dello swipe, cancellazione e rimozione dei listener. |
| `wall-zoom.spec.ts` | 6 | Risoluzione minima, ripristino, limiti di scala e pan, punto di apertura, movimento ridotto e distruzione. |
| `wall-zoom-hint.spec.ts` | 9 | Ritardi, sospensione con dialogo o scheda nascosta, cambio quadro, persistenza, storage non disponibile, spazio insufficiente e distruzione. |
| `for-sale-page.component.spec.ts` | 9 | Catalogo vuoto, stato iniziale, estremi e transizione, metadati e prezzo, riservati e venduti, sincronizzazione e rimozione dal carrello. |

### 4.3 Prove browser registrate nelle varie fasi

- Movimento osservato fra il primo e il secondo quadro con contatore ancora su «Quadro 1 di 8» durante il passo. Verificato il focus sulla freccia disponibile agli estremi. La prova in formato mobile è arrivata all’ottavo quadro.
- Provati apertura dello zoom e ritorno alla vista adattata, doppio gesto, caricamento della variante WebP da 2.400 px del primo quadro, pinch, resize e ripristino del focus. Le prove tattili sono state simulate in Chromium.
- Verificati collocamento del suggerimento su desktop e mobile e chiusura automatica. La misurazione usa l’ingombro della didascalia.
- Verificati selezione e contatore, persistenza al ricaricamento, trigger nascosto durante lo zoom, tastiera con dialogo aperto, Esc e ritorno del focus al trigger. Dopo la rimozione dell’ultima opera e la chiusura del pannello il focus torna alla parete.
- Una richiesta intercettata a `/api/richiesta` è rimasta in attesa con pannello chiuso. Il pulsante della parete è rimasto disabilitato. Alla risposta simulata 201 la selezione si è svuotata e il pulsante è tornato abilitato. Nessuna richiesta reale al Worker.
- Percorsi tutti gli otto quadri alle dimensioni 1.280 × 520, 320 × 520, 390 × 640 e 1.440 × 760. Non sono state rilevate sovrapposizioni fra pulsante di selezione e contatore in questi casi. Non si estende il risultato a tutti i viewport o al layout completo del sito.

## 5. Sorgenti e test della sessione

I percorsi partono da `FE/ng`. I blocchi seguenti contengono le versioni complete di riferimento, comprensive degli interventi successivi alla prima consegna GSAP. Per il drawer si applica soltanto l’aggiunta del § 2.5.

### 5.1 Passo e animazione della parete

#### `src/app/lib/scene-walk.ts`

```ts
export type WalkKind = 'step' | 'jump';
export type WalkRunner = (from: number, to: number, done: () => void, kind: WalkKind) => void;

export class WalkController {
  private current: number;
  private pending: (() => void) | null = null;

  constructor(
    private readonly count: number,
    private readonly run: WalkRunner,
    private readonly onArrival: (index: number) => void,
    initialIndex = 0,
  ) {
    if (!Number.isInteger(count) || count < 1) {
      throw new RangeError('count must be a positive integer');
    }
    this.current = Number.isInteger(initialIndex)
      ? Math.max(0, Math.min(initialIndex, count - 1))
      : 0;
  }

  get index(): number {
    return this.current;
  }

  get busy(): boolean {
    return this.pending !== null;
  }

  go(direction: number): boolean {
    if (direction !== -1 && direction !== 1) return false;
    return this.start(this.current + direction, 'step');
  }

  jump(to: number): boolean {
    return this.start(to, 'jump');
  }

  private start(to: number, kind: WalkKind): boolean {
    if (this.busy || !Number.isInteger(to) || to < 0 || to >= this.count || to === this.current) {
      return false;
    }

    // Solo lo spostamento in corso può confermare l'arrivo.
    const done = (): void => {
      if (this.pending !== done) return;
      this.pending = null;
      this.current = to;
      this.onArrival(to);
    };

    this.pending = done;
    try {
      this.run(this.current, to, done, kind);
    } catch (error) {
      if (this.pending === done) this.pending = null;
      throw error;
    }
    return true;
  }
}

// Il progresso ha già ricevuto la curva di accelerazione.
export function walkState(
  progress: number,
  fromCm: number,
  toCm: number,
  crossfadeStart: number,
  crossfadeEnd: number,
) {
  const delta = toCm - fromCm;
  const t = Math.max(0, Math.min(1, (progress - crossfadeStart) / (crossfadeEnd - crossfadeStart)));
  return {
    cameraCm: fromCm + progress * delta,
    outgoingCm: progress * delta,
    incomingCm: (progress - 1) * delta,
    mix: t * t * (3 - 2 * t),
  };
}
```

#### `src/app/lib/scene-walk.spec.ts`

```ts
import { describe, expect, it, vi } from 'vitest';
import { WalkController, walkState, type WalkRunner } from './scene-walk';

describe('WalkController', () => {
  function setup(index = 0) {
    const run = vi.fn<WalkRunner>();
    const arrival = vi.fn();
    const walk = new WalkController(3, run, arrival, index);
    return { walk, run, arrival, finish: (i = 0) => run.mock.calls[i][2]() };
  }

  it('rifiuta un catalogo vuoto e limita la posizione iniziale', () => {
    expect(() => new WalkController(0, vi.fn(), vi.fn())).toThrow(RangeError);
    expect(setup(-1).walk.index).toBe(0);
    expect(setup(8).walk.index).toBe(2);
  });

  it('rispetta gli estremi e accetta solo passi singoli', () => {
    const { walk, run } = setup();
    for (const delta of [-1, 0, 0.5, 2]) expect(walk.go(delta)).toBe(false);
    expect(run).not.toHaveBeenCalled();
    expect(setup(2).walk.go(1)).toBe(false);
    expect(walk.go(1)).toBe(true);
    expect(run).toHaveBeenCalledWith(0, 1, expect.any(Function), 'step');
  });

  it('ignora altri comandi durante il passo e aggiorna solo all’arrivo', () => {
    const { walk, run, arrival, finish } = setup(1);
    walk.go(1);
    expect(walk.busy).toBe(true);
    expect(walk.index).toBe(1);
    expect(walk.go(-1)).toBe(false);
    expect(walk.go(1)).toBe(false);
    expect(walk.jump(0)).toBe(false);
    expect(arrival).not.toHaveBeenCalled();
    finish();
    expect(walk.index).toBe(2);
    expect(walk.busy).toBe(false);
    expect(run).toHaveBeenCalledTimes(1);
    expect(arrival).toHaveBeenCalledWith(2);
  });

  it('ignora un completamento ripetuto anche durante il passo successivo', () => {
    const { walk, finish, arrival } = setup();
    walk.go(1);
    finish();
    walk.go(-1);
    finish();
    expect(walk.busy).toBe(true);
    expect(arrival).toHaveBeenCalledTimes(1);
    finish(1);
    expect(walk.index).toBe(0);
  });

  it('applica lo stesso blocco ai salti del corridoio', () => {
    const { walk, run, finish } = setup();
    for (const target of [-1, 0, 1.5, 3]) expect(walk.jump(target)).toBe(false);
    expect(walk.jump(2)).toBe(true);
    expect(run).toHaveBeenCalledWith(0, 2, expect.any(Function), 'jump');
    expect(walk.go(1)).toBe(false);
    finish();
    expect(walk.index).toBe(2);
  });

  it('si sblocca se il movimento non parte', () => {
    const { walk, run } = setup();
    run.mockImplementationOnce(() => {
      throw new Error('test');
    });
    expect(() => walk.go(1)).toThrow('test');
    expect(walk.busy).toBe(false);
    expect(walk.index).toBe(0);
    expect(walk.go(1)).toBe(true);
  });
});

describe('walkState', () => {
  it.each([
    [10, 110],
    [110, 10],
  ])('ricentra lo sfondo da %i a %i', (from, to) => {
    const start = walkState(0, from, to, 0.4, 0.85);
    const end = walkState(1, from, to, 0.4, 0.85);
    expect(start.cameraCm).toBe(from);
    expect(start.outgoingCm).toBeCloseTo(0);
    expect(start.mix).toBe(0);
    expect(end.cameraCm).toBe(to);
    expect(end.incomingCm).toBeCloseTo(0);
    expect(end.mix).toBe(1);
  });

  it('interpola i due sfondi con la stessa velocità e una dissolvenza graduale', () => {
    const state = walkState(0.5, 0, 100, 0.4, 0.8);
    expect(state.cameraCm).toBe(50);
    expect(state.outgoingCm).toBe(50);
    expect(state.incomingCm).toBe(-50);
    expect(state.mix).toBeCloseTo(0.15625);
  });
});
```

#### `src/app/features/for-sale/wall-motion.ts`

```ts
import { gsap } from 'gsap';

import type { CoverPlacement } from '../../lib/draw-cover';
import { EASINGS } from '../../lib/scene-easings';
import { walkState } from '../../lib/scene-walk';
import type { WallWalkConfig } from '../../lib/white-wall-config';
import {
  stripShift,
  wallPositions,
  type SceneViewport,
  type Size,
} from '../../lib/white-wall-geometry';

function translate(element: HTMLElement, x: number): void {
  element.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
}

export class WallMotion {
  private readonly wall: HTMLElement;
  private readonly items: HTMLElement[];
  private readonly strips: HTMLElement[];
  private positions: number[] = [];
  private scale = 0;
  private width = 0;
  private copyWidth = 0;
  private tween?: gsap.core.Tween;

  constructor(scene: HTMLElement) {
    this.wall = scene.querySelector<HTMLElement>('.wall__paintings')!;
    this.items = Array.from(this.wall.querySelectorAll<HTMLElement>('.wall__item'));
    this.strips = Array.from(scene.querySelectorAll<HTMLElement>('.wall__strip'));
  }

  layout(
    view: SceneViewport,
    scale: number,
    paintings: readonly { readonly size: Size }[],
    marginPx: number,
    place: CoverPlacement | null,
    index: number,
  ): void {
    this.scale = scale;
    const boxes = this.items.map((item, i) => {
      const label = item.querySelector<HTMLElement>('.wall__label');
      const price = item.querySelector<HTMLElement>('.wall__price');
      // Il cartellino sporge di un quarto della propria larghezza.
      const width = item.offsetWidth + (price?.offsetWidth ?? 0) / 2;
      return { wCm: paintings[i].size.w, labelPx: Math.max(label?.offsetWidth ?? 0, width) };
    });
    this.positions = wallPositions(boxes, view, scale, marginPx);
    this.items.forEach((item, i) => {
      item.style.left = `${this.positions[i] * scale}px`;
    });
    this.width = view.W;
    this.center(index);

    this.copyWidth = place?.width ?? 0;
    if (!place) return;
    for (const strip of this.strips) {
      strip.querySelectorAll<HTMLElement>('.wall__copy').forEach((copy, i) => {
        copy.style.left = `${place.x + (i - 1) * place.width}px`;
        copy.style.top = `${place.y}px`;
        copy.style.width = `${place.width}px`;
        copy.style.height = `${place.height}px`;
      });
    }
  }

  private center(index: number): void {
    translate(this.wall, Math.round(this.width / 2 - this.positions[index] * this.scale));
  }

  play(from: number, to: number, config: WallWalkConfig, done: () => void): void {
    if (!this.positions.length) {
      done();
      return;
    }

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const durationMs = reduced ? config.reducedMotionMs : config.durationMs;
    const source = this.items[from];
    const target = this.items[to];
    const oldLeft = source.style.left;
    const [outgoing, incoming] = this.strips;

    if (reduced) {
      // Sovrappone i quadri senza traslare l'immagine visibile.
      this.center(to);
      source.style.left = target.style.left;
      source.style.zIndex = '1';
    } else {
      this.wall.style.willChange = 'transform';
      for (const strip of this.strips) strip.style.willChange = 'transform';
    }

    const progress = { value: 0 };
    const draw = (): void => {
      if (reduced) {
        source.style.opacity = String(1 - progress.value);
        return;
      }
      const state = walkState(
        progress.value,
        this.positions[from],
        this.positions[to],
        config.crossfadeStart,
        config.crossfadeEnd,
      );
      translate(this.wall, this.width / 2 - state.cameraCm * this.scale);
      if (this.copyWidth && outgoing && incoming) {
        translate(outgoing, stripShift(state.outgoingCm, this.scale, this.copyWidth));
        translate(incoming, stripShift(state.incomingCm, this.scale, this.copyWidth));
        incoming.style.opacity = String(state.mix);
      }
    };

    const finish = (): void => {
      this.tween = undefined;
      this.center(to);
      source.style.left = oldLeft;
      source.style.zIndex = '';
      source.style.opacity = '';
      this.wall.style.willChange = '';
      for (const strip of this.strips) {
        strip.style.transform = '';
        strip.style.opacity = '';
        strip.style.willChange = '';
      }
      done();
    };

    if (durationMs === 0) {
      finish();
      return;
    }
    this.tween = gsap.to(progress, {
      value: 1,
      duration: durationMs / 1000,
      ease: reduced ? 'none' : EASINGS[config.easing],
      onUpdate: draw,
      onComplete: finish,
    });
  }

  destroy(): void {
    this.tween?.kill();
    this.tween = undefined;
  }
}
```

#### `src/app/features/for-sale/wall-motion.spec.ts`

```ts
import { gsap } from 'gsap';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WHITE_WALL_SCENE } from '../../data/white-wall-scene';
import { WallMotion } from './wall-motion';

describe('WallMotion', () => {
  const config = WHITE_WALL_SCENE.walk;
  let motion: WallMotion;

  function setup(reduced = false) {
    vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
    const scene = document.createElement('section');
    scene.innerHTML = `
      <div class="wall__strip"></div><div class="wall__strip"></div>
      <div class="wall__paintings">
        <article class="wall__item"></article>
        <article class="wall__item"></article>
      </div>`;
    const wall = scene.querySelector<HTMLElement>('.wall__paintings')!;
    const items = wall.querySelectorAll<HTMLElement>('.wall__item');
    const strips = scene.querySelectorAll<HTMLElement>('.wall__strip');
    motion = new WallMotion(scene);
    const painting = { size: { w: 40, h: 32 } };
    motion.layout(
      { W: 800, H: 600 },
      5,
      [painting, painting],
      32,
      { x: 0, y: 0, width: 800, height: 600 },
      0,
    );
    const done = vi.fn();
    const start = vi.spyOn(gsap, 'to');
    return { wall, items, strips, done, start };
  }

  afterEach(() => {
    motion?.destroy();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('muove la parete, miscela gli sfondi e ripristina la scena', () => {
    const { wall, strips, done, start } = setup();
    const origin = wall.style.transform;
    motion.play(0, 1, config, done);
    const tween = start.mock.results[0].value as gsap.core.Tween;
    tween.pause().progress(0.5);
    expect(tween.duration()).toBe(config.durationMs / 1000);
    expect(wall.style.transform).not.toBe(origin);
    expect(Number(strips[1].style.opacity)).toBeGreaterThan(0);
    expect(Number(strips[1].style.opacity)).toBeLessThan(1);
    expect(done).not.toHaveBeenCalled();
    tween.progress(1).kill();
    expect(done).toHaveBeenCalledTimes(1);
    expect(strips[1].style.opacity).toBe('');
    expect(strips[0].style.transform).toBe('');
    expect(wall.style.willChange).toBe('');
    motion.play(1, 0, config, done);
    (start.mock.results[1].value as gsap.core.Tween).progress(1);
    expect(wall.style.transform).toBe(origin);
  });

  it('con movimento ridotto sovrappone i quadri senza traslazione visibile', () => {
    const { wall, items, done, start } = setup(true);
    const left = items[0].style.left;
    motion.play(0, 1, config, done);
    const position = wall.style.transform;
    const tween = start.mock.results[0].value as gsap.core.Tween;
    tween.pause().progress(0.5);
    expect(tween.duration()).toBe(config.reducedMotionMs / 1000);
    expect(wall.style.transform).toBe(position);
    expect(items[0].style.left).toBe(items[1].style.left);
    expect(Number(items[0].style.opacity)).toBeCloseTo(0.5);
    tween.progress(1).kill();
    expect(items[0].style.left).toBe(left);
    expect(items[0].style.opacity).toBe('');
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('completa subito se la dissolvenza ha durata zero', () => {
    const { done, start } = setup(true);
    motion.play(0, 1, { ...config, reducedMotionMs: 0 }, done);
    expect(start).not.toHaveBeenCalled();
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('interrompe il tween alla distruzione senza confermare l’arrivo', () => {
    const { done, start } = setup();
    motion.play(0, 1, config, done);
    const tween = start.mock.results[0].value as gsap.core.Tween;
    const kill = vi.spyOn(tween, 'kill');
    motion.destroy();
    expect(kill).toHaveBeenCalledTimes(1);
    expect(done).not.toHaveBeenCalled();
  });
});
```

### 5.2 Navigazione e gesti

#### `src/app/features/for-sale/wall-input.ts`

```ts
import type { WallZoom } from './wall-zoom';
import { bindZoomInput } from './wall-zoom-input';
import type { WalkController } from '../../lib/scene-walk';
import type { WhiteWallConfig } from '../../lib/white-wall-config';

const WHEEL_GAP_MS = 80;
const WHEEL_RESET_MS = 250;
const LINE_PX = 16;
const SWIPE_MS = 600;
const SWIPE_RATIO = 1.5;

interface SwipeStart {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly time: number;
}

export function bindWallInput(
  scene: HTMLElement,
  controller: Pick<WalkController, 'busy' | 'go'>,
  input: WhiteWallConfig['input'],
  zoom?: WallZoom,
): () => void {
  const doc = scene.ownerDocument;
  const win = doc.defaultView!;
  const abort = new win.AbortController();
  const { signal } = abort;

  if (zoom) bindZoomInput(scene, zoom, () => controller.busy, signal);

  let total = 0;
  let lastWheel = 0;
  let held = false;
  let swipe: SwipeStart | null = null;

  const blocked = (event: Event): boolean =>
    !!zoom?.active() ||
    event.defaultPrevented ||
    !!doc.querySelector('dialog[open]') ||
    (event.target instanceof Element &&
      !!event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])'));

  doc.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || blocked(event)) return;

    event.preventDefault();
    controller.go(event.key === 'ArrowRight' ? 1 : -1);
  }, { signal });

  scene.addEventListener('wheel', (event) => {
    if (event.ctrlKey || event.metaKey || blocked(event)) return;
    event.preventDefault();

    const now = performance.now();
    const gap = now - lastWheel;
    lastWheel = now;

    // Scarta gli eventi durante il passo e la coda inerziale.
    if (controller.busy) {
      total = 0;
      held = true;
      return;
    }
    if (held && gap < WHEEL_GAP_MS) return;
    held = false;
    if (gap > WHEEL_RESET_MS) total = 0;

    const { deltaX, deltaY, deltaMode } = event;
    const delta = Math.abs(deltaY) >= Math.abs(deltaX) ? deltaY : deltaX;
    total += deltaMode === WheelEvent.DOM_DELTA_LINE ? delta * LINE_PX : delta;

    if (Math.abs(total) < input.wheelStep) return;
    const direction = total > 0 ? 1 : -1;
    total = 0;
    held = true;
    controller.go(direction);
  }, { passive: false, signal });

  scene.addEventListener('pointerdown', (event) => {
    // Un secondo puntatore annulla lo swipe.
    if (swipe || !event.isPrimary) {
      swipe = null;
      return;
    }
    if (event.button !== 0 || controller.busy || blocked(event)) return;
    if (!(event.target instanceof Element) || event.target.closest('button, a, dialog')) return;

    swipe = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
    };
  }, { signal });

  win.addEventListener('pointercancel', (event) => {
    if (swipe?.id === event.pointerId) swipe = null;
  }, { signal });

  win.addEventListener('pointerup', (event) => {
    if (!swipe || swipe.id !== event.pointerId) return;
    const start = swipe;
    swipe = null;

    if (blocked(event) || performance.now() - start.time > SWIPE_MS) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < input.swipePx || Math.abs(dx) <= SWIPE_RATIO * Math.abs(dy)) return;

    controller.go(dx < 0 ? 1 : -1);
  }, { signal });

  return () => abort.abort();
}
```

#### `src/app/features/for-sale/wall-input.spec.ts`

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bindWallInput } from './wall-input';

describe('bindWallInput', () => {
  const controller = { busy: false, go: vi.fn(() => true) };
  let scene: HTMLElement;
  let dispose: () => void;
  let now: number;

  beforeEach(() => {
    now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    controller.busy = false;
    controller.go.mockClear();
    scene = document.createElement('section');
    document.body.append(scene);
    dispose = bindWallInput(scene, controller, { wheelStep: 30, swipePx: 40 });
  });

  afterEach(() => {
    dispose();
    scene.remove();
    vi.restoreAllMocks();
  });

  function key(value: string, options: KeyboardEventInit = {}, target: EventTarget = document) {
    return target.dispatchEvent(new KeyboardEvent('keydown', {
      key: value, bubbles: true, cancelable: true, ...options,
    }));
  }

  function wheel(deltaY: number, options: WheelEventInit = {}) {
    return scene.dispatchEvent(new WheelEvent('wheel', {
      deltaY, cancelable: true, ...options,
    }));
  }

  function pointer(type: string, x: number, y = 0, id = 1) {
    const target = type === 'pointerdown' ? scene : window;
    target.dispatchEvent(new PointerEvent(type, {
      pointerId: id, isPrimary: id === 1, clientX: x, clientY: y,
    }));
  }

  it('naviga con le sole frecce orizzontali senza modificatori', () => {
    expect(key('ArrowRight')).toBe(false);
    key('ArrowLeft');
    expect(key('ArrowDown')).toBe(true);
    expect(key('ArrowRight', { altKey: true })).toBe(true);
    expect(controller.go.mock.calls).toEqual([[1], [-1]]);
  });

  it('lascia i comandi ai campi di testo e ai dialoghi aperti', () => {
    scene.innerHTML = '<input><dialog></dialog>';
    expect(key('ArrowRight', {}, scene.querySelector('input')!)).toBe(true);
    scene.querySelector('dialog')!.open = true;
    expect(key('ArrowRight')).toBe(true);
    expect(wheel(50)).toBe(true);
    expect(controller.go).not.toHaveBeenCalled();
  });

  it('somma i delta sull’asse dominante e converte le righe', () => {
    expect(wheel(10, { deltaX: -20 })).toBe(false);
    expect(controller.go).not.toHaveBeenCalled();
    wheel(-1, { deltaMode: 1 });
    expect(controller.go.mock.calls).toEqual([[-1]]);
  });

  it('azzera i delta dopo una pausa e lascia libero lo zoom del browser', () => {
    wheel(20);
    now = 251;
    wheel(15);
    expect(wheel(50, { ctrlKey: true })).toBe(true);
    expect(wheel(50, { metaKey: true })).toBe(true);
    expect(controller.go).not.toHaveBeenCalled();
  });

  it('scarta la coda inerziale anche dopo l’arrivo', () => {
    wheel(30);
    controller.busy = true;
    now = 3000;
    wheel(60);
    controller.busy = false;
    now += 79;
    wheel(60);
    expect(controller.go).toHaveBeenCalledTimes(1);
    now += 80;
    wheel(-30);
    expect(controller.go.mock.calls).toEqual([[1], [-1]]);
  });

  it('naviga in entrambi i versi anche al limite di tempo e distanza', () => {
    pointer('pointerdown', 80);
    now = 600;
    pointer('pointerup', 40);
    pointer('pointerdown', 20);
    pointer('pointerup', 90);
    expect(controller.go.mock.calls).toEqual([[1], [-1]]);
  });

  it('ignora gesti corti, diagonali o lenti', () => {
    pointer('pointerdown', 0);
    pointer('pointerup', 39);
    pointer('pointerdown', 0);
    pointer('pointerup', 60, 40);
    pointer('pointerdown', 0);
    now = 601;
    pointer('pointerup', 100);
    expect(controller.go).not.toHaveBeenCalled();
  });

  it('annulla lo swipe con un secondo dito o pointercancel', () => {
    pointer('pointerdown', 0);
    pointer('pointerdown', 10, 0, 2);
    pointer('pointerup', 100);
    pointer('pointerdown', 0);
    pointer('pointercancel', 30);
    pointer('pointerup', 100);
    expect(controller.go).not.toHaveBeenCalled();
  });

  it('rimuove i listener anche durante un gesto', () => {
    pointer('pointerdown', 0);
    dispose();
    pointer('pointerup', 100);
    expect(key('ArrowLeft')).toBe(true);
    expect(wheel(50)).toBe(true);
    expect(controller.go).not.toHaveBeenCalled();
  });
});
```

### 5.3 Zoom e controlli dello zoom

#### `src/app/features/for-sale/wall-zoom.ts`

```ts
import { computed, signal } from '@angular/core';
import { gsap } from 'gsap';

import { EASINGS } from '../../lib/scene-easings';
import type { WallZoomConfig } from '../../lib/white-wall-config';
import {
  cameraCss, clampPan, fitSize, isZoomOffered, maxScale, zoomAround, zoomCamera,
  type Point, type SceneViewport, type Size, type ZoomState,
} from '../../lib/white-wall-geometry';

const DETAIL_SCALE = 2.5;
const REST = { x: 0, y: 0, scale: 1 };

export class WallZoom {
  readonly phase = signal<'idle' | 'in' | 'open' | 'out'>('idle');
  readonly active = computed(() => this.phase() !== 'idle');
  readonly offered = signal(false);
  readonly imageWidth = signal(0);

  private camera!: HTMLElement;
  private view!: Size;
  private fitted!: Size;
  private eye = 0;
  private base = 1;
  private limit = 1;
  private state: ZoomState = REST;
  private tween?: gsap.core.Tween;

  constructor(private readonly config: WallZoomConfig) {}

  layout(camera: HTMLElement, view: SceneViewport, eye: number, size: Size, k: number, width: number): void {
    this.camera = camera;
    this.view = { w: view.W, h: view.H };
    this.eye = eye;
    this.fitted = fitSize(size.w / size.h, view, this.config.fitMargin);
    this.base = this.fitted.w / (size.w * k);
    this.limit = maxScale(width, this.fitted.w, window.devicePixelRatio, this.config.maxDpr);
    this.offered.set(isZoomOffered(this.limit, this.config.minimumOffered));

    if (this.active()) {
      this.tween?.progress(1);
      this.change(1, REST);
    }
  }

  open(relative?: Point): void {
    if (this.active() || !this.offered()) return;
    this.state = REST;
    this.imageWidth.set(Math.ceil(this.fitted.w * Math.min(DETAIL_SCALE, this.limit)));
    this.move(true, relative);
  }

  close(): void {
    if (this.phase() === 'open') this.move(false);
    else this.skip();
  }

  skip(): void {
    this.tween?.progress(1);
  }

  toggle(point: Point): void {
    this.change((this.state.scale > 1.05 ? 1 : DETAIL_SCALE) / this.state.scale, point, point, true);
  }

  // Il punto iniziale segue il puntatore o il centro del pinch.
  change(factor: number, start: Point, end = start, animate = false): void {
    if (this.phase() !== 'open') return;
    const scale = Math.max(1, Math.min(this.limit, this.state.scale * factor));
    const pos = zoomAround(this.state, start, scale);
    const pan = clampPan(
      { x: pos.x + end.x - start.x, y: pos.y + end.y - start.y },
      scale, this.fitted, this.view,
    );
    this.state = { ...pan, scale };
    const width = this.fitted.w * scale;
    if (width > this.imageWidth() * 1.15) this.imageWidth.set(Math.ceil(width));

    this.camera.style.transition = animate && !this.reduced() ? 'transform 250ms ease' : 'none';
    this.paint(1);
  }

  private reduced(): boolean {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }

  private paint(progress: number): void {
    const cx = this.view.w / 2;
    const target = {
      cx: cx + this.state.x,
      cy: this.view.h / 2 + this.state.y,
      s0: this.base * this.state.scale,
    };
    const camera = zoomCamera(progress, { cx, cy: this.eye }, target);
    this.camera.style.transform = cameraCss(camera, cx, this.eye);
  }

  private move(opening: boolean, relative?: Point): void {
    this.phase.set(opening ? 'in' : 'out');
    const reduced = this.reduced();
    const duration = reduced ? this.config.reducedMotionMs : this.config.durationMs;
    const style = this.camera.style;
    style.transition = 'none';
    const progress = { value: 0 };

    const finish = (): void => {
      this.tween = undefined;
      style.opacity = '';
      style.transition = '';
      this.phase.set(opening ? 'open' : 'idle');
      if (!opening) {
        style.transform = '';
        return;
      }
      this.paint(1);
      if (relative) {
        this.toggle({ x: relative.x * this.fitted.w, y: relative.y * this.fitted.h });
      }
    };

    if (!duration) return finish();
    this.tween = gsap.to(progress, {
      value: 1,
      duration: duration / 1000,
      ease: reduced ? 'none' : EASINGS[this.config.easing],
      onUpdate: () => {
        let p = progress.value;
        if (reduced) {
          style.opacity = String(Math.abs(1 - 2 * p));
          p = p < 0.5 ? 0 : 1;
        }
        this.paint(opening ? p : 1 - p);
      },
      onComplete: finish,
    });
  }

  destroy(): void {
    this.tween?.kill();
  }
}
```

#### `src/app/features/for-sale/wall-zoom-input.ts`

```ts
import type { Point } from '../../lib/white-wall-geometry';
import type { WallZoom } from './wall-zoom';

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const middle = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

export function bindZoomInput(
  scene: HTMLElement, zoom: WallZoom, busy: () => boolean, signal: AbortSignal,
): void {
  const doc = scene.ownerDocument;
  const win = doc.defaultView!;
  const points = new Map<number, Point>();
  type Tap = { point: Point; time: number };
  let start: Tap | null = null;
  let last: Tap | null = null;
  let span = 0;

  const artwork = (event: Event) => event.target instanceof Element
    ? event.target.closest<HTMLElement>('.wall__item--current .wall__artwork') : null;

  const centered = (p: Point) => {
    const rect = scene.getBoundingClientRect();
    return { x: p.x - rect.left - rect.width / 2, y: p.y - rect.top - rect.height / 2 };
  };

  const blocked = (e: Event) => e.defaultPrevented || busy() || !!doc.querySelector('dialog[open]');

  doc.addEventListener('keydown', (e) => {
    if (!zoom.active() || blocked(e)) return;
    if (!['Escape', 'Tab', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'Escape') zoom.close();
    if (e.key === 'Tab') scene.querySelector<HTMLButtonElement>('.wall__reduce')?.focus();
  }, { signal });

  scene.addEventListener('wheel', (e) => {
    if (blocked(e)) return;
    const modified = e.ctrlKey || e.metaKey;
    if (!zoom.active()) {
      if (!modified || !artwork(e) || !zoom.offered()) return;
      e.preventDefault();
      zoom.open();
      return;
    }
    e.preventDefault();
    if (modified) {
      const rate = e.deltaMode === 1 ? 0.05 : 0.01;
      zoom.change(Math.exp(-e.deltaY * rate), centered({ x: e.clientX, y: e.clientY }));
    } else {
      zoom.change(1, { x: 0, y: 0 }, { x: -e.deltaX, y: -e.deltaY });
    }
  }, { passive: false, signal });

  scene.addEventListener('pointerdown', (e) => {
    if (blocked(e) || e.button !== 0 || !(e.target instanceof Element)) return;
    if (e.target.closest('button, a, input, textarea, select, dialog')) return;
    if (zoom.active() && zoom.phase() !== 'open') {
      e.preventDefault();
      zoom.skip();
      return;
    }
    if (!zoom.active() && (!artwork(e) || !zoom.offered())) return;

    const point = { x: e.clientX, y: e.clientY };
    points.set(e.pointerId, point);
    if (points.size === 1) {
      start = { point, time: performance.now() };
    } else {
      start = last = null;
      const [a, b] = [...points.values()];
      span = Math.max(1, distance(a, b));
    }
  }, { signal });

  win.addEventListener('pointermove', (e) => {
    const prev = points.get(e.pointerId);
    if (!prev) return;
    const next = { x: e.clientX, y: e.clientY };
    points.set(e.pointerId, next);
    if (blocked(e)) return;
    if (points.size === 1) {
      zoom.change(1, prev, next);
      return;
    }
    if (points.size !== 2) return;

    const other = [...points.values()].find(p => p !== next)!;
    const length = distance(next, other);
    if (!zoom.active()) {
      if (length > span * 1.12) zoom.open();
      return;
    }

    zoom.change(
      length / Math.max(1, distance(prev, other)),
      centered(middle(prev, other)),
      centered(middle(next, other)),
    );
  }, { signal });

  win.addEventListener('pointercancel', (e) => {
    if (points.delete(e.pointerId)) start = last = null;
  }, { signal });

  win.addEventListener('pointerup', (e) => {
    if (!points.delete(e.pointerId) || !start || points.size) return;
    const now = performance.now();
    const point = { x: e.clientX, y: e.clientY };
    if (blocked(e) || now - start.time >= 300 || distance(start.point, point) >= 10) {
      last = null;
      return;
    }
    if (!last || now - last.time > 350 || distance(last.point, point) > 30) {
      last = { point, time: now };
      return;
    }
    last = null;
    if (zoom.active()) {
      zoom.toggle(centered(point));
    } else {
      const rect = artwork(e)?.getBoundingClientRect();
      if (!rect?.width || !rect.height) return;
      zoom.open({
        x: (point.x - rect.left) / rect.width - 0.5,
        y: (point.y - rect.top) / rect.height - 0.5,
      });
    }
  }, { signal });
}
```

#### `src/app/features/for-sale/wall-zoom.spec.ts`

```ts
import { gsap } from 'gsap';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WHITE_WALL_SCENE } from '../../data/white-wall-scene';
import { WallZoom } from './wall-zoom';

describe('WallZoom', () => {
  function setup(width = 3200) {
    vi.stubGlobal('devicePixelRatio', 1);
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const zoom = new WallZoom(WHITE_WALL_SCENE.zoom);
    const camera = document.createElement('div');
    zoom.layout(camera, { W: 1000, H: 800 }, 336, { w: 40, h: 32 }, 5, width);
    const spy = vi.spyOn(gsap, 'to');
    const tween = () => spy.mock.results.at(-1)!.value as gsap.core.Tween;
    return { zoom, camera, tween };
  }

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('esclude una foto con risoluzione insufficiente', () => {
    const { zoom } = setup(1200);
    expect(zoom.offered()).toBe(false);
    zoom.open();
    expect(zoom.active()).toBe(false);
  });

  it('ripristina la camera alla chiusura', () => {
    const { zoom, camera } = setup();
    zoom.open();
    expect(zoom.phase()).toBe('in');
    zoom.skip();
    expect(zoom.phase()).toBe('open');
    expect(camera.style.transform).toContain('scale(4.60000)');
    zoom.close();
    expect(zoom.phase()).toBe('out');
    zoom.skip();
    expect(zoom.active()).toBe(false);
    expect(camera.style.transform).toBe('');
  });

  it('limita scala e pan in base alla fotografia', () => {
    const { zoom, camera } = setup();
    zoom.open();
    zoom.skip();
    const origin = { x: 0, y: 0 };
    zoom.change(100, origin, { x: 5000, y: 5000 });
    expect(camera.style.transform).toContain('scale(16.00000)');
    expect(camera.style.transform).toContain('translate(1600.00px, 1280.00px)');
    zoom.toggle(origin);
    expect(camera.style.transform).toContain('scale(4.60000)');
  });

  it('apre sul dettaglio selezionato con il doppio tocco', () => {
    const { zoom, camera } = setup();
    zoom.open({ x: 0.25, y: 0 });
    zoom.skip();
    expect(camera.style.transform).toContain('scale(11.50000)');
    expect(camera.style.transform).toContain('translate(155.00px, 400.00px)');
  });

  it('rispetta la preferenza di movimento ridotto', () => {
    const { zoom, camera, tween } = setup();
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    zoom.open();
    const animation = tween();
    animation.pause().progress(0.5);
    expect(camera.style.opacity).toBe('0');
    animation.progress(1).kill();
    expect(camera.style.opacity).toBe('');
  });

  it('interrompe il movimento alla distruzione', () => {
    const { zoom, tween } = setup();
    zoom.open();
    const kill = vi.spyOn(tween(), 'kill');
    zoom.destroy();
    expect(kill).toHaveBeenCalledOnce();
  });
});
```

### 5.4 Suggerimento dello zoom

#### `src/app/features/for-sale/wall-zoom-hint.ts`

```ts
import type { PreferencesStorage } from '../../lib/artwork-preferences';
import {
  shouldShowZoomHint,
  ZOOM_HINT_DELAY_MS,
  ZOOM_HINT_DURATION_MS,
} from '../../lib/white-wall-geometry';

const HINT_KEY = 'casa-di-ilaria.muro-aiuto';

function placeHint(scene: HTMLElement, card: HTMLElement): boolean {
  const item = scene.querySelector('.wall__item--current');
  const label = item?.querySelector('.wall__label');
  const artwork = item?.querySelector('.wall__artwork');
  if (!label || !artwork) return false;

  const title = scene.querySelector('.wall__title');
  const status = scene.querySelector('.wall__status');
  const gap = 12;
  const bounds = scene.getBoundingClientRect();
  const bottom = status?.getBoundingClientRect().top ?? bounds.bottom;
  const top = title?.getBoundingClientRect().bottom ?? bounds.top;
  const below = label.getBoundingClientRect().bottom + gap;
  const above = artwork.getBoundingClientRect().top - gap - card.offsetHeight;

  const y = below + card.offsetHeight <= bottom - 4 ? below : above;
  if (y < top + 4) return false;

  card.style.top = `${Math.round(y - bounds.top)}px`;
  return true;
}

export function bindZoomHint(
  scene: HTMLElement,
  storage: PreferencesStorage | null,
  canShow: () => boolean,
) {
  const doc = scene.ownerDocument;
  const win = doc.defaultView!;
  const card = scene.querySelector<HTMLElement>('.wall__hint')!;
  const abort = new win.AbortController();
  const { signal } = abort;

  let elapsed = 0;
  let since: number | null = null;
  let timer = 0;
  let closeTimer = 0;
  let shown = false;
  let zoomed = false;

  function seen(): boolean {
    try {
      return storage?.getItem(HINT_KEY) === '1';
    } catch {
      return false;
    }
  }

  function remember(): void {
    try {
      storage?.setItem(HINT_KEY, '1');
    } catch {
      // Lo stato resta valido per questa visita.
    }
  }

  function hide(): void {
    win.clearTimeout(closeTimer);
    card.hidden = true;
  }

  function pause(): void {
    win.clearTimeout(timer);
    if (since !== null) elapsed += performance.now() - since;
    since = null;
  }

  function sync(): void {
    const visible = !doc.hidden && !doc.querySelector('dialog[open]');
    const offered = canShow();
    if (!visible || !offered || zoomed) {
      pause();
      hide();
      return;
    }
    if (shown || seen() || since !== null) return;

    if (shouldShowZoomHint({ seen: false, alreadyZoomed: zoomed, offered, visible, idleMs: elapsed })) {
      card.hidden = false;
      if (!placeHint(scene, card)) {
        hide();
        return;
      }
      shown = true;
      remember();
      closeTimer = win.setTimeout(hide, ZOOM_HINT_DURATION_MS);
      return;
    }

    since = performance.now();
    timer = win.setTimeout(() => {
      pause();
      sync();
    }, Math.ceil(ZOOM_HINT_DELAY_MS - elapsed));
  }

  function restart(): void {
    pause();
    hide();
    elapsed = 0;
    sync();
  }

  function onZoom(): void {
    if (zoomed) return;
    zoomed = true;
    pause();
    hide();
    if (!shown) remember();
  }

  card.querySelector('button')!.addEventListener('click', hide, { signal });
  doc.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !card.hidden) hide();
  }, { signal });
  doc.addEventListener('visibilitychange', sync, { signal });

  const observer = new win.MutationObserver(sync);
  observer.observe(doc.body, { subtree: true, attributes: true, attributeFilter: ['open'] });

  function destroy(): void {
    abort.abort();
    observer.disconnect();
    pause();
    hide();
  }

  return { restart, onZoom, destroy };
}
```

#### `src/app/features/for-sale/wall-zoom-hint.spec.ts`

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bindZoomHint } from './wall-zoom-hint';

describe('bindZoomHint', () => {
  const key = 'casa-di-ilaria.muro-aiuto';
  const storage = {
    getItem: vi.fn((): string | null => null),
    setItem: vi.fn(),
  };
  let scene: HTMLElement;
  let card: HTMLElement;
  let hint: ReturnType<typeof bindZoomHint>;
  let allowed: boolean;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    allowed = true;
    storage.getItem.mockReset();
    storage.setItem.mockReset();
    scene = document.createElement('section');
    scene.innerHTML = `
      <article class="wall__item--current">
        <div class="wall__artwork"></div>
        <div class="wall__label"></div>
      </article>
      <div class="wall__hint" hidden><button></button></div>
      <dialog></dialog>`;
    document.body.append(scene);
    scene.getBoundingClientRect = () => new DOMRect(0, 0, 800, 600);
    card = scene.querySelector<HTMLElement>('.wall__hint')!;
    hint = bindZoomHint(scene, storage, () => allowed);
    hint.restart();
  });

  afterEach(() => {
    hint.destroy();
    scene.remove();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('compare dopo 7 secondi e si chiude dopo altri 8', () => {
    vi.advanceTimersByTime(6999);
    expect(card.hidden).toBe(true);
    vi.advanceTimersByTime(1);
    expect(card.hidden).toBe(false);
    expect(storage.setItem).toHaveBeenCalledWith(key, '1');
    vi.advanceTimersByTime(8000);
    expect(card.hidden).toBe(true);
  });

  it('sospende il conteggio mentre è aperto un dialogo', async () => {
    const dialog = scene.querySelector('dialog')!;
    vi.advanceTimersByTime(3000);
    dialog.open = true;
    await Promise.resolve();
    vi.advanceTimersByTime(10000);
    dialog.open = false;
    await Promise.resolve();
    vi.advanceTimersByTime(3999);
    expect(card.hidden).toBe(true);
    vi.advanceTimersByTime(1);
    expect(card.hidden).toBe(false);
  });

  it('riparte da zero sul quadro successivo', () => {
    vi.advanceTimersByTime(6000);
    allowed = false;
    hint.restart();
    vi.advanceTimersByTime(3000);
    expect(card.hidden).toBe(true);
    allowed = true;
    hint.restart();
    vi.advanceTimersByTime(6999);
    expect(card.hidden).toBe(true);
    vi.advanceTimersByTime(1);
    expect(card.hidden).toBe(false);
  });

  it('non compare dopo uno zoom manuale', () => {
    hint.onZoom();
    hint.restart();
    vi.advanceTimersByTime(7000);
    expect(card.hidden).toBe(true);
    expect(storage.setItem).toHaveBeenCalledWith(key, '1');
  });

  it('rispetta la preferenza salvata', () => {
    storage.getItem.mockReturnValue('1');
    vi.advanceTimersByTime(7000);
    expect(card.hidden).toBe(true);
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('non ricompare nella stessa visita se lo storage fallisce', () => {
    storage.setItem.mockImplementation(() => { throw new Error('test'); });
    vi.advanceTimersByTime(7000);
    expect(card.hidden).toBe(false);
    card.querySelector('button')!.click();
    expect(card.hidden).toBe(true);
    hint.restart();
    vi.advanceTimersByTime(7000);
    expect(card.hidden).toBe(true);
  });

  it('conta solo il tempo trascorso nella scheda visibile', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get');
    vi.advanceTimersByTime(2000);
    hidden.mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(20000);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(4999);
    expect(card.hidden).toBe(true);
    vi.advanceTimersByTime(1);
    expect(card.hidden).toBe(false);
  });

  it('non registra il suggerimento se manca spazio', () => {
    scene.getBoundingClientRect = () => new DOMRect(0, 0, 800, 10);
    vi.advanceTimersByTime(7000);
    expect(card.hidden).toBe(true);
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('annulla il timer quando si lascia la pagina', () => {
    hint.destroy();
    vi.advanceTimersByTime(7000);
    expect(storage.setItem).not.toHaveBeenCalled();
  });
});
```

### 5.5 Pagina integrata

#### `src/app/features/for-sale/for-sale-page.component.ts`

```ts
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { ARTWORK_PREFERENCES_STORAGE } from '../../core/artworks/artwork-preferences.service';
import { CartService } from '../../core/artworks/cart.service';
import { ArtworkService } from '../../core/artworks/artwork.service';
import { StringsService } from '../../core/strings/strings.service';
import { Artwork } from '../../data/artwork.model';
import { WHITE_WALL_SCENE } from '../../data/white-wall-scene';
import { WHITE_WALL_BACKGROUNDS } from '../../data/white-wall-backgrounds.generated';
import { displayedSize, formatPrice, metadataLine } from '../../lib/artwork-details';
import { WalkController } from '../../lib/scene-walk';
import { coverBand, Size, wallScale, eyeMap } from '../../lib/white-wall-geometry';
import { CartDrawerComponent } from './cart-drawer/cart-drawer.component';
import { bindWallInput } from './wall-input';
import { WallMotion } from './wall-motion';
import { WallZoom } from './wall-zoom';
import { bindZoomHint } from './wall-zoom-hint';

interface WallArtwork {
  readonly artwork: Artwork;
  readonly size: Size;
  readonly metadata: string;
  readonly priceCard: string | null;
  readonly purchasable: boolean;
}

@Component({
  selector: 'app-for-sale-page',
  imports: [RouterLink, CartDrawerComponent],
  templateUrl: './for-sale-page.component.html',
  styleUrl: './for-sale-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForSalePageComponent {
  private readonly artworkService = inject(ArtworkService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly storage = inject(ARTWORK_PREFERENCES_STORAGE);
  private controller?: WalkController;

  protected readonly strings = inject(StringsService);
  protected readonly cart = inject(CartService);
  protected readonly config = WHITE_WALL_SCENE;
  protected readonly zoom = new WallZoom(this.config.zoom);
  protected readonly backgrounds = WHITE_WALL_BACKGROUNDS;
  protected readonly horizontal = this.config.orientations.horizontal;
  protected readonly vertical = this.config.orientations.vertical;

  protected readonly fallbackBackground = this.backgrounds.horizontal ?? this.backgrounds.vertical;

  protected readonly paintings: readonly WallArtwork[] = this.artworkService.getForSale().map((artwork) => ({
    artwork,
    size: displayedSize(artwork.dimensionsCm, artwork.imageWidth / artwork.imageHeight, artwork.shape),
    metadata: metadataLine(artwork, this.strings.t('quadro.dimensioni')),
    priceCard: this.getPriceCard(artwork),
    purchasable: this.cart.canAdd(artwork.slug),
  }));

  protected readonly maxCm: Size = {
    w: Math.max(1, ...this.paintings.map(({ size }) => size.w)),
    h: Math.max(1, ...this.paintings.map(({ size }) => size.h)),
  };
  protected readonly targetIndex = signal<number | null>(null);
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

    let restoreFocus = false;
    afterRenderEffect(() => {
      const phase = this.zoom.phase();
      const scene = this.sceneRef().nativeElement;
      if (phase === 'open') {
        restoreFocus = true;
        scene.querySelector<HTMLButtonElement>('.wall__reduce')?.focus({ preventScroll: true });
      } else if (phase === 'idle' && restoreFocus) {
        restoreFocus = false;
        const lens = scene.querySelector<HTMLButtonElement>('.wall__lens');
        (lens ?? scene).focus({ preventScroll: true });
      }
    });
  }

  protected navigate(delta: number): void {
    if (!this.zoom.active()) this.controller?.go(delta);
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

  private arrive(scene: HTMLElement, index: number): void {
    this.currentIndex.set(index);
    this.targetIndex.set(null);

    // Se la freccia attiva scompare, passa il focus a quella opposta.
    const focused = scene.ownerDocument.activeElement;
    if (!focused || !scene.contains(focused) || !focused.matches('.wall__arrow')) return;
    afterNextRender(() => {
      const active = scene.ownerDocument.activeElement;
      if (focused.hasAttribute('hidden') && (active === focused || active === scene.ownerDocument.body)) {
        scene.querySelector<HTMLButtonElement>('.wall__arrow:not([hidden])')?.focus({ preventScroll: true });
      }
    }, { injector: this.injector });
  }

  // Rimanda le misurazioni fino al termine del movimento.
  private observeScene(): void {
    if (!this.paintings.length) return;
    const scene = this.sceneRef().nativeElement;
    const motion = new WallMotion(scene);
    const camera = scene.querySelector<HTMLElement>('.wall__camera')!;
    const controller = new WalkController(
      this.paintings.length,
      (from, to, done) => {
        hint.restart();
        this.targetIndex.set(to);
        motion.play(from, to, this.config.walk, done);
      },
      (index) => {
        this.arrive(scene, index);
        update();
      },
    );
    this.controller = controller;

    const hint = bindZoomHint(
      scene,
      this.storage,
      () => !controller.busy && !this.zoom.active() && this.zoom.offered(),
    );

    effect(() => {
      if (this.zoom.active()) hint.onZoom();
    }, { injector: this.injector });

    this.destroyRef.onDestroy(hint.destroy);
    this.destroyRef.onDestroy(bindWallInput(scene, controller, this.config.input, this.zoom));
    const portraitQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(orientation: portrait)') : null;

    const update = (): void => {
      if (controller.busy) return;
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
      motion.layout(view, k, this.paintings, this.config.spacing.marginPx, band.place, controller.index);
      const { size, artwork } = this.paintings[controller.index];
      this.zoom.layout(camera, view, eyeY, size, k, artwork.zoomImageWidth);
      this.beamBottom.set(Math.max(0, Math.round(band.beamBottomY)));
      hint.restart();
    };

    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (observer) observer.observe(scene);
    else window.addEventListener('resize', update);
    document.fonts?.ready.then(() => {
      if (!this.destroyRef.destroyed) update();
    });
    portraitQuery?.addEventListener('change', update);
    update();
    this.destroyRef.onDestroy(() => {
      this.zoom.destroy();
      motion.destroy();
      observer?.disconnect();
      if (!observer) window.removeEventListener('resize', update);
      portraitQuery?.removeEventListener('change', update);
    });
  }
}
```

#### `src/app/features/for-sale/for-sale-page.component.html`

```html
<section
  #scene
  class="wall"
  tabindex="-1"
  [class.wall--zoom]="zoom.active()"
  [style.--ui-fade.ms]="config.zoom.uiFadeMs"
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
    <app-cart-drawer
      #cartDrawer
      [zoomOpen]="zoom.active()"
      [fallbackFocus]="scene"
    />

    <div class="wall__camera">
      <div class="wall__css-background" aria-hidden="true"></div>
      @if (fallbackBackground; as background) {
        <div class="wall__background" aria-hidden="true">
          @for (layer of [0, 1]; track layer) {
            <div class="wall__strip">
              @for (slot of [-1, 0, 1]; track slot) {
                <div class="wall__copy">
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
            </div>
          }
        </div>
      }
      <div class="wall__paintings">
        @for (painting of paintings; track painting.artwork.slug; let i = $index) {
          <article
            class="wall__item"
            [class.wall__item--current]="i === currentIndex()"
            [class.wall__item--arriving]="i === targetIndex()"
            [class.wall__item--round]="painting.artwork.shape === 'round'"
            [attr.aria-label]="painting.artwork.title"
            [attr.aria-hidden]="i !== currentIndex() ? 'true' : null"
            [style.--w-cm]="painting.size.w"
            [style.--h-cm]="painting.size.h"
          >
            <div class="wall__artwork" [class.wall__artwork--zoomable]="i === currentIndex() && zoom.offered()">
              <picture>
                <source type="image/avif" [srcset]="painting.artwork.wallAvifSrcset" sizes="(min-width: 900px) 40vw, 72vw" />
                <source type="image/webp" [srcset]="painting.artwork.wallWebpSrcset" sizes="(min-width: 900px) 40vw, 72vw" />
                <img
                  class="wall__artwork-image"
                  [src]="painting.artwork.imageUrl"
                  [alt]="painting.artwork.alt"
                  [width]="painting.artwork.imageWidth"
                  [height]="painting.artwork.imageHeight"
                  [loading]="i <= currentIndex() + 1 ? 'eager' : 'lazy'"
                  decoding="async"
                  draggable="false"
                />
              </picture>
              @if (i === currentIndex() && zoom.active()) {
                <img
                  #sharp
                  class="wall__sharp"
                  [sizes]="zoom.imageWidth() + 'px'"
                  [srcset]="painting.artwork.zoomWebpSrcset"
                  [src]="painting.artwork.zoomImageUrl"
                  [class.wall__sharp--visible]="zoom.phase() !== 'in'"
                  alt="" draggable="false" decoding="async" hidden
                  (load)="sharp.hidden = false"
                  (error)="sharp.hidden = true"
                />
              }
              <span [class.wall__price]="painting.priceCard !== null">
                {{ painting.priceCard }}
                @if (i === currentIndex() && targetIndex() === null && zoom.offered()) {
                  <button type="button" class="wall__lens"
                    [disabled]="zoom.active()"
                    [attr.aria-label]="strings.t('vendita.ingrandisci')"
                    [title]="strings.t('vendita.lente')"
                    (click)="zoom.open()">
                    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                      <circle cx="10.5" cy="10.5" r="6" />
                      <path d="M15 15l5.5 5.5M10.5 8v5M8 10.5h5" />
                    </svg>
                  </button>
                }
              </span>
            </div>
            <div class="wall__label">
              <h2 class="wall__name">{{ painting.artwork.title }}</h2>
              @if (painting.metadata) {
                <p class="wall__metadata">{{ painting.metadata }}</p>
              }

              @if (painting.purchasable) {
                @let selected = cart.contains(painting.artwork.slug);

                <button
                  type="button"
                  class="wall__cart-toggle"
                  [attr.aria-pressed]="selected"
                  [disabled]="i !== currentIndex() || targetIndex() !== null || zoom.active() || cartDrawer.isSending()"
                  (click)="cart.toggle(painting.artwork.slug)"
                >
                  {{ strings.t(selected ? 'quadro.nel_carrello' : 'quadro.aggiungi') }}
                </button>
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
      [disabled]="zoom.active()"
      [attr.aria-disabled]="targetIndex() !== null ? 'true' : null"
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
      [disabled]="zoom.active()"
      [attr.aria-disabled]="targetIndex() !== null ? 'true' : null"
      [hidden]="!hasNext()"
      [attr.aria-label]="strings.t('vendita.successivo')"
      (click)="navigate(1)"
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
        <path d="M9 5l7 7-7 7" />
      </svg>
    </button>
    <div role="status" aria-live="polite">
      <div class="wall__hint" hidden>
        <span>{{ strings.t('vendita.aiuto_zoom') }}</span>
        <button type="button">{{ strings.t('vendita.aiuto_chiudi') }}</button>
      </div>
    </div>

    <p class="wall__status" role="status" aria-live="polite">
      {{ zoom.phase() === 'open'
        ? strings.t('quadro.dialogo', { titolo: paintings[currentIndex()].artwork.title })
        : positionText() }}
    </p>
    @if (zoom.phase() === 'open') {
      <button type="button" class="wall__reduce"
        [attr.aria-label]="strings.t('vendita.riduci')" (click)="zoom.close()">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6" />
          <path d="M15 15l5.5 5.5M8 10.5h5" />
        </svg>
      </button>
    }
  }
</section>
```

#### `src/app/features/for-sale/for-sale-page.component.css`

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
.wall__strip {
  position: absolute;
  inset: 0;
}
.wall__strip + .wall__strip { opacity: 0; }
.wall__copy {
  position: absolute;
  width: 100%;
  height: 100%;
  left: 0;
  top: 0;
}
.wall__copy:first-child { left: -100%; transform: scaleX(-1); }
.wall__copy:last-child { left: 100%; transform: scaleX(-1); }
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
.wall__item--current,
.wall__item--arriving { visibility: visible; }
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
.wall__arrow, .wall__lens, .wall__reduce {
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
.wall__arrow svg, .wall__lens svg, .wall__reduce svg {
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

.wall--zoom, .wall__artwork--zoomable { touch-action: none; }
.wall--zoom .wall__camera { cursor: grab; }
.wall--zoom .wall__camera:active { cursor: grabbing; }

.wall__sharp {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  object-fit: cover;
  pointer-events: none;
  opacity: 0;
}
.wall__sharp--visible { opacity: 1; }

.wall__lens, .wall__reduce {
  top: 0.5rem;
  right: 0.5rem;
  transform: none;
}

.wall__price .wall__lens {
  top: 50%;
  right: 100%;
  transform: translateY(-50%);
  pointer-events: auto;
}

.wall__reduce { top: 1rem; right: 1rem; z-index: 5; }

.wall__title, .wall__arrow, .wall__status, .wall__label, .wall__price, .wall__lens {
  transition: opacity var(--ui-fade, 250ms) linear;
}

.wall--zoom :is(.wall__title, .wall__arrow, .wall__status, .wall__label, .wall__price, .wall__lens) {
  opacity: 0;
  pointer-events: none;
}

/* Suggerimento dello zoom tra le due frecce. */
.wall__hint:not([hidden]) {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  z-index: 4;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  box-sizing: border-box;
  width: min(288px, calc(96cqw - 112px));
  padding: 0.5rem 0.5rem 0.5rem 0.9rem;
  border-radius: 0.6rem;
  background: var(--price-tag-bg);
  color: var(--price-tag-text);
  font: 0.9375rem / 1.3 var(--font-serif);
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.28);
}

.wall__hint button {
  flex: none;
  min-width: 44px;
  min-height: 44px;
  padding: 0 0.6rem;
  border: 0;
  border-radius: 0.4rem;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 700;
  text-decoration: underline;
  cursor: pointer;
}

@media (prefers-reduced-motion: no-preference) {
  .wall__hint:not([hidden]) { animation: hint-in 250ms linear; }
}

@keyframes hint-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

.wall__cart-toggle {
  margin-top: 0.4rem;
  min-height: 44px;
  padding: 0.5rem 1.1rem;
  border: 2px solid var(--color-wood);
  border-radius: 999px;
  background: transparent;
  color: var(--color-wood);
  font: inherit;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
}

.wall__cart-toggle[aria-pressed='true'] {
  background: var(--color-wood);
  color: var(--color-paper);
}

.wall__cart-toggle:disabled {
  cursor: default;
}
```

#### `src/app/features/for-sale/for-sale-page.component.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ARTWORK_PREFERENCES_STORAGE } from '../../core/artworks/artwork-preferences.service';
import { PurchaseRequestApiService } from '../../core/api/purchase-request-api.service';
import { CartService } from '../../core/artworks/cart.service';
import { ArtworkService } from '../../core/artworks/artwork.service';
import { Artwork } from '../../data/artwork.model';
import { ForSalePageComponent } from './for-sale-page.component';
import { WallMotion } from './wall-motion';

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
  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function render(artworks: readonly Artwork[] = [ARTWORK, SECOND_ARTWORK]) {
    TestBed.configureTestingModule({
      imports: [ForSalePageComponent],
      providers: [
        provideRouter([]),
        { provide: ARTWORK_PREFERENCES_STORAGE, useValue: null },
        { provide: PurchaseRequestApiService, useValue: { submit: vi.fn() } },
        {
          provide: ArtworkService,
          useValue: {
            getForSale: () => artworks,
            getAvailableForSale: () =>
              artworks.filter((item) => item.forSale && item.status === 'available'),
            findBySlug: (slug: string) => artworks.find((item) => item.slug === slug),
          },
        },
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
    expect(root.querySelector('app-cart-drawer')).toBeNull();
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
    vi.spyOn(WallMotion.prototype, 'play').mockImplementation((_from, _to, _config, done) => done());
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
  it('mantiene il quadro corrente fino all’arrivo e scarta i clic ripetuti', async () => {
    const { fixture, current, next, text, root } = await render();
    const play = vi.spyOn(WallMotion.prototype, 'play').mockImplementation(() => {});
    next().click();
    next().click();
    await fixture.whenStable();
    expect(play).toHaveBeenCalledTimes(1);
    expect(current()?.querySelector<HTMLButtonElement>('.wall__cart-toggle')?.disabled).toBe(true);
    expect(current()?.getAttribute('aria-label')).toBe(ARTWORK.title);
    expect(text('.wall__status')).toBe('Quadro 1 di 2');
    expect(root.querySelector('.wall__item--arriving')?.getAttribute('aria-label')).toBe(SECOND_ARTWORK.title);
    play.mock.calls[0][3]();
    await fixture.whenStable();
    expect(text('.wall__status')).toBe('Quadro 2 di 2');
    expect(root.querySelector('.wall__item--arriving')).toBeNull();
  });

  it('mostra prezzo e metadati del quadro', async () => {
    const { current } = await render();
    expect(current()?.querySelector('.wall__price')?.textContent?.trim()).toBe('1.200 €');
    expect(current()?.querySelector('.wall__metadata')?.textContent?.trim()).toBe('2025 · Olio su tela · 40 × 30 cm');
  });
  it('non mostra il cartellino quando il prezzo è nascosto', async () => {
    const { current, previous, next } = await render([{ ...ARTWORK, priceVisible: false, priceEur: null }]);
    expect(current()?.querySelector('.wall__price')).toBeNull();
    expect(current()?.querySelector('.wall__cart-toggle')).not.toBeNull();
    expect(previous().hidden).toBe(true);
    expect(next().hidden).toBe(true);
  });
  it('mostra lo stato dei quadri riservati e venduti', async () => {
    const { root } = await render([SECOND_ARTWORK, { ...ARTWORK, status: 'sold' }]);
    const cards = Array.from(root.querySelectorAll('.wall__price'), (card) => card.textContent?.trim());
    expect(cards).toEqual(['Riservato', 'Venduto']);
    expect(root.querySelector('.wall__cart-toggle')).toBeNull();
  });

  it('sincronizza il pulsante del quadro con il carrello', async () => {
    const { fixture, root, current, text } = await render();
    const cart = TestBed.inject(CartService);
    const toggle = current()!.querySelector<HTMLButtonElement>('.wall__cart-toggle')!;
    const trigger = root.querySelector<HTMLButtonElement>('.cart-button')!;

    expect(root.querySelectorAll('app-cart-drawer')).toHaveLength(1);
    expect(trigger.closest('.wall__camera')).toBeNull();
    expect(trigger.hidden).toBe(true);
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(toggle.textContent?.trim()).toBe('Aggiungi al carrello');

    toggle.click();
    await fixture.whenStable();

    expect(cart.contains(ARTWORK.slug)).toBe(true);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.textContent?.trim()).toBe('Nel carrello');
    expect(trigger.hidden).toBe(false);
    expect(text('.cart-button__count')).toBe('1');

    cart.remove(ARTWORK.slug);
    await fixture.whenStable();

    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(trigger.hidden).toBe(true);
  });

  it('rimuove il quadro al secondo clic sulla parete', async () => {
    const { fixture, current } = await render();
    const toggle = current()!.querySelector<HTMLButtonElement>('.wall__cart-toggle')!;

    toggle.click();
    await fixture.whenStable();
    toggle.click();
    await fixture.whenStable();

    expect(TestBed.inject(CartService).isEmpty()).toBe(true);
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
  });
});
```

## 6. Punto di ripresa

L’ultimo intervento riguarda il percorso Windows usato dai test. L’utente lo ha confermato risolto. La parete ha già movimento, input, zoom, suggerimento e collegamento al carrello. Non riapplicare la patch GSAP iniziale. Per il seguito, attenersi alle decisioni dell’utente.

Restano fuori da questo delta lo scheduler degli animali e le animazioni di gechi e farfalle. Non risulta introdotta qui la gestione di like e visti nella scena. Rimangono da distinguere le prove con HTTP simulato dalla verifica del Worker reale. Il caso del carrello salvato con soli quadri non disponibili è descritto al § 2.5. Non è stato stabilito un nuovo ordine di lavoro.
