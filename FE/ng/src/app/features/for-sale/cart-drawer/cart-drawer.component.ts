import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from '../../../../../node_modules/rxjs/dist/types';

import { StringsService } from '../../../core/strings/strings.service';
import { CartService } from '../../../core/artworks/cart.service';
import { PurchaseRequestResult } from '../../../core/api/purchase-request-api.service';
import { Artwork } from '../../../data/artwork.model';
import { LIMITS } from '../../../lib/contact-validation';
import {
  formatPrice,
  metadataLine,
} from '../../../lib/artwork-details';
import { titleFromSlug } from '../../../lib/cart';
import { PurchaseRequestFieldErrors } from '../../../lib/purchase-request-validation';

type FormField = 'name' | 'email' | 'message';

@Component({
  selector: 'app-cart-drawer',
  imports: [ReactiveFormsModule],
  templateUrl: './cart-drawer.component.html',
  styleUrl: './cart-drawer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartDrawerComponent {
  protected readonly strings = inject(StringsService);
  protected readonly cart = inject(CartService);
  protected readonly limits = LIMITS;

  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly fb = inject(FormBuilder).nonNullable;

  private readonly dialog = viewChild.required<
    ElementRef<HTMLDialogElement>
  >('dialog');

  private readonly trigger = viewChild.required<
    ElementRef<HTMLButtonElement>
  >('trigger');

  // La parete comunicherà quando è aperto lo zoom di un quadro.
  readonly zoomOpen = input(false);

  // Elemento a cui restituire il focus se il carrello è vuoto.
  readonly fallbackFocus = input<HTMLElement | null>(null);

  protected readonly opened = signal(false);
  protected readonly sending = signal(false);
  readonly isSending = this.sending.asReadonly();
  protected readonly success = signal(false);
  protected readonly notice = signal('');
  protected readonly errors = signal<PurchaseRequestFieldErrors>({});

  private startedAt = 0;
  private returnFocusTo: HTMLElement | null = null;

  protected readonly form = this.fb.group({
    name: '',
    email: '',
    message: '',
    website: '',
  });

  protected readonly buttonHidden = computed(
    () =>
      this.zoomOpen() ||
      (this.cart.isEmpty() && !this.opened()),
  );

  protected readonly buttonLabel = computed(() => {
    const count = this.cart.count();

    return count === 1
      ? this.strings.t('carrello.apri_uno')
      : this.strings.t('carrello.apri', { n: count });
  });

  open(): void {
    const dialog = this.dialog().nativeElement;

    if (dialog.open) {
      return;
    }

    const activeElement = dialog.ownerDocument.activeElement;

    this.returnFocusTo =
      activeElement instanceof HTMLElement ? activeElement : null;

    // Rimuove i quadri non più disponibili nel catalogo.
    const unavailable = this.cart.removeUnavailable();

    if (!this.sending()) {
      this.success.set(false);
      this.errors.set({});
      this.notice.set('');
      this.startedAt = Date.now();
    }

    if (unavailable.length > 0) {
      this.showUnavailable(unavailable, true);
    }

    dialog.showModal();
    this.opened.set(true);
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  protected onClose(): void {
    this.opened.set(false);

    const previous = this.returnFocusTo;
    this.returnFocusTo = null;

    const trigger = this.trigger().nativeElement;

    const canRestore =
      previous?.isConnected &&
      !previous.hidden &&
      (previous !== trigger || !this.buttonHidden());

    const target = canRestore
      ? previous
      : this.fallbackFocus();

    target?.focus({ preventScroll: true });
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.close();
    }
  }

  protected remove(slug: string): void {
    if (this.sending()) {
      return;
    }

    const index = this.cart.items().findIndex(
      (artwork) => artwork.slug === slug,
    );

    if (!this.cart.remove(slug)) {
      return;
    }

    const remaining = this.cart.items().length;

    this.focusAfterRender(
      remaining === 0
        ? '#cart-empty'
        : `[data-cart-remove="${Math.min(index, remaining - 1)}"]`,
    );
  }

  protected priceText(price: number | null): string {
    return price === null
      ? this.strings.t('carrello.prezzo_su_richiesta')
      : this.strings.t('quadro.prezzo', {
          prezzo: formatPrice(price),
        });
  }

  protected metadata(artwork: Artwork): string {
    return metadataLine(
      artwork,
      this.strings.t('quadro.dimensioni'),
    );
  }

  protected errorText(field: FormField): string {
    const code = this.errors()[field];

    return code ? this.strings.t(`contact.${code}`) : '';
  }

  protected submit(): void {
    if (this.sending() || this.cart.isEmpty() || !this.opened()) {
      return;
    }

    this.errors.set({});
    this.notice.set('');
    this.sending.set(true);

    this.cart
      .submit({
        ...this.form.getRawValue(),
        page: this.router.url.split(/[?#]/)[0],
        startedAt: this.startedAt,
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.sending.set(false)),
      )
      .subscribe((result) => this.handleResult(result));
  }

  private handleResult(result: PurchaseRequestResult): void {
    switch (result.kind) {
      case 'success':
        this.success.set(true);
        this.form.reset();
        this.focusAfterRender('#cart-success');
        break;

      case 'invalid': {
        this.errors.set(result.errors);

        if (result.errors.artworks || result.errors.page) {
          this.notice.set(this.strings.t('contact.error'));
        }

        const fields: FormField[] = ['name', 'email', 'message'];

        const first = fields.find(
          (field) => result.errors[field],
        );

        if (first) {
          this.focusAfterRender(`#cart-${first}`);
        }

        break;
      }

      case 'unavailable':
        this.showUnavailable(result.slugs);

        if (this.cart.isEmpty()) {
          this.focusAfterRender('#cart-empty');
        }

        break;

      case 'rate_limited':
        this.notice.set(this.strings.t('contact.error_rate'));
        break;

      case 'error':
        this.notice.set(this.strings.t('contact.error'));
        break;
    }
  }

  private showUnavailable(
    slugs: readonly string[],
    fromStorage = false,
  ): void {
    const titles = slugs.map((slug) =>
      fromStorage
        ? titleFromSlug(slug)
        : this.cart.titleForSlug(slug),
    );

    this.notice.set(
      this.strings.t('carrello.non_disponibili', {
        titoli: titles.join(', '),
      }),
    );
  }

  // Il focus viene spostato dopo l'aggiornamento del template.
  private focusAfterRender(selector: string): void {
    afterNextRender(
      () => {
        if (this.opened()) {
          const element = this.host.nativeElement.querySelector(
            selector,
          ) as HTMLElement | null;
          element?.focus();
        }
      },
      { injector: this.injector },
    );
  }
}