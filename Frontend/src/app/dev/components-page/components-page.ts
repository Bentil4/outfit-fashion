import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';
import { AnnouncerService } from '../../core/announcer.service';
import { Banner } from '../../shared/components/banner/banner';
import { Button } from '../../shared/components/button/button';
import { ErrorSummary } from '../../shared/components/error-summary/error-summary';
import { IconButton } from '../../shared/components/icon-button/icon-button';
import { MoneyInput } from '../../shared/components/money-input/money-input';
import { TextInput } from '../../shared/components/text-input/text-input';
import { DELIVERY_FEE_NOTICE } from '../../shared/constants/microcopy';
import { FormError } from '../../shared/models/form-error.model';
import { PricePipe } from '../../shared/pipes/price.pipe';

const NAME_FIELD_ID = 'demo-name';
const LONG_UNBROKEN_STRING =
  'Abenaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';

// Dev-only audit page for the base components (route exists only when isDevMode() is true).
@Component({
  imports: [
    Banner,
    Button,
    ErrorSummary,
    HlmSkeleton,
    IconButton,
    MoneyInput,
    PricePipe,
    TextInput,
  ],
  selector: 'app-components-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './components-page.html',
})
export class ComponentsPage {
  private readonly announcer = inject(AnnouncerService);

  protected readonly deliveryNotice = DELIVERY_FEE_NOTICE;
  protected readonly longString = LONG_UNBROKEN_STRING;
  protected readonly nameFieldId = NAME_FIELD_ID;
  protected readonly demoForm = new FormGroup({
    name: new FormControl('', { nonNullable: true }),
    price: new FormControl('', { nonNullable: true }),
  });
  protected readonly plainControl = new FormControl('', { nonNullable: true });
  protected readonly invalidControl = new FormControl('Ama', { nonNullable: true });
  protected readonly submitted = signal(0);
  protected readonly nameMissing = signal(false);
  protected readonly nameError = computed(() => (this.nameMissing() ? 'Enter a name.' : null));
  protected readonly summaryErrors = computed<FormError[]>(() =>
    this.nameMissing() ? [{ fieldId: NAME_FIELD_ID, message: 'Enter a name.' }] : [],
  );

  protected submitDemoForm(): void {
    this.nameMissing.set(this.demoForm.controls.name.value.trim() === '');
    if (this.nameMissing()) {
      this.submitted.update((count) => count + 1);
    }
  }

  protected announceSaved(): void {
    this.announcer.announceSaved();
  }

  protected announceSaveFailed(): void {
    this.announcer.announceSaveFailed();
  }
}
