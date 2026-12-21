import {
  HttpClient,
  HttpErrorResponse,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from '../../../../node_modules/rxjs/dist/types';

import {
  PurchaseRequestFieldErrors,
  PurchaseRequestValues,
} from '../../lib/purchase-request-validation';

const ENDPOINT = '/api/richiesta';

export interface PurchaseRequestSubmission
  extends PurchaseRequestValues {
  readonly startedAt: number;
  readonly website: string;
}

export type PurchaseRequestResult =
  | { readonly kind: 'success' }
  | {
      readonly kind: 'invalid';
      readonly errors: PurchaseRequestFieldErrors;
    }
  | {
      readonly kind: 'unavailable';
      readonly slugs: readonly string[];
    }
  | { readonly kind: 'rate_limited' }
  | { readonly kind: 'error' };

@Injectable({
  providedIn: 'root',
})
export class PurchaseRequestApiService {
  private readonly http = inject(HttpClient);

  submit(
    submission: PurchaseRequestSubmission,
  ): Observable<PurchaseRequestResult> {
    // I nomi italiani del payload fanno parte del contratto del Worker.
    const { artworks, startedAt, ...fields } = submission;

    const body = {
      ...fields,
      quadri: artworks,
      started_at: startedAt,
    };

    return this.http
      .post(ENDPOINT, body, { observe: 'response' })
      .pipe(
        map(
          (response): PurchaseRequestResult =>
            response.status === 201
              ? { kind: 'success' }
              : { kind: 'error' },
        ),
        catchError((error: unknown) =>
          of(toFailure(error)),
        ),
      );
  }
}

function toFailure(error: unknown): PurchaseRequestResult {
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

  if (error.status === 409) {
    const slugs = readUnavailableSlugs(error.error);

    if (slugs.length > 0) {
      return { kind: 'unavailable', slugs };
    }
  }

  return { kind: 'error' };
}

function readUnavailableSlugs(body: unknown): string[] {
  if (
    typeof body !== 'object' ||
    body === null ||
    !('slugs' in body) ||
    !Array.isArray(body.slugs)
  ) {
    return [];
  }

  return [
    ...new Set(
      body.slugs.filter(
        (slug): slug is string =>
          typeof slug === 'string',
      ),
    ),
  ];
}

// Traduce gli errori del Worker nei nomi utilizzati dal front-end.
function readFieldErrors(
  body: unknown,
): PurchaseRequestFieldErrors | null {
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

  const errors: PurchaseRequestFieldErrors = {};

  for (const [field, code] of Object.entries(body.errors)) {
    switch (field) {
      case 'name':
        if (code !== 'required' && code !== 'too_long') {
          return null;
        }
        errors.name = code;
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

      case 'message':
      case 'page':
        if (code !== 'too_long') {
          return null;
        }
        errors[field] = code;
        break;

      case 'quadri':
        if (
          code !== 'required' &&
          code !== 'invalid' &&
          code !== 'too_many'
        ) {
          return null;
        }
        errors.artworks = code;
        break;

      default:
        return null;
    }
  }

  return Object.keys(errors).length > 0
    ? errors
    : null;
}