import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { ContactDialogComponent } from './contact-dialog.component';
import { ContactDialogService } from './contact-dialog.service';

describe('ContactDialogComponent', () => {
  // jsdom non implementa i metodi del <dialog>: li simula con il solo attributo `open`
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  });

  async function render() {
    TestBed.configureTestingModule({
      imports: [ContactDialogComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ContactDialogComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      root,
      service: TestBed.inject(ContactDialogService),
      dialog: root.querySelector('dialog')!,
    };
  }

  it('è chiuso finché non viene aperto', async () => {
    const { dialog } = await render();
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('si apre dal servizio e mostra il form con gli id del pannello', async () => {
    const { fixture, root, service, dialog } = await render();
    service.open();
    await fixture.whenStable();
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(root.querySelector('#dialog-contact-name')).not.toBeNull();
    expect(root.querySelector('h2')?.textContent).toBe('Scrivimi');
  });

  it('si chiude con il pulsante e riporta il focus sul link', async () => {
    const { fixture, root, service, dialog } = await render();
    const link = document.createElement('a');
    link.href = '/contatti';
    document.body.append(link);

    service.open(link);
    await fixture.whenStable();
    root.querySelector<HTMLButtonElement>('.contact-dialog__close')!.click();
    await fixture.whenStable();

    expect(dialog.hasAttribute('open')).toBe(false);
    expect(service.isOpen()).toBe(false);
    expect(document.activeElement).toBe(link);
    link.remove();
  });

  it('si chiude con un clic sullo sfondo ma non con un clic dentro il pannello', async () => {
    const { fixture, root, service, dialog } = await render();
    service.open();
    await fixture.whenStable();

    root.querySelector<HTMLElement>('.contact-dialog__panel')!.click();
    await fixture.whenStable();
    expect(dialog.hasAttribute('open')).toBe(true);

    dialog.click();
    await fixture.whenStable();
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('riporta il form allo stato iniziale a ogni apertura', async () => {
    const { fixture, root, service } = await render();
    const name = root.querySelector<HTMLInputElement>('#dialog-contact-name')!;

    service.open();
    await fixture.whenStable();
    name.value = 'Mario';
    name.dispatchEvent(new Event('input'));
    root.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(root.querySelector('#dialog-contact-email-error')?.textContent).toBe('Campo obbligatorio');

    service.close();
    await fixture.whenStable();
    service.open();
    await fixture.whenStable();
    expect(name.value).toBe('');
    expect(root.querySelector('#dialog-contact-email-error')?.textContent).toBe('');
  });

  it('lascia lo stato chiuso quando il componente viene distrutto', async () => {
    const { fixture, service } = await render();
    service.open();
    await fixture.whenStable();
    fixture.destroy();
    expect(service.isOpen()).toBe(false);
  });
});