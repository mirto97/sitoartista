import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from '../../../../node_modules/rxjs/dist/types';
import { ContactFieldErrors } from '../../lib/contact-validation';

const ENDPOINT = '/api/contact';

export interface ContactSubmission {
  readonly name: string;
  readonly email: string;
  readonly message: string;
  readonly page: string;
  /** Istante (ms) in cui il form è stato mostrato: il back-end scarta gli invii troppo rapidi. */
  readonly startedAt: number;
  /** Campo trappola per i bot: un visitatore reale lo lascia vuoto. */
  readonly website: string;
}

export type ContactResult =
  | { readonly kind: 'success' }
  | { readonly kind: 'invalid'; readonly errors: ContactFieldErrors }
  | { readonly kind: 'rate_limited' }
  | { readonly kind: 'error' };

@Injectable({ providedIn: 'root' })
export class ContactApiService {
  private readonly http = inject(HttpClient);

  /** Invia il messaggio. L'esito è sempre un valore: l'Observable non emette mai errori. */
  submit(submission: ContactSubmission): Observable<ContactResult> {
    const { startedAt, ...fields } = submission;
    const body = { ...fields, started_at: startedAt };

    return this.http.post(ENDPOINT, body, { observe: 'response' }).pipe(
      map((response): ContactResult => (response.status === 201 ? { kind: 'success' } : { kind: 'error' })),
      catchError((error: unknown) => of(toFailure(error))),
    );
  }
}

function toFailure(error: unknown): ContactResult {
  if (!(error instanceof HttpErrorResponse)) {
    return { kind: 'error' };
  }
  if (error.status === 429) {
    return { kind: 'rate_limited' };
  }
  if (error.status === 400) {
    const errors = readFieldErrors(error.error);
    if (errors) {
      return { kind: 'invalid', errors };
    }
  }
  return { kind: 'error' };
}

/** Verifica i campi e i codici di errore restituiti dal Worker. */
function readFieldErrors(body: unknown): ContactFieldErrors | null {
  if (
    typeof body !== 'object' ||
    body === null ||
    !('errors' in body) ||
    typeof body.errors !== 'object' ||
    body.errors === null ||
    Array.isArray(body.errors)
  ) {
    return null;
  }

  const errors: ContactFieldErrors = {};

  for (const [field, code] of Object.entries(body.errors)) {
    switch (field) {
      case 'name':
      case 'message':
        if (code !== 'required' && code !== 'too_long') {
          return null;
        }
        errors[field] = code;
        break;

      case 'email':
        if (
          code !== 'required' &&
          code !== 'too_long' &&
          code !== 'email_invalid'
        ) {
          return null;
        }
        errors.email = code;
        break;

      case 'page':
        if (code !== 'too_long') {
          return null;
        }
        errors.page = code;
        break;

      default:
        return null;
    }
  }

  return Object.keys(errors).length > 0 ? errors : null;
}