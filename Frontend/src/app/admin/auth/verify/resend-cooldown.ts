import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { AnnouncerService } from '../../../core/announcer.service';
import { SIGN_IN_COPY } from '../../../shared/constants/microcopy';

const DEFAULT_COOLDOWN_SECONDS = 30;
const TICK_MS = 1000;

@Injectable()
export class ResendCooldown {
  private readonly announcer = inject(AnnouncerService);
  private readonly remaining = signal(0);
  private timer: ReturnType<typeof setInterval> | undefined;

  readonly secondsLeft = this.remaining.asReadonly();
  readonly blockedReason = computed(() =>
    this.remaining() > 0 ? SIGN_IN_COPY.resendWait(this.remaining()) : null,
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  start(seconds = DEFAULT_COOLDOWN_SECONDS): void {
    this.begin(seconds);
    this.announcer.announceResendCountdown(seconds);
  }

  restartAfterSending(confirmation: string): void {
    this.begin(DEFAULT_COOLDOWN_SECONDS);
    this.announcer.announcePolite(confirmation);
  }

  private begin(seconds: number): void {
    clearInterval(this.timer);
    this.remaining.set(seconds);
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }

  private tick(): void {
    this.remaining.update((seconds) => seconds - 1);
    if (this.remaining() <= 0) {
      clearInterval(this.timer);
      this.announcer.announceResendReady();
    }
  }
}
