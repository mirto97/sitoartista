import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  untracked,
  viewChild,
} from '@angular/core';
import { StringsService } from '../../core/strings/strings.service';
import { ContactFormComponent } from '../../shared/contact-form/contact-form.component';
import { ContactDialogService } from './contact-dialog.service';

/** Pannello laterale con il form contatti, basato sul <dialog> nativo. */
@Component({
  selector: 'app-contact-dialog',
  imports: [ContactFormComponent],
  templateUrl: './contact-dialog.component.html',
  styleUrl: './contact-dialog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactDialogComponent {
  protected readonly strings = inject(StringsService);
  protected readonly dialogService = inject(ContactDialogService);

  private readonly dialogRef = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly contactForm = viewChild(ContactFormComponent);

  constructor() {
    effect(() => {
      const dialog = this.dialogRef().nativeElement;
      if (this.dialogService.isOpen()) {
        if (!dialog.open) {
          // A ogni apertura il form riparte pulito: senza ricaricare la pagina, altrimenti resterebbe l'esito precedente
          untracked(() => this.contactForm()?.reset());
          dialog.showModal();
        }
      } else if (dialog.open) {
        dialog.close();
      }
    });

    // Se il pannello sparisce con la pagina (scena senza elementi del sito), non deve restare "aperto"
    inject(DestroyRef).onDestroy(() => this.dialogService.close());
  }

  /** Un clic sull'elemento <dialog> stesso, fuori dal pannello, è un clic sullo sfondo. */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialogRef().nativeElement) {
      this.dialogService.close();
    }
  }

  /** Chiusura nativa (Esc, pulsante o sfondo): allinea lo stato e riporta il focus sul link. */
  protected onClosed(): void {
    this.dialogService.close();
    this.dialogService.restoreFocus();
  }
}