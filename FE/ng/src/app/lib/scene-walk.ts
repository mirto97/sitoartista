export type WalkKind = 'step' | 'jump';
export type WalkRunner = (from: number, to: number, done: () => void, kind: WalkKind) => void;

export class WalkController {
  private current: number;
  private pending: (() => void) | null = null;

  constructor(
    private readonly count: number,
    private readonly run: WalkRunner,
    private readonly onArrival: (index: number) => void,
    initialIndex = 0,
  ) {
    if (!Number.isInteger(count) || count < 1) {
      throw new RangeError('count must be a positive integer');
    }
    this.current = Number.isInteger(initialIndex)
      ? Math.max(0, Math.min(initialIndex, count - 1))
      : 0;
  }

  get index(): number {
    return this.current;
  }

  get busy(): boolean {
    return this.pending !== null;
  }

  go(direction: number): boolean {
    if (direction !== -1 && direction !== 1) return false;
    return this.start(this.current + direction, 'step');
  }

  jump(to: number): boolean {
    return this.start(to, 'jump');
  }

  private start(to: number, kind: WalkKind): boolean {
    if (this.busy || !Number.isInteger(to) || to < 0 || to >= this.count || to === this.current) {
      return false;
    }

    // Solo lo spostamento in corso può confermare l'arrivo.
    const done = (): void => {
      if (this.pending !== done) return;
      this.pending = null;
      this.current = to;
      this.onArrival(to);
    };

    this.pending = done;
    try {
      this.run(this.current, to, done, kind);
    } catch (error) {
      if (this.pending === done) this.pending = null;
      throw error;
    }
    return true;
  }
}

// Il progresso ha già ricevuto la curva di accelerazione.
export function walkState(
  progress: number,
  fromCm: number,
  toCm: number,
  crossfadeStart: number,
  crossfadeEnd: number,
) {
  const delta = toCm - fromCm;
  const t = Math.max(0, Math.min(1, (progress - crossfadeStart) / (crossfadeEnd - crossfadeStart)));
  return {
    cameraCm: fromCm + progress * delta,
    outgoingCm: progress * delta,
    incomingCm: (progress - 1) * delta,
    mix: t * t * (3 - 2 * t),
  };
}
