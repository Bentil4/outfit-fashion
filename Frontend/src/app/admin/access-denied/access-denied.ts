import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-admin-access-denied',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './access-denied.html',
})
export class AccessDenied {}
