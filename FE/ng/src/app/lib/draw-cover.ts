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
  imageWidth: number,
  imageHeight: number,
  boxWidth: number,
  boxHeight: number,
  focalXPercent = 50,
  focalYPercent = 50,
): CoverPlacement {
  const scale = Math.max(
    boxWidth / imageWidth,
    boxHeight / imageHeight,
  );

  const width = imageWidth * scale;
  const height = imageHeight * scale;

  // Riproduce l'arrotondamento del browser ed elimina lo zero negativo.
  const snap = (value: number): number => Math.round(value) || 0;

  return {
    x: snap((boxWidth - width) * (focalXPercent / 100)),
    y: snap((boxHeight - height) * (focalYPercent / 100)),
    width: snap(width),
    height: snap(height),
  };
}

// Associa gli URL dei candidati srcset ai rispettivi descrittori di larghezza.
export function parseSrcsetWidths(
  srcset: string | null | undefined,
  baseUrl: string,
): Map<string, number> {
  const widths = new Map<string, number>();

  for (const entry of (srcset ?? '').split(',')) {
    const [url, descriptor] = entry.trim().split(/\s+/);
    const match = /^(\d+)w$/.exec(descriptor ?? '');

    if (url && match) {
      widths.set(new URL(url, baseUrl).href, Number(match[1]));
    }
  }

  return widths;
}

// Individua la larghezza effettiva del file decodificato dal browser.
export function decodedWidth(image: HTMLImageElement): number {
  const naturalWidth = image.naturalWidth || image.width;
  const current = image.currentSrc;

  if (!current) {
    return naturalWidth;
  }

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

    if (width) {
      return width;
    }
  }

  return naturalWidth;
}

// Ricostruisce le dimensioni effettive usando le proporzioni della sorgente.
export function resolveSourceSize(
  image: HTMLImageElement,
  masterSize?: ImageSize,
): ImageSize {
  const width = decodedWidth(image);

  const naturalWidth = image.naturalWidth || image.width;
  const naturalHeight = image.naturalHeight || image.height;

  const aspect = masterSize
    ? masterSize.height / masterSize.width
    : naturalHeight / naturalWidth;

  return {
    width,
    height: Math.round(width * aspect),
  };
}

// Disegna l'immagine sul canvas mantenendo il posizionamento CSS.
export function drawImageCover(
  ctx: Pick<CanvasRenderingContext2D, 'drawImage'>,
  image: HTMLImageElement,
  boxWidth: number,
  boxHeight: number,
  unit: number,
  focalXPercent = 50,
  focalYPercent = 50,
  masterSize?: ImageSize,
): void {
  const size = resolveSourceSize(image, masterSize);

  const place = computeCoverPlacement(
    size.width,
    size.height,
    boxWidth,
    boxHeight,
    focalXPercent,
    focalYPercent,
  );

  ctx.drawImage(
    image,
    place.x * unit,
    place.y * unit,
    place.width * unit,
    place.height * unit,
  );
}