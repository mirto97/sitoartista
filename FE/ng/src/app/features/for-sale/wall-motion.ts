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

    this.items = Array.from(
      this.wall.querySelectorAll<HTMLElement>('.wall__item'),
    );

    this.strips = Array.from(
      scene.querySelectorAll<HTMLElement>('.wall__strip'),
    );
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

      return {
        wCm: paintings[i].size.w,
        labelPx: Math.max(label?.offsetWidth ?? 0, width),
      };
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
    translate(
      this.wall,
      Math.round(this.width / 2 - this.positions[index] * this.scale),
    );
  }

  play(
    from: number,
    to: number,
    config: WallWalkConfig,
    done: () => void,
  ): void {
    if (!this.positions.length) {
      done();
      return;
    }

    const reduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const durationMs = reduced
      ? config.reducedMotionMs
      : config.durationMs;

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

      for (const strip of this.strips) {
        strip.style.willChange = 'transform';
      }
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

      translate(
        this.wall,
        this.width / 2 - state.cameraCm * this.scale,
      );

      if (this.copyWidth && outgoing && incoming) {
        translate(
          outgoing,
          stripShift(state.outgoingCm, this.scale, this.copyWidth),
        );

        translate(
          incoming,
          stripShift(state.incomingCm, this.scale, this.copyWidth),
        );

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