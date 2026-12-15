export interface NumericRange {
  readonly min: number;
  readonly max: number;
}

export function asRecord(
  value: unknown,
): Record<string, unknown> | null {
  return typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function isFraction(value: unknown): value is number {
  return isFiniteNumber(value) && value >= 0 && value <= 1;
}

// Verifica gli estremi e il limite inferiore di un intervallo.
export function isValidRange(
  value: unknown,
  lowerBound = 0,
): value is NumericRange {
  const range = asRecord(value);

  if (!range) {
    return false;
  }

  const { min, max } = range;

  return (
    isFiniteNumber(min) &&
    isFiniteNumber(max) &&
    min >= lowerBound &&
    min <= max
  );
}