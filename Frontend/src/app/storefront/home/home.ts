import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-storefront-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
})
export class Home {}
