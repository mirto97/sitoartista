import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { SiteNavComponent } from './site-nav.component';
import { Component } from '@angular/core';

@Component({
  template: '',
})
class TestPageComponent {}

describe('SiteNavComponent', () => {
  async function render() {
    TestBed.configureTestingModule({
      imports: [SiteNavComponent],
      providers: [
        provideRouter([
          { path: 'home', component: TestPageComponent },
          { path: 'in-vendita', component: TestPageComponent },
          { path: 'contatti', component: TestPageComponent },
        ]),
      ],
    });

    const fixture = TestBed.createComponent(SiteNavComponent);

    await fixture.whenStable();

    return {
      fixture,
      root: fixture.nativeElement as HTMLElement,
      router: TestBed.inject(Router),
    };
  }

  it('mostra le sei voci del menu', async () => {
    const { root } = await render();
    expect(root.querySelectorAll('.nav-list a').length).toBe(6);
  });

  it("apre e chiude il menu aggiornando aria-expanded e l'etichetta", async () => {
    const { fixture, root } = await render();
    const toggle = root.querySelector<HTMLButtonElement>('.nav-toggle')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.textContent?.trim()).toBe('Apri il menu');

    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.textContent?.trim()).toBe('Chiudi il menu');
    expect(root.querySelector('.nav-list')?.classList.contains('nav-list--open')).toBe(true);
  });

  it('applica la classe del menu compatto forzato', async () => {
    const { fixture, root } = await render();
    fixture.componentRef.setInput('forceCollapsed', true);
    await fixture.whenStable();
    expect(root.querySelector('.site-nav')?.classList.contains('site-nav--force-collapsed')).toBe(true);
  });

  it.each([
    '/in-vendita',
    '/in-vendita?filter=oil',
    '/in-vendita#artwork',
    '/in-vendita?filter=oil#artwork',
  ])('evidenzia la pagina corrente con URL %s', async (url) => {
    const { fixture, root, router } = await render();

    await router.navigateByUrl(url);
    await fixture.whenStable();

    const active = root.querySelectorAll('a[aria-current="page"]');

    expect(active.length).toBe(1);
    expect(active[0].getAttribute('href')).toBe('/in-vendita');
  });

  it('evidenzia Contatti anche con parametri e frammento', async () => {
    const { fixture, root, router } = await render();

    await router.navigateByUrl('/contatti?ref=home#form');
    await fixture.whenStable();

    const active = root.querySelectorAll('a[aria-current="page"]');

    expect(active.length).toBe(1);
    expect(active[0].getAttribute('href')).toBe('/contatti');
  });

  it('aggiorna la voce attiva dopo una navigazione', async () => {
    const { fixture, root, router } = await render();

    await router.navigateByUrl('/contatti');
    await fixture.whenStable();

    await router.navigateByUrl('/home?ref=contact');
    await fixture.whenStable();

    const active = root.querySelectorAll('a[aria-current="page"]');

    expect(active.length).toBe(1);
    expect(active[0].getAttribute('href')).toBe('/home');
  });
});