import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { IsActiveMatchOptions, NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from '../../../../node_modules/rxjs/dist/types';
import { StringsService } from '../../core/strings/strings.service';
import { ContactDialogTriggerDirective } from '../contact-dialog/contact-dialog-trigger.directive';

interface NavItem {
  readonly path: string;
  /** Chiave in docs/copy-it.md dell'etichetta. */
  readonly labelKey: string;
  /** Apre il pannello contatti invece di navigare. */
  readonly opensContactDialog?: boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { path: '/home', labelKey: 'nav.home' },
  { path: '/i-miei-quadri', labelKey: 'nav.quadri' },
  { path: '/in-vendita', labelKey: 'nav.in_vendita' },
  { path: '/dimmi-il-tuo-quadro', labelKey: 'nav.dimmi' },
  { path: '/contatti', labelKey: 'nav.contatti', opensContactDialog: true },
  { path: '/accedi', labelKey: 'nav.accedi' },
];

@Component({
  selector: 'app-site-nav',
  imports: [RouterLink, RouterLinkActive, ContactDialogTriggerDirective],
  templateUrl: './site-nav.component.html',
  styleUrl: './site-nav.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteNavComponent {
  /** Forza il menu compatto a ogni larghezza, per le scene a schermo intero. */
  readonly forceCollapsed = input(false);

  protected readonly strings = inject(StringsService);
  protected readonly items = NAV_ITEMS;
  // Identifica la pagina indipendentemente da parametri e frammenti.
  protected readonly exactMatch: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    matrixParams: 'ignored',
    fragment: 'ignored',
  };
  protected readonly isOpen = signal(false);

  private readonly router = inject(Router);
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  /** True se la pagina corrente è `path`: serve ai link senza `routerLink`. */
  protected isCurrent(path: string): boolean {
    return this.currentUrl().split(/[?#]/)[0] === path;
  }

  protected toggle(): void {
    this.isOpen.update((open) => !open);
  }

  /** Chiude il menu dopo una navigazione: in una SPA la pagina non si ricarica. */
  protected close(): void {
    this.isOpen.set(false);
  }
}