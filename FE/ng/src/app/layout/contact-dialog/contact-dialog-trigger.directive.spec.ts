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
});