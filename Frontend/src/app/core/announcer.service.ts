import { Injectable, signal } from '@angular/core';
import { announcementMessages as messages } from './announcement-messages';
import { AnnouncementChannel, ChannelState } from './models/announcement.model';

const DEDUPE_WINDOW_MS = 1000;
const REANNOUNCE_GAP_MS = 50;
const AUTO_CLEAR_MS = 8000;
const EMPTY_STATE: ChannelState = { lastText: '', lastWrittenAt: Number.NEGATIVE_INFINITY };

@Injectable({ providedIn: 'root' })
export class AnnouncerService {
  private readonly politeText = signal('');
  private readonly assertiveText = signal('');
  private readonly pending = new Map<AnnouncementChannel, string>();
  private readonly states = new Map<AnnouncementChannel, ChannelState>();
  private readonly clearTimers = new Map<AnnouncementChannel, ReturnType<typeof setTimeout>>();
  private frameScheduled = false;

  readonly politeMessage = this.politeText.asReadonly();
  readonly assertiveMessage = this.assertiveText.asReadonly();

  announcePolite(text: string): void {
    this.queue('polite', text);
  }

  announceAssertive(text: string): void {
    this.queue('assertive', text);
  }

  announceCart(itemCount: number, subtotalPesewas: number): void {
    this.announcePolite(messages.cart(itemCount, subtotalPesewas));
  }

  announceStockConflict(): void {
    this.announceAssertive(messages.stockConflict());
  }

  announceNewOrder(reference: string, customerName: string): void {
    this.announcePolite(messages.newOrder(reference, customerName));
  }

  announceUnopenedOrders(count: number): void {
    this.announcePolite(messages.unopenedOrders(count));
  }

  announceOrderStatus(reference: string, status: string): void {
    this.announcePolite(messages.orderStatus(reference, status));
  }

  announceOrderPayment(reference: string, paymentStatus: string): void {
    this.announcePolite(messages.orderPayment(reference, paymentStatus));
  }

  announceResultCount(count: number): void {
    this.announcePolite(messages.resultCount(count));
  }

  announceLoadMore(loadedCount: number, shownCount: number, totalCount: number): void {
    this.announcePolite(messages.loadMore(loadedCount, shownCount, totalCount));
  }

  announceLoading(): void {
    this.announcePolite(messages.loading());
  }

  announceLoaded(): void {
    this.announcePolite(messages.loaded());
  }

  announceUndoAvailable(): void {
    this.announcePolite(messages.undoAvailable());
  }

  announceResendCountdown(seconds: number): void {
    this.announcePolite(messages.resendCountdown(seconds));
  }

  announceResendReady(): void {
    this.announcePolite(messages.resendReady());
  }

  announceSaved(): void {
    this.announcePolite(messages.saved());
  }

  announceSaveFailed(): void {
    this.announceAssertive(messages.saveFailed());
  }

  private queue(channel: AnnouncementChannel, text: string): void {
    const trimmed = text.trim();
    if (trimmed === '') {
      return;
    }
    this.pending.set(channel, trimmed);
    this.scheduleFlush();
  }

  private scheduleFlush(): void {
    if (this.frameScheduled) {
      return;
    }
    this.frameScheduled = true;
    const flush = () => this.flushPending();
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(flush);
    } else {
      setTimeout(flush, 0);
    }
  }

  private flushPending(): void {
    this.frameScheduled = false;
    const batch = [...this.pending];
    this.pending.clear();
    batch.forEach(([channel, text]) => this.write(channel, text));
  }

  private write(channel: AnnouncementChannel, text: string): void {
    const state = this.states.get(channel) ?? EMPTY_STATE;
    const isRepeat = text === state.lastText && Date.now() - state.lastWrittenAt < DEDUPE_WINDOW_MS;
    if (isRepeat) {
      return;
    }
    this.states.set(channel, { lastText: text, lastWrittenAt: Date.now() });
    this.writeToRegion(channel, text);
    this.scheduleAutoClear(channel);
  }

  private writeToRegion(channel: AnnouncementChannel, text: string): void {
    const region = channel === 'polite' ? this.politeText : this.assertiveText;
    if (region() !== text) {
      region.set(text);
      return;
    }
    region.set('');
    setTimeout(() => region() === '' && region.set(text), REANNOUNCE_GAP_MS);
  }

  private scheduleAutoClear(channel: AnnouncementChannel): void {
    clearTimeout(this.clearTimers.get(channel));
    const region = channel === 'polite' ? this.politeText : this.assertiveText;
    this.clearTimers.set(
      channel,
      setTimeout(() => region.set(''), AUTO_CLEAR_MS),
    );
  }
}
