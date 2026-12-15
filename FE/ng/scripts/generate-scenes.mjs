import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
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
  return [
    ...new Set(
      widths.map((width) => Math.min(width, originalWidth)),
    ),
  ].sort((a, b) => a - b);
}

function toSrcset(images) {
  return images
    .map(({ url, width }) => `${url} ${width}w`)
    .join(', ');
}

// Genera una variante riutilizzando gli asset già presenti.
async function generateVariant({
  buffer,
  sourceHash,
  orientation,
  width,
  format,
  outputDir,
  baseUrl,
  usedFiles,
}) {
  const fingerprint = createHash('sha256')
    .update(
      JSON.stringify([
        sourceHash,
        width,
        format,
        sharp.versions,
        'scene-background-v1',
      ]),
    )
    .digest('hex')
    .slice(0, 20);

  const filename = `${orientation}-${width}-${fingerprint}.${format}`;
  const output = join(outputDir, filename);

  if (!existsSync(output)) {
    const temp = `${output}.${process.pid}.tmp`;

    try {
      await sharp(buffer)
        .resize({
          width,
          withoutEnlargement: true,
        })
        .toFormat(format)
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

// Genera gli asset responsive di un orientamento.
async function generateBackground({
  scene,
  orientation,
  image,
  widths,
  outputDir,
  baseUrl,
  usedFiles,
}) {
  const sourcePath = join(SOURCE_DIR, image.file);

  if (!existsSync(sourcePath)) {
    console.warn(
      `[${scene}] Sfondo ${orientation} mancante: ${image.file}. ` +
        'Verrà utilizzata la parete CSS.',
    );

    return null;
  }

  const buffer = readFileSync(sourcePath);
  const metadata = await sharp(buffer).metadata();

  if (
    metadata.width !== image.width ||
    metadata.height !== image.height
  ) {
    throw new Error(
      `[${scene}] Dimensioni non valide per ${image.file}: ` +
        `${metadata.width}x${metadata.height}, ` +
        `attese ${image.width}x${image.height}`,
    );
  }

  const sourceHash = createHash('sha256')
    .update(buffer)
    .digest('hex');

  const targetWidths = fitWidths(widths, image.width);

  async function variants(format) {
    const images = [];

    for (const width of targetWidths) {
      images.push(
        await generateVariant({
          buffer,
          sourceHash,
          orientation,
          width,
          format,
          outputDir,
          baseUrl,
          usedFiles,
        }),
      );
    }

    return images;
  }

  console.log(`[${scene}] Elaborazione sfondo: ${orientation}`);

  const avif = await variants('avif');
  const webp = await variants('webp');

  return {
    width: image.width,
    height: image.height,
    imageUrl: webp.at(-1).url,
    avifSrcset: toSrcset(avif),
    webpSrcset: toSrcset(webp),
  };
}

// Aggiorna il file generato soltanto se il contenuto cambia.
function writeGeneratedFile(path, content) {
  if (
    existsSync(path) &&
    readFileSync(path, 'utf8') === content
  ) {
    return;
  }

  writeFileSync(path, content, 'utf8');
}

async function generateWhiteWall() {
  const errors = validateWhiteWallConfig(WHITE_WALL_SCENE);

  if (errors.length > 0) {
    throw new Error(
      `Configurazione parete bianca non valida:\n${errors.join('\n')}`,
    );
  }

  const scene = 'white-wall';
  const outputDir = join(OUTPUT_DIR, scene);
  const baseUrl = `/generated/scenes/${scene}`;

  mkdirSync(outputDir, { recursive: true });

  const usedFiles = new Set();
  const backgrounds = {};

  for (const [orientation, config] of Object.entries(
    WHITE_WALL_SCENE.orientations,
  )) {
    backgrounds[orientation] = await generateBackground({
      scene,
      orientation,
      image: config.image,
      widths: WHITE_WALL_WIDTHS[orientation],
      outputDir,
      baseUrl,
      usedFiles,
    });
  }

  // Rimuove esclusivamente gli asset obsoleti della scena.
  for (const entry of readdirSync(outputDir)) {
    if (!usedFiles.has(entry)) {
      rmSync(join(outputDir, entry), {
        recursive: true,
        force: true,
      });
    }
  }

  const content = `// File generato automaticamente. Non modificare.

import type { SceneBackground } from './scene-background.model';
import type { WallOrientationName } from '../lib/white-wall-config';

export const WHITE_WALL_BACKGROUNDS: Readonly<
  Record<WallOrientationName, SceneBackground | null>
> = ${JSON.stringify(backgrounds, null, 2)};
`;

  writeGeneratedFile(
    join(DATA_DIR, 'white-wall-backgrounds.generated.ts'),
    content,
  );

  console.log(
    `[${scene}] ${usedFiles.size} varianti responsive disponibili`,
  );
}

await generateWhiteWall();