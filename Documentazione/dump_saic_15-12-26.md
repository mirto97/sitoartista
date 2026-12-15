# Dump SAIC — archivio cumulativo del progetto Casa di Ilaria

**Data: 15-12-2026.** Aggiorna il dump del 05-12-2026. Non è un riassunto: conserva l'intero archivio precedente e contiene le versioni finali conosciute dei file aggiunti/modificati nella seconda sessione, inclusi i test.

## Come usare questo archivio

Caricare questo file e `sito-artista-main.zip` nella nuova conversazione. Il blocco A è lo stato corrente; il blocco B conserva integralmente lo storico della prima sessione. In caso di conflitto prevale A. Per i file non modificati vale il codice integrale del blocco B. I file generati, gli asset binari, il lockfile e i file originali copiati non vengono inventati: si rigenerano o si recuperano dallo ZIP. Non è stato fornito un nuovo ZIP del progetto Angular: il codice qui archiviato è l'ultima versione proposta in chat, con le correzioni dell'utente note, non una lettura diretta del suo disco. Non è possibile garantire identità di formattazione o eventuali altre modifiche locali non comunicate.

# A — Stato aggiornato al 15-12-2026

## A.1 Requisito vincolante e regole di collaborazione

- Obiettivo primario: il front-end Angular deve poter sostituire Astro **continuando a funzionare con il Worker esistente senza richiedere modifiche al back-end**. Spring è solo un'eventualità futura, non una dipendenza né un obiettivo necessario. Conservare URL, payload, risposte, codici d'errore, regole business, chiavi storage, testi e contenuti condivisi. Non intervenire su Worker, Supabase o Resend per facilitare la migrazione FE.
- Angular 21, standalone, zoneless, OnPush, CSS puro, TypeScript, lazy loading, Windows/PowerShell, VS Code, Vitest con import espliciti. Nomi inglesi e commenti italiani sintetici; chiavi originali di copy-it, URL e contratti esterni invariati. Separazione `core`, `data`, `lib`, `layout`, `features`, `shared`. Lavoro su `dev`, `main` produzione.
- L'assistente analizza autonomamente lo ZIP e il progetto, sottopone **soltanto le decisioni tecniche** con alternative e proposta breve. Niente spiegazioni, diagrammi, riepiloghi o roadmap non richiesti. Prima del codice conferma comprensione e aspetta il via libera dell'utente. Si procede per blocchi verificabili; codice inline, indicazione esatta del file e comando `ng generate` per componenti/servizi/direttive (anche interfacce quando opportuno), specificando sostituzione integrale o modifica parziale.
- Se l'utente chiede spiegazioni, **prima il PERCHÉ**, cioè motivazione progettuale, problema risolto e perché questa scelta invece delle alternative; il come è secondario e si spiega se necessario/richiesto.
- Avvertire quando è prudente fare un dump, soprattutto prima di scene complesse; non dichiarare di conoscere il limite residuo del contesto. Dump cumulativi `.md` scaricabili denominati `dump_saic_dd-mm-yy.md`: archivio esteso, non riassunto. Conservare codice integrale dei file, decisioni e perché, comandi, modifiche dell'utente, errori, esiti reali, limiti di verifica, punti aperti. Distinguere proposte da modifiche confermate. Non omettere il codice per lunghezza.

## A.2 Stato e decisioni della seconda sessione (con motivazioni)

1. Catalogo prima delle scene: serve a corridoio, parete in vendita, carrello, filtri e preferenze. Manteniamo il Markdown originale, invece di duplicare i dati manualmente in JSON/TS, perché è la sorgente condivisa con il Worker e la pipeline di upload. Il nuovo script genera dati TypeScript tipizzati prima di start/build/watch/test; non occorre API nuova. I nomi inglesi sono solo interni. I prezzi nascosti/non in vendita non vengono esposti. Slug stabili; catalogo statico a build-time come originale. Lo ZIP contiene 20 quadri pubblicati (12 corridoio, 8 in vendita), tutti disponibili all'analisi precedente, 21 immagini sorgente da copiare secondo la prima pipeline. Non considerare questi conteggi costanti del dominio.
2. Copiate nella root `FE/ng` le cartelle `content` (almeno `content/quadri`), `docs` e `assets` dall'originale. L'utente ha **volutamente sovrascritto `docs/copy-it.md`** con quello originale: la nota aggiunta il 05-12 non è più presente. Decisione accettata perché semplifica sincronizzazione ed è compatibile con il parser. Non ripristinare la nota. Gli altri asset non sono ancora ottimizzati/integrati. Il contenuto esatto delle cartelle locali non è stato ispezionato.
3. Modello `Artwork`, servizio `ArtworkService`, script `generate-artworks.mjs`: accesso unico, ordinamento per numero, separazione gallerie, visibilità dei venduti per 30 giorni alla data della build, disponibilità per il carrello. Prima versione copiava direttamente le immagini; è stata sostituita dalla versione Sharp, archiviata integralmente sotto. Nessun bisogno di recuperare la prima implementazione per proseguire.
4. `sharp` come **devDependency**: serve nella generazione pre-build, non nel browser. Produce AVIF e WebP, risoluzioni conformi alla pipeline originale, senza ingrandimenti artificiali; hash dei byte e configurazione per riusare i file (evitare riconversione a ogni test/start), rimozione delle varianti obsolete. Mantiene sorgenti intatte. Qualità esplicite: zoom vendita 85, thumbnail 75; altre default Sharp. Corridoio parete 240/480/960; vendita 320/640/960/1280; zoom corridoio 640/960/1280/1920/2560 (max 2560); zoom vendita 1600/2400/3200/4000/6000 e sorgente, HQ se presente; thumbnail 160 solo acquistabili. Sharp installato senza pin esplicito, versione e lockfile locali non comunicati.
5. Preferenze: unico storage `casa-di-ilaria.quadri`, `v:1`, proprietà `piace`, `carrello`, `visti` come originale; niente migrazione o perdita delle preferenze. Signals per aggiornare SPA, storage sostituibile per test, fallback in memoria. Nessuna sincronizzazione tra schede aggiunta; controllo slug vuoto anche per toggle.
6. Carrello: separazione logica pura/servizio/API/UI. `CartService` usa `ArtworkPreferencesService` come unica sorgente persistente; filtra i quadri disponibili, elimina quelli mancanti, ordina per numero, totale nullo se manca un prezzo. `validatePurchaseRequest` riusa i vincoli del contatto, messaggio facoltativo, max 20 slug distinti, pattern originale. POST `/api/richiesta` con `quadri` e `started_at`, non prezzi; il Worker ricalcola. 201 success, 400 errors (quadri→artworks), 409 `non_disponibili`/`slugs` rimuove i soli rifiutati, 429 rate limit. Il successo svuota il carrello. Il servizio non introduce nuovi endpoint.
7. Pannello carrello specifico di `features/for-sale/cart-drawer`, non ancora montato su alcuna pagina. Dialog nativo e Signals/Reactive Forms, accessibilità/focus, blocco invii multipli, disabilita rimozione durante invio; chiusura backdrop/Esc/X, trigger nascosto durante zoom o con carrello vuoto a pannello chiuso, mostra avvisi, success, errori. Riuso stringhe e token CSS. `artwork-details.ts` fornisce formattazione prezzi e metadati per future scene.
8. Correzioni autonome confermate dall'utente: `useGrouping: true` al posto di `'always'` in entrambi i formatter dei prezzi (compatibilità tipi); `focusAfterRender` usa `querySelector(selector) as HTMLElement | null` invece della generica. Le versioni sotto le includono.
9. Warning CSS del drawer: budget 4.00 kB superato di 322 B, totale 4.32 kB. Proposta (NON confermata applicata): in `angular.json` production/budgets, `anyComponentStyle` da 4kB warning/8kB error a 8kB warning/16kB error. Perché: scene future complesse, evitare tagli artificiali del CSS pur mantenendo soglia. Verificare se l'utente l'ha fatto; non dichiararlo già applicato.

## A.3 Comandi, verifiche e problemi

Eseguiti/proposti da `FE/ng`:

```powershell
ng g interface data/artwork --type=model
ng g s core/artworks/artwork --type=service
npm run generate:artworks
npm install -D sharp
ng g s core/artworks/artwork-preferences --type=service
ng g s core/api/purchase-request-api --type=service
ng g s core/artworks/cart --type=service
ng g c features/for-sale/cart-drawer --type=component --change-detection=OnPush
npm test
npm run build
```

- Primo `generate:artworks`: ENOENT, directory `FE/ng/content/quadri` assente. Risolto copiando i contenuti originali; l'utente ha copiato anche docs e assets. Nessuna modifica allo script necessaria.
- Primo catalogo: utente ha riportato **17 test files passed (17), 81 tests passed (81)**, durata 3.80s; build confermata riuscita.
- Sharp: `ReferenceError: generateArtworkImages is not defined` in generate-artworks.mjs riga 290. Risolto aggiungendo `import { generateArtworkImages } from './artwork-images.mjs';`, verificando export e file salvati. L'utente ha poi confermato tutti i test e la build riusciti, senza conteggio preciso (attesi 91).
- Preferenze: proposti 19 test (attesi 110); l'utente ha detto di proseguire, senza log numerico o conferma esplicita di build/test. Carrello logico: proposti 58 test (attesi 168); utente ha detto di proseguire, senza log numerico. Drawer e dettagli: proposti 28 test (attesi 196), due correzioni autonome sopra; l'utente ha segnalato solo warning CSS durante build. Non inventare conteggi reali finali. La build con warning non equivale a verifica funzionale. I totali attesi non sono log reali.
- Durante questa sessione l'assistente ha dichiarato di aver provato generazione iniziale su ZIP e conversione WebP/AVIF su una singola immagine; non ha eseguito l'intera build Angular/test dopo ogni modifica. Nessun confronto visivo del drawer, nessun invio al Worker reale.

## A.4 Struttura corrente (aggiunte/modifiche rispetto al 05-12)

```text
FE/ng/
  content/quadri/                      # sorgenti originali, non ignorare
  docs/                               # copiati dall'originale; copy-it identico
  assets/                             # copiati dall'originale
  public/generated/artworks/          # generato, ignorato da Git
  scripts/
    copy-parser.mjs                   # invariato
    generate-copy.mjs                 # invariato
    generate-artworks.mjs             # nuovo, versione finale Sharp
    artwork-images.mjs                # nuovo
  src/app/
    data/
      artwork.model.ts
      artworks.generated.ts           # generato, non committare
    core/
      artworks/
        artwork.service.ts
        artwork.service.spec.ts
        artwork-preferences.service.ts
        artwork-preferences.service.spec.ts
        cart.service.ts
        cart.service.spec.ts
      api/
        purchase-request-api.service.ts
        purchase-request-api.service.spec.ts
    lib/
      artwork-preferences.ts
      cart.ts
      cart.spec.ts
      purchase-request-validation.ts
      purchase-request-validation.spec.ts
      artwork-details.ts
      artwork-details.spec.ts
    features/for-sale/cart-drawer/
      cart-drawer.component.ts
      cart-drawer.component.html
      cart-drawer.component.css
      cart-drawer.component.spec.ts
```

Tutti i file del blocco B non citati rimangono invariati (incluse rotte, layout, contatti). GSAP **non ancora installato**. Il drawer non è ancora importato dalla pagina (stub `/in-vendita`).

## A.5 Configurazioni e contenuti modificati

### `FE/ng/package.json` — sezione scripts finale

```json
"scripts": {
  "ng": "ng",
  "generate:copy": "node scripts/generate-copy.mjs",
  "generate:artworks": "node scripts/generate-artworks.mjs",
  "generate": "npm run generate:copy && npm run generate:artworks",
  "prestart": "npm run generate",
  "start": "ng serve",
  "prebuild": "npm run generate",
  "build": "ng build",
  "prewatch": "npm run generate",
  "watch": "ng build --watch --configuration development",
  "pretest": "npm run generate",
  "test": "ng test"
}
```

Aggiunta `sharp` a `devDependencies` tramite `npm install -D sharp`; non è noto il valore esatto scritto da npm. Conservare tutte le altre dipendenze precedenti (blocco B); package-lock aggiornato da npm, non ricostruibile fedelmente senza file locale. Usare `npm start`, `npm test`, `npm run build` affinché scattino gli hook.

### `FE/ng/.gitignore` — righe aggiunte totali note

```gitignore
*.generated.ts
/public/generated/artworks/
```

Mantenere le altre regole esistenti, inclusa esclusione `*.zip` nel repo.

### `FE/ng/angular.json` — modifica proposta, stato non confermato

```json
{
  "type": "anyComponentStyle",
  "maximumWarning": "8kB",
  "maximumError": "16kB"
}
```

Sostituisce solo il budget corrispondente (4kB/8kB), se applicato; non riscrivere il file completo.

### `FE/ng/docs/copy-it.md`

Versione finale: copia identica di `sito-artista-main/docs/copy-it.md` (nessuna nota aggiunta). Sorgente integrale disponibile nello ZIP; le cartelle docs/assets/content copiate non sono riscritte qui. Non modificare la fonte dei testi senza decisione condivisa.

## A.6 File nuovi e versioni finali conosciute — codice completo

I percorsi sono relativi a `FE/ng`. Le versioni sono ricostruite dalle risposte della sessione, incluse le modifiche esplicite dell'utente. La formattazione può differire da quella locale. Le spec sono incluse per intero, non ridotte a descrizioni.
### `src/app/data/artwork.model.ts`

```ts
export type ArtworkShape = 'rectangular' | 'round';

export type ArtworkStatus = 'available' | 'reserved' | 'sold';

export interface ArtworkDimensions {
  readonly width: number;
  readonly height: number;
}

export interface Artwork {
  readonly number: number;
  readonly title: string;
  readonly slug: string;
  readonly year: number | null;
  readonly technique: string | null;
  readonly dimensionsCm: ArtworkDimensions | null;
  readonly tags: readonly string[];
  readonly shape: ArtworkShape;

  readonly imageUrl: string;
  readonly imageWidth: number;
  readonly imageHeight: number;
  readonly wallAvifSrcset: string;
  readonly wallWebpSrcset: string;

  readonly zoomImageUrl: string;
  readonly zoomWebpSrcset: string;
  readonly zoomImageWidth: number;
  readonly highQualityImageUrl: string | null;

  readonly thumbnailUrl: string | null;
  readonly alt: string;
  readonly temporaryPhoto: boolean;

  readonly forSale: boolean;
  readonly priceEur: number | null;
  readonly priceVisible: boolean;
  readonly status: ArtworkStatus;
  readonly soldAt: string | null;
  readonly onOffer: boolean;

  readonly publishedAt: string;
  readonly storyMarkdown: string;
}
```

### `scripts/artwork-images.mjs`

```js
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
} from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const GALLERY_WIDTHS = [240, 480, 960];
const SALE_WIDTHS = [320, 640, 960, 1280];

const GALLERY_ZOOM_WIDTHS = [640, 960, 1280, 1920, 2560];
const SALE_ZOOM_WIDTHS = [1600, 2400, 3200, 4000, 6000];

const GALLERY_ZOOM_MAX = 2560;
const THUMBNAIL_WIDTH = 160;

// Evita ingrandimenti artificiali e risoluzioni duplicate.
function fitWidths(widths, originalWidth) {
  return [
    ...new Set(
      widths.map((width) => Math.min(width, originalWidth)),
    ),
  ].sort((a, b) => a - b);
}

async function readSource(path) {
  const buffer = readFileSync(path);
  const metadata = await sharp(buffer).metadata();

  const { width, height } = metadata.autoOrient ?? metadata;

  if (!width || !height) {
    throw new Error(`Dimensioni immagine non valide: ${path}`);
  }

  return {
    buffer,
    width,
    height,
    hash: createHash('sha256').update(buffer).digest('hex'),
  };
}

export async function generateArtworkImages({
  sourcePath,
  highQualityPath,
  forSale,
  purchasable,
  outputDir,
  baseUrl,
}) {
  const source = await readSource(sourcePath);

  // La parete in vendita usa la foto HQ per lo zoom, se presente.
  const useHighQuality = forSale && Boolean(highQualityPath);

  const zoomSource = useHighQuality
    ? await readSource(highQualityPath)
    : source;

  const usedFiles = new Set();

  mkdirSync(outputDir, { recursive: true });

  // Genera una variante soltanto se non esiste già.
  async function variant(image, width, format, quality) {
    const fingerprint = createHash('sha256')
      .update(
        JSON.stringify([
          image.hash,
          width,
          format,
          quality ?? null,
          sharp.versions,
          'auto-orient-v1',
        ]),
      )
      .digest('hex')
      .slice(0, 20);

    const filename = `${width}-${fingerprint}.${format}`;
    const output = join(outputDir, filename);

    if (!existsSync(output)) {
      const temp = `${output}.${process.pid}.tmp`;

      try {
        await sharp(image.buffer)
          .autoOrient()
          .resize({
            width,
            withoutEnlargement: true,
          })
          .toFormat(
            format,
            quality === undefined ? {} : { quality },
          )
          .toFile(temp);

        renameSync(temp, output);
      } finally {
        rmSync(temp, { force: true });
      }
    }

    usedFiles.add(filename);

    return {
      url: `${baseUrl}/${filename}`,
      width,
    };
  }

  async function variants(image, widths, format, quality) {
    const result = [];

    for (const width of widths) {
      result.push(
        await variant(image, width, format, quality),
      );
    }

    return result;
  }

  function toSrcset(images) {
    return images
      .map(({ url, width }) => `${url} ${width}w`)
      .join(', ');
  }

  // Immagini utilizzate nelle scene.
  const wallWidths = fitWidths(
    forSale ? SALE_WIDTHS : GALLERY_WIDTHS,
    source.width,
  );

  const wallAvif = await variants(
    source,
    wallWidths,
    'avif',
  );

  const wallWebp = await variants(
    source,
    wallWidths,
    'webp',
  );

  // Lo zoom del corridoio è limitato a 2560 px.
  // Quello in vendita può raggiungere la risoluzione sorgente.
  const maxZoomWidth = forSale
    ? zoomSource.width
    : Math.min(zoomSource.width, GALLERY_ZOOM_MAX);

  const zoomWidths = fitWidths(
    [
      ...(forSale ? SALE_ZOOM_WIDTHS : GALLERY_ZOOM_WIDTHS),
      maxZoomWidth,
    ],
    maxZoomWidth,
  );

  const zoomWebp = await variants(
    zoomSource,
    zoomWidths,
    'webp',
    forSale ? 85 : undefined,
  );

  const zoom = zoomWebp.at(-1);

  // Miniatura del carrello.
  const thumbnail = purchasable
    ? await variant(
        source,
        Math.min(THUMBNAIL_WIDTH, source.width),
        'webp',
        75,
      )
    : null;

  // Rimuove le varianti obsolete e le vecchie immagini non ottimizzate.
  for (const entry of readdirSync(outputDir)) {
    if (!usedFiles.has(entry)) {
      rmSync(join(outputDir, entry), {
        recursive: true,
        force: true,
      });
    }
  }

  return {
    imageUrl: wallWebp.at(-1).url,
    imageWidth: source.width,
    imageHeight: source.height,

    wallAvifSrcset: toSrcset(wallAvif),
    wallWebpSrcset: toSrcset(wallWebp),

    zoomImageUrl: zoom.url,
    zoomWebpSrcset: toSrcset(zoomWebp),
    zoomImageWidth: zoom.width,

    highQualityImageUrl: useHighQuality ? zoom.url : null,

    thumbnailUrl: thumbnail?.url ?? null,
  };
}
```

### `scripts/generate-artworks.mjs` — versione finale integrata con Sharp

```js
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateArtworkImages } from './artwork-images.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const CONTENT = join(ROOT, 'content', 'quadri');
const OUTPUT = join(ROOT, 'src', 'app', 'data', 'artworks.generated.ts');
const PUBLIC = join(ROOT, 'public', 'generated', 'artworks');

// Legge il formato Markdown prodotto dallo script di upload originale.
function parseArtwork(text) {
  const match = text
    .replace(/^\uFEFF/, '')
    .match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/);

  if (!match) {
    throw new Error('Front matter mancante');
  }

  const data = Object.create(null);
  let nested = null;

  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) {
      continue;
    }

    const sub = line.match(/^\s+(\w+):\s*(.+)$/);

    if (sub && nested) {
      data[nested][sub[1]] = Number(sub[2]);
      continue;
    }

    const field = line.match(/^(\w+):\s*(.*)$/);

    if (!field) {
      throw new Error(`Riga non valida: ${line}`);
    }

    const [, key, value] = field;
    const raw = value.trim();

    nested = null;

    if (raw === '') {
      nested = key;
      data[key] = Object.create(null);
    } else if (raw.startsWith('"') || raw.startsWith('[')) {
      data[key] = JSON.parse(raw);
    } else if (raw === 'true' || raw === 'false') {
      data[key] = raw === 'true';
    } else if (/^-?\d+(?:\.\d+)?$/.test(raw)) {
      data[key] = Number(raw);
    } else {
      data[key] = raw;
    }
  }

  return {
    data,
    body: match[2].trim(),
  };
}

const isText = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const isBoolean = (value) =>
  typeof value === 'boolean';

const isPositive = (value) =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  value > 0;

const isPrice = (value) =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  value >= 0;

const isDate = (value) =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;

// Applica i valori di default e i vincoli del catalogo Astro.
function field(data, key, check, fallback) {
  const value = data[key];

  if (value === undefined && fallback !== undefined) {
    return fallback;
  }

  if (!check(value)) {
    throw new Error(`Campo non valido: ${key}`);
  }

  return value;
}

function readArtwork(folder) {
  const { data, body } = parseArtwork(
    readFileSync(join(folder, 'index.md'), 'utf8'),
  );

  const number = field(
    data,
    'numero',
    (v) => Number.isInteger(v) && v > 0,
  );

  const slug = field(
    data,
    'slug',
    (v) =>
      typeof v === 'string' &&
      /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v),
  );

  const dimensions = field(
    data,
    'dimensioni_cm',
    (v) =>
      v !== null &&
      typeof v === 'object' &&
      isPositive(v.larghezza) &&
      isPositive(v.altezza),
    null,
  );

  const shape = field(
    data,
    'forma',
    (v) => ['rettangolare', 'tondo'].includes(v),
    'rettangolare',
  );

  const status = field(
    data,
    'stato',
    (v) => ['disponibile', 'riservato', 'venduto'].includes(v),
    'disponibile',
  );

  const published = field(data, 'pubblicato', isBoolean);

  const forSale = field(data, 'in_vendita', isBoolean, false);

  const price = field(data, 'prezzo_eur', isPrice, null);

  const priceVisible = field(
    data,
    'prezzo_visibile',
    isBoolean,
    true,
  );

  const image = field(
    data,
    'immagine',
    (v) =>
      typeof v === 'string' &&
      /^\.\/[^/\\]+\.(jpg|jpeg|png|webp|avif)$/i.test(v),
  );

  const imagePath = resolve(folder, image);

  if (dirname(imagePath) !== folder || !statSync(imagePath).isFile()) {
    throw new Error('Immagine non valida');
  }

  const highQualityImages = readdirSync(folder).filter(
    (name) => /^alta-qualita\.(jpg|jpeg|png|webp|avif)$/i.test(name),
  );

  if (highQualityImages.length > 1) {
    throw new Error('Più immagini ad alta qualità');
  }

  const highQualityImage = highQualityImages[0];

  const artwork = {
    number,
    title: field(data, 'titolo', isText),
    slug,
    year: field(data, 'anno', Number.isInteger, null),
    technique: field(
      data,
      'tecnica',
      (v) => typeof v === 'string',
      null,
    ),
    dimensionsCm: dimensions
      ? {
          width: dimensions.larghezza,
          height: dimensions.altezza,
        }
      : null,
    tags: field(
      data,
      'etichette',
      (v) =>
        Array.isArray(v) &&
        v.length <= 20 &&
        v.every(
          (tag) =>
            typeof tag === 'string' &&
            tag.length >= 1 &&
            tag.length <= 40,
        ),
      [],
    ),
    shape: shape === 'tondo' ? 'round' : 'rectangular',

    alt: field(data, 'alt', isText),
    temporaryPhoto: field(
      data,
      'foto_provvisoria',
      isBoolean,
      false,
    ),

    forSale,
    priceEur: forSale && priceVisible ? price : null,
    priceVisible,
    status: {
      disponibile: 'available',
      riservato: 'reserved',
      venduto: 'sold',
    }[status],
    soldAt: field(data, 'venduto_il', isDate, null),
    onOffer: field(data, 'in_offerta', isBoolean, false),

    publishedAt: field(data, 'pubblicato_il', isDate),
    storyMarkdown: body,
  };

  return {
    artwork,
    published,
    imagePath,
    highQualityPath: highQualityImage
      ? join(folder, highQualityImage)
      : null,
  };
}

const records = readdirSync(CONTENT, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => {
    try {
      return readArtwork(join(CONTENT, entry.name));
    } catch (error) {
      throw new Error(`${entry.name}: ${error.message}`);
    }
  });

// Verifica l'unicità degli identificativi.
for (const key of ['number', 'slug']) {
  const values = records.map((record) => record.artwork[key]);

  if (new Set(values).size !== records.length) {
    throw new Error(`Valori duplicati: ${key}`);
  }
}

const published = records
  .filter((record) => record.published)
  .sort((a, b) => a.artwork.number - b.artwork.number);

mkdirSync(PUBLIC, { recursive: true });

const catalog = [];

for (const record of published) {
  const { artwork, imagePath, highQualityPath } = record;

  console.log(`Elaborazione immagini: ${artwork.slug}`);

  const images = await generateArtworkImages({
    sourcePath: imagePath,
    highQualityPath,
    forSale: artwork.forSale,
    purchasable:
      artwork.forSale && artwork.status === 'available',
    outputDir: join(PUBLIC, artwork.slug),
    baseUrl: `/generated/artworks/${artwork.slug}`,
  });

  catalog.push({
    ...artwork,
    ...images,
  });
}

// Elimina gli asset dei quadri rimossi o non più pubblicati.
const publishedSlugs = new Set(
  catalog.map((artwork) => artwork.slug),
);

for (const entry of readdirSync(PUBLIC)) {
  if (!publishedSlugs.has(entry)) {
    rmSync(join(PUBLIC, entry), {
      recursive: true,
      force: true,
    });
  }
}

mkdirSync(dirname(OUTPUT), { recursive: true });

const content = `// Generato automaticamente: non modificare a mano.
import type { Artwork } from './artwork.model';

export const CATALOG_BUILD_DATE = ${JSON.stringify(new Date().toISOString())};

export const ARTWORKS: readonly Artwork[] = ${JSON.stringify(catalog, null, 2)};
`;

writeFileSync(OUTPUT, content);

console.log(
  `Catalogo: ${catalog.length} quadri pubblicati, ` +
  `${catalog.filter((a) => a.forSale).length} in vendita`,
);
```

### `src/app/core/artworks/artwork.service.ts`

```ts
import { Injectable } from '@angular/core';
import { Artwork } from '../../data/artwork.model';
import {
  ARTWORKS,
  CATALOG_BUILD_DATE,
} from '../../data/artworks.generated';

const DAY_MS = 24 * 60 * 60 * 1000;
const SOLD_VISIBILITY_DAYS = 30;

// Un quadro venduto rimane sulla parete per 30 giorni dalla vendita.
export function isVisibleOnSaleWall(
  artwork: Pick<Artwork, 'status' | 'soldAt'>,
  buildDate: Date,
): boolean {
  if (artwork.status !== 'sold' || !artwork.soldAt) {
    return true;
  }

  const sold = new Date(artwork.soldAt).getTime();

  if (!Number.isFinite(sold)) {
    return true;
  }

  return (
    buildDate.getTime() - sold <=
    SOLD_VISIBILITY_DAYS * DAY_MS
  );
}

@Injectable({
  providedIn: 'root',
})
export class ArtworkService {
  private readonly artworks = ARTWORKS;

  private readonly buildDate = new Date(CATALOG_BUILD_DATE);

  // Tutti i quadri pubblicati, ordinati per numero.
  getAll(): readonly Artwork[] {
    return this.artworks;
  }

  // Quadri appartenenti al corridoio.
  getGallery(): readonly Artwork[] {
    return this.artworks.filter((artwork) => !artwork.forSale);
  }

  // Quadri visibili sulla parete bianca.
  getForSale(): readonly Artwork[] {
    return this.artworks.filter(
      (artwork) =>
        artwork.forSale &&
        isVisibleOnSaleWall(artwork, this.buildDate),
    );
  }

  // Quadri acquistabili secondo le regole del Worker.
  getAvailableForSale(): readonly Artwork[] {
    return this.artworks.filter(
      (artwork) =>
        artwork.forSale && artwork.status === 'available',
    );
  }

  findBySlug(slug: string): Artwork | undefined {
    return this.artworks.find(
      (artwork) => artwork.slug === slug,
    );
  }

  findByNumber(number: number): Artwork | undefined {
    return this.artworks.find(
      (artwork) => artwork.number === number,
    );
  }
}
```

### `src/app/core/artworks/artwork.service.spec.ts` — inclusi i test delle immagini

```ts
import { describe, expect, it } from 'vitest';
import {
  ArtworkService,
  isVisibleOnSaleWall,
} from './artwork.service';

describe('ArtworkService', () => {
  const service = new ArtworkService();

  it('restituisce un catalogo non vuoto', () => {
    expect(service.getAll().length).toBeGreaterThan(0);
  });

  it('restituisce i quadri ordinati per numero', () => {
    const numbers = service.getAll().map(
      (artwork) => artwork.number,
    );

    expect(numbers).toEqual(
      [...numbers].sort((a, b) => a - b),
    );
  });

  it('non contiene slug duplicati', () => {
    const artworks = service.getAll();

    const slugs = new Set(
      artworks.map((artwork) => artwork.slug),
    );

    expect(slugs.size).toBe(artworks.length);
  });

  it('non contiene numeri duplicati', () => {
    const artworks = service.getAll();

    const numbers = new Set(
      artworks.map((artwork) => artwork.number),
    );

    expect(numbers.size).toBe(artworks.length);
  });

  it('restituisce soltanto i quadri non in vendita nel corridoio', () => {
    const expected = service
      .getAll()
      .filter((artwork) => !artwork.forSale);

    expect(service.getGallery()).toEqual(expected);
  });

  it('non mostra quadri del corridoio nella pagina In vendita', () => {
    expect(
      service
        .getForSale()
        .every((artwork) => artwork.forSale),
    ).toBe(true);
  });

  it('restituisce soltanto i quadri disponibili per il carrello', () => {
    const expected = service.getAll().filter(
      (artwork) =>
        artwork.forSale && artwork.status === 'available',
    );

    expect(service.getAvailableForSale()).toEqual(expected);
  });

  it('non espone i prezzi nascosti o dei quadri non in vendita', () => {
    const artworks = service.getAll().filter(
      (artwork) =>
        !artwork.priceVisible || !artwork.forSale,
    );

    expect(
      artworks.every((artwork) => artwork.priceEur === null),
    ).toBe(true);
  });

  it('trova un quadro tramite slug', () => {
    const artwork = service.getAll()[0];

    expect(service.findBySlug(artwork.slug)).toEqual(artwork);
  });

  it('restituisce undefined per uno slug inesistente', () => {
    expect(
      service.findBySlug('slug-inesistente'),
    ).toBeUndefined();
  });

  it('trova un quadro tramite numero', () => {
    const artwork = service.getAll()[0];

    expect(service.findByNumber(artwork.number)).toEqual(
      artwork,
    );
  });

  it('restituisce undefined per un numero inesistente', () => {
    expect(service.findByNumber(-1)).toBeUndefined();
  });
});

describe('isVisibleOnSaleWall', () => {
  const buildDate = new Date('2026-12-01T00:00:00Z');

  it('mostra un quadro disponibile', () => {
    expect(
      isVisibleOnSaleWall(
        { status: 'available', soldAt: null },
        buildDate,
      ),
    ).toBe(true);
  });

  it('mostra un quadro riservato', () => {
    expect(
      isVisibleOnSaleWall(
        { status: 'reserved', soldAt: null },
        buildDate,
      ),
    ).toBe(true);
  });

  it('mostra un quadro venduto senza data di vendita', () => {
    expect(
      isVisibleOnSaleWall(
        { status: 'sold', soldAt: null },
        buildDate,
      ),
    ).toBe(true);
  });

  it('mostra un quadro venduto da meno di 30 giorni', () => {
    expect(
      isVisibleOnSaleWall(
        { status: 'sold', soldAt: '2026-11-15' },
        buildDate,
      ),
    ).toBe(true);
  });

  it('mostra un quadro venduto esattamente 30 giorni prima', () => {
    expect(
      isVisibleOnSaleWall(
        { status: 'sold', soldAt: '2026-11-01' },
        buildDate,
      ),
    ).toBe(true);
  });

  it('nasconde un quadro venduto da oltre 30 giorni', () => {
    expect(
      isVisibleOnSaleWall(
        { status: 'sold', soldAt: '2026-10-31' },
        buildDate,
      ),
    ).toBe(false);
  });
});

describe('Artwork images', () => {
  const service = new ArtworkService();

  function readWidths(srcset: string): number[] {
    return srcset.split(',').map((entry) => {
      const descriptor = entry.trim().split(/\s+/).at(-1);

      return Number.parseInt(descriptor ?? '', 10);
    });
  }

  it('contiene le dimensioni originali delle immagini', () => {
    for (const artwork of service.getAll()) {
      expect(artwork.imageWidth).toBeGreaterThan(0);
      expect(artwork.imageHeight).toBeGreaterThan(0);
    }
  });

  it('utilizza WebP come immagine principale', () => {
    for (const artwork of service.getAll()) {
      expect(artwork.imageUrl).toMatch(/\.webp$/);
      expect(artwork.imageUrl).toContain(
        `/generated/artworks/${artwork.slug}/`,
      );
    }
  });

  it('genera le stesse risoluzioni per AVIF e WebP', () => {
    for (const artwork of service.getAll()) {
      expect(readWidths(artwork.wallAvifSrcset)).toEqual(
        readWidths(artwork.wallWebpSrcset),
      );
    }
  });

  it('non ingrandisce artificialmente le immagini della parete', () => {
    for (const artwork of service.getAll()) {
      const widths = readWidths(artwork.wallWebpSrcset);

      expect(
        widths.every((width) => width <= artwork.imageWidth),
      ).toBe(true);
    }
  });

  it('rispetta le risoluzioni previste per il corridoio', () => {
    for (const artwork of service.getGallery()) {
      const expected = [
        ...new Set(
          [240, 480, 960].map((width) =>
            Math.min(width, artwork.imageWidth),
          ),
        ),
      ];

      expect(readWidths(artwork.wallWebpSrcset)).toEqual(
        expected,
      );
    }
  });

  it('rispetta le risoluzioni previste per la parete in vendita', () => {
    for (const artwork of service.getAll().filter((a) => a.forSale)) {
      const expected = [
        ...new Set(
          [320, 640, 960, 1280].map((width) =>
            Math.min(width, artwork.imageWidth),
          ),
        ),
      ];

      expect(readWidths(artwork.wallWebpSrcset)).toEqual(
        expected,
      );
    }
  });

  it('limita lo zoom del corridoio a 2560 pixel', () => {
    for (const artwork of service.getGallery()) {
      expect(artwork.zoomImageWidth).toBe(
        Math.min(artwork.imageWidth, 2560),
      );
    }
  });

  it('fornisce le varianti WebP per lo zoom', () => {
    for (const artwork of service.getAll()) {
      expect(artwork.zoomImageUrl).toMatch(/\.webp$/);

      expect(
        Math.max(...readWidths(artwork.zoomWebpSrcset)),
      ).toBe(artwork.zoomImageWidth);
    }
  });

  it('genera le miniature soltanto per i quadri acquistabili', () => {
    for (const artwork of service.getAll()) {
      if (artwork.forSale && artwork.status === 'available') {
        expect(artwork.thumbnailUrl).toMatch(/\.webp$/);
      } else {
        expect(artwork.thumbnailUrl).toBeNull();
      }
    }
  });

  it('utilizza la foto HQ per lo zoom quando disponibile', () => {
    for (const artwork of service.getAll()) {
      if (artwork.highQualityImageUrl !== null) {
        expect(artwork.highQualityImageUrl).toBe(
          artwork.zoomImageUrl,
        );
      }
    }
  });
});
```

### `src/app/lib/artwork-preferences.ts`

```ts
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
```

### `src/app/core/artworks/artwork-preferences.service.ts`

```ts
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
```

### `src/app/core/artworks/artwork-preferences.service.spec.ts`

```ts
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
```

### `src/app/lib/cart.ts`

```ts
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
```

### `src/app/lib/purchase-request-validation.ts`

```ts
import {
  ContactErrorCode,
  LIMITS,
  validateContact,
} from './contact-validation';

export const MAX_ARTWORKS = 20;
export const SLUG_PATTERN = /^[a-z0-9-]{1,120}$/;

export type PurchaseRequestField =
  | 'name'
  | 'email'
  | 'message'
  | 'artworks'
  | 'page';

export type PurchaseRequestErrorCode =
  | ContactErrorCode
  | 'invalid'
  | 'too_many';

export type PurchaseRequestErrors = Readonly<
  Record<PurchaseRequestField, PurchaseRequestErrorCode | undefined>
>;

export type PurchaseRequestFieldErrors = Partial<
  Record<PurchaseRequestField, PurchaseRequestErrorCode>
>;

export interface PurchaseRequestValues {
  readonly name: string;
  readonly email: string;
  readonly message: string | null;
  readonly artworks: readonly string[];
  readonly page: string | null;
}

export interface PurchaseRequestValidation {
  readonly valid: boolean;
  readonly errors: PurchaseRequestErrors;
  readonly values: PurchaseRequestValues;
}

// Mantiene le stesse regole di richiesta-validation.mjs del Worker.
export function validatePurchaseRequest(
  input: Readonly<
    Partial<Record<PurchaseRequestField, unknown>>
  > = {},
): PurchaseRequestValidation {
  const contact = validateContact({
    name: input.name,
    email: input.email,
    message: 'x',
    page: input.page,
  });

  // A differenza del form contatti, il messaggio è facoltativo.
  const message =
    typeof input.message === 'string'
      ? input.message.trim()
      : '';

  const artworks: string[] = [];

  let artworksError: PurchaseRequestErrorCode | undefined;

  if (
    !Array.isArray(input.artworks) ||
    input.artworks.length === 0
  ) {
    artworksError = 'required';
  } else if (
    input.artworks.some(
      (slug) =>
        typeof slug !== 'string' ||
        !SLUG_PATTERN.test(slug),
    )
  ) {
    artworksError = 'invalid';
  } else {
    artworks.push(...new Set<string>(input.artworks));

    if (artworks.length > MAX_ARTWORKS) {
      artworksError = 'too_many';
    }
  }

  const errors: PurchaseRequestErrors = {
    name: contact.errors.name,
    email: contact.errors.email,
    message:
      message.length > LIMITS.message.max
        ? 'too_long'
        : undefined,
    artworks: artworksError,
    page: contact.errors.page,
  };

  return {
    valid: Object.values(errors).every(
      (code) => code === undefined,
    ),
    errors,
    values: {
      name: contact.values.name,
      email: contact.values.email,
      message: message.length > 0 ? message : null,
      artworks,
      page: contact.values.page,
    },
  };
}

export function pickPurchaseRequestErrors(
  errors: PurchaseRequestErrors,
): PurchaseRequestFieldErrors {
  return Object.fromEntries(
    Object.entries(errors).filter(
      ([, code]) => code !== undefined,
    ),
  ) as PurchaseRequestFieldErrors;
}
```

### `src/app/core/api/purchase-request-api.service.ts`

```ts
import {
  HttpClient,
  HttpErrorResponse,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';

import {
  PurchaseRequestFieldErrors,
  PurchaseRequestValues,
} from '../../lib/purchase-request-validation';

const ENDPOINT = '/api/richiesta';

export interface PurchaseRequestSubmission
  extends PurchaseRequestValues {
  readonly startedAt: number;
  readonly website: string;
}

export type PurchaseRequestResult =
  | { readonly kind: 'success' }
  | {
      readonly kind: 'invalid';
      readonly errors: PurchaseRequestFieldErrors;
    }
  | {
      readonly kind: 'unavailable';
      readonly slugs: readonly string[];
    }
  | { readonly kind: 'rate_limited' }
  | { readonly kind: 'error' };

@Injectable({
  providedIn: 'root',
})
export class PurchaseRequestApiService {
  private readonly http = inject(HttpClient);

  submit(
    submission: PurchaseRequestSubmission,
  ): Observable<PurchaseRequestResult> {
    // I nomi italiani del payload fanno parte del contratto del Worker.
    const { artworks, startedAt, ...fields } = submission;

    const body = {
      ...fields,
      quadri: artworks,
      started_at: startedAt,
    };

    return this.http
      .post(ENDPOINT, body, { observe: 'response' })
      .pipe(
        map(
          (response): PurchaseRequestResult =>
            response.status === 201
              ? { kind: 'success' }
              : { kind: 'error' },
        ),
        catchError((error: unknown) =>
          of(toFailure(error)),
        ),
      );
  }
}

function toFailure(error: unknown): PurchaseRequestResult {
  if (!(error instanceof HttpErrorResponse)) {
    return { kind: 'error' };
  }

  if (error.status === 429) {
    return { kind: 'rate_limited' };
  }

  if (error.status === 400) {
    const errors = readFieldErrors(error.error);

    if (errors) {
      return { kind: 'invalid', errors };
    }
  }

  if (error.status === 409) {
    const slugs = readUnavailableSlugs(error.error);

    if (slugs.length > 0) {
      return { kind: 'unavailable', slugs };
    }
  }

  return { kind: 'error' };
}

function readUnavailableSlugs(body: unknown): string[] {
  if (
    typeof body !== 'object' ||
    body === null ||
    !('slugs' in body) ||
    !Array.isArray(body.slugs)
  ) {
    return [];
  }

  return [
    ...new Set(
      body.slugs.filter(
        (slug): slug is string =>
          typeof slug === 'string',
      ),
    ),
  ];
}

// Traduce gli errori del Worker nei nomi utilizzati dal front-end.
function readFieldErrors(
  body: unknown,
): PurchaseRequestFieldErrors | null {
  if (
    typeof body !== 'object' ||
    body === null ||
    !('errors' in body) ||
    typeof body.errors !== 'object' ||
    body.errors === null ||
    Array.isArray(body.errors)
  ) {
    return null;
  }

  const errors: PurchaseRequestFieldErrors = {};

  for (const [field, code] of Object.entries(body.errors)) {
    switch (field) {
      case 'name':
        if (code !== 'required' && code !== 'too_long') {
          return null;
        }
        errors.name = code;
        break;

      case 'email':
        if (
          code !== 'required' &&
          code !== 'too_long' &&
          code !== 'email_invalid'
        ) {
          return null;
        }
        errors.email = code;
        break;

      case 'message':
      case 'page':
        if (code !== 'too_long') {
          return null;
        }
        errors[field] = code;
        break;

      case 'quadri':
        if (
          code !== 'required' &&
          code !== 'invalid' &&
          code !== 'too_many'
        ) {
          return null;
        }
        errors.artworks = code;
        break;

      default:
        return null;
    }
  }

  return Object.keys(errors).length > 0
    ? errors
    : null;
}
```

### `src/app/core/artworks/cart.service.ts`

```ts
import {
  Injectable,
  computed,
  inject,
} from '@angular/core';
import { Observable, defer, of, tap } from 'rxjs';

import {
  calculateCartTotal,
  resolveCart,
  titleFromSlug,
} from '../../lib/cart';

import {
  pickPurchaseRequestErrors,
  validatePurchaseRequest,
} from '../../lib/purchase-request-validation';

import {
  PurchaseRequestApiService,
  PurchaseRequestResult,
} from '../api/purchase-request-api.service';

import { ArtworkService } from './artwork.service';
import { ArtworkPreferencesService } from './artwork-preferences.service';

export interface CartRequestForm {
  readonly name: string;
  readonly email: string;
  readonly message: string;
  readonly page: string;
  readonly startedAt: number;
  readonly website: string;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly artworks = inject(ArtworkService);
  private readonly preferences = inject(ArtworkPreferencesService);
  private readonly api = inject(PurchaseRequestApiService);

  private readonly selection = computed(() =>
    resolveCart(
      this.preferences.cart(),
      this.artworks.getAvailableForSale(),
    ),
  );

  readonly items = computed(() => this.selection().items);

  readonly missingSlugs = computed(
    () => this.selection().missingSlugs,
  );

  readonly count = computed(() => this.items().length);

  readonly total = computed(() =>
    calculateCartTotal(this.items()),
  );

  readonly isEmpty = computed(() => this.count() === 0);

  contains(slug: string): boolean {
    return this.preferences.isInCart(slug);
  }

  canAdd(slug: string): boolean {
    return this.artworks
      .getAvailableForSale()
      .some((artwork) => artwork.slug === slug);
  }

  add(slug: string): boolean {
    if (!this.canAdd(slug) || this.contains(slug)) {
      return false;
    }

    return this.preferences.toggleCart(slug);
  }

  toggle(slug: string): boolean {
    if (this.contains(slug)) {
      this.remove(slug);
      return false;
    }

    return this.add(slug);
  }

  remove(slug: string): boolean {
    return this.preferences.removeFromCart(slug);
  }

  clear(): boolean {
    return this.preferences.clearCart();
  }

  // Da richiamare all'apertura del pannello.
  removeUnavailable(): readonly string[] {
    const slugs = this.missingSlugs();

    for (const slug of slugs) {
      this.remove(slug);
    }

    return slugs;
  }

  titleForSlug(slug: string): string {
    return (
      this.artworks.findBySlug(slug)?.title ??
      titleFromSlug(slug)
    );
  }

  submit(
    form: CartRequestForm,
  ): Observable<PurchaseRequestResult> {
    return defer(() => {
      const validation = validatePurchaseRequest({
        name: form.name,
        email: form.email,
        message: form.message,
        page: form.page,
        artworks: this.items().map(
          (artwork) => artwork.slug,
        ),
      });

      if (!validation.valid) {
        return of<PurchaseRequestResult>({
          kind: 'invalid',
          errors: pickPurchaseRequestErrors(
            validation.errors,
          ),
        });
      }

      return this.api
        .submit({
          ...validation.values,
          startedAt: form.startedAt,
          website: form.website,
        })
        .pipe(
          tap((result) => {
            if (result.kind === 'success') {
              this.clear();
            }

            // Il catalogo del Worker potrebbe essere più aggiornato.
            if (result.kind === 'unavailable') {
              for (const slug of result.slugs) {
                this.remove(slug);
              }
            }
          }),
        );
    });
  }
}
```

### `src/app/lib/cart.spec.ts`

```ts
import { describe, expect, it } from 'vitest';

import {
  calculateCartTotal,
  resolveCart,
  titleFromSlug,
} from './cart';

const CATALOG = [
  {
    slug: 'maiko',
    number: 13,
    title: 'Maiko',
    priceEur: 200,
  },
  {
    slug: 'everest',
    number: 3,
    title: 'Everest',
    priceEur: 150.5,
  },
  {
    slug: 'nascosto',
    number: 7,
    title: 'Nascosto',
    priceEur: null,
  },
];

describe('resolveCart', () => {
  it('ordina i quadri per numero', () => {
    const result = resolveCart(
      ['maiko', 'everest'],
      CATALOG,
    );

    expect(result.items.map((item) => item.slug))
      .toEqual(['everest', 'maiko']);
  });

  it('individua i quadri non più disponibili', () => {
    const result = resolveCart(
      ['maiko', 'venduto', 'rimosso'],
      CATALOG,
    );

    expect(result.missingSlugs)
      .toEqual(['venduto', 'rimosso']);
  });

  it('ignora gli slug duplicati', () => {
    const result = resolveCart(
      ['maiko', 'maiko'],
      CATALOG,
    );

    expect(result.items).toHaveLength(1);
  });

  it('gestisce un carrello vuoto', () => {
    expect(resolveCart([], CATALOG)).toEqual({
      items: [],
      missingSlugs: [],
    });
  });

  it('gestisce un catalogo vuoto', () => {
    expect(resolveCart(['maiko'], [])).toEqual({
      items: [],
      missingSlugs: ['maiko'],
    });
  });
});

describe('calculateCartTotal', () => {
  it('calcola il totale dei prezzi', () => {
    expect(
      calculateCartTotal([CATALOG[0], CATALOG[1]]),
    ).toBe(350.5);
  });

  it('restituisce null se un prezzo non è pubblico', () => {
    expect(
      calculateCartTotal([CATALOG[0], CATALOG[2]]),
    ).toBeNull();
  });

  it('restituisce null per un carrello vuoto', () => {
    expect(calculateCartTotal([])).toBeNull();
  });

  it('arrotonda correttamente ai centesimi', () => {
    expect(
      calculateCartTotal([
        { priceEur: 0.1 },
        { priceEur: 0.2 },
      ]),
    ).toBe(0.3);
  });

  it('accetta un prezzo pari a zero', () => {
    expect(
      calculateCartTotal([{ priceEur: 0 }]),
    ).toBe(0);
  });
});

describe('titleFromSlug', () => {
  it('ricava un titolo leggibile dallo slug', () => {
    expect(titleFromSlug('lago-di-braies'))
      .toBe('Lago di braies');
  });

  it('gestisce uno slug senza trattini', () => {
    expect(titleFromSlug('maiko')).toBe('Maiko');
  });
});
```

### `src/app/lib/purchase-request-validation.spec.ts`

```ts
import { describe, expect, it } from 'vitest';

import {
  MAX_ARTWORKS,
  pickPurchaseRequestErrors,
  validatePurchaseRequest,
} from './purchase-request-validation';

const VALID = {
  name: 'Mario',
  email: 'mario@example.com',
  message: 'Ciao!',
  artworks: ['everest'],
  page: '/in-vendita',
};

describe('validatePurchaseRequest', () => {
  it('accetta una richiesta valida', () => {
    const result = validatePurchaseRequest(VALID);

    expect(result.valid).toBe(true);
    expect(result.values).toEqual(VALID);
  });

  it('rimuove gli spazi superflui', () => {
    const result = validatePurchaseRequest({
      ...VALID,
      name: ' Mario ',
      email: ' mario@example.com ',
      message: ' Ciao! ',
    });

    expect(result.values).toEqual(VALID);
  });

  it('accetta un messaggio vuoto', () => {
    const result = validatePurchaseRequest({
      ...VALID,
      message: '   ',
    });

    expect(result.valid).toBe(true);
    expect(result.values.message).toBeNull();
  });

  it('accetta un messaggio assente', () => {
    const result = validatePurchaseRequest({
      ...VALID,
      message: undefined,
    });

    expect(result.valid).toBe(true);
    expect(result.values.message).toBeNull();
  });

  it('rispetta il limite di 4000 caratteri', () => {
    expect(
      validatePurchaseRequest({
        ...VALID,
        message: 'x'.repeat(4000),
      }).valid,
    ).toBe(true);

    expect(
      validatePurchaseRequest({
        ...VALID,
        message: 'x'.repeat(4001),
      }).errors.message,
    ).toBe('too_long');
  });

  it('riutilizza le regole del nome', () => {
    expect(
      validatePurchaseRequest({
        ...VALID,
        name: '',
      }).errors.name,
    ).toBe('required');

    expect(
      validatePurchaseRequest({
        ...VALID,
        name: 'x'.repeat(101),
      }).errors.name,
    ).toBe('too_long');
  });

  it('riutilizza le regole della email', () => {
    expect(
      validatePurchaseRequest({
        ...VALID,
        email: '',
      }).errors.email,
    ).toBe('required');

    expect(
      validatePurchaseRequest({
        ...VALID,
        email: 'email-non-valida',
      }).errors.email,
    ).toBe('email_invalid');
  });

  it('rispetta il limite di lunghezza della pagina', () => {
    expect(
      validatePurchaseRequest({
        ...VALID,
        page: 'x'.repeat(201),
      }).errors.page,
    ).toBe('too_long');
  });

  it.each([undefined, null, [], 'everest'])(
    'richiede un array non vuoto di quadri: %j',
    (artworks) => {
      expect(
        validatePurchaseRequest({
          ...VALID,
          artworks,
        }).errors.artworks,
      ).toBe('required');
    },
  );

  it('rifiuta slug non validi', () => {
    for (const artworks of [
      [null],
      [123],
      ['Everest'],
      [''],
      ['a b'],
      ['x'.repeat(121)],
    ]) {
      expect(
        validatePurchaseRequest({
          ...VALID,
          artworks,
        }).errors.artworks,
      ).toBe('invalid');
    }
  });

  it('elimina gli slug duplicati', () => {
    const result = validatePurchaseRequest({
      ...VALID,
      artworks: ['a', 'b', 'a'],
    });

    expect(result.valid).toBe(true);
    expect(result.values.artworks).toEqual(['a', 'b']);
  });

  it('accetta fino a 20 quadri distinti', () => {
    const artworks = Array.from(
      { length: MAX_ARTWORKS },
      (_, i) => `quadro-${i}`,
    );

    expect(
      validatePurchaseRequest({
        ...VALID,
        artworks,
      }).valid,
    ).toBe(true);
  });

  it('rifiuta più di 20 quadri distinti', () => {
    const artworks = Array.from(
      { length: MAX_ARTWORKS + 1 },
      (_, i) => `quadro-${i}`,
    );

    expect(
      validatePurchaseRequest({
        ...VALID,
        artworks,
      }).errors.artworks,
    ).toBe('too_many');
  });

  it('gestisce input di tipo errato', () => {
    const result = validatePurchaseRequest({
      name: 123,
      email: null,
      message: {},
      artworks: false,
      page: [],
    });

    expect(result.valid).toBe(false);
  });

  it('restituisce soltanto i campi con errori', () => {
    const result = validatePurchaseRequest({
      ...VALID,
      name: '',
      artworks: [],
    });

    expect(
      pickPurchaseRequestErrors(result.errors),
    ).toEqual({
      name: 'required',
      artworks: 'required',
    });
  });
});
```

### `src/app/core/api/purchase-request-api.service.spec.ts`

```ts
import { provideHttpClient } from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';

import {
  PurchaseRequestApiService,
  PurchaseRequestResult,
  PurchaseRequestSubmission,
} from './purchase-request-api.service';

const SUBMISSION: PurchaseRequestSubmission = {
  name: 'Mario',
  email: 'mario@example.com',
  message: null,
  artworks: ['everest', 'maiko'],
  page: '/in-vendita',
  startedAt: 1_700_000_000_000,
  website: '',
};

function setup() {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
    ],
  });

  return {
    service: TestBed.inject(PurchaseRequestApiService),
    http: TestBed.inject(HttpTestingController),
  };
}

async function submitAndReply(
  reply: (
    request: ReturnType<HttpTestingController['expectOne']>,
  ) => void,
): Promise<PurchaseRequestResult> {
  const { service, http } = setup();

  const result = firstValueFrom(
    service.submit(SUBMISSION),
  );

  reply(http.expectOne('/api/richiesta'));

  http.verify();

  return result;
}

describe('PurchaseRequestApiService', () => {
  it('invia il payload previsto dal Worker senza prezzi', async () => {
    const { service, http } = setup();

    const result = firstValueFrom(
      service.submit(SUBMISSION),
    );

    const request = http.expectOne('/api/richiesta');

    expect(request.request.method).toBe('POST');

    expect(request.request.body).toEqual({
      name: 'Mario',
      email: 'mario@example.com',
      message: null,
      quadri: ['everest', 'maiko'],
      page: '/in-vendita',
      started_at: 1_700_000_000_000,
      website: '',
    });

    request.flush(
      { ok: true },
      { status: 201, statusText: 'Created' },
    );

    expect(await result).toEqual({ kind: 'success' });

    http.verify();
  });

  it('considera successo soltanto lo stato 201', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        { ok: true },
        { status: 200, statusText: 'OK' },
      ),
    );

    expect(result).toEqual({ kind: 'error' });
  });

  it('gestisce gli errori di validazione', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        {
          ok: false,
          errors: {
            email: 'email_invalid',
            quadri: 'too_many',
          },
        },
        { status: 400, statusText: 'Bad Request' },
      ),
    );

    expect(result).toEqual({
      kind: 'invalid',
      errors: {
        email: 'email_invalid',
        artworks: 'too_many',
      },
    });
  });

  it('gestisce una risposta 400 senza errori di campo', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        { ok: false, error: 'malformed_body' },
        { status: 400, statusText: 'Bad Request' },
      ),
    );

    expect(result).toEqual({ kind: 'error' });
  });

  it('gestisce i quadri non più disponibili', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        {
          ok: false,
          error: 'non_disponibili',
          slugs: ['everest'],
        },
        { status: 409, statusText: 'Conflict' },
      ),
    );

    expect(result).toEqual({
      kind: 'unavailable',
      slugs: ['everest'],
    });
  });

  it('gestisce una risposta 409 senza slug', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        { ok: false },
        { status: 409, statusText: 'Conflict' },
      ),
    );

    expect(result).toEqual({ kind: 'error' });
  });

  it('riconosce il limite di invii', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        { ok: false, error: 'rate_limited' },
        { status: 429, statusText: 'Too Many Requests' },
      ),
    );

    expect(result).toEqual({ kind: 'rate_limited' });
  });

  it('gestisce gli errori del server', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        { ok: false, error: 'upstream_error' },
        { status: 502, statusText: 'Bad Gateway' },
      ),
    );

    expect(result).toEqual({ kind: 'error' });
  });

  it('gestisce gli errori di rete', async () => {
    const result = await submitAndReply((request) =>
      request.error(new ProgressEvent('error')),
    );

    expect(result).toEqual({ kind: 'error' });
  });
});
```

### `src/app/core/artworks/cart.service.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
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
```

### `src/app/lib/artwork-details.ts` — con correzione useGrouping dell'utente

```ts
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
```

### `src/app/lib/artwork-details.spec.ts`

```ts
import { describe, expect, it } from 'vitest';
import {
  formatPrice,
  formatDimension,
  metadataLine,
} from './artwork-details';

describe('formatPrice', () => {
  it('formatta un prezzo intero', () => {
    expect(formatPrice(450)).toBe('450');
  });

  it('utilizza il separatore italiano delle migliaia', () => {
    expect(formatPrice(1250)).toBe('1.250');
  });

  it('mostra due cifre decimali quando necessarie', () => {
    expect(formatPrice(99.5)).toBe('99,50');
  });

  it('formatta un prezzo pari a zero', () => {
    expect(formatPrice(0)).toBe('0');
  });
});

describe('formatDimension', () => {
  it('formatta una dimensione intera', () => {
    expect(formatDimension(70)).toBe('70');
  });

  it('utilizza il separatore decimale italiano', () => {
    expect(formatDimension(30.5)).toBe('30,5');
  });
});

describe('metadataLine', () => {
  it('compone anno, tecnica e dimensioni', () => {
    expect(
      metadataLine({
        year: 2021,
        technique: 'Olio su tela',
        dimensionsCm: { width: 70, height: 50 },
      }),
    ).toBe('2021 · Olio su tela · 70 × 50 cm');
  });

  it('omette i dati mancanti', () => {
    expect(
      metadataLine({
        year: null,
        technique: 'Olio su tela',
        dimensionsCm: null,
      }),
    ).toBe('Olio su tela');
  });

  it('restituisce una stringa vuota senza informazioni', () => {
    expect(
      metadataLine({
        year: null,
        technique: null,
        dimensionsCm: null,
      }),
    ).toBe('');
  });

  it('rimuove gli spazi superflui dalla tecnica', () => {
    expect(
      metadataLine({
        year: 2021,
        technique: '  Olio su tela  ',
        dimensionsCm: null,
      }),
    ).toBe('2021 · Olio su tela');
  });

  it('ignora dimensioni non valide', () => {
    expect(
      metadataLine({
        year: 2021,
        technique: null,
        dimensionsCm: { width: 0, height: 50 },
      }),
    ).toBe('2021');
  });
});
```

### `src/app/features/for-sale/cart-drawer/cart-drawer.component.ts` — con correzione focusAfterRender dell'utente

```ts
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { StringsService } from '../../../core/strings/strings.service';
import { CartService } from '../../../core/artworks/cart.service';
import { PurchaseRequestResult } from '../../../core/api/purchase-request-api.service';
import { Artwork } from '../../../data/artwork.model';
import { LIMITS } from '../../../lib/contact-validation';
import {
  formatPrice,
  metadataLine,
} from '../../../lib/artwork-details';
import { titleFromSlug } from '../../../lib/cart';
import { PurchaseRequestFieldErrors } from '../../../lib/purchase-request-validation';

type FormField = 'name' | 'email' | 'message';

@Component({
  selector: 'app-cart-drawer',
  imports: [ReactiveFormsModule],
  templateUrl: './cart-drawer.component.html',
  styleUrl: './cart-drawer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartDrawerComponent {
  protected readonly strings = inject(StringsService);
  protected readonly cart = inject(CartService);
  protected readonly limits = LIMITS;

  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly fb = inject(FormBuilder).nonNullable;

  private readonly dialog = viewChild.required<
    ElementRef<HTMLDialogElement>
  >('dialog');

  private readonly trigger = viewChild.required<
    ElementRef<HTMLButtonElement>
  >('trigger');

  // La parete comunicherà quando è aperto lo zoom di un quadro.
  readonly zoomOpen = input(false);

  // Elemento a cui restituire il focus se il carrello è vuoto.
  readonly fallbackFocus = input<HTMLElement | null>(null);

  protected readonly opened = signal(false);
  protected readonly sending = signal(false);
  protected readonly success = signal(false);
  protected readonly notice = signal('');
  protected readonly errors = signal<PurchaseRequestFieldErrors>({});

  private startedAt = 0;
  private returnFocusTo: HTMLElement | null = null;

  protected readonly form = this.fb.group({
    name: '',
    email: '',
    message: '',
    website: '',
  });

  protected readonly buttonHidden = computed(
    () =>
      this.zoomOpen() ||
      (this.cart.isEmpty() && !this.opened()),
  );

  protected readonly buttonLabel = computed(() => {
    const count = this.cart.count();

    return count === 1
      ? this.strings.t('carrello.apri_uno')
      : this.strings.t('carrello.apri', { n: count });
  });

  open(): void {
    const dialog = this.dialog().nativeElement;

    if (dialog.open) {
      return;
    }

    const activeElement = dialog.ownerDocument.activeElement;

    this.returnFocusTo =
      activeElement instanceof HTMLElement ? activeElement : null;

    // Rimuove i quadri non più disponibili nel catalogo.
    const unavailable = this.cart.removeUnavailable();

    if (!this.sending()) {
      this.success.set(false);
      this.errors.set({});
      this.notice.set('');
      this.startedAt = Date.now();
    }

    if (unavailable.length > 0) {
      this.showUnavailable(unavailable, true);
    }

    dialog.showModal();
    this.opened.set(true);
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  protected onClose(): void {
    this.opened.set(false);

    const previous = this.returnFocusTo;
    this.returnFocusTo = null;

    const trigger = this.trigger().nativeElement;

    const canRestore =
      previous?.isConnected &&
      !previous.hidden &&
      (previous !== trigger || !this.buttonHidden());

    const target = canRestore
      ? previous
      : this.fallbackFocus();

    target?.focus({ preventScroll: true });
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.close();
    }
  }

  protected remove(slug: string): void {
    if (this.sending()) {
      return;
    }

    const index = this.cart.items().findIndex(
      (artwork) => artwork.slug === slug,
    );

    if (!this.cart.remove(slug)) {
      return;
    }

    const remaining = this.cart.items().length;

    this.focusAfterRender(
      remaining === 0
        ? '#cart-empty'
        : `[data-cart-remove="${Math.min(index, remaining - 1)}"]`,
    );
  }

  protected priceText(price: number | null): string {
    return price === null
      ? this.strings.t('carrello.prezzo_su_richiesta')
      : this.strings.t('quadro.prezzo', {
          prezzo: formatPrice(price),
        });
  }

  protected metadata(artwork: Artwork): string {
    return metadataLine(
      artwork,
      this.strings.t('quadro.dimensioni'),
    );
  }

  protected errorText(field: FormField): string {
    const code = this.errors()[field];

    return code ? this.strings.t(`contact.${code}`) : '';
  }

  protected submit(): void {
    if (this.sending() || this.cart.isEmpty() || !this.opened()) {
      return;
    }

    this.errors.set({});
    this.notice.set('');
    this.sending.set(true);

    this.cart
      .submit({
        ...this.form.getRawValue(),
        page: this.router.url.split(/[?#]/)[0],
        startedAt: this.startedAt,
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.sending.set(false)),
      )
      .subscribe((result) => this.handleResult(result));
  }

  private handleResult(result: PurchaseRequestResult): void {
    switch (result.kind) {
      case 'success':
        this.success.set(true);
        this.form.reset();
        this.focusAfterRender('#cart-success');
        break;

      case 'invalid': {
        this.errors.set(result.errors);

        if (result.errors.artworks || result.errors.page) {
          this.notice.set(this.strings.t('contact.error'));
        }

        const fields: FormField[] = ['name', 'email', 'message'];

        const first = fields.find(
          (field) => result.errors[field],
        );

        if (first) {
          this.focusAfterRender(`#cart-${first}`);
        }

        break;
      }

      case 'unavailable':
        this.showUnavailable(result.slugs);

        if (this.cart.isEmpty()) {
          this.focusAfterRender('#cart-empty');
        }

        break;

      case 'rate_limited':
        this.notice.set(this.strings.t('contact.error_rate'));
        break;

      case 'error':
        this.notice.set(this.strings.t('contact.error'));
        break;
    }
  }

  private showUnavailable(
    slugs: readonly string[],
    fromStorage = false,
  ): void {
    const titles = slugs.map((slug) =>
      fromStorage
        ? titleFromSlug(slug)
        : this.cart.titleForSlug(slug),
    );

    this.notice.set(
      this.strings.t('carrello.non_disponibili', {
        titoli: titles.join(', '),
      }),
    );
  }

  // Il focus viene spostato dopo l'aggiornamento del template.
  private focusAfterRender(selector: string): void {
    afterNextRender(
      () => {
        if (this.opened()) {
          const element = this.host.nativeElement.querySelector(
            selector,
          ) as HTMLElement | null;
          element?.focus();
        }
      },
      { injector: this.injector },
    );
  }
}
```

### `src/app/features/for-sale/cart-drawer/cart-drawer.component.html`

```html
<button
  #trigger
  type="button"
  class="cart-button"
  aria-haspopup="dialog"
  [attr.aria-label]="buttonLabel()"
  [hidden]="buttonHidden()"
  (click)="open()"
>
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M3 4h2.5l2.2 10.2a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.76L20 8H6.2" />
    <circle cx="9.5" cy="19" r="1.4" />
    <circle cx="17" cy="19" r="1.4" />
  </svg>

  <span class="cart-button__count" aria-hidden="true">
    {{ cart.count() }}
  </span>
</button>

<dialog
  #dialog
  class="cart"
  aria-labelledby="cart-title"
  (close)="onClose()"
  (click)="onBackdropClick($event)"
  (wheel)="$event.stopPropagation()"
>
  <div class="cart__panel">
    <div class="cart__header">
      <h2 id="cart-title">
        {{ strings.t('carrello.titolo') }}
      </h2>

      <button
        type="button"
        class="cart__close"
        [attr.aria-label]="strings.t('carrello.chiudi')"
        (click)="close()"
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>

    <p
      class="cart__notice"
      role="status"
      aria-live="polite"
    >{{ notice() }}</p>

    <p
      id="cart-empty"
      class="cart__empty"
      tabindex="-1"
      [hidden]="success() || !cart.isEmpty()"
    >
      {{ strings.t('carrello.vuoto') }}
    </p>

    <p
      id="cart-success"
      class="cart__success"
      tabindex="-1"
      [hidden]="!success()"
    >
      {{ strings.t('carrello.successo') }}
    </p>

    <div
      class="cart__body"
      [hidden]="success() || cart.isEmpty()"
    >
      <ul class="cart__list">
        @for (artwork of cart.items(); track artwork.slug; let index = $index) {
          <li class="cart__row">
            <img
              [src]="artwork.thumbnailUrl ?? artwork.imageUrl"
              alt=""
              width="64"
              height="64"
              decoding="async"
            />

            <div class="cart__row-text">
              <span class="cart__row-title">
                {{ artwork.title }}
              </span>

              @if (metadata(artwork); as details) {
                <span class="cart__row-meta">
                  {{ details }}
                </span>
              }

              <span class="cart__row-price">
                {{ priceText(artwork.priceEur) }}
              </span>
            </div>

            <button
              type="button"
              class="cart__remove"
              [attr.data-cart-remove]="index"
              [attr.aria-label]="
                strings.t('carrello.rimuovi', {
                  titolo: artwork.title,
                })
              "
              [disabled]="sending()"
              (click)="remove(artwork.slug)"
            >
              ×
            </button>
          </li>
        }
      </ul>

      @let total = cart.total();

      @if (total !== null) {
        <p class="cart__total">
          <span>{{ strings.t('carrello.totale') }}</span>
          <span>{{ priceText(total) }}</span>
        </p>
      }

      <p class="cart__note">
        {{ strings.t('carrello.nota') }}
      </p>

      <form
        class="cart__form"
        [formGroup]="form"
        (ngSubmit)="submit()"
        [attr.aria-busy]="sending()"
        novalidate
      >
        <div class="cart__field">
          <label for="cart-name">
            {{ strings.t('contact.name') }}
          </label>

          <input
            id="cart-name"
            name="name"
            type="text"
            formControlName="name"
            required
            [maxlength]="limits.name.max"
            autocomplete="name"
            aria-describedby="cart-name-error"
            [attr.aria-invalid]="errors().name ? 'true' : null"
          />

          <span
            id="cart-name-error"
            class="cart__error"
          >{{ errorText('name') }}</span>
        </div>

        <div class="cart__field">
          <label for="cart-email">
            {{ strings.t('contact.email') }}
          </label>

          <input
            id="cart-email"
            name="email"
            type="email"
            formControlName="email"
            required
            [maxlength]="limits.email.max"
            autocomplete="email"
            aria-describedby="cart-email-error"
            [attr.aria-invalid]="errors().email ? 'true' : null"
          />

          <span
            id="cart-email-error"
            class="cart__error"
          >{{ errorText('email') }}</span>
        </div>

        <div class="cart__field">
          <label for="cart-message">
            {{ strings.t('carrello.messaggio') }}
          </label>

          <textarea
            id="cart-message"
            name="message"
            formControlName="message"
            rows="4"
            [maxlength]="limits.message.max"
            aria-describedby="cart-message-error"
            [attr.aria-invalid]="errors().message ? 'true' : null"
          ></textarea>

          <span
            id="cart-message-error"
            class="cart__error"
          >{{ errorText('message') }}</span>
        </div>

        <p class="cart__privacy">
          {{ strings.t('contact.privacy') }}
        </p>

        <div class="cart__honeypot" aria-hidden="true">
          <label for="cart-website">Sito web</label>

          <input
            id="cart-website"
            name="website"
            type="text"
            formControlName="website"
            tabindex="-1"
            autocomplete="off"
          />
        </div>

        <button
          type="submit"
          class="cart__submit"
          [disabled]="sending()"
        >
          {{
            strings.t(
              sending() ? 'contact.sending' : 'carrello.invia'
            )
          }}
        </button>
      </form>
    </div>
  </div>
</dialog>
```

### `src/app/features/for-sale/cart-drawer/cart-drawer.component.css`

```css
/* Pulsante flottante del carrello nella scena. */
.cart-button {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  z-index: 4;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: color-mix(
    in srgb,
    var(--color-paper) 88%,
    transparent
  );
  color: var(--color-wood);
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.25);
  cursor: pointer;
}

.cart-button[hidden] {
  display: none;
}

.cart-button svg,
.cart__close svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.cart-button__count {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 1.35rem;
  height: 1.35rem;
  padding: 0 0.3rem;
  border-radius: 999px;
  background: var(--color-accent);
  color: var(--color-paper);
  font-size: 0.8125rem;
  font-weight: 700;
  line-height: 1.35rem;
  text-align: center;
}

/* Pannello laterale con transizione di apertura e chiusura. */
.cart {
  position: fixed;
  inset: 0 0 0 auto;
  margin: 0;
  padding: 0;
  width: min(26rem, 100%);
  max-width: 100%;
  height: 100dvh;
  max-height: none;
  border: 0;
  background: var(--color-bg);
  color: var(--color-text);
  box-shadow: -4px 0 24px rgb(0 0 0 / 0.25);
  transform: translateX(0);
  transition:
    transform 0.25s ease,
    overlay 0.25s allow-discrete,
    display 0.25s allow-discrete;
}

.cart:not([open]) {
  transform: translateX(100%);
}

@starting-style {
  .cart[open] {
    transform: translateX(100%);
  }
}

.cart::backdrop {
  background: color-mix(
    in srgb,
    var(--color-ink) 55%,
    transparent
  );
  transition:
    opacity 0.25s ease,
    overlay 0.25s allow-discrete,
    display 0.25s allow-discrete;
}

.cart:not([open])::backdrop {
  opacity: 0;
}

@starting-style {
  .cart[open]::backdrop {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cart,
  .cart::backdrop {
    transition: none;
  }
}

.cart__panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  height: 100%;
  padding: var(--space-3) var(--space-3) var(--space-4);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.cart__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.cart__header h2 {
  margin: 0;
  font-size: 1.375rem;
}

.cart__close,
.cart__remove {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: 50%;
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
}

/* Messaggi di stato. */
.cart__notice {
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border-radius: 0.25rem;
  font-weight: 600;
  background: color-mix(
    in srgb,
    var(--color-accent) 20%,
    var(--color-paper)
  );
  color: var(--color-ink);
}

.cart__notice:empty {
  display: none;
}

.cart__empty,
.cart__success {
  margin: 0;
  font-weight: 600;
}

.cart__empty[hidden],
.cart__success[hidden],
.cart__body[hidden] {
  display: none;
}

.cart__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

/* Elenco dei quadri selezionati. */
.cart__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.cart__row {
  display: grid;
  grid-template-columns: 64px 1fr auto;
  align-items: center;
  gap: var(--space-3);
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--color-border);
}

.cart__row img {
  display: block;
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 0.25rem;
  background: var(--wall-shadow);
}

.cart__row-text {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.cart__row-title {
  font-family: var(--font-serif);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.cart__row-meta,
.cart__row-price {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.cart__row-price {
  font-weight: 600;
  color: var(--color-text);
}

.cart__remove {
  font-size: 1.25rem;
  line-height: 1;
}

.cart__total {
  display: flex;
  justify-content: space-between;
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.125rem;
  font-weight: 700;
}

.cart__note,
.cart__privacy {
  margin: 0;
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

/* Form di richiesta di acquisto. */
.cart__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.cart__field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.cart__field label {
  font-weight: 600;
}

.cart__field input,
.cart__field textarea {
  width: 100%;
  min-height: 44px;
  padding: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: 0.25rem;
  background: var(--color-paper);
  color: var(--color-text);
  font: inherit;
  font-size: 1rem;
}

.cart__field textarea {
  min-height: 6rem;
  resize: vertical;
}

.cart__error {
  min-height: 1.25em;
  color: var(--color-accent);
  font-size: 0.875rem;
}

.cart__error:empty {
  display: none;
}

/* Campo trappola antispam, nascosto anche agli screen reader. */
.cart__honeypot {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}

.cart__submit {
  align-self: flex-start;
  min-height: 44px;
  padding: var(--space-2) var(--space-4);
  border: none;
  border-radius: 999px;
  background: var(--color-accent);
  color: var(--color-paper);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.cart__submit:disabled,
.cart__remove:disabled {
  opacity: 0.6;
  cursor: wait;
}
```

### `src/app/features/for-sale/cart-drawer/cart-drawer.component.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';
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
```

## A.7 Punto preciso da cui ripartire

Prossimo blocco: **pagina In vendita**, iniziando dalla geometria della parete bianca e dall'introduzione di GSAP. Non generare codice prima di una nuova approvazione. Analizzare autonomamente `src/pages/in-vendita.astro`, `src/lib/muro-bianco.mjs`, `src/lib/muro-bianco-client.mjs`, i test geometrici originali, `src/lib/quadro-dettagli.mjs`, `src/components/CarrelloDrawer.astro`, `src/lib/carrello-client.mjs` e le dipendenze reali. Riutilizzare i servizi e le immagini già generati. Proporre la suddivisione in piccoli step (geometria pura + test, scena Angular lazy con `fullBleed`, animazioni/zoom/pulsanti, montaggio del drawer, verifica visiva), senza imporre un nuovo piano. Non installare GSAP fino al via libera sul prossimo blocco. Mantenere i calcoli geometrici e il movimento dell'originale; Angular gestisce template e stato, GSAP animazioni. Fare cleanup esplicito di listener, observer, timer, rAF, timeline e risorse al cambio rotta, perché la SPA non ricarica il documento.

Interfaccia disponibile per l'integrazione:

- `ArtworkService.getForSale()` contiene quadri esposti inclusi venduti recenti e riservati; `getAvailableForSale()` per carrello. `getGallery()` esclude quelli in vendita. `findBySlug`/`findByNumber`.
- `Artwork` dispone di `wallAvifSrcset`, `wallWebpSrcset`, `imageUrl`, dimensioni sorgente, `zoomWebpSrcset`, `zoomImageUrl`, `zoomImageWidth`, `thumbnailUrl`, metadati, stato e prezzi pubblici. Non tornare a caricare le immagini sorgente a piena risoluzione per la parete.
- `ArtworkPreferencesService` gestisce preferiti/visitati; `CartService.add/toggle/remove/contains` per interazione. Non duplicare stato o localStorage.
- `CartDrawerComponent` ha input `zoomOpen` e `fallbackFocus`, metodi pubblici `open()`/`close()`. Montare una sola istanza nella scena; definire un contenitore con posizionamento appropriato e fallback focus. `app.routes.ts` è ancora uno stub sulla rotta `/in-vendita`: attivare lazy loading della pagina e `data.layout.fullBleed` quando la scena esiste, come da convenzione.
- I testi vanno letti attraverso `StringsService`, non hardcoded se presenti in `docs/copy-it.md`. I token muro in inglese sono già disponibili (`--wall`, `--wall-shadow`, `--baseboard`, `--floor`, `--price-tag-bg`, `--price-tag-text`).

## A.8 Questioni ancora aperte / controlli da non perdere

- Confrontare drawer e scena in browser reale con Astro, a desktop e mobile; verificare focus, Esc, backdrop, animazioni, riduzione movimento, wheel/touch, accessibilità e transizioni dopo routing. L'originale resta l'autorità per i dettagli visivi, non le dichiarazioni precedenti dell'assistente.
- Verificare che gli asset e il catalogo generati siano quelli attesi anche al deploy e dopo upload/aggiornamenti dei quadri. Il parser è limitato al front matter prodotto dallo script originale, non un parser YAML generico. Test con fixture per schema e immagini sarebbero utili; le spec correnti usano catalogo effettivo (alcune richiedono almeno due quadri acquistabili e almeno un quadro non in vendita). I sorgenti FE e Worker devono essere sincronizzati anche se su repo diversi. Non introdurre CMS o nuova API per risolverlo senza decisione condivisa.
- Integrazione `/api/contact` e `/api/richiesta` col Worker reale ancora da verificare; controllo Origin, proxy dev e distribuzione stessa origine su Cloudflare, fallback SPA. Test mock non dimostrano integrazione end-to-end. Il Worker usa honeypot `website` e tempo minimo 3 s `started_at`; risponde 201 anche quando scarta anti-spam, per design originale. Non cambiare questo comportamento.
- In fase di integrazione del drawer verificare carrello persistito con soli slug non più disponibili (il trigger è nascosto se `cart.isEmpty()`; attualmente `removeUnavailable` scatta all'apertura), cambi del carrello mentre una richiesta è in corso (un successo chiama `clear()` su tutto il carrello), riapertura/chiusura durante invio e cancellazione della subscription all'uscita dalla scena. Questi sono controlli da effettuare, non modifiche approvate. Verificare anche la formattazione prezzo `useGrouping: true` sulla versione di runtime effettiva.
- La prima analisi aveva segnalato potenziali problemi nel codice esistente: Ctrl+clic della direttiva contatti (preventDefault), race sul reset del form contatti con richiesta pendente, confronto rotta con query param nel menu, validazione non completa del contenuto errori ContactApiService. Non sono stati riprodotti né modificati in questa sessione.
- Restano da migrare: `/in-vendita`, `/i-miei-quadri`, `/dimmi-il-tuo-quadro`, `/home`, `/ingresso`, `/accedi` (stub anche originale), service worker/precarica, asset scene, modalità lavori in corso, deploy/hosting. Dopo In vendita ordine delle altre scene da discutere. Il corridoio e il configuratore sono particolarmente complessi. Account, CMS, pagamenti Stripe sono roadmap originale, non funzionalità esistenti da inventare ora.
- Nessuna decisione nuova su hosting Spring, Git LFS o modalità branch; compatibilità con Worker invariato è prioritaria. Vedere blocco B per i dettagli storici.

---

# B — Archivio integrale della sessione 05-12-2026 (storico)

Di seguito è conservato byte per byte il dump originale ricevuto. Le frasi al presente, i punti aperti e i file modificati in esso descrivono lo stato di quella data: **in caso di divergenza usare A come fonte corrente**. In particolare non ripristinare lo script package.json vecchio, la nota di copy-it.md o l'ipotesi di Spring come obiettivo principale. Tutto il resto del codice precedente resta il riferimento.

# Dump di sessione — Migrazione del sito dell'artista: nuovo front-end Angular

> Delta di **questa** conversazione (non l'accumulato). Archivio esteso: contiene i file finali con il codice completo, le decisioni con il loro perché e i punti ancora aperti.
> Data: 2026-12-05. Nessun dump precedente era presente a inizio sessione (il progetto è partito da zero).

## Indice

1. Obiettivo e come è cambiato
2. Ambiente e repository
3. Analisi del progetto originale (cosa abbiamo scoperto leggendolo)
4. Ricerca hosting e costi (stato a novembre 2026)
5. Decisioni prese, con il perché
6. Convenzioni di lavoro emerse
7. Struttura del progetto a fine sessione
8. Comandi `ng generate` usati
9. File del progetto, uno per uno (codice completo)
10. Verifiche eseguite
11. Problemi incontrati e come sono stati risolti
12. Punti aperti
13. Prossimi passi proposti

---

## 1. Obiettivo e come è cambiato

- **Punto di partenza:** il sito di un'artista (vendita di quadri), fatto da un amico dell'utente. L'utente lo descriveva come "back-end Python + front-end JavaScript puro con HTML e CSS" e voleva convertirlo in **back-end Java Spring + front-end Angular**, partendo dal back-end.
- **Scoperta:** il progetto reale (zip `sito-artista-main.zip`, repo originale `Ciprognola/sito-artista`, privato) è molto diverso dalla descrizione. Non c'è un back-end Python: il Python è solo negli script di cattura/misura (`scripts/*-capture/`). Il front-end è **Astro** (non JS puro) con GSAP, il back-end è un **Cloudflare Worker** in JavaScript, il database è **Supabase (Postgres)**.
- **Cambio di rotta:** valutati hosting e costi, l'utente ha deciso di procedere **solo con il front-end in Angular** (resta gratis su Cloudflare). Il back-end Spring si farà "molto probabilmente", altrimenti resta il Worker com'è e l'utente consegna solo il codice del front-end. Decisione sul back-end rimandata.
- **Risultato della sessione:** nuovo progetto Angular in `FE/ng` con: fondamenta (font, token, servizio stringhe), layout condiviso (skip link, header, menu, footer, titoli, opzioni per rotta), pagine Note legali e Contatti, form contatti collegato a `/api/contact`, pannello laterale "Contattami". Tutto con test automatici; dialog provato anche in un browser reale.

## 2. Ambiente e repository

- **Sistema dell'utente:** Windows, PowerShell, VS Code. Node.js 24.13.0, npm 11.21.3, Angular CLI 21.2.31.
- **Equivoco chiarito:** `npm install -g npm@11.21.3` installa npm, non Angular. La CLI di Angular è `@angular/cli` (comando `ng`).
- **Nuovo repo GitHub:** `https://github.com/mirto97/sitoartista.git`, branch `main` e `dev` (lavoro su `dev`, `main` = produzione, come nel progetto originale).
- **Cartelle del repo:** `FE/ng` (Angular), `BE/spring` (vuota), `Documentazione/` (screenshot; lo zip originale è ignorato da git).
- **Dipendenze del progetto Angular** (`package.json`): `@angular/*` ^21.2.0, `rxjs` ~7.8.0, `tslib` ^2.3.0; dev: `@angular/build` ^21.2.31, `@angular/cli` ^21.2.31, `typescript` ~5.9.2, `vitest` ^4.0.8, `jsdom` ^28.0.0, `prettier` ^3.8.1. Aggiunti in sessione: `@fontsource/fraunces@^5.3.0`, `@fontsource/work-sans@^5.3.0`. **GSAP non ancora installato** (si aggiunge con la prima scena animata).
- **Progetto generato senza** `zone.js` (app *zoneless*), **senza SSR**, stile CSS, test con Vitest.

### Cronaca Git (per memoria)

1. Primo push rifiutato da GitHub: `Documentazione/sito-artista-main.zip` pesa 214,39 MB (limite 100 MB). Cancellare il file non basta: resta nella cronologia.
2. Poiché nessun commit era mai arrivato su GitHub, la cronologia locale è stata riscritta: `*.zip` aggiunto al `.gitignore` (con `Add-Content -Encoding ascii`, perché PowerShell 5 con `echo >>` scrive in UTF-16 e Git non lo legge), `git rm --cached` dello zip, `git update-ref -d HEAD`, nuovo commit iniziale senza zip.
3. Errore successivo: un secondo "first commit" creato separatamente ha generato due cronologie senza antenato in comune (`refusing to merge unrelated histories`). `git diff --name-status origin/main HEAD` era vuoto (stessi file), quindi si è allineato il locale con `git reset --hard origin/main`.
4. Creata la branch di lavoro: `git switch -c dev` e `git push -u origin dev`.
5. Un file da oltre 100 MB non può stare su GitHub senza Git LFS: lo zip resta fuori dal repo. Eventuale LFS non deciso.

## 3. Analisi del progetto originale

Letti Worker, migrazioni, ADR, modello dei contenuti, workflow GitHub, validazioni, parser delle stringhe, layout e pagine.

### 3.1 Architettura

- **Front-end:** Astro, sito **multi-pagina**: ogni scena è una pagina HTML e si cambia scena con ricarica completa (`window.location.assign`), con gestione della bfcache e hook per le view transition. Codice diviso in `X.mjs` (logica pura: geometria, validazioni, prezzi) e `X-client.mjs` (tocca DOM e GSAP). Dimensioni: `src/lib` circa 683 KB, pagine/componenti/layout circa 179 KB. File grossi: `corridoio-client` 54 KB, `percorso-client` 51 KB, `muro-bianco-client` 42 KB, `studio-client` 30 KB.
- **Back-end:** Cloudflare Worker in `src/worker/` (circa 43,5 KB senza test), gestisce solo `/api/*`: `contact`, `richiesta`, `consegna` (solo calcolo, nessun DB), `commissione`; più invio email con Resend.
- **Database:** Supabase Postgres. Il browser non parla mai con il database: il Worker tiene la chiave segreta (accesso via REST di Supabase).
- **Hosting:** Cloudflare (ADR-001), build con selezione dell'ambiente per branch: `main` = produzione con modalità "Lavori in corso" fino alla 1.0, ogni altra branch = anteprima.
- **Pagine e opzioni di layout dell'originale:**

| Pagina | URL | Opzioni layout |
|---|---|---|
| 404 | (non trovata) | default |
| Accedi (stub) | `/accedi` | default |
| Contatti | `/contatti` | default |
| Note legali | `/note-legali` | default |
| Dimmi il tuo quadro | `/dimmi-il-tuo-quadro` | `fullBleed` |
| In vendita | `/in-vendita` | `fullBleed` |
| Home | `/home` | `bare` + `fullBleed` (nessun elemento del sito) |
| I miei quadri (corridoio) | `/i-miei-quadri` | `fullBleed` + menu compatto forzato |
| Ingresso | `/ingresso` | `fullBleed` + menu compatto forzato |

- **Cose che Astro faceva e Angular non fa da solo:** catalogo dei quadri da markdown con immagini ridimensionate in build, stringhe da `docs/copy-it.md`, modalità "Lavori in corso" per branch, service worker/precarica personalizzato (ADR-011).
- **Roadmap dell'originale:** account (0.6), area artista con CMS (0.7), pagamenti Stripe (1.1). Non esistono ancora login, area artista e pagamenti.

### 3.2 Il Worker e le sue regole

- Origine delle richieste: il Worker rifiuta le richieste con `Origin` diverso dal proprio (`isForeignOrigin`), quindi in sviluppo un front-end su un'altra porta viene rifiutato.
- Anti-spam: campo trappola `website` (deve restare vuoto), tempo minimo di compilazione (3 s, calcolato da `started_at`; gli invii troppo rapidi ricevono "successo" ma vengono scartati senza salvare), limite per IP in memoria (per isolate, quindi debole per natura del Worker) e tetto globale orario letto dal database.
- Ricalcola lato server prezzi, comune e distanza: dal client si fida solo delle scelte.
- Ordine: prima salva sul database, poi manda l'email; se l'email fallisce la richiesta resta salvata.
- **Contratto di `POST /api/contact`:** corpo JSON `{ name, email, message, page, started_at, website }`. Risposte: `201 {ok:true}` = successo; `400 {ok:false, errors:{campo:codice}}` con codici `required`, `too_long`, `email_invalid`; `429 {ok:false, error:'rate_limited'}`; qualsiasi altro stato = errore generico.

### 3.3 Le migrazioni (cosa sono e cosa contengono)

Una migrazione è un file SQL che descrive una singola modifica alla struttura del database. L'insieme dei file, in ordine, è la storia completa dello schema: ogni database vuoto (dev, prod, locale, CI) si ricostruisce identico e la produzione cambia solo applicando nuovi file. Qui le applica il Supabase CLI da una GitHub Action: su dev a ogni push su `dev`, su prod solo col merge su `main`.

1. `contact_messages`: messaggi del form contatti, con vincoli di lunghezza ed email identici alla validazione JS.
2. `purchase_requests`: richieste dal carrello, quadri e totale in una colonna JSONB.
3. `commission_requests`: richieste di "Dimmi il tuo quadro" (risposte, stima, consegna, percorso della foto); crea il bucket privato `foto-commissioni` nello Storage di Supabase.
4. `commission_anteprima`: aggiunge la colonna opzionale `anteprima_path`.

Tutte le tabelle hanno RLS attiva e nessuna policy: solo `service_role` (il Worker) può leggere e inserire. Esistono anche test SQL che applicano tutte le migrazioni a un Postgres usa e getta in CI.
In Spring l'equivalente è Flyway (`V1__…sql`): il SQL si riusa quasi tutto; vanno decisi RLS/REVOKE/GRANT sui ruoli Supabase, il blocco `storage.buckets` (le foto vanno altrove) e le migrazioni.

### 3.4 `docs/copy-it.md` (fonte unica dei testi)

- Tabella Markdown `| chiave | testo | draft/ok |`, **288 righe**, letta in build da una regex (`copy-parse.mjs` nell'originale).
- `email.*` (29 righe) le usa **solo il Worker** (testi delle email); il front-end non le usa mai.
- `dimmi.*` (122 righe) sono usate dal form del front-end **e** dal riepilogo della commissione nelle email: è l'unico punto di contatto vero con il back-end.
- 30 righe hanno segnaposto (`{numero}`, `{titolo}`, `{n}`, `{totale}`, `{prezzo}`...) sostituiti nell'originale con `.replace(...)` sparsi nel codice.
- Righe senza alcun uso nel codice del front-end: `site.title`, `social.titolo`, `quadri.alt_default` (quest'ultima è descritta nel modello dei contenuti come testo alternativo di riserva dei quadri, ma nessun file la usa: potrebbe servire a noi).
- Le 7 righe `filtri.tecnica.*` e `filtri.misura.*` sembrano inutilizzate ma sono usate in modo dinamico (`filtri.${gruppo}.${opzione}`).
- Alcune chiavi sono in italiano (`nav.in_vendita`, `corridoio.targhetta`...): lasciate come nell'originale.

### 3.5 Altri fatti utili

- Anche il Worker incorpora da `copy-it.md` le righe `email.*` e `dimmi.*` (script `generate-worker-testi`); i file `*.generated.*` dell'originale sono esclusi da git.
- I social (`content/impostazioni/social.json`): Facebook `https://www.facebook.com/massera.ilaria`, Instagram `https://www.instagram.com/masserailaria/`. Nell'originale era un JSON modificabile dal CMS futuro; qui è un file TypeScript.
- Nome del sito: "Casa di Ilaria". Le pagine hanno titolo "{pagina} · Casa di Ilaria".
- La pagina Note legali linka `/vendor/libheif/LICENSE-libheif-js.txt`: i tre file di `public/vendor/libheif/` (`LEGGIMI.txt`, `LICENSE-libheif-js.txt`, `LICENSE-libheif.txt`) vanno copiati dal progetto originale in `FE/ng/public/vendor/libheif/`.

## 4. Ricerca hosting e costi (stato a novembre 2026, da riverificare)

Chiesta una valutazione di fattibilità e dei costi per ospitare Spring. Prezzi trovati in ricerca web (fonti spesso discordanti, cambiano spesso):

| Opzione | Costo | Note |
|---|---|---|
| Railway | Hobby 5 $/mese con 5 $ di consumo incluso; RAM circa 10 $/GB/mese, CPU circa 20 $/vCPU/mese | stima per una JVM sempre accesa: 5–10 $/mese (valutazione mia) |
| Render | istanza sempre accesa da 7 $/mese (512 MB, 0,5 CPU); con Postgres Basic-256mb circa 13 $/mese | l'istanza gratuita si spegne dopo 15 min e il risveglio richiede circa 1 minuto; 512 MB sono pochi per una JVM |
| VPS Hetzner | CAX11 (2 vCPU, 4 GB) 4,49 €/mese più 0,50 € di IPv4 dopo l'aumento di aprile; altro aumento il 15 giugno; fonti discordanti | niente Postgres gestito; sistema, aggiornamenti e backup a carico dell'utente |
| Supabase | Free: 500 MB DB, 1 GB storage, pausa dopo una settimana di inattività; Pro 25 $/mese | il progetto originale ha già un'Action che lo tiene sveglio |
| Google Cloud Run | free tier: 2 milioni di richieste/mese, 180.000 vCPU-secondi, 360.000 GiB-secondi; scala a zero | avvio a freddo della JVM dopo inattività; non verificato se serve la carta |
| Oracle Cloud Always Free | gratis, ma dal 15 giugno 2026 la VM ARM è passata da 4 OCPU/24 GB a 2 OCPU/12 GB | può recuperare le istanze inattive (condizione: CPU sotto il 20%, altre condizioni non lette); un sito a basso traffico rischia di rientrarci (inferenza mia) |
| Email | Resend gratuito (3.000 mail/mese secondo ADR-004) | invariato |

**Conclusione:** esiste una strada a costo zero (Cloud Run + Supabase gratuito + Cloudflare per Angular), con compromessi (avvio a freddo). Il front-end Angular compilato come sito statico (senza SSR) resta gratuito su Cloudflare. Le offerte gratuite cambiano senza preavviso (esempio: il taglio di Oracle): il progetto va scritto in modo da poter cambiare hosting senza riscriverlo.

## 5. Decisioni prese, con il perché

1. **Solo front-end per ora** → l'hosting di Spring costa o ha compromessi, il front-end resta gratis e il lavoro grosso è lì (la logica del back-end è piccola, 4 endpoint). Il back-end si deciderà dopo.
2. **Repo nuovo** (`mirto97/sitoartista`), progetto Angular in `FE/ng`, back-end futuro in `BE/spring`.
3. **Angular 21 zoneless, componenti standalone, CSS puro con gli stessi token, GSAP invariato, build statico senza SSR** → per le scene GSAP il modo zoneless evita che Angular intercetti ogni frame; i token si portano 1:1.
4. **Struttura di `src/app`:** `core/` (servizi singleton), `layout/` (header, menu, footer, pannello contatti), `features/` (una cartella per pagina), `shared/` (componenti riusabili), `lib/` (logica pura senza Angular, da portare da `src/lib/*.mjs`), `data/` (JSON/dati). `lib/` è separata perché si porta quasi 1:1 e si testa senza framework. Gli URL restano quelli di oggi.
5. **Nomi in inglese, commenti in italiano** (regola dell'utente). Correzioni fatte: la pagina Note legali è stata rinominata `legal-notes` (classe `LegalNotesPageComponent`; l'URL resta `/note-legali`) e i token del muro bianco sono stati rinominati in inglese (`--wall`, `--wall-shadow`, `--baseboard`, `--floor`, `--price-tag-bg`, `--price-tag-text`).
6. **`copy-it.md` resta la fonte dei testi**, copiato identico nel nuovo repo, con una nota in testa che segna le righe che il front-end non usa. Si è scelta una nota invece di una colonna in più per non cambiare il formato delle tabelle né il parser e per poter confrontare il file con l'originale. Uno script genera `copy-it.generated.ts` (fuori da git) prima di start, build, watch e test.
7. **`StringsService` come unico punto di lettura dei testi**: `t(key, params?)` sostituisce i segnaposto in un punto solo e lancia errore se la chiave manca (un refuso si vede in sviluppo, non come testo vuoto in produzione), più `has(key)` e `withPrefix(prefix)` al posto di `tPrefisso`.
8. **Layout per rotta:** le opzioni `fullBleed`, `forceCollapsedNav`, `bare` si dichiarano in `data.layout` della rotta e le legge `LayoutService`. Le pagine non ancora portate usano lo stub "In arrivo" con layout di default; i flag si aggiungono quando si porta la scena (la home sarà `bare`: per ora non lo è, altrimenti non avrebbe il menu per navigare).
9. **Titoli:** `SiteTitleStrategy` produce "{pagina} · Casa di Ilaria"; il titolo di ogni rotta è una funzione che legge la chiave giusta di `copy-it.md`.
10. **Caricamento differito (`loadComponent`) per le pagine** → le scene animate saranno pesanti e non devono gravare sul primo caricamento.
11. **Menu:** si chiude al click su una voce, perché in una SPA la pagina non si ricarica (nell'originale ogni pagina ricaricata lo richiudeva).
12. **Skip link:** sposta il focus su `main` da script; un semplice `href="#main"` lascerebbe `#main` nell'URL e interferirebbe col router.
13. **Niente fallback senza JavaScript** per il form contatti: Angular senza JS non parte, quindi la gestione `?inviato=1` / `?errore=1` dell'originale non è stata portata. Il Worker continua a supportarla, ma noi gli parliamo solo in JSON.
14. **Anti-spam:** i controlli li esegue solo il Worker; il front-end manda `website` (vuoto) e `started_at`. Non è stato portato `contact-spam-checks`.
15. **Validazione duplicata** (TypeScript nel front-end, JavaScript nel Worker): il commento in testa a `contact-validation.ts` ricorda che limiti e pattern email vanno tenuti allineati con il back-end e con i vincoli CHECK del database.
16. **Form contatti riusabile** (`shared/contact-form`) con input `idPrefix` per evitare id duplicati quando compare sia nella pagina sia nel pannello; la pagina da cui parte il messaggio è `Router.url` senza query né frammento.
17. **Pannello "Contattami":** `<dialog>` nativo con `showModal()`; si apre da ogni link a `/contatti` (voce "Contatti" del menu e "Contattami" nel footer), si chiude con Esc, con la X o con un clic sullo sfondo, e al termine il focus torna al link. Il form riparte pulito a ogni apertura tramite `reset()` (nell'originale lo faceva la ricarica di pagina; in una SPA resterebbe l'esito precedente). Si era provato a ricreare il form con `@for`, ma Angular segnala l'avviso NG0956: scelto il reset esplicito.
18. **I link che aprono il pannello non usano `routerLink`:** `RouterLink` naviga comunque anche con l'evento annullato. Quei due link hanno un `href="/contatti"` normale più la direttiva `appContactDialogTrigger`, e il menu calcola `aria-current` da solo (`isCurrent`). Conseguenza: un Ctrl+clic apre `/contatti` in una scheda nuova, quindi l'hosting dovrà servire l'app per qualsiasi percorso.
19. **Il pannello sparisce con la pagina** (scena senza elementi del sito): alla distruzione del componente lo stato torna "chiuso".

## 6. Convenzioni di lavoro emerse

- L'utente preferisce **generare componenti, servizi e direttive con `ng generate`** e incollare poi il contenuto: da ora si fornisce prima il comando e poi i file. Parametri usati: `--type=component`/`service`/`directive` (suffisso nel nome file e nella classe), `--flat` (niente sottocartella extra), `--change-detection=OnPush`, e per i componenti minuscoli `--inline-template --inline-style`.
- Il codice si scrive **inline** nella chat, con nomi in inglese e commenti in italiano asciutti.
- I test usano Vitest; ogni spec importa esplicitamente da `vitest`. `npm test` resta in watch mode: si esce con `q`.
- Si usano `npm start`, `npm run build`, `npm test` (non `ng serve` diretto) così scatta lo script che genera le stringhe.
- Spiegazioni: prima il perché.

## 7. Struttura del progetto a fine sessione

```
FE/ng/
  docs/copy-it.md                      (copia dell'originale + nota in testa)
  scripts/copy-parser.mjs
  scripts/generate-copy.mjs
  public/vendor/libheif/               (3 file di licenza copiati dall'originale)
  src/
    index.html                         (lang="it", title "Casa di Ilaria")
    styles.css
    styles/fonts.css
    styles/tokens.css
    app/
      app.ts  app.html  app.css  app.spec.ts  app.routes.ts  app.config.ts
      core/
        site-config.ts
        strings/        strings.service.ts (+spec)  copy-it.generated.ts (generato, fuori da git)
        layout/         layout-options.ts  layout.service.ts (+spec)
        title/          site-title.strategy.ts (+spec)
        api/            contact-api.service.ts (+spec)
      data/             social-links.ts
      lib/              contact-validation.ts (+spec)
      layout/
        social-links/   .ts .html .css  (+ spec generata dall'utente)
        site-nav/       .ts .html .css .spec.ts
        contact-dialog/ service (+spec)  direttiva (+spec)  component .ts .html .css .spec.ts
      features/
        stub/           stub-page.component.ts (+spec)
        not-found/      not-found-page.component.ts (+spec)
        legal-notes/    legal-notes-page.component .ts .html .css .spec.ts
        contact/        contact-page.component.ts (+spec)
      shared/
        contact-form/   contact-form.component .ts .html .css .spec.ts
```

Rotte (`app.routes.ts`): `''` → `home`; `home`, `ingresso`, `i-miei-quadri`, `in-vendita`, `dimmi-il-tuo-quadro`, `accedi` → stub; `contatti` e `note-legali` → pagine reali (lazy); `**` → 404.

## 8. Comandi `ng generate` usati

```powershell
ng g c features/legal-notes/legal-notes-page --type=component --flat --change-detection=OnPush
ng g s core/api/contact-api --type=service
ng g c shared/contact-form/contact-form --type=component --flat --change-detection=OnPush
ng g c features/contact/contact-page --type=component --flat --change-detection=OnPush --inline-template --inline-style
ng g s layout/contact-dialog/contact-dialog --type=service
ng g d layout/contact-dialog/contact-dialog-trigger --type=directive
ng g c layout/contact-dialog/contact-dialog --type=component --flat --change-detection=OnPush
```

(Stub, pagina 404, menu e social erano stati creati prima di fissare questa convenzione; il vecchio `features/note-legali/` è stato sostituito da `legal-notes`.)

## 9. File del progetto, uno per uno

### 9.1 Dipendenze e script

```powershell
npm install @fontsource/fraunces@^5.3.0 @fontsource/work-sans@^5.3.0
```

#### `FE/ng/package.json` — sezione `scripts`

```json
"scripts": {
  "ng": "ng",
  "generate:copy": "node scripts/generate-copy.mjs",
  "prestart": "npm run generate:copy",
  "start": "ng serve",
  "prebuild": "npm run generate:copy",
  "build": "ng build",
  "prewatch": "npm run generate:copy",
  "watch": "ng build --watch --configuration development",
  "pretest": "npm run generate:copy",
  "test": "ng test"
},
```

#### `FE/ng/.gitignore` — riga aggiunta

```
*.generated.ts
```

#### `FE/ng/src/index.html` — modifiche

- `<html lang="en">` → `<html lang="it">`
- `<title>Ng</title>` → `<title>Casa di Ilaria</title>`

#### `FE/ng/docs/copy-it.md` — copia di `docs/copy-it.md` dell'originale (`sito-artista-main/docs/copy-it.md`) con questa nota incollata dopo il paragrafo introduttivo, prima di `## Global`

```md
> **Righe che il front-end non usa** (verificato sul codice del progetto originale):
>
> - `email.*` (29 righe, sezione "Email all'artista"): le usa solo il back-end per i testi delle email.
> - `site.title`, `social.titolo`, `quadri.alt_default`: nessun uso trovato nel codice.
>
> **Condivise con il back-end:** `dimmi.*` (il riepilogo della commissione nelle email le stampa).
```

Le righe che iniziano con `>` non vengono lette dal parser, che considera solo quelle che iniziano con `|`.

#### `FE/ng/scripts/copy-parser.mjs`

```js
// Parser delle righe di docs/copy-it.md nel formato: | `chiave` | testo | draft|ok |
const ROW_PATTERN = /^\|\s*`([a-z0-9_.]+)`\s*\|\s*(.+?)\s*\|\s*(draft|ok)\s*\|$/gim;

/** @param {string} markdown @returns {Record<string, string>} */
export function parseCopy(markdown) {
  /** @type {Record<string, string>} */
  const strings = {};
  for (const [, key, text] of markdown.matchAll(ROW_PATTERN)) {
    strings[key] = text.trim();
  }
  return strings;
}
```

#### `FE/ng/scripts/generate-copy.mjs`

```js
// Genera src/app/core/strings/copy-it.generated.ts da docs/copy-it.md.
// Eseguito automaticamente prima di start, build, watch e test.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseCopy } from './copy-parser.mjs';

const ROOT = new URL('../', import.meta.url);
const SOURCE_PATH = 'docs/copy-it.md';
const OUTPUT_PATH = 'src/app/core/strings/copy-it.generated.ts';

const source = new URL(SOURCE_PATH, ROOT);
const output = new URL(OUTPUT_PATH, ROOT);

const strings = parseCopy(readFileSync(source, 'utf8'));
const count = Object.keys(strings).length;
if (count === 0) {
  throw new Error(`${SOURCE_PATH}: nessuna stringa trovata`);
}

const content = `// Generato da scripts/generate-copy.mjs a partire da ${SOURCE_PATH}: non modificare a mano.
export const COPY_IT: Readonly<Record<string, string>> = ${JSON.stringify(strings, null, 2)};
`;

mkdirSync(new URL('./', output), { recursive: true });
writeFileSync(output, content);
console.log(`${OUTPUT_PATH}: ${count} stringhe`);
```

### 9.2 Stili

#### `FE/ng/src/styles/fonts.css`

```css
/* Font self-hosted (licenza SIL OFL) tramite @fontsource, nessuna richiesta esterna */
@import '@fontsource/fraunces/400.css';
@import '@fontsource/fraunces/600.css';
@import '@fontsource/work-sans/400.css';
@import '@fontsource/work-sans/600.css';
```

#### `FE/ng/src/styles/tokens.css`

Portato 1:1 dall'originale (`src/styles/tokens.css`), con commenti in italiano e senza i codici ticket dell'originale (puntavano a documenti assenti in questo repo). I token del muro bianco sono stati poi rinominati in inglese.

```css
/* Design token: palette, spaziature, tipografia e regole base globali */
:root {
  /* Palette */
  --color-paper: #f4f0ed;
  --color-surface: #e4c0ae;
  --color-ink: #522d22;
  --color-wood: #5b393e;
  --color-terracotta: #ab7056;
  --color-accent: #ab514e;
  --color-leaf: #505030;
  --color-sky: #7090d0;
  --color-glow: #ffcf6b;

  /* Alias semantici usati dai componenti */
  --color-bg: var(--color-paper);
  --color-bg-raised: var(--color-surface);
  --color-text: var(--color-ink);
  --color-text-muted: color-mix(in srgb, var(--color-ink) 75%, var(--color-paper));
  --color-border: color-mix(in srgb, var(--color-wood) 30%, var(--color-paper));
  --color-focus: var(--color-accent);

  /* Muro bianco di "I miei quadri in vendita" (provvisorio fino ad approvazione).
     Contrasto price-tag-text su price-tag-bg: circa 11:1 */
  --wall: #f6f2ec;
  --wall-shadow: #e3dbd0;
  --baseboard: #ece5da;
  --floor: #8a5f3f;
  --price-tag-bg: #f2c744;
  --price-tag-text: #2b1b12;

  /* Scala delle spaziature */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 1rem;
  --space-4: 1.5rem;
  --space-5: 2.5rem;
  --space-6: 4rem;

  /* Tipografia */
  --font-serif: 'Fraunces', serif;
  --font-sans: 'Work Sans', sans-serif;
}

* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
}

body {
  display: flex;
  flex-direction: column;
  min-height: 100svh;
  background: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  line-height: 1.5;
}

h1,
h2,
h3 {
  font-family: var(--font-serif);
  color: var(--color-wood);
}

a {
  color: var(--color-accent);
}

:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Arrivo luminoso condiviso dalle pagine raggiunte con lo zoom di scena:
   parte sovraesposta e si assesta in circa 0,8 s.
   Con prefers-reduced-motion la regola globale sopra lo rende istantaneo. */
@keyframes scene-arrival-brighten {
  from {
    filter: brightness(2.6);
  }
  to {
    filter: brightness(1);
  }
}

.scene-arrival-brighten {
  animation: scene-arrival-brighten 0.8s ease-out both;
}
```

#### `FE/ng/src/styles.css`

```css
@import './styles/fonts.css';
@import './styles/tokens.css';

/* app-root non genera un box: header, main e footer restano figli diretti di body,
   come nel layout originale */
app-root {
  display: contents;
}
```

### 9.3 Core: stringhe, layout, titoli, API

#### `FE/ng/src/app/core/site-config.ts`

```ts
export const SITE_NAME = 'Casa di Ilaria';
```

#### `FE/ng/src/app/core/strings/strings.service.ts`

```ts
import { Injectable } from '@angular/core';
import { COPY_IT } from './copy-it.generated';

/** Valori per i segnaposto {nome} di una stringa. */
export type StringParams = Readonly<Record<string, string | number>>;

@Injectable({ providedIn: 'root' })
export class StringsService {
  private readonly strings: Readonly<Record<string, string>> = COPY_IT;

  /** Testo italiano di una chiave, con i segnaposto sostituiti. Lancia un errore se la chiave manca. */
  t(key: string, params?: StringParams): string {
    const value = Object.hasOwn(this.strings, key) ? this.strings[key] : undefined;
    if (value === undefined) {
      throw new Error(`Missing Italian copy for key "${key}" in docs/copy-it.md`);
    }
    return params ? this.interpolate(value, params) : value;
  }

  has(key: string): boolean {
    return Object.hasOwn(this.strings, key);
  }

  /** Tutte le stringhe la cui chiave inizia con il prefisso. */
  withPrefix(prefix: string): Record<string, string> {
    return Object.fromEntries(
      Object.entries(this.strings).filter(([key]) => key.startsWith(prefix)),
    );
  }

  /** Sostituisce ogni {nome} con il valore in params; i segnaposto senza valore restano invariati. */
  private interpolate(template: string, params: StringParams): string {
    return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
      Object.hasOwn(params, name) ? String(params[name]) : placeholder,
    );
  }
}
```

#### `FE/ng/src/app/core/strings/strings.service.spec.ts`

```ts
import { describe, expect, it } from 'vitest';
import { StringsService } from './strings.service';

describe('StringsService', () => {
  const service = new StringsService();

  it('restituisce il testo di una chiave esistente', () => {
    expect(service.t('nav.home')).toBe('Home');
  });

  it('sostituisce i segnaposto indicati', () => {
    expect(service.t('quadro.prezzo', { prezzo: '1.200' })).toBe('1.200 €');
  });

  it('lascia intatti i segnaposto senza valore', () => {
    expect(service.t('corridoio.targhetta', { numero: 3 })).toBe('N. 3 · {titolo}');
  });

  it('lancia un errore se la chiave manca', () => {
    expect(() => service.t('chiave.inesistente')).toThrow('chiave.inesistente');
  });

  it('riconosce solo le chiavi proprie', () => {
    expect(service.has('nav.home')).toBe(true);
    expect(service.has('constructor')).toBe(false);
  });

  it('filtra le stringhe per prefisso', () => {
    const nav = service.withPrefix('nav.');
    expect(nav['nav.home']).toBe('Home');
    expect(Object.keys(nav).every((key) => key.startsWith('nav.'))).toBe(true);
  });
});
```

#### `FE/ng/src/app/core/layout/layout-options.ts`

```ts
/** Opzioni di layout di una pagina, dichiarate in `data.layout` della rotta. */
export interface LayoutOptions {
  /** Toglie padding e altezza minima di main, per le scene che riempiono il viewport. */
  readonly fullBleed: boolean;
  /** Forza il menu compatto a ogni larghezza. */
  readonly forceCollapsedNav: boolean;
  /** Scena senza elementi del sito: solo main, senza skip link, header e footer. */
  readonly bare: boolean;
}

export const DEFAULT_LAYOUT: LayoutOptions = {
  fullBleed: false,
  forceCollapsedNav: false,
  bare: false,
};
```

#### `FE/ng/src/app/core/layout/layout.service.ts`

```ts
import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { DEFAULT_LAYOUT, LayoutOptions } from './layout-options';

/** Espone le opzioni di layout della rotta attiva, lette da `data.layout`. */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  private readonly router = inject(Router);

  readonly options = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.readOptions()),
    ),
    { initialValue: DEFAULT_LAYOUT },
  );

  private readOptions(): LayoutOptions {
    let route = this.router.routerState.snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    const declared = route.data['layout'] as Partial<LayoutOptions> | undefined;
    return { ...DEFAULT_LAYOUT, ...declared };
  }
}
```

#### `FE/ng/src/app/core/layout/layout.service.spec.ts`

```ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { LayoutService } from './layout.service';

@Component({ template: '' })
class DummyPage {}

describe('LayoutService', () => {
  function setup(): { router: Router; service: LayoutService } {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'plain', component: DummyPage },
          {
            path: 'scene',
            component: DummyPage,
            data: { layout: { fullBleed: true, forceCollapsedNav: true } },
          },
        ]),
      ],
    });
    return { router: TestBed.inject(Router), service: TestBed.inject(LayoutService) };
  }

  it('usa i valori di default senza data.layout', async () => {
    const { router, service } = setup();
    await router.navigateByUrl('/plain');
    expect(service.options()).toEqual({ fullBleed: false, forceCollapsedNav: false, bare: false });
  });

  it('legge le opzioni dichiarate nella rotta e completa con i default', async () => {
    const { router, service } = setup();
    await router.navigateByUrl('/scene');
    expect(service.options()).toEqual({ fullBleed: true, forceCollapsedNav: true, bare: false });
  });

  it('torna ai default lasciando la scena', async () => {
    const { router, service } = setup();
    await router.navigateByUrl('/scene');
    await router.navigateByUrl('/plain');
    expect(service.options().fullBleed).toBe(false);
  });
});
```

#### `FE/ng/src/app/core/title/site-title.strategy.ts`

```ts
import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { SITE_NAME } from '../site-config';

/** Titolo della scheda nel formato "{pagina} · {nome sito}". */
@Injectable({ providedIn: 'root' })
export class SiteTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const pageTitle = this.buildTitle(snapshot);
    this.title.setTitle(pageTitle ? `${pageTitle} · ${SITE_NAME}` : SITE_NAME);
  }
}
```

#### `FE/ng/src/app/core/title/site-title.strategy.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { Router, TitleStrategy, provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { routes } from '../../app.routes';
import { SiteTitleStrategy } from './site-title.strategy';

describe('SiteTitleStrategy', () => {
  function setup(): Router {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: TitleStrategy, useClass: SiteTitleStrategy }],
    });
    return TestBed.inject(Router);
  }

  it('compone il titolo come "{pagina} · {nome sito}"', async () => {
    await setup().navigateByUrl('/note-legali');
    expect(document.title).toBe('Note legali · Casa di Ilaria');
  });

  it('usa il titolo della pagina 404 per un percorso sconosciuto', async () => {
    await setup().navigateByUrl('/percorso-inesistente');
    expect(document.title).toBe('Pagina non trovata · Casa di Ilaria');
  });
});
```

#### `FE/ng/src/app/core/api/contact-api.service.ts`

```ts
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { ContactFieldErrors } from '../../lib/contact-validation';

const ENDPOINT = '/api/contact';

export interface ContactSubmission {
  readonly name: string;
  readonly email: string;
  readonly message: string;
  readonly page: string;
  /** Istante (ms) in cui il form è stato mostrato: il back-end scarta gli invii troppo rapidi. */
  readonly startedAt: number;
  /** Campo trappola per i bot: un visitatore reale lo lascia vuoto. */
  readonly website: string;
}

export type ContactResult =
  | { readonly kind: 'success' }
  | { readonly kind: 'invalid'; readonly errors: ContactFieldErrors }
  | { readonly kind: 'rate_limited' }
  | { readonly kind: 'error' };

@Injectable({ providedIn: 'root' })
export class ContactApiService {
  private readonly http = inject(HttpClient);

  /** Invia il messaggio. L'esito è sempre un valore: l'Observable non emette mai errori. */
  submit(submission: ContactSubmission): Observable<ContactResult> {
    const { startedAt, ...fields } = submission;
    const body = { ...fields, started_at: startedAt };

    return this.http.post(ENDPOINT, body, { observe: 'response' }).pipe(
      map((response): ContactResult => (response.status === 201 ? { kind: 'success' } : { kind: 'error' })),
      catchError((error: unknown) => of(toFailure(error))),
    );
  }
}

function toFailure(error: unknown): ContactResult {
  if (!(error instanceof HttpErrorResponse)) {
    return { kind: 'error' };
  }
  if (error.status === 429) {
    return { kind: 'rate_limited' };
  }
  if (error.status === 400) {
    const errors = readFieldErrors(error.error);
    if (errors) {
      return { kind: 'invalid', errors };
    }
  }
  return { kind: 'error' };
}

/** Estrae `errors` dal corpo di una risposta 400, se presente. */
function readFieldErrors(body: unknown): ContactFieldErrors | null {
  if (typeof body !== 'object' || body === null || !('errors' in body)) {
    return null;
  }
  const { errors } = body;
  return typeof errors === 'object' && errors !== null ? (errors as ContactFieldErrors) : null;
}
```

#### `FE/ng/src/app/core/api/contact-api.service.spec.ts`

```ts
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ContactApiService, ContactResult, ContactSubmission } from './contact-api.service';

const SUBMISSION: ContactSubmission = {
  name: 'Mario',
  email: 'mario@example.com',
  message: 'Ciao!',
  page: '/contatti',
  startedAt: 1_700_000_000_000,
  website: '',
};

describe('ContactApiService', () => {
  function setup(): { service: ContactApiService; http: HttpTestingController } {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    return { service: TestBed.inject(ContactApiService), http: TestBed.inject(HttpTestingController) };
  }

  async function submitAndReply(
    reply: (request: ReturnType<HttpTestingController['expectOne']>) => void,
  ): Promise<ContactResult> {
    const { service, http } = setup();
    const result = firstValueFrom(service.submit(SUBMISSION));
    reply(http.expectOne('/api/contact'));
    http.verify();
    return result;
  }

  it('invia i campi con i nomi attesi dal back-end, started_at compreso', async () => {
    const { service, http } = setup();
    const result = firstValueFrom(service.submit(SUBMISSION));
    const request = http.expectOne('/api/contact');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      name: 'Mario',
      email: 'mario@example.com',
      message: 'Ciao!',
      page: '/contatti',
      website: '',
      started_at: 1_700_000_000_000,
    });
    request.flush({ ok: true }, { status: 201, statusText: 'Created' });
    expect(await result).toEqual({ kind: 'success' });
  });

  it('considera successo solo lo stato 201', async () => {
    const result = await submitAndReply((request) => request.flush({ ok: true }, { status: 200, statusText: 'OK' }));
    expect(result).toEqual({ kind: 'error' });
  });

  it('restituisce gli errori di campo di una risposta 400', async () => {
    const result = await submitAndReply((request) =>
      request.flush({ ok: false, errors: { email: 'email_invalid' } }, { status: 400, statusText: 'Bad Request' }),
    );
    expect(result).toEqual({ kind: 'invalid', errors: { email: 'email_invalid' } });
  });

  it('tratta una 400 senza errori di campo come errore generico', async () => {
    const result = await submitAndReply((request) =>
      request.flush('Malformed body', { status: 400, statusText: 'Bad Request' }),
    );
    expect(result).toEqual({ kind: 'error' });
  });

  it('riconosce il limite di invii con lo stato 429', async () => {
    const result = await submitAndReply((request) =>
      request.flush({ ok: false, error: 'rate_limited' }, { status: 429, statusText: 'Too Many Requests' }),
    );
    expect(result).toEqual({ kind: 'rate_limited' });
  });

  it('restituisce errore generico per un errore del server', async () => {
    const result = await submitAndReply((request) =>
      request.flush({ ok: false, error: 'upstream_error' }, { status: 502, statusText: 'Bad Gateway' }),
    );
    expect(result).toEqual({ kind: 'error' });
  });

  it('restituisce errore generico se la rete non risponde', async () => {
    const result = await submitAndReply((request) => request.error(new ProgressEvent('error')));
    expect(result).toEqual({ kind: 'error' });
  });
});
```

### 9.4 Dati e libreria

#### `FE/ng/src/app/data/social-links.ts`

```ts
export type SocialNetwork = 'facebook' | 'instagram';

export interface SocialLink {
  readonly id: string;
  readonly network: SocialNetwork;
  readonly url: string;
  readonly label: string;
  readonly placeholder: boolean;
}

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    id: 'facebook',
    network: 'facebook',
    url: 'https://www.facebook.com/massera.ilaria',
    label: 'Facebook',
    placeholder: false,
  },
  {
    id: 'instagram',
    network: 'instagram',
    url: 'https://www.instagram.com/masserailaria/',
    label: 'Instagram',
    placeholder: false,
  },
];
```

#### `FE/ng/src/app/lib/contact-validation.ts`

```ts
// Validazione del form contatti. Specchio dei limiti e del pattern email del back-end
// e dei vincoli CHECK della tabella contact_messages: i tre devono restare allineati.
// Restituisce codici d'errore e non testi: la mappatura sulle chiavi di
// docs/copy-it.md spetta a chi mostra l'errore.

export const LIMITS = {
  name: { min: 1, max: 100 },
  email: { min: 1, max: 254 },
  message: { min: 1, max: 4000 },
  page: { max: 200 },
} as const;

export type ContactField = 'name' | 'email' | 'message' | 'page';
export type ContactErrorCode = 'required' | 'too_long' | 'email_invalid';

export type ContactErrors = Readonly<Record<ContactField, ContactErrorCode | undefined>>;
/** Solo i campi con un errore, come li restituisce il back-end. */
export type ContactFieldErrors = Partial<Record<ContactField, ContactErrorCode>>;

export interface ContactValues {
  readonly name: string;
  readonly email: string;
  readonly message: string;
  readonly page: string | null;
}

export interface ContactValidation {
  readonly valid: boolean;
  readonly errors: ContactErrors;
  readonly values: ContactValues;
}

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/i;

function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** Valida un campo obbligatorio rispetto a `{min, max}`; `undefined` se è valido. */
function validateRequired(
  value: string,
  { min, max }: { readonly min: number; readonly max: number },
): ContactErrorCode | undefined {
  if (value.length < min) return 'required';
  if (value.length > max) return 'too_long';
  return undefined;
}

export function validateContact(
  input: Readonly<Partial<Record<ContactField, unknown>>> = {},
): ContactValidation {
  const name = trimmed(input.name);
  const email = trimmed(input.email);
  const message = trimmed(input.message);
  const page = trimmed(input.page);

  let emailError = validateRequired(email, LIMITS.email);
  if (!emailError && !EMAIL_PATTERN.test(email)) {
    emailError = 'email_invalid';
  }

  const errors: ContactErrors = {
    name: validateRequired(name, LIMITS.name),
    email: emailError,
    message: validateRequired(message, LIMITS.message),
    page: page.length > LIMITS.page.max ? 'too_long' : undefined,
  };

  return {
    valid: Object.values(errors).every((code) => code === undefined),
    errors,
    values: { name, email, message, page: page.length > 0 ? page : null },
  };
}

/** Toglie i campi senza errore. */
export function pickErrors(errors: ContactErrors): ContactFieldErrors {
  return Object.fromEntries(
    Object.entries(errors).filter(([, code]) => code !== undefined),
  ) as ContactFieldErrors;
}
```

#### `FE/ng/src/app/lib/contact-validation.spec.ts`

```ts
import { describe, expect, it } from 'vitest';
import { pickErrors, validateContact } from './contact-validation';

const VALID = { name: 'Mario', email: 'mario@example.com', message: 'Ciao!', page: '/contatti' };

describe('validateContact', () => {
  it('accetta un invio corretto e ripulisce gli spazi', () => {
    const result = validateContact({ ...VALID, name: '  Mario  ' });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({
      name: undefined,
      email: undefined,
      message: undefined,
      page: undefined,
    });
    expect(result.values.name).toBe('Mario');
  });

  it('considera la pagina facoltativa e la porta a null se vuota', () => {
    const result = validateContact({ ...VALID, page: '  ' });
    expect(result.valid).toBe(true);
    expect(result.values.page).toBeNull();
  });

  it('rifiuta un nome vuoto come required', () => {
    const result = validateContact({ ...VALID, name: '' });
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBe('required');
  });

  it('rifiuta un nome oltre 100 caratteri e accetta quello da 100', () => {
    expect(validateContact({ ...VALID, name: 'x'.repeat(101) }).errors.name).toBe('too_long');
    expect(validateContact({ ...VALID, name: 'x'.repeat(100) }).errors.name).toBeUndefined();
  });

  it("rifiuta un'email vuota come required", () => {
    expect(validateContact({ ...VALID, email: '' }).errors.email).toBe('required');
  });

  it('rifiuta le email malformate', () => {
    for (const bad of ['not-an-email', 'missing-at.example.com', 'two@@example.com', 'no-domain@', '@no-local.com']) {
      expect(validateContact({ ...VALID, email: bad }).errors.email, `"${bad}" dovrebbe essere non valida`).toBe(
        'email_invalid',
      );
    }
  });

  it("segnala un'email oltre 254 caratteri come too_long, prima del controllo di formato", () => {
    const longEmail = `${'x'.repeat(250)}@a.co`;
    expect(validateContact({ ...VALID, email: longEmail }).errors.email).toBe('too_long');
  });

  it('rifiuta un messaggio vuoto e uno oltre 4000 caratteri, accetta quello da 4000', () => {
    expect(validateContact({ ...VALID, message: '' }).errors.message).toBe('required');
    expect(validateContact({ ...VALID, message: 'x'.repeat(4001) }).errors.message).toBe('too_long');
    expect(validateContact({ ...VALID, message: 'x'.repeat(4000) }).errors.message).toBeUndefined();
  });

  it('rifiuta una pagina oltre 200 caratteri', () => {
    expect(validateContact({ ...VALID, page: `/${'x'.repeat(200)}` }).errors.page).toBe('too_long');
  });

  it('tratta i campi mancanti come vuoti, senza lanciare errori', () => {
    const result = validateContact({});
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBe('required');
    expect(result.errors.email).toBe('required');
    expect(result.errors.message).toBe('required');
    expect(result.errors.page).toBeUndefined();
  });
});

describe('pickErrors', () => {
  it('tiene solo i campi con un errore', () => {
    const { errors } = validateContact({ ...VALID, name: '', email: 'x' });
    expect(pickErrors(errors)).toEqual({ name: 'required', email: 'email_invalid' });
  });
});
```

### 9.5 Layout: social, menu, pannello contatti

Il file `social-links.component.spec.ts` è stato generato dall'utente con `ng generate` (test "should create" che passa): non è stato sostituito.

#### `FE/ng/src/app/layout/social-links/social-links.component.ts`

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { StringsService } from '../../core/strings/strings.service';
import { SOCIAL_LINKS, SocialNetwork } from '../../data/social-links';

/** Chiave in docs/copy-it.md dell'etichetta accessibile di ogni rete. */
const LABEL_KEYS: Readonly<Record<SocialNetwork, string>> = {
  facebook: 'social.facebook',
  instagram: 'social.instagram',
};

@Component({
  selector: 'app-social-links',
  templateUrl: './social-links.component.html',
  styleUrl: './social-links.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SocialLinksComponent {
  protected readonly links = SOCIAL_LINKS;
  protected readonly labelKeys = LABEL_KEYS;
  protected readonly strings = inject(StringsService);
}
```

#### `FE/ng/src/app/layout/social-links/social-links.component.html`

```html
@if (links.length > 0) {
  <div class="social-links">
    <ul>
      @for (link of links; track link.id) {
        <li>
          <a
            [href]="link.url"
            target="_blank"
            rel="noopener noreferrer"
            [attr.aria-label]="strings.t(labelKeys[link.network])"
          >
            @switch (link.network) {
              @case ('facebook') {
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path
                    fill="currentColor"
                    d="M13.5 21v-7.6h2.6l.4-3H13.5V8.3c0-.9.2-1.5 1.5-1.5h1.6V4.2C16.3 4.1 15.3 4 14.2 4c-2.4 0-4.1 1.5-4.1 4.1v2.3H7.5v3h2.6V21h3.4z"
                  />
                </svg>
              }
              @case ('instagram') {
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path
                    fill="currentColor"
                    d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H8zm4 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.4 6.8a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"
                  />
                </svg>
              }
            }
          </a>
        </li>
      }
    </ul>
  </div>
}
```

#### `FE/ng/src/app/layout/social-links/social-links.component.css`

```css
.social-links {
  display: flex;
  align-items: center;
}

.social-links ul {
  display: flex;
  gap: var(--space-2);
  list-style: none;
  margin: 0;
  padding: 0;
}

.social-links a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  color: var(--color-wood);
}

.social-links svg {
  width: 1.25rem;
  height: 1.25rem;
}
```

#### `FE/ng/src/app/layout/site-nav/site-nav.component.ts`

```ts
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';
import { StringsService } from '../../core/strings/strings.service';
import { ContactDialogTriggerDirective } from '../contact-dialog/contact-dialog-trigger.directive';

interface NavItem {
  readonly path: string;
  /** Chiave in docs/copy-it.md dell'etichetta. */
  readonly labelKey: string;
  /** Apre il pannello contatti invece di navigare. */
  readonly opensContactDialog?: boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { path: '/home', labelKey: 'nav.home' },
  { path: '/i-miei-quadri', labelKey: 'nav.quadri' },
  { path: '/in-vendita', labelKey: 'nav.in_vendita' },
  { path: '/dimmi-il-tuo-quadro', labelKey: 'nav.dimmi' },
  { path: '/contatti', labelKey: 'nav.contatti', opensContactDialog: true },
  { path: '/accedi', labelKey: 'nav.accedi' },
];

@Component({
  selector: 'app-site-nav',
  imports: [RouterLink, RouterLinkActive, ContactDialogTriggerDirective],
  templateUrl: './site-nav.component.html',
  styleUrl: './site-nav.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteNavComponent {
  /** Forza il menu compatto a ogni larghezza, per le scene a schermo intero. */
  readonly forceCollapsed = input(false);

  protected readonly strings = inject(StringsService);
  protected readonly items = NAV_ITEMS;
  protected readonly exactMatch = { exact: true };
  protected readonly isOpen = signal(false);

  private readonly router = inject(Router);
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  /** True se la pagina corrente è `path`: serve ai link senza `routerLink`. */
  protected isCurrent(path: string): boolean {
    return this.currentUrl().split(/[?#]/)[0] === path;
  }

  protected toggle(): void {
    this.isOpen.update((open) => !open);
  }

  /** Chiude il menu dopo una navigazione: in una SPA la pagina non si ricarica. */
  protected close(): void {
    this.isOpen.set(false);
  }
}
```

#### `FE/ng/src/app/layout/site-nav/site-nav.component.html`

```html
<nav class="site-nav" [class.site-nav--force-collapsed]="forceCollapsed()" aria-label="Principale">
  <button
    type="button"
    class="nav-toggle"
    aria-controls="nav-list"
    [attr.aria-expanded]="isOpen()"
    (click)="toggle()"
  >
    {{ strings.t(isOpen() ? 'nav.menu_close' : 'nav.menu_open') }}
  </button>
  <ul id="nav-list" class="nav-list" [class.nav-list--open]="isOpen()">
    @for (item of items; track item.path) {
      <li>
        @if (item.opensContactDialog) {
          <a
            [href]="item.path"
            appContactDialogTrigger
            [attr.aria-current]="isCurrent(item.path) ? 'page' : null"
            (click)="close()"
          >
            {{ strings.t(item.labelKey) }}
          </a>
        } @else {
          <a
            [routerLink]="item.path"
            routerLinkActive
            ariaCurrentWhenActive="page"
            [routerLinkActiveOptions]="exactMatch"
            (click)="close()"
          >
            {{ strings.t(item.labelKey) }}
          </a>
        }
      </li>
    }
  </ul>
</nav>
```

#### `FE/ng/src/app/layout/site-nav/site-nav.component.css`

```css
.site-nav {
  display: flex;
  align-items: center;
}

.nav-toggle {
  display: none;
  font: inherit;
  background: var(--color-bg-raised);
  border: 1px solid var(--color-border);
  border-radius: 0.25rem;
  padding: var(--space-2) var(--space-3);
  cursor: pointer;
}

.nav-list {
  list-style: none;
  display: flex;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
}

.nav-list a {
  display: inline-block;
  text-decoration: none;
  padding: var(--space-2) 0;
}

.nav-list a[aria-current='page'] {
  font-weight: 600;
  border-bottom: 2px solid var(--color-accent);
}

/* Menu compatto forzato a ogni larghezza */
.site-nav--force-collapsed .nav-toggle {
  display: inline-block;
}

.site-nav--force-collapsed .nav-list {
  display: none;
  position: absolute;
  inset-inline: 0;
  top: 100%;
  flex-direction: column;
  gap: 0;
  background: var(--color-bg-raised);
  border-bottom: 1px solid var(--color-border);
  padding: var(--space-3);
  z-index: 10;
}

.site-nav--force-collapsed .nav-list--open {
  display: flex;
}

.site-nav--force-collapsed .nav-list a {
  padding: var(--space-3) 0;
}

/* Menu compatto sugli schermi stretti */
@media (max-width: 768px) {
  .nav-toggle {
    display: inline-block;
  }

  .nav-list {
    display: none;
    position: absolute;
    inset-inline: 0;
    top: 100%;
    flex-direction: column;
    gap: 0;
    background: var(--color-bg-raised);
    border-bottom: 1px solid var(--color-border);
    padding: var(--space-3);
    z-index: 10;
  }

  .nav-list--open {
    display: flex;
  }

  .nav-list a {
    padding: var(--space-3) 0;
  }
}
```

#### `FE/ng/src/app/layout/site-nav/site-nav.component.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { SiteNavComponent } from './site-nav.component';

describe('SiteNavComponent', () => {
  async function render() {
    TestBed.configureTestingModule({ imports: [SiteNavComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SiteNavComponent);
    await fixture.whenStable();
    return { fixture, root: fixture.nativeElement as HTMLElement };
  }

  it('mostra le sei voci del menu', async () => {
    const { root } = await render();
    expect(root.querySelectorAll('.nav-list a').length).toBe(6);
  });

  it("apre e chiude il menu aggiornando aria-expanded e l'etichetta", async () => {
    const { fixture, root } = await render();
    const toggle = root.querySelector<HTMLButtonElement>('.nav-toggle')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.textContent?.trim()).toBe('Apri il menu');

    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.textContent?.trim()).toBe('Chiudi il menu');
    expect(root.querySelector('.nav-list')?.classList.contains('nav-list--open')).toBe(true);
  });

  it('applica la classe del menu compatto forzato', async () => {
    const { fixture, root } = await render();
    fixture.componentRef.setInput('forceCollapsed', true);
    await fixture.whenStable();
    expect(root.querySelector('.site-nav')?.classList.contains('site-nav--force-collapsed')).toBe(true);
  });
});
```

#### `FE/ng/src/app/layout/contact-dialog/contact-dialog.service.ts`

```ts
import { Injectable, signal } from '@angular/core';

/** Stato del pannello contatti globale, apribile da qualunque link a /contatti. */
@Injectable({ providedIn: 'root' })
export class ContactDialogService {
  private readonly openState = signal(false);
  private returnFocusTo: HTMLElement | null = null;

  readonly isOpen = this.openState.asReadonly();

  open(trigger: HTMLElement | null = null): void {
    this.returnFocusTo = trigger;
    this.openState.set(true);
  }

  close(): void {
    this.openState.set(false);
  }

  /** Riporta il focus sul link che ha aperto il pannello. */
  restoreFocus(): void {
    this.returnFocusTo?.focus();
  }
}
```

#### `FE/ng/src/app/layout/contact-dialog/contact-dialog.service.spec.ts`

```ts
import { describe, expect, it } from 'vitest';
import { ContactDialogService } from './contact-dialog.service';

describe('ContactDialogService', () => {
  it('parte chiuso', () => {
    expect(new ContactDialogService().isOpen()).toBe(false);
  });

  it('apre e chiude', () => {
    const service = new ContactDialogService();
    service.open();
    expect(service.isOpen()).toBe(true);
    service.close();
    expect(service.isOpen()).toBe(false);
  });

  it('riporta il focus sul link che ha aperto il pannello', () => {
    const service = new ContactDialogService();
    const link = document.createElement('a');
    link.href = '/contatti';
    document.body.append(link);
    service.open(link);
    service.close();
    service.restoreFocus();
    expect(document.activeElement).toBe(link);
    link.remove();
  });

  it('non fa nulla se il pannello è stato aperto senza un link', () => {
    const service = new ContactDialogService();
    service.open();
    expect(() => service.restoreFocus()).not.toThrow();
  });
});
```

#### `FE/ng/src/app/layout/contact-dialog/contact-dialog-trigger.directive.ts`

```ts
import { Directive, ElementRef, inject } from '@angular/core';
import { ContactDialogService } from './contact-dialog.service';

/**
 * Fa aprire il pannello contatti a un link a /contatti invece di navigare.
 * Il link non usa `routerLink`: il router navigherebbe comunque, anche con l'evento già annullato.
 */
@Directive({
  selector: 'a[appContactDialogTrigger]',
  host: { '(click)': 'open($event)' },
})
export class ContactDialogTriggerDirective {
  private readonly dialog = inject(ContactDialogService);
  private readonly element = inject<ElementRef<HTMLAnchorElement>>(ElementRef).nativeElement;

  protected open(event: Event): void {
    event.preventDefault();
    this.dialog.open(this.element);
  }
}
```

#### `FE/ng/src/app/layout/contact-dialog/contact-dialog-trigger.directive.spec.ts`

```ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ContactDialogTriggerDirective } from './contact-dialog-trigger.directive';
import { ContactDialogService } from './contact-dialog.service';

@Component({
  imports: [ContactDialogTriggerDirective],
  template: `<a href="/contatti" appContactDialogTrigger>Contatti</a>`,
})
class HostComponent {}

describe('ContactDialogTriggerDirective', () => {
  it('apre il pannello senza navigare e ricorda il link', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const link = (fixture.nativeElement as HTMLElement).querySelector('a')!;
    const service = TestBed.inject(ContactDialogService);

    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(service.isOpen()).toBe(true);
    service.restoreFocus();
    expect(document.activeElement).toBe(link);
  });
});
```

#### `FE/ng/src/app/layout/contact-dialog/contact-dialog.component.ts`

```ts
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  untracked,
  viewChild,
} from '@angular/core';
import { StringsService } from '../../core/strings/strings.service';
import { ContactFormComponent } from '../../shared/contact-form/contact-form.component';
import { ContactDialogService } from './contact-dialog.service';

/** Pannello laterale con il form contatti, basato sul <dialog> nativo. */
@Component({
  selector: 'app-contact-dialog',
  imports: [ContactFormComponent],
  templateUrl: './contact-dialog.component.html',
  styleUrl: './contact-dialog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactDialogComponent {
  protected readonly strings = inject(StringsService);
  protected readonly dialogService = inject(ContactDialogService);

  private readonly dialogRef = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly contactForm = viewChild(ContactFormComponent);

  constructor() {
    effect(() => {
      const dialog = this.dialogRef().nativeElement;
      if (this.dialogService.isOpen()) {
        if (!dialog.open) {
          // A ogni apertura il form riparte pulito: senza ricaricare la pagina, altrimenti resterebbe l'esito precedente
          untracked(() => this.contactForm()?.reset());
          dialog.showModal();
        }
      } else if (dialog.open) {
        dialog.close();
      }
    });

    // Se il pannello sparisce con la pagina (scena senza elementi del sito), non deve restare "aperto"
    inject(DestroyRef).onDestroy(() => this.dialogService.close());
  }

  /** Un clic sull'elemento <dialog> stesso, fuori dal pannello, è un clic sullo sfondo. */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialogRef().nativeElement) {
      this.dialogService.close();
    }
  }

  /** Chiusura nativa (Esc, pulsante o sfondo): allinea lo stato e riporta il focus sul link. */
  protected onClosed(): void {
    this.dialogService.close();
    this.dialogService.restoreFocus();
  }
}
```

#### `FE/ng/src/app/layout/contact-dialog/contact-dialog.component.html`

```html
<dialog
  #dialog
  class="contact-dialog"
  aria-labelledby="contact-dialog-title"
  (click)="onDialogClick($event)"
  (close)="onClosed()"
>
  <div class="contact-dialog__panel">
    <div class="contact-dialog__header">
      <h2 id="contact-dialog-title">{{ strings.t('contact.title') }}</h2>
      <button
        type="button"
        class="contact-dialog__close"
        [attr.aria-label]="strings.t('contact.close')"
        (click)="dialogService.close()"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
    <app-contact-form idPrefix="dialog" />
  </div>
</dialog>
```

#### `FE/ng/src/app/layout/contact-dialog/contact-dialog.component.css`

```css
/* Pannello sul bordo destro, a tutta altezza, che scorre in entrata */
.contact-dialog {
  position: fixed;
  inset: 0 0 0 auto;
  margin: 0;
  padding: 0;
  width: min(26rem, 100%);
  max-width: 100%;
  height: 100dvh;
  max-height: none;
  border: 0;
  background: var(--color-bg);
  color: var(--color-text);
  box-shadow: -4px 0 24px rgb(0 0 0 / 0.25);
  transform: translateX(0);
  transition:
    transform 0.25s ease,
    overlay 0.25s allow-discrete,
    display 0.25s allow-discrete;
}

.contact-dialog:not([open]) {
  transform: translateX(100%);
}

@starting-style {
  .contact-dialog[open] {
    transform: translateX(100%);
  }
}

.contact-dialog::backdrop {
  background: color-mix(in srgb, var(--color-ink) 55%, transparent);
  transition:
    opacity 0.25s ease,
    overlay 0.25s allow-discrete,
    display 0.25s allow-discrete;
}

.contact-dialog:not([open])::backdrop {
  opacity: 0;
}

@starting-style {
  .contact-dialog[open]::backdrop {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .contact-dialog,
  .contact-dialog::backdrop {
    transition: none;
  }
}

.contact-dialog__panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  height: 100%;
  padding: var(--space-3) var(--space-3) var(--space-4);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.contact-dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.contact-dialog__header h2 {
  margin: 0;
  font-size: 1.375rem;
}

.contact-dialog__close {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: 50%;
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
}

.contact-dialog__close svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
```

#### `FE/ng/src/app/layout/contact-dialog/contact-dialog.component.spec.ts`

```ts
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { ContactDialogComponent } from './contact-dialog.component';
import { ContactDialogService } from './contact-dialog.service';

describe('ContactDialogComponent', () => {
  // jsdom non implementa i metodi del <dialog>: li simula con il solo attributo `open`
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  });

  async function render() {
    TestBed.configureTestingModule({
      imports: [ContactDialogComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ContactDialogComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      root,
      service: TestBed.inject(ContactDialogService),
      dialog: root.querySelector('dialog')!,
    };
  }

  it('è chiuso finché non viene aperto', async () => {
    const { dialog } = await render();
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('si apre dal servizio e mostra il form con gli id del pannello', async () => {
    const { fixture, root, service, dialog } = await render();
    service.open();
    await fixture.whenStable();
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(root.querySelector('#dialog-contact-name')).not.toBeNull();
    expect(root.querySelector('h2')?.textContent).toBe('Scrivimi');
  });

  it('si chiude con il pulsante e riporta il focus sul link', async () => {
    const { fixture, root, service, dialog } = await render();
    const link = document.createElement('a');
    link.href = '/contatti';
    document.body.append(link);

    service.open(link);
    await fixture.whenStable();
    root.querySelector<HTMLButtonElement>('.contact-dialog__close')!.click();
    await fixture.whenStable();

    expect(dialog.hasAttribute('open')).toBe(false);
    expect(service.isOpen()).toBe(false);
    expect(document.activeElement).toBe(link);
    link.remove();
  });

  it('si chiude con un clic sullo sfondo ma non con un clic dentro il pannello', async () => {
    const { fixture, root, service, dialog } = await render();
    service.open();
    await fixture.whenStable();

    root.querySelector<HTMLElement>('.contact-dialog__panel')!.click();
    await fixture.whenStable();
    expect(dialog.hasAttribute('open')).toBe(true);

    dialog.click();
    await fixture.whenStable();
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('riporta il form allo stato iniziale a ogni apertura', async () => {
    const { fixture, root, service } = await render();
    const name = root.querySelector<HTMLInputElement>('#dialog-contact-name')!;

    service.open();
    await fixture.whenStable();
    name.value = 'Mario';
    name.dispatchEvent(new Event('input'));
    root.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(root.querySelector('#dialog-contact-email-error')?.textContent).toBe('Campo obbligatorio');

    service.close();
    await fixture.whenStable();
    service.open();
    await fixture.whenStable();
    expect(name.value).toBe('');
    expect(root.querySelector('#dialog-contact-email-error')?.textContent).toBe('');
  });

  it('lascia lo stato chiuso quando il componente viene distrutto', async () => {
    const { fixture, service } = await render();
    service.open();
    await fixture.whenStable();
    fixture.destroy();
    expect(service.isOpen()).toBe(false);
  });
});
```

### 9.6 Form condiviso e pagine

#### `FE/ng/src/app/shared/contact-form/contact-form.component.ts`

```ts
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ContactApiService, ContactResult } from '../../core/api/contact-api.service';
import { StringsService } from '../../core/strings/strings.service';
import {
  ContactErrorCode,
  ContactFieldErrors,
  LIMITS,
  pickErrors,
  validateContact,
} from '../../lib/contact-validation';

/** Chiave in docs/copy-it.md del messaggio di ogni errore di campo. */
const ERROR_COPY_KEYS: Readonly<Record<ContactErrorCode, string>> = {
  required: 'contact.required',
  too_long: 'contact.too_long',
  email_invalid: 'contact.email_invalid',
};

type StatusCopyKey = 'contact.error' | 'contact.error_rate';

@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule],
  templateUrl: './contact-form.component.html',
  styleUrl: './contact-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactFormComponent {
  /** Prefisso degli id dei campi: evita duplicati se il form compare due volte nel documento. */
  readonly idPrefix = input.required<string>();

  protected readonly strings = inject(StringsService);
  protected readonly limits = LIMITS;
  protected readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true }),
    email: new FormControl('', { nonNullable: true }),
    message: new FormControl('', { nonNullable: true }),
    website: new FormControl('', { nonNullable: true }),
  });
  protected readonly submitting = signal(false);
  protected readonly sent = signal(false);

  private readonly fieldErrors = signal<ContactFieldErrors>({});
  private readonly statusCopyKey = signal<StatusCopyKey | null>(null);

  protected readonly statusText = computed(() => {
    const key = this.statusCopyKey();
    return key ? this.strings.t(key) : '';
  });

  protected readonly errorTexts = computed(() => {
    const errors = this.fieldErrors();
    return {
      name: this.errorText(errors.name),
      email: this.errorText(errors.email),
      message: this.errorText(errors.message),
    };
  });

  private readonly api = inject(ContactApiService);
  private readonly router = inject(Router);
  private startedAt = Date.now();

  /** Riporta il form allo stato iniziale, come appena mostrato: il pannello lo usa a ogni apertura. */
  reset(): void {
    this.form.reset();
    this.fieldErrors.set({});
    this.statusCopyKey.set(null);
    this.sent.set(false);
    this.startedAt = Date.now();
  }

  protected fieldId(name: string): string {
    return `${this.idPrefix()}-contact-${name}`;
  }

  protected async submit(): Promise<void> {
    if (this.submitting()) {
      return;
    }

    this.fieldErrors.set({});
    this.statusCopyKey.set(null);

    const { name, email, message, website } = this.form.getRawValue();
    const page = this.currentPage();
    const { valid, errors } = validateContact({ name, email, message, page });
    if (!valid) {
      this.fieldErrors.set(pickErrors(errors));
      return;
    }

    this.submitting.set(true);
    const result = await firstValueFrom(
      this.api.submit({ name, email, message, page, startedAt: this.startedAt, website }),
    );
    this.submitting.set(false);
    this.applyResult(result);
  }

  private applyResult(result: ContactResult): void {
    switch (result.kind) {
      case 'success':
        this.sent.set(true);
        break;
      case 'invalid':
        this.fieldErrors.set(result.errors);
        break;
      case 'rate_limited':
        this.statusCopyKey.set('contact.error_rate');
        break;
      case 'error':
        this.statusCopyKey.set('contact.error');
        break;
    }
  }

  /** Percorso della pagina da cui parte il messaggio, senza query né frammento. */
  private currentPage(): string {
    return this.router.url.split(/[?#]/)[0];
  }

  /** Testo dell'errore; vuoto se il codice manca o non è conosciuto. */
  private errorText(code: ContactErrorCode | undefined): string {
    if (!code || !Object.hasOwn(ERROR_COPY_KEYS, code)) {
      return '';
    }
    return this.strings.t(ERROR_COPY_KEYS[code]);
  }
}
```

#### `FE/ng/src/app/shared/contact-form/contact-form.component.html`

```html
<div class="contact-form__wrapper">
  @if (!sent()) {
    <form class="contact-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <p
        class="contact-form__status"
        role="status"
        aria-live="polite"
        [attr.data-tone]="statusText() ? 'error' : null"
      >{{ statusText() }}</p>

      <p class="contact-form__intro">{{ strings.t('contact.intro') }}</p>

      <div class="contact-form__field">
        <label [attr.for]="fieldId('name')">{{ strings.t('contact.name') }}</label>
        <input
          [id]="fieldId('name')"
          formControlName="name"
          type="text"
          required
          [attr.maxlength]="limits.name.max"
          autocomplete="name"
          [attr.aria-describedby]="fieldId('name-error')"
        />
        <span class="contact-form__error" [id]="fieldId('name-error')" aria-live="polite">{{ errorTexts().name }}</span>
      </div>

      <div class="contact-form__field">
        <label [attr.for]="fieldId('email')">{{ strings.t('contact.email') }}</label>
        <input
          [id]="fieldId('email')"
          formControlName="email"
          type="email"
          required
          [attr.maxlength]="limits.email.max"
          autocomplete="email"
          [attr.aria-describedby]="fieldId('email-error')"
        />
        <span class="contact-form__error" [id]="fieldId('email-error')" aria-live="polite">{{ errorTexts().email }}</span>
      </div>

      <div class="contact-form__field">
        <label [attr.for]="fieldId('message')">{{ strings.t('contact.message') }}</label>
        <textarea
          [id]="fieldId('message')"
          formControlName="message"
          rows="5"
          required
          [attr.maxlength]="limits.message.max"
          [attr.aria-describedby]="fieldId('message-error')"
        ></textarea>
        <span class="contact-form__error" [id]="fieldId('message-error')" aria-live="polite">{{ errorTexts().message }}</span>
      </div>

      <p class="contact-form__privacy">{{ strings.t('contact.privacy') }}</p>

      <div class="contact-form__honeypot" aria-hidden="true">
        <label [attr.for]="fieldId('website')">Sito web</label>
        <input [id]="fieldId('website')" formControlName="website" type="text" tabindex="-1" autocomplete="off" />
      </div>

      <button type="submit" class="contact-form__submit" [disabled]="submitting()">
        {{ strings.t(submitting() ? 'contact.sending' : 'contact.send') }}
      </button>
    </form>
  } @else {
    <p class="contact-form__success">{{ strings.t('contact.success') }}</p>
  }
</div>
```

#### `FE/ng/src/app/shared/contact-form/contact-form.component.css`

```css
:host {
  display: block;
}

.contact-form__wrapper {
  max-width: 32rem;
}

.contact-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.contact-form__status:empty {
  display: none;
}

.contact-form__status {
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border-radius: 0.25rem;
  font-weight: 600;
}

.contact-form__status[data-tone='error'] {
  background: color-mix(in srgb, var(--color-accent) 20%, var(--color-paper));
  color: var(--color-ink);
}

.contact-form__intro {
  margin: 0;
}

.contact-form__field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.contact-form__field label {
  font-weight: 600;
}

.contact-form__field input,
.contact-form__field textarea {
  width: 100%;
  font: inherit;
  font-size: 1rem;
  padding: var(--space-2);
  min-height: 44px;
  border: 1px solid var(--color-border);
  border-radius: 0.25rem;
  background: var(--color-paper);
  color: var(--color-text);
}

.contact-form__field textarea {
  min-height: 8rem;
  resize: vertical;
}

.contact-form__error {
  color: var(--color-accent);
  font-size: 0.875rem;
  min-height: 1.25em;
}

.contact-form__error:empty {
  display: none;
}

.contact-form__privacy {
  margin: 0;
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

/* Campo trappola: invisibile a chi vede e a chi usa lo screen reader, ma presente
   per un bot che compila ogni campo alla cieca */
.contact-form__honeypot {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}

.contact-form__submit {
  align-self: flex-start;
  min-height: 44px;
  padding: var(--space-2) var(--space-4);
  font: inherit;
  font-weight: 600;
  background: var(--color-accent);
  color: var(--color-paper);
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

.contact-form__submit:disabled {
  opacity: 0.6;
  cursor: wait;
}

.contact-form__success {
  font-weight: 600;
}
```

#### `FE/ng/src/app/shared/contact-form/contact-form.component.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { ContactApiService, ContactResult, ContactSubmission } from '../../core/api/contact-api.service';
import { ContactFormComponent } from './contact-form.component';

describe('ContactFormComponent', () => {
  async function setup(result: ContactResult = { kind: 'success' }) {
    const submit = vi.fn((_: ContactSubmission): Observable<ContactResult> => of(result));
    TestBed.configureTestingModule({
      imports: [ContactFormComponent],
      providers: [provideRouter([]), { provide: ContactApiService, useValue: { submit } }],
    });
    const fixture = TestBed.createComponent(ContactFormComponent);
    fixture.componentRef.setInput('idPrefix', 'test');
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    const fill = (field: string, value: string) => {
      const control = root.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#test-contact-${field}`)!;
      control.value = value;
      control.dispatchEvent(new Event('input'));
    };
    const submitForm = async () => {
      root.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    const text = (selector: string) => root.querySelector(selector)?.textContent?.trim() ?? null;

    return { fixture, root, submit, fill, submitForm, text };
  }

  function fillValid(fill: (field: string, value: string) => void): void {
    fill('name', 'Mario');
    fill('email', 'mario@example.com');
    fill('message', 'Ciao!');
  }

  it('usa il prefisso per gli id e collega i campi alle etichette', async () => {
    const { root } = await setup();
    expect(root.querySelector('label[for="test-contact-name"]')).not.toBeNull();
    expect(root.querySelector('#test-contact-name-error')).not.toBeNull();
    expect(root.querySelector('#test-contact-email')?.getAttribute('aria-describedby')).toBe(
      'test-contact-email-error',
    );
  });

  it('mostra gli errori dei campi vuoti senza chiamare il servizio', async () => {
    const { submit, submitForm, text } = await setup();
    await submitForm();
    expect(text('#test-contact-name-error')).toBe('Campo obbligatorio');
    expect(text('#test-contact-email-error')).toBe('Campo obbligatorio');
    expect(text('#test-contact-message-error')).toBe('Campo obbligatorio');
    expect(submit).not.toHaveBeenCalled();
  });

  it("segnala un'email non valida", async () => {
    const { submit, fill, submitForm, text } = await setup();
    fillValid(fill);
    fill('email', 'non-una-email');
    await submitForm();
    expect(text('#test-contact-email-error')).toBe('Inserisci un indirizzo email valido');
    expect(submit).not.toHaveBeenCalled();
  });

  it('invia i dati, compresi pagina, istante di apertura e campo trappola, e mostra il ringraziamento', async () => {
    const before = Date.now();
    const { root, submit, fill, submitForm, text } = await setup();
    fillValid(fill);
    await submitForm();

    expect(submit).toHaveBeenCalledTimes(1);
    const sent = submit.mock.calls[0][0];
    expect(sent).toMatchObject({ name: 'Mario', email: 'mario@example.com', message: 'Ciao!', page: '/', website: '' });
    expect(sent.startedAt).toBeGreaterThanOrEqual(before);
    expect(root.querySelector('form')).toBeNull();
    expect(text('.contact-form__success')).toBe('Grazie! Ho ricevuto il tuo messaggio e ti risponderò presto.');
  });

  it('mostra gli errori di campo restituiti dal back-end', async () => {
    const { fill, submitForm, text } = await setup({ kind: 'invalid', errors: { email: 'email_invalid' } });
    fillValid(fill);
    await submitForm();
    expect(text('#test-contact-email-error')).toBe('Inserisci un indirizzo email valido');
  });

  it('mostra il messaggio del limite di invii e riabilita il pulsante', async () => {
    const { root, fill, submitForm, text } = await setup({ kind: 'rate_limited' });
    fillValid(fill);
    await submitForm();
    expect(text('.contact-form__status')).toBe('Hai inviato troppi messaggi. Riprova più tardi.');
    expect(root.querySelector('.contact-form__status')?.getAttribute('data-tone')).toBe('error');
    expect(root.querySelector<HTMLButtonElement>('.contact-form__submit')?.disabled).toBe(false);
  });

  it("mostra il messaggio d'errore generico", async () => {
    const { fill, submitForm, text } = await setup({ kind: 'error' });
    fillValid(fill);
    await submitForm();
    expect(text('.contact-form__status')).toBe('Qualcosa non ha funzionato. Riprova tra qualche minuto.');
  });

  it('nasconde il campo trappola a chi usa lo screen reader', async () => {
    const { root } = await setup();
    expect(root.querySelector('.contact-form__honeypot')?.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelector('#test-contact-website')?.getAttribute('tabindex')).toBe('-1');
  });

  it('torna al form vuoto con reset(), anche dopo un invio riuscito', async () => {
    const { fixture, root, fill, submitForm } = await setup();
    fillValid(fill);
    await submitForm();
    expect(root.querySelector('form')).toBeNull();

    fixture.componentInstance.reset();
    await fixture.whenStable();
    expect(root.querySelector('form')).not.toBeNull();
    expect(root.querySelector<HTMLInputElement>('#test-contact-name')!.value).toBe('');
    expect(root.querySelector('.contact-form__success')).toBeNull();
  });
});
```

#### `FE/ng/src/app/features/contact/contact-page.component.ts`

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { StringsService } from '../../core/strings/strings.service';
import { ContactFormComponent } from '../../shared/contact-form/contact-form.component';

@Component({
  selector: 'app-contact-page',
  imports: [ContactFormComponent],
  template: `
    <h1>{{ strings.t('contact.title') }}</h1>
    <app-contact-form idPrefix="page" />
  `,
  styles: `
    :host {
      display: block;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactPageComponent {
  protected readonly strings = inject(StringsService);
}
```

#### `FE/ng/src/app/features/contact/contact-page.component.spec.ts`

```ts
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { ContactPageComponent } from './contact-page.component';

describe('ContactPageComponent', () => {
  it('mostra il titolo e il form con il prefisso di id della pagina', async () => {
    TestBed.configureTestingModule({
      imports: [ContactPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ContactPageComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent).toBe('Scrivimi');
    expect(root.querySelector('#page-contact-name')).not.toBeNull();
  });
});
```

#### `FE/ng/src/app/features/legal-notes/legal-notes-page.component.ts`

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { StringsService } from '../../core/strings/strings.service';

@Component({
  selector: 'app-legal-notes-page',
  templateUrl: './legal-notes-page.component.html',
  styleUrl: './legal-notes-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LegalNotesPageComponent {
  protected readonly strings = inject(StringsService);
}
```

#### `FE/ng/src/app/features/legal-notes/legal-notes-page.component.html`

```html
<div class="note">
  <h1>{{ strings.t('note.titolo') }}</h1>
  <p>{{ strings.t('note.intro') }}</p>

  <h2>{{ strings.t('note.dati.titolo') }}</h2>
  <ul>
    <li>
      <a href="https://www.geonames.org/" target="_blank" rel="noopener">{{ strings.t('note.dati.cap') }}</a>
      (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>)
    </li>
    <li>
      <a href="https://github.com/openpolis/geojson-italy" target="_blank" rel="noopener">{{ strings.t('note.dati.confini') }}</a>
      (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>)
    </li>
  </ul>

  <h2>{{ strings.t('note.software.titolo') }}</h2>
  <ul>
    <li>
      {{ strings.t('note.software.heic') }}
      <a href="/vendor/libheif/LICENSE-libheif-js.txt">{{ strings.t('note.software.licenza') }}</a>
      ·
      <a href="https://github.com/catdad-experiments/libheif-js" target="_blank" rel="noopener">{{ strings.t('note.software.sorgente') }}</a>
    </li>
  </ul>
</div>
```

#### `FE/ng/src/app/features/legal-notes/legal-notes-page.component.css`

```css
:host {
  display: block;
}

.note {
  max-width: 42rem;
  margin: 0 auto;
  padding: var(--space-4) var(--space-3);
}

.note h2 {
  margin-top: 1.5rem;
}

.note a {
  color: var(--color-wood);
  text-decoration: underline;
}
```

#### `FE/ng/src/app/features/legal-notes/legal-notes-page.component.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { LegalNotesPageComponent } from './legal-notes-page.component';

describe('LegalNotesPageComponent', () => {
  async function render(): Promise<HTMLElement> {
    TestBed.configureTestingModule({ imports: [LegalNotesPageComponent] });
    const fixture = TestBed.createComponent(LegalNotesPageComponent);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('mostra il titolo e le due sezioni dei crediti', async () => {
    const root = await render();
    expect(root.querySelector('h1')?.textContent).toBe('Note legali');
    expect(root.querySelectorAll('h2').length).toBe(2);
  });

  it('collega il testo della licenza di libheif-js servito dal sito', async () => {
    const root = await render();
    expect(root.querySelector('a[href="/vendor/libheif/LICENSE-libheif-js.txt"]')).not.toBeNull();
  });

  it('apre i link esterni in una nuova scheda con rel="noopener"', async () => {
    const root = await render();
    const external = root.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]');
    expect(external.length).toBe(5);
    external.forEach((link) => expect(link.rel).toContain('noopener'));
  });
});
```

#### `FE/ng/src/app/features/stub/stub-page.component.ts`

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StringsService } from '../../core/strings/strings.service';

/** Segnaposto "In arrivo" per le pagine non ancora portate. */
@Component({
  selector: 'app-stub-page',
  imports: [RouterLink],
  template: `
    <h1>{{ strings.t('stub.title') }}</h1>
    <p>{{ strings.t('stub.body') }}</p>
    <a routerLink="/home">{{ strings.t('stub.back') }}</a>
  `,
  styles: `
    :host {
      display: block;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StubPageComponent {
  protected readonly strings = inject(StringsService);
}
```

#### `FE/ng/src/app/features/stub/stub-page.component.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { StubPageComponent } from './stub-page.component';

describe('StubPageComponent', () => {
  it('mostra il titolo e il link di ritorno alla home', async () => {
    TestBed.configureTestingModule({ imports: [StubPageComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(StubPageComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent).toBe('In arrivo');
    expect(root.querySelector('a')?.getAttribute('href')).toBe('/home');
  });
});
```

#### `FE/ng/src/app/features/not-found/not-found-page.component.ts`

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StringsService } from '../../core/strings/strings.service';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <h1>{{ strings.t('404.title') }}</h1>
    <p>{{ strings.t('404.body') }}</p>
    <a routerLink="/ingresso">{{ strings.t('404.back') }}</a>
  `,
  styles: `
    :host {
      display: block;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPageComponent {
  protected readonly strings = inject(StringsService);
}
```

#### `FE/ng/src/app/features/not-found/not-found-page.component.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { NotFoundPageComponent } from './not-found-page.component';

describe('NotFoundPageComponent', () => {
  it("mostra il titolo e il link di ritorno all'ingresso", async () => {
    TestBed.configureTestingModule({ imports: [NotFoundPageComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(NotFoundPageComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent).toBe('Pagina non trovata');
    expect(root.querySelector('a')?.getAttribute('href')).toBe('/ingresso');
  });
});
```

### 9.7 Shell dell'app, rotte e configurazione

Il test `app.spec.ts` generato dalla CLI cercava "Hello, ng" nell'`h1`: è stato sostituito.

#### `FE/ng/src/app/app.ts`

```ts
import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink, RouterOutlet } from '@angular/router';
import { LayoutService } from './core/layout/layout.service';
import { SITE_NAME } from './core/site-config';
import { StringsService } from './core/strings/strings.service';
import { ContactDialogComponent } from './layout/contact-dialog/contact-dialog.component';
import { ContactDialogTriggerDirective } from './layout/contact-dialog/contact-dialog-trigger.directive';
import { SiteNavComponent } from './layout/site-nav/site-nav.component';
import { SocialLinksComponent } from './layout/social-links/social-links.component';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    ContactDialogComponent,
    ContactDialogTriggerDirective,
    SiteNavComponent,
    SocialLinksComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly strings = inject(StringsService);
  protected readonly layout = inject(LayoutService).options;
  protected readonly siteName = SITE_NAME;
  private readonly document = inject(DOCUMENT);

  constructor() {
    inject(Meta).updateTag({ name: 'description', content: this.strings.t('site.description') });
  }

  /** Sposta il focus su main: un href="#main" semplice lascerebbe un frammento nell'URL del router. */
  protected skipToMain(event: Event): void {
    event.preventDefault();
    this.document.getElementById('main')?.focus();
  }
}
```

#### `FE/ng/src/app/app.html`

```html
@if (!layout().bare) {
  <a href="#main" class="skip-link" (click)="skipToMain($event)">{{ strings.t('nav.skip') }}</a>
  <header class="site-header">
    <p class="brand">{{ siteName }}</p>
    <app-site-nav [forceCollapsed]="layout().forceCollapsedNav" />
  </header>
}

<main id="main" tabindex="-1" [class.full-bleed]="layout().fullBleed || layout().bare">
  <router-outlet />
</main>

@if (!layout().bare) {
  <footer class="site-footer">
    <app-social-links />
    <a href="/contatti" appContactDialogTrigger class="site-footer__link">{{ strings.t('footer.contattami') }}</a>
    <a routerLink="/note-legali" class="site-footer__link">{{ strings.t('footer.note_legali') }}</a>
  </footer>
  <app-contact-dialog />
}
```

#### `FE/ng/src/app/app.css`

```css
.skip-link {
  position: absolute;
  left: -9999px;
  top: 0;
  background: var(--color-bg-raised);
  color: var(--color-text);
  padding: var(--space-2) var(--space-3);
  z-index: 100;
}

.skip-link:focus {
  left: var(--space-3);
  top: var(--space-3);
}

.site-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.brand {
  font-family: var(--font-serif);
  font-weight: 600;
  font-size: 1.25rem;
  margin: 0;
  color: var(--color-wood);
}

main {
  padding: var(--space-5) var(--space-4);
  min-height: 60vh;
}

/* Il focus arriva su main solo da script (skip link): niente contorno */
main:focus-visible {
  outline: none;
}

main.full-bleed {
  padding: 0;
  min-height: 0;
  flex: 1;
  display: flex;
}

.site-footer {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 48px;
  padding: 2px var(--space-3);
  border-top: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.site-footer__link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  padding: 0 var(--space-3);
  color: var(--color-wood);
  font-weight: 600;
}
```

#### `FE/ng/src/app/app.spec.ts`

```ts
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { App } from './app';

@Component({ template: '' })
class DummyPage {}

describe('App', () => {
  async function renderAt(path: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'normal', component: DummyPage },
          { path: 'wide', component: DummyPage, data: { layout: { fullBleed: true } } },
          { path: 'bare', component: DummyPage, data: { layout: { bare: true } } },
        ]),
      ],
    });
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(path);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('mostra skip link, header e footer di default', async () => {
    const root = await renderAt('/normal');
    expect(root.querySelector('.skip-link')).not.toBeNull();
    expect(root.querySelector('header.site-header')).not.toBeNull();
    expect(root.querySelector('footer.site-footer')).not.toBeNull();
    expect(root.querySelector('main')?.classList.contains('full-bleed')).toBe(false);
  });

  it('toglie il padding di main con fullBleed', async () => {
    const root = await renderAt('/wide');
    expect(root.querySelector('header.site-header')).not.toBeNull();
    expect(root.querySelector('main')?.classList.contains('full-bleed')).toBe(true);
  });

  it('mostra solo main in una scena bare', async () => {
    const root = await renderAt('/bare');
    expect(root.querySelector('.skip-link')).toBeNull();
    expect(root.querySelector('header')).toBeNull();
    expect(root.querySelector('footer')).toBeNull();
    expect(root.querySelector('main')?.classList.contains('full-bleed')).toBe(true);
  });

  it('imposta la descrizione del sito', async () => {
    await renderAt('/normal');
    const description = document.head.querySelector('meta[name="description"]');
    expect(description?.getAttribute('content')).toContain('quadri di Ilaria');
  });
});
```

#### `FE/ng/src/app/app.routes.ts`

```ts
import { inject } from '@angular/core';
import { ResolveFn, Routes } from '@angular/router';
import { StringsService } from './core/strings/strings.service';
import { NotFoundPageComponent } from './features/not-found/not-found-page.component';
import { StubPageComponent } from './features/stub/stub-page.component';

/** Titolo di una pagina: il testo della chiave in docs/copy-it.md. */
const titleFrom =
  (key: string): ResolveFn<string> =>
  () =>
    inject(StringsService).t(key);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: StubPageComponent, title: titleFrom('home.entra') },
  { path: 'ingresso', component: StubPageComponent, title: titleFrom('ingresso.titolo') },
  { path: 'i-miei-quadri', component: StubPageComponent, title: titleFrom('corridoio.titolo') },
  { path: 'in-vendita', component: StubPageComponent, title: titleFrom('vendita.titolo') },
  { path: 'dimmi-il-tuo-quadro', component: StubPageComponent, title: titleFrom('dimmi.titolo') },
  {
    path: 'contatti',
    loadComponent: () =>
      import('./features/contact/contact-page.component').then((module) => module.ContactPageComponent),
    title: titleFrom('contact.title'),
  },
  {
    path: 'note-legali',
    loadComponent: () =>
      import('./features/legal-notes/legal-notes-page.component').then(
        (module) => module.LegalNotesPageComponent,
      ),
    title: titleFrom('note.titolo'),
  },
  { path: 'accedi', component: StubPageComponent, title: titleFrom('stub.title') },
  { path: '**', component: NotFoundPageComponent, title: titleFrom('404.title') },
];
```

#### `FE/ng/src/app/app.config.ts`

```ts
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { TitleStrategy, provideRouter } from '@angular/router';

import { SiteTitleStrategy } from './core/title/site-title.strategy';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withFetch()),
    { provide: TitleStrategy, useClass: SiteTitleStrategy },
  ],
};
```

### 9.8 File da copiare a mano dall'originale

- `docs/copy-it.md` → `FE/ng/docs/copy-it.md` (poi incollare la nota descritta sopra).
- `public/vendor/libheif/LEGGIMI.txt`, `LICENSE-libheif-js.txt`, `LICENSE-libheif.txt` → `FE/ng/public/vendor/libheif/`.

## 10. Verifiche eseguite

- **Sull'ambiente dell'utente:** `npm test` passato a ogni passaggio. Due test "should create" generati dalla CLI per stub e 404 fallivano (`No provider found for ActivatedRoute`, perché usano `routerLink` senza router): sostituiti con test veri che usano `provideRouter([])`.
- **In una sandbox con progetto Angular 21 equivalente** (stesse opzioni di `ng new` del `package.json` dell'utente): build ok e **62 test su 62** a fine sessione (con lo spec di `social-links` dell'utente ne risulta uno in più). Bundle iniziale: 259,32 kB grezzi (70,48 kB trasferiti) dopo il layout; 332,38 kB (89,69 kB) dopo il pannello contatti, perché il form entra nel bundle iniziale. Le pagine Note legali e Contatti sono chunk separati (lazy).
- **In un browser reale (Chromium) contro un finto `/api/contact`**, 17 controlli superati e console senza errori né avvisi: Contattami e Contatti aprono il pannello senza cambiare URL; Esc chiude e il focus torna sul link; un clic sullo sfondo chiude; invio vuoto mostra 3 errori; invio valido mostra il ringraziamento e arriva al back-end il corpo giusto (`page: "/home"`, `started_at`, `website: ""`); riaprendo il form è pulito; su `/contatti` la voce di menu ha `aria-current="page"`, e pagina e pannello hanno id distinti; a 600 px il menu compatto si chiude quando si apre il pannello.
- **Nota sui test nel browser e nei test automatici:** Angular senza zone aggiorna lo schermo in modo asincrono, quindi i test attendono lo stato (`await fixture.whenStable()`) invece di leggerlo subito.
- **Non verificato:** l'invio reale a un back-end vero (serve il Worker in locale e il suo controllo dell'`Origin` rifiuta richieste da un'altra porta). In `npm start` l'invio dati corretti mostra "Qualcosa non ha funzionato" perché `/api/contact` non ha un back-end dietro: è normale.

## 11. Problemi incontrati e come sono stati risolti

| Problema | Causa | Soluzione |
|---|---|---|
| Push rifiutato (zip 214 MB) | limite GitHub 100 MB, file nella cronologia | cronologia locale riscritta, `*.zip` in `.gitignore` |
| `refusing to merge unrelated histories` | due "first commit" indipendenti | `git reset --hard origin/main` (stessi file) |
| `Cannot find module './copy-it.generated'` | il file è generato, non esisteva ancora | `npm run generate:copy` (poi riavvio del TS server di VS Code) |
| Test "should create" falliti (stub, 404) | spec generate dalla CLI senza router | spec sostituite con `provideRouter([])` |
| `app.spec.ts` della CLI | cercava "Hello, ng" | sostituito |
| Avviso NG0956 | ricreare il form con `@for` e `track` per identità | `reset()` esplicito a ogni apertura del pannello |
| `routerLink` naviga anche con `preventDefault` | comportamento di `RouterLink` | link del pannello con `href` normale + direttiva |
| `jsdom` senza metodi del `<dialog>` | `showModal()`/`close()` non implementati | test che li simulano con l'attributo `open` |
| `ng new`/test in watch | `ng test` resta in ascolto | uscire con `q` |

## 12. Punti aperti

1. **Back-end:** Spring (probabile) oppure Worker invariato con consegna del solo front-end. Se Spring: hosting (Cloud Run gratuito è la via a costo zero), Flyway al posto di Supabase CLI, dove tenere le foto delle commissioni (ora bucket Supabase `foto-commissioni`), catalogo dei quadri consultabile a runtime (oggi "congelato" nel Worker in build), limite per IP (su un server a istanza unica diventa affidabile), profili dev/prod.
2. **Testi condivisi col back-end:** `dimmi.*` (riepilogo email); finché il Worker è nel vecchio repo il testo esiste in due copie e va riallineato a mano.
3. **Origine delle richieste:** oggi front-end e API devono stare sulla stessa origine (controllo `Origin` del Worker). Va deciso come far arrivare `/api/*` al back-end e come provare l'invio in locale (proxy di sviluppo).
4. **Hosting del front-end:** deve servire l'app per qualsiasi percorso (fallback SPA), anche per Ctrl+clic su "Contatti"/"Contattami"; configurazione Cloudflare e `wrangler` non ancora fatte.
5. **Modalità "Lavori in corso" per branch** (`main` = produzione): non portata, da decidere.
6. **Service worker/precarica (ADR-011):** non portato.
7. **Flag di layout delle scene:** da aggiungere quando si portano (home `bare`; `ingresso` e `i-miei-quadri` con `fullBleed` e menu compatto forzato; `in-vendita` e `dimmi-il-tuo-quadro` con `fullBleed`).
8. **Sorgente dati dei quadri** per il front-end (oggi markdown e pipeline GitHub Action `process-uploads`).
9. **Chiavi di `copy-it.md` in italiano** (`nav.in_vendita`, ...) contro la regola dell'inglese: lasciate come nell'originale, rinomina da decidere. Anche i nomi delle cartelle `features/` seguono gli URL italiani ancora da riconsiderare.
10. **`quadri.alt_default`:** potrebbe servire come testo alternativo di riserva quando il catalogo sarà portato.
11. **Peso del bundle iniziale:** il form contatti potrebbe essere caricato in differita (`@defer`).
12. **Git LFS** per lo zip: non deciso (oggi è ignorato).
13. Header, menu e footer: `aria-label="Principale"` del menu e "Sito web" del campo trappola sono testi fissi nel template, come nell'originale.

## 13. Prossimi passi proposti

- **In vendita + carrello** → collegamento a `/api/richiesta`.
- **Dimmi il tuo quadro** (la pagina più grossa: percorso a domande, foto, anteprima, `/api/commissione`, `/api/consegna`). L'utente deve scegliere quale delle due fare per prima.
- Poi le scene animate (home, ingresso, corridoio, studio, muro bianco), service worker e rifiniture.
