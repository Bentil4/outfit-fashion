import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-admin-placeholder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-placeholder.html',
})
export class AdminPlaceholder {
  protected readonly heading: string = inject(ActivatedRoute).snapshot.data['heading'];
}
