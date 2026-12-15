import { describe, expect, it, vi } from 'vitest';
import {
  computeCoverPlacement,
  decodedWidth,
  drawImageCover,
  parseSrcsetWidths,
  resolveSourceSize,
} from './draw-cover';

const FOCAL = { x: 47, y: 42 };
const MASTER = { width: 5504, height: 3072 };

const EXTERIOR_SRCSET = [480, 768, 1024, 1440, 1920, 2560, 3840]
  .map((width) => `/_astro/esterno.${width}.avif ${width}w`)
  .join(', ');

const CANDIDATES = [
  {
    label: '480 px, viewport 360 px, DPR 1',
    file: 480,
    naturalWidth: 360,
    naturalHeight: 201,
    height: 268,
  },
  {
    label: '768 px, viewport 360 px, DPR 2',
    file: 768,
    naturalWidth: 359,
    naturalHeight: 201,
    height: 429,
  },
  {
    label: '1440 px, viewport 1440 px, DPR 1',
    file: 1440,
    naturalWidth: 1440,
    naturalHeight: 804,
    height: 804,
  },
  {
    label: '3840 px, viewport 1440 px, DPR 2',
    file: 3840,
    naturalWidth: 1440,
    naturalHeight: 803,
    height: 2143,
  },
] as const;

type Candidate = (typeof CANDIDATES)[number];

// Simula le proprietà di un'immagine già decodificata.
function createImage(
  currentSrc: string,
  naturalWidth: number,
  naturalHeight: number,
  srcset = '',
): HTMLImageElement {
  const image = document.createElement('img');

  Object.defineProperties(image, {
    currentSrc: { value: currentSrc },
    naturalWidth: { value: naturalWidth },
    naturalHeight: { value: naturalHeight },
  });

  image.srcset = srcset;

  return image;
}

function createCandidateImage(
  candidate: Candidate,
  inPicture = false,
): HTMLImageElement {
  const image = createImage(
    `https://site.test/_astro/esterno.${candidate.file}.avif`,
    candidate.naturalWidth,
    candidate.naturalHeight,
    inPicture ? '' : EXTERIOR_SRCSET,
  );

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
    const place = computeCoverPlacement(
      2000, 1000, 400, 400, 0, 50,
    );

    expect(place).toEqual({
      x: 0,
      y: 0,
      width: 800,
      height: 400,
    });

    expect(
      computeCoverPlacement(2000, 1000, 400, 400, 100, 50).x,
    ).toBe(-400);

    expect(
      computeCoverPlacement(2000, 1000, 400, 400, 50, 50).x,
    ).toBe(-200);
  });

  it('non ritaglia immagini con le stesse proporzioni del contenitore', () => {
    expect(
      computeCoverPlacement(400, 400, 200, 200),
    ).toEqual({
      x: 0,
      y: 0,
      width: 200,
      height: 200,
    });
  });

  it('copre sempre l’intero contenitore', () => {
    const images = [
      [768, 429],
      [1440, 804],
      [3840, 2143],
      [2000, 1117],
    ];

    const boxes = [
      [360, 644],
      [1440, 744],
      [3440, 1265],
      [768, 900],
    ];

    for (const [iw, ih] of images) {
      for (const [bw, bh] of boxes) {
        const place = computeCoverPlacement(
          iw, ih, bw, bh, FOCAL.x, FOCAL.y,
        );

        expect(place.x).toBeLessThanOrEqual(0);
        expect(place.y).toBeLessThanOrEqual(0);
        expect(place.x + place.width).toBeGreaterThanOrEqual(bw);
        expect(place.y + place.height).toBeGreaterThanOrEqual(bh);
      }
    }
  });

  // Rettangoli misurati in Chromium nel progetto originale.
  it('riproduce il posizionamento a 360 px con DPR 2', () => {
    expect(
      computeCoverPlacement(
        768, 429, 360, 644, FOCAL.x, FOCAL.y,
      ),
    ).toEqual({
      x: -373,
      y: 0,
      width: 1153,
      height: 644,
    });
  });

  it('riproduce il posizionamento a 1440 px con DPR 1', () => {
    expect(
      computeCoverPlacement(
        1440, 804, 1440, 744, FOCAL.x, FOCAL.y,
      ),
    ).toEqual({
      x: 0,
      y: -25,
      width: 1440,
      height: 804,
    });
  });

  it('riproduce il posizionamento a 1440 px con DPR 2', () => {
    expect(
      computeCoverPlacement(
        3840, 2143, 1440, 744, FOCAL.x, FOCAL.y,
      ),
    ).toEqual({
      x: 0,
      y: -25,
      width: 1440,
      height: 804,
    });
  });
});

describe('Responsive image size', () => {
  for (const candidate of CANDIDATES) {
    it.each([false, true])(
      `${candidate.label}: dimensioni effettive, picture=%s`,
      (inPicture) => {
        const image = createCandidateImage(candidate, inPicture);

        expect(decodedWidth(image)).toBe(candidate.file);

        expect(resolveSourceSize(image, MASTER)).toEqual({
          width: candidate.file,
          height: candidate.height,
        });
      },
    );
  }

  it('distingue le dimensioni decodificate da quelle della sorgente', () => {
    const image = createCandidateImage(CANDIDATES[1]);

    expect(resolveSourceSize(image, MASTER).width)
      .not.toBe(MASTER.width);
  });

  it('distingue naturalWidth dalla larghezza effettiva con DPR 2', () => {
    const image = createCandidateImage(CANDIDATES[1]);

    expect(image.naturalWidth).toBe(359);
    expect(decodedWidth(image)).toBe(768);
  });

  it('mantiene la larghezza naturale senza descrittori di larghezza', () => {
    const sketch = createImage(
      'https://site.test/img/reveal/sketch-2000.webp',
      2000,
      1117,
    );

    expect(decodedWidth(sketch)).toBe(2000);

    const image = createImage(
      'https://site.test/img/reveal/sketch-900.webp',
      900,
      503,
    );

    const picture = document.createElement('picture');
    const source = document.createElement('source');

    source.srcset = '/img/reveal/sketch-900.webp';

    picture.append(source, image);

    expect(decodedWidth(image)).toBe(900);
  });

  it('utilizza le proporzioni naturali in assenza della sorgente', () => {
    const image = createImage('', 900, 500);

    expect(resolveSourceSize(image)).toEqual({
      width: 900,
      height: 500,
    });
  });
});

describe('drawImageCover', () => {
  it.each(CANDIDATES)(
    '$label: mantiene il posizionamento indipendentemente dal file',
    (candidate) => {
      const image = createCandidateImage(candidate, true);
      const drawImage = vi.fn();

      drawImageCover(
        { drawImage },
        image,
        360,
        644,
        2,
        FOCAL.x,
        FOCAL.y,
        MASTER,
      );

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
    },
  );
});

describe('parseSrcsetWidths', () => {
  it('legge i descrittori di larghezza ignorando gli altri candidati', () => {
    const widths = parseSrcsetWidths(
      '/a.avif 480w, /b.avif 2x, /c.avif',
      'https://site.test/',
    );

    expect([...widths.entries()]).toEqual([
      ['https://site.test/a.avif', 480],
    ]);
  });
});