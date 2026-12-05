import { describe, expect, it } from 'vitest';
import { pickErrors, validateContact } from './contact-validation';

const VALID = { name: 'Mario', email: 'mario@example.com', message: 'Ciao!', page: '/contatti' };

describe('validateContact', () => {
  it('accetta un invio corretto e ripulisce gli spazi', () => {
    const result = validateContact({ ...VALID, name: '  Mario  ' });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({
      name: undefined,
      email: undefined,
      message: undefined,
      page: undefined,
    });
    expect(result.values.name).toBe('Mario');
  });

  it('considera la pagina facoltativa e la porta a null se vuota', () => {
    const result = validateContact({ ...VALID, page: '  ' });
    expect(result.valid).toBe(true);
    expect(result.values.page).toBeNull();
  });

  it('rifiuta un nome vuoto come required', () => {
    const result = validateContact({ ...VALID, name: '' });
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBe('required');
  });

  it('rifiuta un nome oltre 100 caratteri e accetta quello da 100', () => {
    expect(validateContact({ ...VALID, name: 'x'.repeat(101) }).errors.name).toBe('too_long');
    expect(validateContact({ ...VALID, name: 'x'.repeat(100) }).errors.name).toBeUndefined();
  });

  it("rifiuta un'email vuota come required", () => {
    expect(validateContact({ ...VALID, email: '' }).errors.email).toBe('required');
  });

  it('rifiuta le email malformate', () => {
    for (const bad of ['not-an-email', 'missing-at.example.com', 'two@@example.com', 'no-domain@', '@no-local.com']) {
      expect(validateContact({ ...VALID, email: bad }).errors.email, `"${bad}" dovrebbe essere non valida`).toBe(
        'email_invalid',
      );
    }
  });

  it("segnala un'email oltre 254 caratteri come too_long, prima del controllo di formato", () => {
    const longEmail = `${'x'.repeat(250)}@a.co`;
    expect(validateContact({ ...VALID, email: longEmail }).errors.email).toBe('too_long');
  });

  it('rifiuta un messaggio vuoto e uno oltre 4000 caratteri, accetta quello da 4000', () => {
    expect(validateContact({ ...VALID, message: '' }).errors.message).toBe('required');
    expect(validateContact({ ...VALID, message: 'x'.repeat(4001) }).errors.message).toBe('too_long');
    expect(validateContact({ ...VALID, message: 'x'.repeat(4000) }).errors.message).toBeUndefined();
  });

  it('rifiuta una pagina oltre 200 caratteri', () => {
    expect(validateContact({ ...VALID, page: `/${'x'.repeat(200)}` }).errors.page).toBe('too_long');
  });

  it('tratta i campi mancanti come vuoti, senza lanciare errori', () => {
    const result = validateContact({});
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBe('required');
    expect(result.errors.email).toBe('required');
    expect(result.errors.message).toBe('required');
    expect(result.errors.page).toBeUndefined();
  });
});

describe('pickErrors', () => {
  it('tiene solo i campi con un errore', () => {
    const { errors } = validateContact({ ...VALID, name: '', email: 'x' });
    expect(pickErrors(errors)).toEqual({ name: 'required', email: 'email_invalid' });
  });
});