import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AnnouncerService } from '../announcer.service';

@Component({
  selector: 'app-live-regions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './live-regions.html',
})
export class LiveRegions {
  protected readonly announcer = inject(AnnouncerService);
}
