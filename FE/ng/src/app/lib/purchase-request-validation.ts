import {
  ContactErrorCode,
  LIMITS,
  validateContact,
} from './contact-validation';

export const MAX_ARTWORKS = 20;
export const SLUG_PATTERN = /^[a-z0-9-]{1,120}$/;

export type PurchaseRequestField =
  | 'name'
  | 'email'
  | 'message'
  | 'artworks'
  | 'page';

export type PurchaseRequestErrorCode =
  | ContactErrorCode
  | 'invalid'
  | 'too_many';

export type PurchaseRequestErrors = Readonly<
  Record<PurchaseRequestField, PurchaseRequestErrorCode | undefined>
>;

export type PurchaseRequestFieldErrors = Partial<
  Record<PurchaseRequestField, PurchaseRequestErrorCode>
>;

export interface PurchaseRequestValues {
  readonly name: string;
  readonly email: string;
  readonly message: string | null;
  readonly artworks: readonly string[];
  readonly page: string | null;
}

export interface PurchaseRequestValidation {
  readonly valid: boolean;
  readonly errors: PurchaseRequestErrors;
  readonly values: PurchaseRequestValues;
}

// Mantiene le stesse regole di richiesta-validation.mjs del Worker.
export function validatePurchaseRequest(
  input: Readonly<
    Partial<Record<PurchaseRequestField, unknown>>
  > = {},
): PurchaseRequestValidation {
  const contact = validateContact({
    name: input.name,
    email: input.email,
    message: 'x',
    page: input.page,
  });

  // A differenza del form contatti, il messaggio è facoltativo.
  const message =
    typeof input.message === 'string'
      ? input.message.trim()
      : '';

  const artworks: string[] = [];

  let artworksError: PurchaseRequestErrorCode | undefined;

  if (
    !Array.isArray(input.artworks) ||
    input.artworks.length === 0
  ) {
    artworksError = 'required';
  } else if (
    input.artworks.some(
      (slug) =>
        typeof slug !== 'string' ||
        !SLUG_PATTERN.test(slug),
    )
  ) {
    artworksError = 'invalid';
  } else {
    artworks.push(...new Set<string>(input.artworks));

    if (artworks.length > MAX_ARTWORKS) {
      artworksError = 'too_many';
    }
  }

  const errors: PurchaseRequestErrors = {
    name: contact.errors.name,
    email: contact.errors.email,
    message:
      message.length > LIMITS.message.max
        ? 'too_long'
        : undefined,
    artworks: artworksError,
    page: contact.errors.page,
  };

  return {
    valid: Object.values(errors).every(
      (code) => code === undefined,
    ),
    errors,
    values: {
      name: contact.values.name,
      email: contact.values.email,
      message: message.length > 0 ? message : null,
      artworks,
      page: contact.values.page,
    },
  };
}

export function pickPurchaseRequestErrors(
  errors: PurchaseRequestErrors,
): PurchaseRequestFieldErrors {
  return Object.fromEntries(
    Object.entries(errors).filter(
      ([, code]) => code !== undefined,
    ),
  ) as PurchaseRequestFieldErrors;
}