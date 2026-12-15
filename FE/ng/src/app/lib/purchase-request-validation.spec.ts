import { describe, expect, it } from 'vitest';

import {
  MAX_ARTWORKS,
  pickPurchaseRequestErrors,
  validatePurchaseRequest,
} from './purchase-request-validation';

const VALID = {
  name: 'Mario',
  email: 'mario@example.com',
  message: 'Ciao!',
  artworks: ['everest'],
  page: '/in-vendita',
};

describe('validatePurchaseRequest', () => {
  it('accetta una richiesta valida', () => {
    const result = validatePurchaseRequest(VALID);

    expect(result.valid).toBe(true);
    expect(result.values).toEqual(VALID);
  });

  it('rimuove gli spazi superflui', () => {
    const result = validatePurchaseRequest({
      ...VALID,
      name: ' Mario ',
      email: ' mario@example.com ',
      message: ' Ciao! ',
    });

    expect(result.values).toEqual(VALID);
  });

  it('accetta un messaggio vuoto', () => {
    const result = validatePurchaseRequest({
      ...VALID,
      message: '   ',
    });

    expect(result.valid).toBe(true);
    expect(result.values.message).toBeNull();
  });

  it('accetta un messaggio assente', () => {
    const result = validatePurchaseRequest({
      ...VALID,
      message: undefined,
    });

    expect(result.valid).toBe(true);
    expect(result.values.message).toBeNull();
  });

  it('rispetta il limite di 4000 caratteri', () => {
    expect(
      validatePurchaseRequest({
        ...VALID,
        message: 'x'.repeat(4000),
      }).valid,
    ).toBe(true);

    expect(
      validatePurchaseRequest({
        ...VALID,
        message: 'x'.repeat(4001),
      }).errors.message,
    ).toBe('too_long');
  });

  it('riutilizza le regole del nome', () => {
    expect(
      validatePurchaseRequest({
        ...VALID,
        name: '',
      }).errors.name,
    ).toBe('required');

    expect(
      validatePurchaseRequest({
        ...VALID,
        name: 'x'.repeat(101),
      }).errors.name,
    ).toBe('too_long');
  });

  it('riutilizza le regole della email', () => {
    expect(
      validatePurchaseRequest({
        ...VALID,
        email: '',
      }).errors.email,
    ).toBe('required');

    expect(
      validatePurchaseRequest({
        ...VALID,
        email: 'email-non-valida',
      }).errors.email,
    ).toBe('email_invalid');
  });

  it('rispetta il limite di lunghezza della pagina', () => {
    expect(
      validatePurchaseRequest({
        ...VALID,
        page: 'x'.repeat(201),
      }).errors.page,
    ).toBe('too_long');
  });

  it.each([undefined, null, [], 'everest'])(
    'richiede un array non vuoto di quadri: %j',
    (artworks) => {
      expect(
        validatePurchaseRequest({
          ...VALID,
          artworks,
        }).errors.artworks,
      ).toBe('required');
    },
  );

  it('rifiuta slug non validi', () => {
    for (const artworks of [
      [null],
      [123],
      ['Everest'],
      [''],
      ['a b'],
      ['x'.repeat(121)],
    ]) {
      expect(
        validatePurchaseRequest({
          ...VALID,
          artworks,
        }).errors.artworks,
      ).toBe('invalid');
    }
  });

  it('elimina gli slug duplicati', () => {
    const result = validatePurchaseRequest({
      ...VALID,
      artworks: ['a', 'b', 'a'],
    });

    expect(result.valid).toBe(true);
    expect(result.values.artworks).toEqual(['a', 'b']);
  });

  it('accetta fino a 20 quadri distinti', () => {
    const artworks = Array.from(
      { length: MAX_ARTWORKS },
      (_, i) => `quadro-${i}`,
    );

    expect(
      validatePurchaseRequest({
        ...VALID,
        artworks,
      }).valid,
    ).toBe(true);
  });

  it('rifiuta più di 20 quadri distinti', () => {
    const artworks = Array.from(
      { length: MAX_ARTWORKS + 1 },
      (_, i) => `quadro-${i}`,
    );

    expect(
      validatePurchaseRequest({
        ...VALID,
        artworks,
      }).errors.artworks,
    ).toBe('too_many');
  });

  it('gestisce input di tipo errato', () => {
    const result = validatePurchaseRequest({
      name: 123,
      email: null,
      message: {},
      artworks: false,
      page: [],
    });

    expect(result.valid).toBe(false);
  });

  it('restituisce soltanto i campi con errori', () => {
    const result = validatePurchaseRequest({
      ...VALID,
      name: '',
      artworks: [],
    });

    expect(
      pickPurchaseRequestErrors(result.errors),
    ).toEqual({
      name: 'required',
      artworks: 'required',
    });
  });
});