import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { StubPageComponent } from './stub-page.component';

describe('StubPageComponent', () => {
  it('mostra il titolo e il link di ritorno alla home', async () => {
    TestBed.configureTestingModule({ imports: [StubPageComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(StubPageComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent).toBe('In arrivo');
    expect(root.querySelector('a')?.getAttribute('href')).toBe('/home');
  });
});