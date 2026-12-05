import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { StringsService } from '../../core/strings/strings.service';
import { ContactFormComponent } from '../../shared/contact-form/contact-form.component';

@Component({
  selector: 'app-contact-page',
  imports: [ContactFormComponent],
  template: `
    <h1>{{ strings.t('contact.title') }}</h1>
    <app-contact-form idPrefix="page" />
  `,
  styles: `
    :host {
      display: block;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactPageComponent {
  protected readonly strings = inject(StringsService);
}