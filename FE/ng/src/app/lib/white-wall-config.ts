import { AmbientAnimalsConfig, validateAmbientAnimals } from './ambient-animals-config';
import { EasingName, isEasingName } from './scene-easings';
import {
  asRecord,
  isFiniteNumber,
  isFraction,
  isValidRange,
  NumericRange,
} from './scene-config-validation';
import { Size, WallOrientation } from './white-wall-geometry';

export const WALL_ORIENTATIONS = [
  'horizontal',
  'vertical',
] as const;

export type WallOrientationName = (typeof WALL_ORIENTATIONS)[number];

export interface WallOrientationConfig extends WallOrientation {
  readonly image: WallOrientation['image'] & {
    readonly file: string;
  };
  readonly eyeLine: number;
  readonly fill: Size;
}

export interface SceneMotionConfig {
  readonly durationMs: number;
  readonly easing: EasingName;
  readonly reducedMotionMs: number;
}

export interface WallWalkConfig extends SceneMotionConfig {
  readonly crossfadeStart: number;
  readonly crossfadeEnd: number;
}

export interface WallZoomConfig extends SceneMotionConfig {
  readonly uiFadeMs: number;
  readonly minimumOffered: number;
  readonly maxDpr: number;
  readonly fitMargin: Size;
}

export interface ButterflyPassageConfig {
  readonly count: NumericRange;
  readonly sizePx: Readonly<Record<WallOrientationName, number>>;
  readonly speedPxS: NumericRange;
  readonly heightShare: readonly [number, number];
  readonly waveAmpPx: number;
  readonly waveHz: number;
  readonly staggerMs: NumericRange;
  readonly walkFollow: number;
  readonly keepOutMarginPx: number;
  readonly fadeOutMs: number;
  readonly fadeInMs: number;
}

export interface WhiteWallConfig {
  readonly orientations: Readonly<
    Record<WallOrientationName, WallOrientationConfig>
  >;

  readonly eyeHeightCm: number;

  readonly spacing: {
    readonly marginPx: number;
  };

  readonly input: {
    readonly swipePx: number;
    readonly wheelStep: number;
  };

  readonly walk: WallWalkConfig;
  readonly zoom: WallZoomConfig;
  readonly animals: AmbientAnimalsConfig;

  readonly geckos: {
    readonly keepOut: {
      readonly marginPx: number;
    };
    readonly labelMarginCm: number;
  };

  readonly butterflyPassage: ButterflyPassageConfig;
}

function isPositive(value: unknown): value is number {
  return isFiniteNumber(value) && value > 0;
}

function isNonNegative(value: unknown): value is number {
  return isFiniteNumber(value) && value >= 0;
}

function isPositiveInteger(value: unknown): boolean {
  return isPositive(value) && Number.isInteger(value);
}

function isPositiveFraction(value: unknown): boolean {
  return isFraction(value) && value > 0;
}

function isOrderedFractionPair(
  start: unknown,
  end: unknown,
): boolean {
  return isFraction(start) && isFraction(end) && start < end;
}

function isValidShareSize(value: unknown): boolean {
  const size = asRecord(value);

  return (
    isPositiveFraction(size?.['w']) &&
    isPositiveFraction(size?.['h'])
  );
}

// Verifica la configurazione di un orientamento della parete.
function validateOrientation(
  name: WallOrientationName,
  value: unknown,
): string[] {
  const config = asRecord(value);
  const prefix = `orientations.${name}`;

  if (!config) {
    return [`${prefix} missing`];
  }

  const errors: string[] = [];

  const error = (message: string): void => {
    errors.push(`${prefix}.${message}`);
  };

  const image = asRecord(config['image']);
  const file = image?.['file'];

  if (typeof file !== 'string' || !file.endsWith('.png')) {
    error('image.file must be a .png file name');
  }

  if (
    !isPositiveInteger(image?.['width']) ||
    !isPositiveInteger(image?.['height'])
  ) {
    error('image.width and height must be positive integers');
  }

  const focus = config['focus'];

  if (
    !Array.isArray(focus) ||
    focus.length !== 2 ||
    !focus.every(
      (value) => isFiniteNumber(value) && value >= 0 && value <= 100,
    )
  ) {
    error('focus must be [x, y] in 0-100');
  }

  const band = asRecord(config['band']);

  if (
    !isOrderedFractionPair(
      band?.['beamBottom'],
      band?.['skirtingTop'],
    )
  ) {
    error('band needs 0 <= beamBottom < skirtingTop <= 1');
  }

  const eyeLine = config['eyeLine'];

  if (!isFraction(eyeLine) || eyeLine <= 0 || eyeLine >= 1) {
    error('eyeLine must be in (0, 1)');
  }

  if (!isValidShareSize(config['fill'])) {
    error('fill.h and fill.w must be in (0, 1]');
  }

  return errors;
}

// Verifica i parametri comuni delle animazioni della camera.
function validateMotion(
  name: 'walk' | 'zoom',
  config: Record<string, unknown> | null,
): string[] {
  const errors: string[] = [];

  if (!isPositive(config?.['durationMs'])) {
    errors.push(`${name}.durationMs must be positive`);
  }

  if (!isEasingName(config?.['easing'])) {
    errors.push(`${name}.easing is not supported`);
  }

  if (!isNonNegative(config?.['reducedMotionMs'])) {
    errors.push(`${name}.reducedMotionMs must be >= 0`);
  }

  return errors;
}

// Verifica la configurazione del passaggio delle farfalle.
function validateButterflyPassage(value: unknown): string[] {
  const config = asRecord(value);
  const errors: string[] = [];

  const error = (message: string): void => {
    errors.push(`butterflyPassage.${message}`);
  };

  const count = config?.['count'];

  if (!isValidRange(count, 1)) {
    error('count needs 1 <= min <= max');
  } else if (
    !Number.isInteger(count.min) ||
    !Number.isInteger(count.max)
  ) {
    error('count must be integers');
  }

  const size = asRecord(config?.['sizePx']);

  for (const name of WALL_ORIENTATIONS) {
    if (!isPositive(size?.[name])) {
      error(`sizePx.${name} must be positive`);
    }
  }

  if (!isValidRange(config?.['speedPxS'], 1)) {
    error('speedPxS needs 1 <= min <= max');
  }

  const heightShare = config?.['heightShare'];

  if (
    !Array.isArray(heightShare) ||
    heightShare.length !== 2 ||
    !isOrderedFractionPair(heightShare[0], heightShare[1])
  ) {
    error('heightShare must be [lo, hi] in [0, 1]');
  }

  for (const key of [
    'waveAmpPx',
    'keepOutMarginPx',
    'fadeOutMs',
    'fadeInMs',
  ] as const) {
    if (!isNonNegative(config?.[key])) {
      error(`${key} must be >= 0`);
    }
  }

  if (!isPositive(config?.['waveHz'])) {
    error('waveHz must be positive');
  }

  if (!isValidRange(config?.['staggerMs'])) {
    error('staggerMs needs 0 <= min <= max');
  }

  if (!isFraction(config?.['walkFollow'])) {
    error('walkFollow must be in [0, 1]');
  }

  return errors;
}

// Verifica l'intera configurazione della parete bianca.
export function validateWhiteWallConfig(value: unknown): string[] {
  const config = asRecord(value);

  if (!config) {
    return ['config missing'];
  }

  const errors: string[] = [];
  const orientations = asRecord(config['orientations']);

  for (const name of WALL_ORIENTATIONS) {
    errors.push(
      ...validateOrientation(name, orientations?.[name]),
    );
  }

  if (!isPositive(config['eyeHeightCm'])) {
    errors.push('eyeHeightCm must be positive');
  }

  const spacing = asRecord(config['spacing']);

  if (!isNonNegative(spacing?.['marginPx'])) {
    errors.push('spacing.marginPx must be >= 0');
  }

  const input = asRecord(config['input']);

  for (const key of ['swipePx', 'wheelStep'] as const) {
    if (!isPositive(input?.[key])) {
      errors.push(`input.${key} must be positive`);
    }
  }

  const walk = asRecord(config['walk']);

  errors.push(...validateMotion('walk', walk));

  if (
    !isOrderedFractionPair(
      walk?.['crossfadeStart'],
      walk?.['crossfadeEnd'],
    )
  ) {
    errors.push(
      'walk.crossfadeStart < crossfadeEnd, both in [0, 1]',
    );
  }

  const zoom = asRecord(config['zoom']);

  errors.push(...validateMotion('zoom', zoom));

  if (!isNonNegative(zoom?.['uiFadeMs'])) {
    errors.push('zoom.uiFadeMs must be >= 0');
  }

  for (const key of ['minimumOffered', 'maxDpr'] as const) {
    const number = zoom?.[key];

    if (!isFiniteNumber(number) || number < 1) {
      errors.push(`zoom.${key} must be >= 1`);
    }
  }

  if (!isValidShareSize(zoom?.['fitMargin'])) {
    errors.push('zoom.fitMargin.w and h must be in (0, 1]');
  }

  errors.push(...validateAmbientAnimals(config['animals']));

  const geckos = asRecord(config['geckos']);
  const keepOut = asRecord(geckos?.['keepOut']);

  if (!isNonNegative(keepOut?.['marginPx'])) {
    errors.push('geckos.keepOut.marginPx must be >= 0');
  }

  if (!isNonNegative(geckos?.['labelMarginCm'])) {
    errors.push('geckos.labelMarginCm must be >= 0');
  }

  errors.push(
    ...validateButterflyPassage(config['butterflyPassage']),
  );

  return errors;
}