import { computed, signal } from '@angular/core';
import { gsap } from 'gsap';

import { EASINGS } from '../../lib/scene-easings';
import type { WallZoomConfig } from '../../lib/white-wall-config';
import {
  cameraCss,
  clampPan,
  fitSize,
  isZoomOffered,
  maxScale,
  zoomAround,
  zoomCamera,
  type Point,
  type SceneViewport,
  type Size,
  type ZoomState,
} from '../../lib/white-wall-geometry';

const DETAIL_SCALE = 2.5;
const REST = { x: 0, y: 0, scale: 1 };

export class WallZoom {
  readonly phase = signal<'idle' | 'in' | 'open' | 'out'>('idle');
  readonly active = computed(() => this.phase() !== 'idle');
  readonly offered = signal(false);
  readonly imageWidth = signal(0);

  private camera!: HTMLElement;
  private view!: Size;
  private fitted!: Size;
  private eye = 0;
  private base = 1;
  private limit = 1;
  private state: ZoomState = REST;
  private tween?: gsap.core.Tween;

  constructor(private readonly config: WallZoomConfig) {}

  // Calcola le dimensioni di adattamento e il limite di ingrandimento.
  layout(
    camera: HTMLElement,
    view: SceneViewport,
    eye: number,
    size: Size,
    k: number,
    width: number,
  ): void {
    this.camera = camera;
    this.view = { w: view.W, h: view.H };
    this.eye = eye;

    this.fitted = fitSize(
      size.w / size.h,
      view,
      this.config.fitMargin,
    );

    this.base = this.fitted.w / (size.w * k);

    this.limit = maxScale(
      width,
      this.fitted.w,
      window.devicePixelRatio,
      this.config.maxDpr,
    );

    this.offered.set(
      isZoomOffered(this.limit, this.config.minimumOffered),
    );

    if (this.active()) {
      this.tween?.progress(1);
      this.change(1, REST);
    }
  }

  open(relative?: Point): void {
    if (this.active() || !this.offered()) return;

    this.state = REST;

    this.imageWidth.set(
      Math.ceil(this.fitted.w * Math.min(DETAIL_SCALE, this.limit)),
    );

    this.move(true, relative);
  }

  close(): void {
    if (this.phase() === 'open') {
      this.move(false);
    } else {
      this.skip();
    }
  }

  skip(): void {
    this.tween?.progress(1);
  }

  // Alterna tra vista completa e dettaglio.
  toggle(point: Point): void {
    this.change(
      (this.state.scale > 1.05 ? 1 : DETAIL_SCALE) / this.state.scale,
      point,
      point,
      true,
    );
  }

  // Il punto iniziale segue il puntatore o il centro del pinch.
  change(
    factor: number,
    start: Point,
    end = start,
    animate = false,
  ): void {
    if (this.phase() !== 'open') return;

    const scale = Math.max(
      1,
      Math.min(this.limit, this.state.scale * factor),
    );

    const pos = zoomAround(this.state, start, scale);

    const pan = clampPan(
      {
        x: pos.x + end.x - start.x,
        y: pos.y + end.y - start.y,
      },
      scale,
      this.fitted,
      this.view,
    );

    this.state = { ...pan, scale };

    const width = this.fitted.w * scale;

    if (width > this.imageWidth() * 1.15) {
      this.imageWidth.set(Math.ceil(width));
    }

    this.camera.style.transition =
      animate && !this.reduced()
        ? 'transform 250ms ease'
        : 'none';

    this.paint(1);
  }

  private reduced(): boolean {
    return window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches ?? false;
  }

  // Applica la trasformazione della camera.
  private paint(progress: number): void {
    const cx = this.view.w / 2;

    const target = {
      cx: cx + this.state.x,
      cy: this.view.h / 2 + this.state.y,
      s0: this.base * this.state.scale,
    };

    const camera = zoomCamera(
      progress,
      { cx, cy: this.eye },
      target,
    );

    this.camera.style.transform = cameraCss(
      camera,
      cx,
      this.eye,
    );
  }

  // Gestisce le transizioni di apertura e chiusura.
  private move(opening: boolean, relative?: Point): void {
    this.phase.set(opening ? 'in' : 'out');

    const reduced = this.reduced();

    const duration = reduced
      ? this.config.reducedMotionMs
      : this.config.durationMs;

    const style = this.camera.style;

    style.transition = 'none';

    const progress = { value: 0 };

    const finish = (): void => {
      this.tween = undefined;

      style.opacity = '';
      style.transition = '';

      this.phase.set(opening ? 'open' : 'idle');

      if (!opening) {
        style.transform = '';
        return;
      }

      this.paint(1);

      if (relative) {
        this.toggle({
          x: relative.x * this.fitted.w,
          y: relative.y * this.fitted.h,
        });
      }
    };

    if (!duration) return finish();

    this.tween = gsap.to(progress, {
      value: 1,
      duration: duration / 1000,
      ease: reduced ? 'none' : EASINGS[this.config.easing],

      onUpdate: () => {
        let p = progress.value;

        if (reduced) {
          style.opacity = String(Math.abs(1 - 2 * p));
          p = p < 0.5 ? 0 : 1;
        }

        this.paint(opening ? p : 1 - p);
      },

      onComplete: finish,
    });
  }

  destroy(): void {
    this.tween?.kill();
  }
}