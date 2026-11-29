// Validazione del form contatti. Specchio dei limiti e del pattern email del back-end
// e dei vincoli CHECK della tabella contact_messages: i tre devono restare allineati.
// Restituisce codici d'errore e non testi: la mappatura sulle chiavi di
// docs/copy-it.md spetta a chi mostra l'errore.

export const LIMITS = {
  name: { min: 1, max: 100 },
  email: { min: 1, max: 254 },
  message: { min: 1, max: 4000 },
  page: { max: 200 },
} as const;

export type ContactField = 'name' | 'email' | 'message' | 'page';
export type ContactErrorCode = 'required' | 'too_long' | 'email_invalid';

export type ContactErrors = Readonly<Record<ContactField, ContactErrorCode | undefined>>;
/** Solo i campi con un errore, come li restituisce il back-end. */
export type ContactFieldErrors = Partial<Record<ContactField, ContactErrorCode>>;

export interface ContactValues {
  readonly name: string;
  readonly email: string;
  readonly message: string;
  readonly page: string | null;
}

export interface ContactValidation {
  readonly valid: boolean;
  readonly errors: ContactErrors;
  readonly values: ContactValues;
}

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/i;

function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** Valida un campo obbligatorio rispetto a `{min, max}`; `undefined` se è valido. */
function validateRequired(
  value: string,
  { min, max }: { readonly min: number; readonly max: number },
): ContactErrorCode | undefined {
  if (value.length < min) return 'required';
  if (value.length > max) return 'too_long';
  return undefined;
}

export function validateContact(
  input: Readonly<Partial<Record<ContactField, unknown>>> = {},
): ContactValidation {
  const name = trimmed(input.name);
  const email = trimmed(input.email);
  const message = trimmed(input.message);
  const page = trimmed(input.page);

  let emailError = validateRequired(email, LIMITS.email);
  if (!emailError && !EMAIL_PATTERN.test(email)) {
    emailError = 'email_invalid';
  }

  const errors: ContactErrors = {
    name: validateRequired(name, LIMITS.name),
    email: emailError,
    message: validateRequired(message, LIMITS.message),
    page: page.length > LIMITS.page.max ? 'too_long' : undefined,
  };

  return {
    valid: Object.values(errors).every((code) => code === undefined),
    errors,
    values: { name, email, message, page: page.length > 0 ? page : null },
  };
}

/** Toglie i campi senza errore. */
export function pickErrors(errors: ContactErrors): ContactFieldErrors {
  return Object.fromEntries(
    Object.entries(errors).filter(([, code]) => code !== undefined),
  ) as ContactFieldErrors;
}