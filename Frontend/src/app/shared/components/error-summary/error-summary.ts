import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ERROR_SUMMARY_HEADING } from '../../constants/microcopy';
import { FormError } from '../../models/form-error.model';

// Focused, never live: the parent bumps focusRequest on every failed submit.
@Component({
  selector: 'app-error-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './error-summary.html',
})
export class ErrorSummary {
  readonly errors = input<readonly FormError[]>([]);
  readonly focusRequest = input(0);

  protected readonly heading = ERROR_SUMMARY_HEADING;
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly summary = viewChild<ElementRef<HTMLElement>>('summary');

  private lastHandledRequest = 0;

  constructor() {
    effect(() => {
      const request = this.focusRequest();
      if (request === this.lastHandledRequest) {
        return;
      }
      this.lastHandledRequest = request;
      if (request > 0 && untracked(() => this.errors().length) > 0) {
        afterNextRender(() => this.summary()?.nativeElement.focus(), { injector: this.injector });
      }
    });
  }

  protected targetExists(fieldId: string): boolean {
    return this.document.getElementById(fieldId) !== null;
  }

  protected focusField(event: Event, fieldId: string): void {
    event.preventDefault();
    this.document.getElementById(fieldId)?.focus();
  }
}
