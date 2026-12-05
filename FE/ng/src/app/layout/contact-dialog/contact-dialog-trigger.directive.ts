import { Directive, ElementRef, inject } from '@angular/core';
import { ContactDialogService } from './contact-dialog.service';

/**
 * Fa aprire il pannello contatti a un link a /contatti invece di navigare.
 * Il link non usa `routerLink`: il router navigherebbe comunque, anche con l'evento già annullato.
 */
@Directive({
  selector: 'a[appContactDialogTrigger]',
  host: { '(click)': 'open($event)' },
})
export class ContactDialogTriggerDirective {
  private readonly dialog = inject(ContactDialogService);
  private readonly element = inject<ElementRef<HTMLAnchorElement>>(ElementRef).nativeElement;

  protected open(event: Event): void {
    event.preventDefault();
    this.dialog.open(this.element);
  }
}