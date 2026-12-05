import { Injectable, signal } from '@angular/core';

/** Stato del pannello contatti globale, apribile da qualunque link a /contatti. */
@Injectable({ providedIn: 'root' })
export class ContactDialogService {
  private readonly openState = signal(false);
  private returnFocusTo: HTMLElement | null = null;

  readonly isOpen = this.openState.asReadonly();

  open(trigger: HTMLElement | null = null): void {
    this.returnFocusTo = trigger;
    this.openState.set(true);
  }

  close(): void {
    this.openState.set(false);
  }

  /** Riporta il focus sul link che ha aperto il pannello. */
  restoreFocus(): void {
    this.returnFocusTo?.focus();
  }
}