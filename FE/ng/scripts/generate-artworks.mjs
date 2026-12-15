import { generateArtworkImages } from './artwork-images.mjs';
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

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