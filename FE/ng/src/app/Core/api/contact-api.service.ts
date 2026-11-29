import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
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

/** Estrae `errors` dal corpo di una risposta 400, se presente. */
function readFieldErrors(body: unknown): ContactFieldErrors | null {
  if (typeof body !== 'object' || body === null || !('errors' in body)) {
    return null;
  }
  const { errors } = body;
  return typeof errors === 'object' && errors !== null ? (errors as ContactFieldErrors) : null;
}