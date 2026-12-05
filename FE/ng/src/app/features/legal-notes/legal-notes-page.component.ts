import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { StringsService } from '../../core/strings/strings.service';

@Component({
  selector: 'app-legal-notes-page',
  templateUrl: './legal-notes-page.component.html',
  styleUrl: './legal-notes-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LegalNotesPageComponent {
  protected readonly strings = inject(StringsService);
}