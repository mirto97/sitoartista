import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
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
import { WalkController } from '../../lib/scene-walk';
import {
  coverBand,
  Size,
  wallScale,
  eyeMap,
} from '../../lib/white-wall-geometry';
import { WallMotion } from './wall-motion';
import { bindWallInput } from './wall-input';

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
  private readonly injector = inject(Injector);

  private controller?: WalkController;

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

  protected readonly targetIndex = signal<number | null>(null);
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
    this.controller?.go(delta);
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

  private arrive(scene: HTMLElement, index: number): void {
    this.currentIndex.set(index);
    this.targetIndex.set(null);

    // Se la freccia attiva scompare, passa il focus a quella opposta.
    const focused = scene.ownerDocument.activeElement;

    if (
      !focused ||
      !scene.contains(focused) ||
      !focused.matches('.wall__arrow')
    ) {
      return;
    }

    afterNextRender(
      () => {
        const active = scene.ownerDocument.activeElement;

        if (
          focused.hasAttribute('hidden') &&
          (active === focused || active === scene.ownerDocument.body)
        ) {
          scene
            .querySelector<HTMLButtonElement>('.wall__arrow:not([hidden])')
            ?.focus({ preventScroll: true });
        }
      },
      { injector: this.injector },
    );
  }

  // Rimanda le misurazioni fino al termine del movimento.
  private observeScene(): void {
    if (!this.paintings.length) return;

    const scene = this.sceneRef().nativeElement;
    const motion = new WallMotion(scene);

    let pendingLayout = false;

    const controller = new WalkController(
      this.paintings.length,
      (from, to, done) => {
        this.targetIndex.set(to);
        motion.play(from, to, this.config.walk, done);
      },
      (index) => {
        this.arrive(scene, index);

        if (pendingLayout) update();
      },
    );

    this.controller = controller;
    this.destroyRef.onDestroy(
      bindWallInput(scene, controller, this.config.input),
    );

    const portraitQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(orientation: portrait)')
        : null;

    const update = (): void => {
      if (controller.busy) {
        pendingLayout = true;
        return;
      }

      pendingLayout = false;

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

      motion.layout(
        view,
        k,
        this.paintings,
        this.config.spacing.marginPx,
        band.place,
        controller.index,
      );

      this.beamBottom.set(
        Math.max(0, Math.round(band.beamBottomY)),
      );
    };

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(update)
        : null;

    if (observer) {
      observer.observe(scene);
    } else {
      window.addEventListener('resize', update);
    }

    document.fonts?.ready.then(() => {
      if (!this.destroyRef.destroyed) update();
    });

    portraitQuery?.addEventListener('change', update);

    update();

    this.destroyRef.onDestroy(() => {
      motion.destroy();
      observer?.disconnect();

      if (!observer) {
        window.removeEventListener('resize', update);
      }

      portraitQuery?.removeEventListener('change', update);
    });
  }
}