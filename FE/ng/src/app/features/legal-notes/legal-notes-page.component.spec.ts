import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { LegalNotesPageComponent } from './legal-notes-page.component';

describe('LegalNotesPageComponent', () => {
  async function render(): Promise<HTMLElement> {
    TestBed.configureTestingModule({ imports: [LegalNotesPageComponent] });
    const fixture = TestBed.createComponent(LegalNotesPageComponent);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('mostra il titolo e le due sezioni dei crediti', async () => {
    const root = await render();
    expect(root.querySelector('h1')?.textContent).toBe('Note legali');
    expect(root.querySelectorAll('h2').length).toBe(2);
  });

  it('collega il testo della licenza di libheif-js servito dal sito', async () => {
    const root = await render();
    expect(root.querySelector('a[href="/vendor/libheif/LICENSE-libheif-js.txt"]')).not.toBeNull();
  });

  it('apre i link esterni in una nuova scheda con rel="noopener"', async () => {
    const root = await render();
    const external = root.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]');
    expect(external.length).toBe(5);
    external.forEach((link) => expect(link.rel).toContain('noopener'));
  });
});