export type EasingFunction = (progress: number) => number;

export const EASINGS = {
  linear: (t) => t,
  easeInOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  easeInOutQuad: (t) =>
    t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2,
  easeInOutCubic: (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
} satisfies Record<string, EasingFunction>;

export type EasingName = keyof typeof EASINGS;

// Verifica che la curva sia tra quelle supportate.
export function isEasingName(value: unknown): value is EasingName {
  return typeof value === 'string' && Object.hasOwn(EASINGS, value);
}