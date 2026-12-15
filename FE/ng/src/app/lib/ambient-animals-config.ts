import {
  asRecord,
  isFiniteNumber,
  isValidRange,
  NumericRange,
} from './scene-config-validation';

export const ANIMAL_KINDS = [
  'butterflies',
  'geckos',
  'none',
] as const;

export type AnimalKind = (typeof ANIMAL_KINDS)[number];

export interface AmbientAnimalsConfig {
  readonly enabled: boolean;
  readonly startDelayMs: number;
  readonly gapMs: NumericRange;
  readonly durationMs: NumericRange;
  readonly weights: Readonly<Record<AnimalKind, number>>;

  readonly reducedMotion: {
    readonly appearDelayMs: number;
    readonly fadeMs: number;
  };
}

// Verifica la configurazione condivisa degli animali delle scene.
export function validateAmbientAnimals(
  value: unknown,
): string[] {
  const config = asRecord(value);

  if (!config) {
    return ['animals missing'];
  }

  const errors: string[] = [];

  const error = (message: string): void => {
    errors.push(`animals.${message}`);
  };

  if (typeof config['enabled'] !== 'boolean') {
    error('enabled must be true or false');
  }

  if (
    !isFiniteNumber(config['startDelayMs']) ||
    config['startDelayMs'] < 0
  ) {
    error('startDelayMs must be >= 0');
  }

  if (!isValidRange(config['gapMs'])) {
    error('gapMs needs 0 <= min <= max');
  }

  if (!isValidRange(config['durationMs'], 1000)) {
    error('durationMs needs 1000 <= min <= max');
  }

  const weights = asRecord(config['weights']);

  for (const kind of ANIMAL_KINDS) {
    const weight = weights?.[kind];

    if (!isFiniteNumber(weight) || weight < 0) {
      error(`weights.${kind} must be >= 0`);
    }
  }

  const reducedMotion = asRecord(config['reducedMotion']);

  for (const key of ['appearDelayMs', 'fadeMs'] as const) {
    const duration = reducedMotion?.[key];

    if (!isFiniteNumber(duration) || duration < 0) {
      error(`reducedMotion.${key} must be >= 0`);
    }
  }

  return errors;
}