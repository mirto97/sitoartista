import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { ContactPageComponent } from './contact-page.component';

describe('ContactPageComponent', () => {
  it('mostra il titolo e il form con il prefisso di id della pagina', async () => {
    TestBed.configureTestingModule({
      imports: [ContactPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ContactPageComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent).toBe('Scrivimi');
    expect(root.querySelector('#page-contact-name')).not.toBeNull();
  });
});