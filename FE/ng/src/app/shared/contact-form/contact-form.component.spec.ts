import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of, Subject } from '../../../../node_modules/rxjs/dist/types';
import { describe, expect, it, vi } from 'vitest';
import { ContactApiService, ContactResult, ContactSubmission } from '../../core/api/contact-api.service';
import { ContactFormComponent } from './contact-form.component';

describe('ContactFormComponent', () => {
  async function setup(result: ContactResult = { kind: 'success' }) {
    const submit = vi.fn((_: ContactSubmission): Observable<ContactResult> => of(result));
    TestBed.configureTestingModule({
      imports: [ContactFormComponent],
      providers: [provideRouter([]), { provide: ContactApiService, useValue: { submit } }],
    });
    const fixture = TestBed.createComponent(ContactFormComponent);
    fixture.componentRef.setInput('idPrefix', 'test');
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    const fill = (field: string, value: string) => {
      const control = root.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#test-contact-${field}`)!;
      control.value = value;
      control.dispatchEvent(new Event('input'));
    };
    const submitForm = async () => {
      root.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    const text = (selector: string) => root.querySelector(selector)?.textContent?.trim() ?? null;

    return { fixture, root, submit, fill, submitForm, text };
  }

  function fillValid(fill: (field: string, value: string) => void): void {
    fill('name', 'Mario');
    fill('email', 'mario@example.com');
    fill('message', 'Ciao!');
  }

  it('usa il prefisso per gli id e collega i campi alle etichette', async () => {
    const { root } = await setup();
    expect(root.querySelector('label[for="test-contact-name"]')).not.toBeNull();
    expect(root.querySelector('#test-contact-name-error')).not.toBeNull();
    expect(root.querySelector('#test-contact-email')?.getAttribute('aria-describedby')).toBe(
      'test-contact-email-error',
    );
  });

  it('mostra gli errori dei campi vuoti senza chiamare il servizio', async () => {
    const { submit, submitForm, text } = await setup();
    await submitForm();
    expect(text('#test-contact-name-error')).toBe('Campo obbligatorio');
    expect(text('#test-contact-email-error')).toBe('Campo obbligatorio');
    expect(text('#test-contact-message-error')).toBe('Campo obbligatorio');
    expect(submit).not.toHaveBeenCalled();
  });

  it("segnala un'email non valida", async () => {
    const { submit, fill, submitForm, text } = await setup();
    fillValid(fill);
    fill('email', 'non-una-email');
    await submitForm();
    expect(text('#test-contact-email-error')).toBe('Inserisci un indirizzo email valido');
    expect(submit).not.toHaveBeenCalled();
  });

  it('invia i dati, compresi pagina, istante di apertura e campo trappola, e mostra il ringraziamento', async () => {
    const before = Date.now();
    const { root, submit, fill, submitForm, text } = await setup();
    fillValid(fill);
    await submitForm();

    expect(submit).toHaveBeenCalledTimes(1);
    const sent = submit.mock.calls[0][0];
    expect(sent).toMatchObject({ name: 'Mario', email: 'mario@example.com', message: 'Ciao!', page: '/', website: '' });
    expect(sent.startedAt).toBeGreaterThanOrEqual(before);
    expect(root.querySelector('form')).toBeNull();
    expect(text('.contact-form__success')).toBe('Grazie! Ho ricevuto il tuo messaggio e ti risponderò presto.');
  });

  it('mostra gli errori di campo restituiti dal back-end', async () => {
    const { fill, submitForm, text } = await setup({ kind: 'invalid', errors: { email: 'email_invalid' } });
    fillValid(fill);
    await submitForm();
    expect(text('#test-contact-email-error')).toBe('Inserisci un indirizzo email valido');
  });

  it('mostra il messaggio del limite di invii e riabilita il pulsante', async () => {
    const { root, fill, submitForm, text } = await setup({ kind: 'rate_limited' });
    fillValid(fill);
    await submitForm();
    expect(text('.contact-form__status')).toBe('Hai inviato troppi messaggi. Riprova più tardi.');
    expect(root.querySelector('.contact-form__status')?.getAttribute('data-tone')).toBe('error');
    expect(root.querySelector<HTMLButtonElement>('.contact-form__submit')?.disabled).toBe(false);
  });

  it("mostra il messaggio d'errore generico", async () => {
    const { fill, submitForm, text } = await setup({ kind: 'error' });
    fillValid(fill);
    await submitForm();
    expect(text('.contact-form__status')).toBe('Qualcosa non ha funzionato. Riprova tra qualche minuto.');
  });

  it('nasconde il campo trappola a chi usa lo screen reader', async () => {
    const { root } = await setup();
    expect(root.querySelector('.contact-form__honeypot')?.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelector('#test-contact-website')?.getAttribute('tabindex')).toBe('-1');
  });

  it('torna al form vuoto con reset(), anche dopo un invio riuscito', async () => {
    const { fixture, root, fill, submitForm } = await setup();
    fillValid(fill);
    await submitForm();
    expect(root.querySelector('form')).toBeNull();

    fixture.componentInstance.reset();
    await fixture.whenStable();
    expect(root.querySelector('form')).not.toBeNull();
    expect(root.querySelector<HTMLInputElement>('#test-contact-name')!.value).toBe('');
    expect(root.querySelector('.contact-form__success')).toBeNull();
  });

  it('mantiene lo stato del form durante un invio e impedisce invii multipli', async () => {
    const { fixture, root, submit, fill, submitForm, text } = await setup();
    const response = new Subject<ContactResult>();

    submit.mockReturnValue(response.asObservable());

    fillValid(fill);
    await submitForm();

    fixture.componentInstance.reset();
    await fixture.whenStable();

    expect(
        root.querySelector<HTMLInputElement>('#test-contact-name')!.value,
    ).toBe('Mario');

    expect(
        root.querySelector<HTMLButtonElement>('.contact-form__submit')!.disabled,
    ).toBe(true);

    await submitForm();

    expect(submit).toHaveBeenCalledTimes(1);

    response.next({ kind: 'success' });
    response.complete();

    await Promise.resolve();
    await fixture.whenStable();

    expect(text('.contact-form__success')).toBe(
        'Grazie! Ho ricevuto il tuo messaggio e ti risponderò presto.',
    );

    fixture.componentInstance.reset();
    await fixture.whenStable();

    expect(
        root.querySelector<HTMLInputElement>('#test-contact-name')!.value,
    ).toBe('');

    expect(root.querySelector('.contact-form__success')).toBeNull();
    });

    it('mantiene i dati e consente un nuovo invio dopo una richiesta fallita', async () => {
    const { fixture, root, submit, fill, submitForm, text } = await setup();
    const response = new Subject<ContactResult>();

    submit.mockReturnValue(response.asObservable());

    fillValid(fill);
    await submitForm();

    fixture.componentInstance.reset();

    response.next({ kind: 'error' });
    response.complete();

    await Promise.resolve();
    await fixture.whenStable();

    expect(
        root.querySelector<HTMLInputElement>('#test-contact-name')!.value,
    ).toBe('Mario');

    expect(
        root.querySelector<HTMLButtonElement>('.contact-form__submit')!.disabled,
    ).toBe(false);

    expect(text('.contact-form__status')).toBe(
        'Qualcosa non ha funzionato. Riprova tra qualche minuto.',
    );

    submit.mockReturnValue(of({ kind: 'success' }));

    await submitForm();

    expect(submit).toHaveBeenCalledTimes(2);
    expect(root.querySelector('.contact-form__success')).not.toBeNull();
  });

  it('mostra un errore generico se il Worker rifiuta il campo page', async () => {
    const { fill, submitForm, text } = await setup({
      kind: 'invalid',
      errors: { page: 'too_long' },
    });

    fillValid(fill);
    await submitForm();

    expect(text('.contact-form__status')).toBe(
      'Qualcosa non ha funzionato. Riprova tra qualche minuto.',
    );
  });
});