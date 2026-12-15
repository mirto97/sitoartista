import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ContactDialogTriggerDirective } from './contact-dialog-trigger.directive';
import { ContactDialogService } from './contact-dialog.service';

@Component({
  imports: [ContactDialogTriggerDirective],
  template: `<a href="/contatti" appContactDialogTrigger>Contatti</a>`,
})
class HostComponent {}

describe('ContactDialogTriggerDirective', () => {
  it('apre il pannello senza navigare e ricorda il link', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const link = (fixture.nativeElement as HTMLElement).querySelector('a')!;
    const service = TestBed.inject(ContactDialogService);

    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(service.isOpen()).toBe(true);
    service.restoreFocus();
    expect(document.activeElement).toBe(link);
  });
    it.each<MouseEventInit>([
    { ctrlKey: true },
    { metaKey: true },
    { shiftKey: true },
    { altKey: true },
    { button: 1 },
    { button: 2 },
  ])('mantiene il comportamento nativo del clic: %j', async (options) => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const link = root.querySelector('a')!;
    const service = TestBed.inject(ContactDialogService);

    let preventedByDirective: boolean | undefined;

    // Evita la navigazione effettiva durante il test.
    root.addEventListener(
      'click',
      (event) => {
        preventedByDirective = event.defaultPrevented;
        event.preventDefault();
      },
      { once: true },
    );

    link.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        ...options,
      }),
    );

    expect(preventedByDirective).toBe(false);
    expect(service.isOpen()).toBe(false);
  });

  it('rispetta un evento già annullato', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();

    const link = (fixture.nativeElement as HTMLElement).querySelector('a')!;
    const service = TestBed.inject(ContactDialogService);

    const event = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
    });

    event.preventDefault();
    link.dispatchEvent(event);

    expect(service.isOpen()).toBe(false);
  });
});