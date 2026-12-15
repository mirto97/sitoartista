import { inject } from '@angular/core';
import { ResolveFn, Routes } from '@angular/router';
import { StringsService } from './core/strings/strings.service';
import { NotFoundPageComponent } from './features/not-found/not-found-page.component';
import { StubPageComponent } from './features/stub/stub-page.component';

/** Titolo di una pagina: il testo della chiave in docs/copy-it.md. */
const titleFrom =
  (key: string): ResolveFn<string> =>
  () =>
    inject(StringsService).t(key);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: StubPageComponent, title: titleFrom('home.entra') },
  { path: 'ingresso', component: StubPageComponent, title: titleFrom('ingresso.titolo') },
  { path: 'i-miei-quadri', component: StubPageComponent, title: titleFrom('corridoio.titolo') },
  {
    path: 'in-vendita',
    loadComponent: () =>
      import('./features/for-sale/for-sale-page.component').then(
        (module) => module.ForSalePageComponent,
      ),
    title: titleFrom('vendita.titolo'),
    data: {
      layout: {
        fullBleed: true,
      },
    },
  },
  { path: 'dimmi-il-tuo-quadro', component: StubPageComponent, title: titleFrom('dimmi.titolo') },
  {
    path: 'contatti',
    loadComponent: () =>
      import('./features/contact/contact-page.component').then((module) => module.ContactPageComponent),
    title: titleFrom('contact.title'),
  },
  {
    path: 'note-legali',
    loadComponent: () =>
      import('./features/legal-notes/legal-notes-page.component').then(
        (module) => module.LegalNotesPageComponent,
      ),
    title: titleFrom('note.titolo'),
  },
  { path: 'accedi', component: StubPageComponent, title: titleFrom('stub.title') },
  { path: '**', component: NotFoundPageComponent, title: titleFrom('404.title') },
];