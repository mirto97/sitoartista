import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from '../../../../node_modules/rxjs/dist/types';
import { ContactApiService, ContactResult } from '../../core/api/contact-api.service';
import { StringsService } from '../../core/strings/strings.service';
import {
  ContactErrorCode,
  ContactFieldErrors,
  LIMITS,
  pickErrors,
  validateContact,
} from '../../lib/contact-validation';

/** Chiave in docs/copy-it.md del messaggio di ogni errore di campo. */
const ERROR_COPY_KEYS: Readonly<Record<ContactErrorCode, string>> = {
  required: 'contact.required',
  too_long: 'contact.too_long',
  email_invalid: 'contact.email_invalid',
};

type StatusCopyKey = 'contact.error' | 'contact.error_rate';

@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule],
  templateUrl: './contact-form.component.html',
  styleUrl: './contact-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactFormComponent {
  /** Prefisso degli id dei campi: evita duplicati se il form compare due volte nel documento. */
  readonly idPrefix = input.required<string>();

  protected readonly strings = inject(StringsService);
  protected readonly limits = LIMITS;
  protected readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true }),
    email: new FormControl('', { nonNullable: true }),
    message: new FormControl('', { nonNullable: true }),
    website: new FormControl('', { nonNullable: true }),
  });
  protected readonly submitting = signal(false);
  protected readonly sent = signal(false);

  private readonly fieldErrors = signal<ContactFieldErrors>({});
  private readonly statusCopyKey = signal<StatusCopyKey | null>(null);

  protected readonly statusText = computed(() => {
    const key = this.statusCopyKey();
    return key ? this.strings.t(key) : '';
  });

  protected readonly errorTexts = computed(() => {
    const errors = this.fieldErrors();
    return {
      name: this.errorText(errors.name),
      email: this.errorText(errors.email),
      message: this.errorText(errors.message),
    };
  });

  private readonly api = inject(ContactApiService);
  private readonly router = inject(Router);
  private startedAt = Date.now();

  /** Ripristina lo stato iniziale se non è in corso un invio. */
  reset(): void {
    if (this.submitting()) {
        return;
    }

    this.form.reset();
    this.fieldErrors.set({});
    this.statusCopyKey.set(null);
    this.sent.set(false);
    this.startedAt = Date.now();
  }

  protected fieldId(name: string): string {
    return `${this.idPrefix()}-contact-${name}`;
  }

  protected async submit(): Promise<void> {
    if (this.submitting()) {
      return;
    }

    this.fieldErrors.set({});
    this.statusCopyKey.set(null);

    const { name, email, message, website } = this.form.getRawValue();
    const page = this.currentPage();
    const { valid, errors } = validateContact({ name, email, message, page });
    if (!valid) {
      this.fieldErrors.set(pickErrors(errors));

      if (errors.page) {
        this.statusCopyKey.set('contact.error');
      }

      return;
    }

    this.submitting.set(true);
    const result = await firstValueFrom(
      this.api.submit({ name, email, message, page, startedAt: this.startedAt, website }),
    );
    this.submitting.set(false);
    this.applyResult(result);
  }

  private applyResult(result: ContactResult): void {
    switch (result.kind) {
      case 'success':
        this.sent.set(true);
        break;
      case 'invalid':
        this.fieldErrors.set(result.errors);

        if (result.errors.page) {
          this.statusCopyKey.set('contact.error');
        }

        break;
      case 'rate_limited':
        this.statusCopyKey.set('contact.error_rate');
        break;
      case 'error':
        this.statusCopyKey.set('contact.error');
        break;
    }
  }

  /** Percorso della pagina da cui parte il messaggio, senza query né frammento. */
  private currentPage(): string {
    return this.router.url.split(/[?#]/)[0];
  }

  /** Testo dell'errore; vuoto se il codice manca o non è conosciuto. */
  private errorText(code: ContactErrorCode | undefined): string {
    if (!code || !Object.hasOwn(ERROR_COPY_KEYS, code)) {
      return '';
    }
    return this.strings.t(ERROR_COPY_KEYS[code]);
  }
}