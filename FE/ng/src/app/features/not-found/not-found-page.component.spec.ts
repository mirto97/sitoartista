import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { NotFoundPageComponent } from './not-found-page.component';

describe('NotFoundPageComponent', () => {
  it("mostra il titolo e il link di ritorno all'ingresso", async () => {
    TestBed.configureTestingModule({ imports: [NotFoundPageComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(NotFoundPageComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent).toBe('Pagina non trovata');
    expect(root.querySelector('a')?.getAttribute('href')).toBe('/ingresso');
  });
});