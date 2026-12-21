import {
  Injectable,
  computed,
  inject,
} from '@angular/core';
import { Observable, defer, of, tap } from '../../../../node_modules/rxjs/dist/types';

import {
  calculateCartTotal,
  resolveCart,
  titleFromSlug,
} from '../../lib/cart';

import {
  pickPurchaseRequestErrors,
  validatePurchaseRequest,
} from '../../lib/purchase-request-validation';

import {
  PurchaseRequestApiService,
  PurchaseRequestResult,
} from '../api/purchase-request-api.service';

import { ArtworkService } from './artwork.service';
import { ArtworkPreferencesService } from './artwork-preferences.service';

export interface CartRequestForm {
  readonly name: string;
  readonly email: string;
  readonly message: string;
  readonly page: string;
  readonly startedAt: number;
  readonly website: string;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly artworks = inject(ArtworkService);
  private readonly preferences = inject(ArtworkPreferencesService);
  private readonly api = inject(PurchaseRequestApiService);

  private readonly selection = computed(() =>
    resolveCart(
      this.preferences.cart(),
      this.artworks.getAvailableForSale(),
    ),
  );

  readonly items = computed(() => this.selection().items);

  readonly missingSlugs = computed(
    () => this.selection().missingSlugs,
  );

  readonly count = computed(() => this.items().length);

  readonly total = computed(() =>
    calculateCartTotal(this.items()),
  );

  readonly isEmpty = computed(() => this.count() === 0);

  contains(slug: string): boolean {
    return this.preferences.isInCart(slug);
  }

  canAdd(slug: string): boolean {
    return this.artworks
      .getAvailableForSale()
      .some((artwork) => artwork.slug === slug);
  }

  add(slug: string): boolean {
    if (!this.canAdd(slug) || this.contains(slug)) {
      return false;
    }

    return this.preferences.toggleCart(slug);
  }

  toggle(slug: string): boolean {
    if (this.contains(slug)) {
      this.remove(slug);
      return false;
    }

    return this.add(slug);
  }

  remove(slug: string): boolean {
    return this.preferences.removeFromCart(slug);
  }

  clear(): boolean {
    return this.preferences.clearCart();
  }

  // Da richiamare all'apertura del pannello.
  removeUnavailable(): readonly string[] {
    const slugs = this.missingSlugs();

    for (const slug of slugs) {
      this.remove(slug);
    }

    return slugs;
  }

  titleForSlug(slug: string): string {
    return (
      this.artworks.findBySlug(slug)?.title ??
      titleFromSlug(slug)
    );
  }

  submit(
    form: CartRequestForm,
  ): Observable<PurchaseRequestResult> {
    return defer(() => {
      const validation = validatePurchaseRequest({
        name: form.name,
        email: form.email,
        message: form.message,
        page: form.page,
        artworks: this.items().map(
          (artwork) => artwork.slug,
        ),
      });

      if (!validation.valid) {
        return of<PurchaseRequestResult>({
          kind: 'invalid',
          errors: pickPurchaseRequestErrors(
            validation.errors,
          ),
        });
      }

      return this.api
        .submit({
          ...validation.values,
          startedAt: form.startedAt,
          website: form.website,
        })
        .pipe(
          tap((result) => {
            if (result.kind === 'success') {
              this.clear();
            }

            // Il catalogo del Worker potrebbe essere più aggiornato.
            if (result.kind === 'unavailable') {
              for (const slug of result.slugs) {
                this.remove(slug);
              }
            }
          }),
        );
    });
  }
}