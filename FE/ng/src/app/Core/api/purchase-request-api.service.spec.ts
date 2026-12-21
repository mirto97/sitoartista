import { provideHttpClient } from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from '../../../../node_modules/rxjs/dist/types';
import { describe, expect, it } from 'vitest';

import {
  PurchaseRequestApiService,
  PurchaseRequestResult,
  PurchaseRequestSubmission,
} from './purchase-request-api.service';

const SUBMISSION: PurchaseRequestSubmission = {
  name: 'Mario',
  email: 'mario@example.com',
  message: null,
  artworks: ['everest', 'maiko'],
  page: '/in-vendita',
  startedAt: 1_700_000_000_000,
  website: '',
};

function setup() {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
    ],
  });

  return {
    service: TestBed.inject(PurchaseRequestApiService),
    http: TestBed.inject(HttpTestingController),
  };
}

async function submitAndReply(
  reply: (
    request: ReturnType<HttpTestingController['expectOne']>,
  ) => void,
): Promise<PurchaseRequestResult> {
  const { service, http } = setup();

  const result = firstValueFrom(
    service.submit(SUBMISSION),
  );

  reply(http.expectOne('/api/richiesta'));

  http.verify();

  return result;
}

describe('PurchaseRequestApiService', () => {
  it('invia il payload previsto dal Worker senza prezzi', async () => {
    const { service, http } = setup();

    const result = firstValueFrom(
      service.submit(SUBMISSION),
    );

    const request = http.expectOne('/api/richiesta');

    expect(request.request.method).toBe('POST');

    expect(request.request.body).toEqual({
      name: 'Mario',
      email: 'mario@example.com',
      message: null,
      quadri: ['everest', 'maiko'],
      page: '/in-vendita',
      started_at: 1_700_000_000_000,
      website: '',
    });

    request.flush(
      { ok: true },
      { status: 201, statusText: 'Created' },
    );

    expect(await result).toEqual({ kind: 'success' });

    http.verify();
  });

  it('considera successo soltanto lo stato 201', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        { ok: true },
        { status: 200, statusText: 'OK' },
      ),
    );

    expect(result).toEqual({ kind: 'error' });
  });

  it('gestisce gli errori di validazione', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        {
          ok: false,
          errors: {
            email: 'email_invalid',
            quadri: 'too_many',
          },
        },
        { status: 400, statusText: 'Bad Request' },
      ),
    );

    expect(result).toEqual({
      kind: 'invalid',
      errors: {
        email: 'email_invalid',
        artworks: 'too_many',
      },
    });
  });

  it('gestisce una risposta 400 senza errori di campo', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        { ok: false, error: 'malformed_body' },
        { status: 400, statusText: 'Bad Request' },
      ),
    );

    expect(result).toEqual({ kind: 'error' });
  });

  it('gestisce i quadri non più disponibili', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        {
          ok: false,
          error: 'non_disponibili',
          slugs: ['everest'],
        },
        { status: 409, statusText: 'Conflict' },
      ),
    );

    expect(result).toEqual({
      kind: 'unavailable',
      slugs: ['everest'],
    });
  });

  it('gestisce una risposta 409 senza slug', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        { ok: false },
        { status: 409, statusText: 'Conflict' },
      ),
    );

    expect(result).toEqual({ kind: 'error' });
  });

  it('riconosce il limite di invii', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        { ok: false, error: 'rate_limited' },
        { status: 429, statusText: 'Too Many Requests' },
      ),
    );

    expect(result).toEqual({ kind: 'rate_limited' });
  });

  it('gestisce gli errori del server', async () => {
    const result = await submitAndReply((request) =>
      request.flush(
        { ok: false, error: 'upstream_error' },
        { status: 502, statusText: 'Bad Gateway' },
      ),
    );

    expect(result).toEqual({ kind: 'error' });
  });

  it('gestisce gli errori di rete', async () => {
    const result = await submitAndReply((request) =>
      request.error(new ProgressEvent('error')),
    );

    expect(result).toEqual({ kind: 'error' });
  });
});