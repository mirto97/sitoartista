import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';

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
