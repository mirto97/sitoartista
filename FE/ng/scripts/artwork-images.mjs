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