import { Directive, ElementRef, inject } from '@angular/core';
import { ContactDialogService } from './contact-dialog.service';

@Directive({
  selector: 'a[appContactDialogTrigger]',
  host: { '(click)': 'open($event)' },
})
export class ContactDialogTriggerDirective {
  private readonly dialog = inject(ContactDialogService);
  private readonly element = inject<ElementRef<HTMLAnchorElement>>(ElementRef).nativeElement;

  protected open(event: MouseEvent): void {
    // Mantiene il comportamento nativo dei clic modificati.
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    this.dialog.open(this.element);
  }
}