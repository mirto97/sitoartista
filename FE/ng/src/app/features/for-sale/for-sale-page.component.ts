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
import {
  displayedSize,
  formatPrice,
  metadataLine,
} from '../../lib/artwork-details';
import {
  coverBand,
  eyeMap,
  nextIndex,
  Size,
  wallScale,
} from '../../lib/white-wall-geometry';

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

  protected readonly fallbackBackground =
    this.backgrounds.horizontal ?? this.backgrounds.vertical;

  protected readonly paintings: readonly WallArtwork[] =
    this.artworkService.getForSale().map((artwork) => ({
      artwork,
      size: displayedSize(
        artwork.dimensionsCm,
        artwork.imageWidth / artwork.imageHeight,
        artwork.shape,
      ),
      metadata: metadataLine(
        artwork,
        this.strings.t('quadro.dimensioni'),
      ),
      priceCard: this.getPriceCard(artwork),
    }));

  protected readonly maxCm: Size = {
    w: Math.max(1, ...this.paintings.map(({ size }) => size.w)),
    h: Math.max(1, ...this.paintings.map(({ size }) => size.h)),
  };

  protected readonly currentIndex = signal(0);
  protected readonly beamBottom = signal(0);

  protected readonly hasPrevious = computed(
    () => this.currentIndex() > 0,
  );

  protected readonly hasNext = computed(
    () => this.currentIndex() < this.paintings.length - 1,
  );

  protected readonly positionText = computed(() =>
    this.strings.t('vendita.posizione', {
      n: this.currentIndex() + 1,
      totale: this.paintings.length,
    }),
  );

  private readonly sceneRef =
    viewChild.required<ElementRef<HTMLElement>>('scene');

  constructor() {
    afterNextRender(() => this.observeScene());
  }

  protected navigate(delta: number): void {
    this.currentIndex.update((current) =>
      nextIndex(current, delta, this.paintings.length),
    );
  }

  private getPriceCard(artwork: Artwork): string | null {
    switch (artwork.status) {
      case 'reserved':
        return this.strings.t('quadro.riservato');

      case 'sold':
        return this.strings.t('quadro.venduto');

      case 'available':
        return artwork.priceVisible &&
          artwork.priceEur !== null &&
          artwork.priceEur >= 0
          ? this.strings.t('quadro.prezzo', {
              prezzo: formatPrice(artwork.priceEur),
            })
          : null;
    }
  }

  // Aggiorna la geometria dello sfondo al ridimensionamento.
  private observeScene(): void {
    const scene = this.sceneRef().nativeElement;

    const portraitQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(orientation: portrait)')
        : null;

    const update = (): void => {
    const view = {
      W: scene.clientWidth,
      H: scene.clientHeight,
    };

    if (view.W <= 0 || view.H <= 0) {
      return;
    }

    const orientation = portraitQuery?.matches
      ? 'vertical'
      : 'horizontal';

    const config = this.config.orientations[orientation];

    const k = wallScale(view, this.maxCm, config.fill);

    const { eyeY } = eyeMap(
      config.eyeLine,
      view,
      k,
      this.config.eyeHeightCm,
    );

    const band = coverBand(
      this.backgrounds[orientation] ? config : null,
      view,
    );

    scene.style.setProperty('--k', `${k}px`);
    scene.style.setProperty('--eye', `${eyeY}px`);

    this.beamBottom.set(
      Math.max(0, Math.round(band.beamBottomY)),
    );
  };

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(update)
        : null;

    observer?.observe(scene);
    portraitQuery?.addEventListener('change', update);

    update();

    this.destroyRef.onDestroy(() => {
      observer?.disconnect();
      portraitQuery?.removeEventListener('change', update);
    });
  }
}