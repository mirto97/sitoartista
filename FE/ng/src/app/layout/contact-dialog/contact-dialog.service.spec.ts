import { describe, expect, it } from 'vitest';
import { ContactDialogService } from './contact-dialog.service';

describe('ContactDialogService', () => {
  it('parte chiuso', () => {
    expect(new ContactDialogService().isOpen()).toBe(false);
  });

  it('apre e chiude', () => {
    const service = new ContactDialogService();
    service.open();
    expect(service.isOpen()).toBe(true);
    service.close();
    expect(service.isOpen()).toBe(false);
  });

  it('riporta il focus sul link che ha aperto il pannello', () => {
    const service = new ContactDialogService();
    const link = document.createElement('a');
    link.href = '/contatti';
    document.body.append(link);
    service.open(link);
    service.close();
    service.restoreFocus();
    expect(document.activeElement).toBe(link);
    link.remove();
  });

  it('non fa nulla se il pannello è stato aperto senza un link', () => {
    const service = new ContactDialogService();
    service.open();
    expect(() => service.restoreFocus()).not.toThrow();
  });
});