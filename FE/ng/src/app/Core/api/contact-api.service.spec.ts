import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from '../../../../node_modules/rxjs/dist/types';
import { describe, expect, it } from 'vitest';
import { ContactApiService, ContactResult, ContactSubmission } from './contact-api.service';

const SUBMISSION: ContactSubmission = {
  name: 'Mario',
  email: 'mario@example.com',
  message: 'Ciao!',
  page: '/contatti',
  startedAt: 1_700_000_000_000,
  website: '',
};

describe('ContactApiService', () => {
  function setup(): { service: ContactApiService; http: HttpTestingController } {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    return { service: TestBed.inject(ContactApiService), http: TestBed.inject(HttpTestingController) };
  }

  async function submitAndReply(
    reply: (request: ReturnType<HttpTestingController['expectOne']>) => void,
  ): Promise<ContactResult> {
    const { service, http } = setup();
    const result = firstValueFrom(service.submit(SUBMISSION));
    reply(http.expectOne('/api/contact'));
    http.verify();
    return result;
  }

  it('invia i campi con i nomi attesi dal back-end, started_at compreso', async () => {
    const { service, http } = setup();
    const result = firstValueFrom(service.submit(SUBMISSION));
    const request = http.expectOne('/api/contact');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      name: 'Mario',
      email: 'mario@example.com',
      message: 'Ciao!',
      page: '/contatti',
      website: '',
      started_at: 1_700_000_000_000,
    });
    request.flush({ ok: true }, { status: 201, statusText: 'Created' });
    expect(await result).toEqual({ kind: 'success' });
  });

  it('considera successo solo lo stato 201', async () => {
    const result = await submitAndReply((request) => request.flush({ ok: true }, { status: 200, statusText: 'OK' }));
    expect(result).toEqual({ kind: 'error' });
  });

  it('restituisce gli errori di campo di una risposta 400', async () => {
    const result = await submitAndReply((request) =>
      request.flush({ ok: false, errors: { email: 'email_invalid' } }, { status: 400, statusText: 'Bad Request' }),
    );
    expect(result).toEqual({ kind: 'invalid', errors: { email: 'email_invalid' } });
  });

  it('tratta una 400 senza errori di campo come errore generico', async () => {
    const result = await submitAndReply((request) =>
      request.flush('Malformed body', { status: 400, statusText: 'Bad Request' }),
    );
    expect(result).toEqual({ kind: 'error' });
  });

  it('riconosce il limite di invii con lo stato 429', async () => {
    const result = await submitAndReply((request) =>
      request.flush({ ok: false, error: 'rate_limited' }, { status: 429, statusText: 'Too Many Requests' }),
    );
    expect(result).toEqual({ kind: 'rate_limited' });
  });

  it('restituisce errore generico per un errore del server', async () => {
    const result = await submitAndReply((request) =>
      request.flush({ ok: false, error: 'upstream_error' }, { status: 502, statusText: 'Bad Gateway' }),
    );
    expect(result).toEqual({ kind: 'error' });
  });

  it('restituisce errore generico se la rete non risponde', async () => {
    const result = await submitAndReply((request) => request.error(new ProgressEvent('error')));
    expect(result).toEqual({ kind: 'error' });
  });

  it.each([
    null,
    {},
    { errors: null },
    { errors: [] },
    { errors: {} },
    { errors: 'required' },
    { errors: { unknown: 'required' } },
    { errors: { name: 'unknown' } },
    { errors: { name: 'email_invalid' } },
    { errors: { email: 123 } },
    { errors: { message: null } },
    { errors: { page: 'required' } },
    { errors: { email: 'email_invalid', name: 'unknown' } },
  ])('rifiuta una risposta di errore non valida: %j', async (body) => {
    const result = await submitAndReply((request) =>
      request.flush(body, {
        status: 400,
        statusText: 'Bad Request',
      }),
    );

    expect(result).toEqual({ kind: 'error' });
  });

  it('accetta più errori di campo validi nella stessa risposta', async () => {
    const errors = {
      name: 'required',
      email: 'email_invalid',
      message: 'too_long',
      page: 'too_long',
    };

    const result = await submitAndReply((request) =>
      request.flush(
        { ok: false, errors },
        { status: 400, statusText: 'Bad Request' },
      ),
    );

    expect(result).toEqual({ kind: 'invalid', errors });
  });
});