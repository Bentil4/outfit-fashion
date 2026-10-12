import { TestBed } from '@angular/core/testing';
import { AnnouncerService } from './announcer.service';

describe('AnnouncerService', () => {
  let announcer: AnnouncerService;

  beforeEach(() => {
    vi.useFakeTimers();
    announcer = TestBed.inject(AnnouncerService);
  });

  afterEach(() => vi.useRealTimers());

  const nextFrame = () => vi.advanceTimersByTime(20);

  it('writes a polite message on the next animation frame, not synchronously', () => {
    announcer.announcePolite('Saved.');
    expect(announcer.politeMessage()).toBe('');
    nextFrame();
    expect(announcer.politeMessage()).toBe('Saved.');
  });

  it('writes the same text once when repeated within one second', () => {
    announcer.announcePolite('Saved.');
    nextFrame();
    announcer.announcePolite('Saved.');
    nextFrame();
    expect(announcer.politeMessage()).toBe('Saved.');
    vi.advanceTimersByTime(100);
    expect(announcer.politeMessage()).toBe('Saved.');
  });

  it('clears then writes again when the same text arrives after one second', () => {
    announcer.announcePolite('Saved.');
    nextFrame();
    vi.advanceTimersByTime(1100);
    announcer.announcePolite('Saved.');
    nextFrame();
    expect(announcer.politeMessage()).toBe('');
    vi.advanceTimersByTime(60);
    expect(announcer.politeMessage()).toBe('Saved.');
  });

  it('writes the same text again after the region has cleared itself', () => {
    announcer.announcePolite('Saved.');
    nextFrame();
    vi.advanceTimersByTime(9000);
    expect(announcer.politeMessage()).toBe('');
    announcer.announcePolite('Saved.');
    nextFrame();
    expect(announcer.politeMessage()).toBe('Saved.');
  });

  it('collapses a burst within one frame to the latest message', () => {
    announcer.announcePolite('Loading.');
    announcer.announcePolite('24 results.');
    announcer.announcePolite('Loaded.');
    nextFrame();
    expect(announcer.politeMessage()).toBe('Loaded.');
  });

  it('gives status and alert their own message in the same frame', () => {
    announcer.announcePolite('Saved.');
    announcer.announceAssertive('Could not save.');
    nextFrame();
    expect(announcer.politeMessage()).toBe('Saved.');
    expect(announcer.assertiveMessage()).toBe('Could not save.');
  });

  it('ignores empty and whitespace-only text', () => {
    announcer.announcePolite('');
    announcer.announceAssertive('   ');
    nextFrame();
    expect(announcer.politeMessage()).toBe('');
    expect(announcer.assertiveMessage()).toBe('');
  });

  it('stores text verbatim so markup is never interpreted', () => {
    announcer.announcePolite('<img src=x onerror=alert(1)>');
    nextFrame();
    expect(announcer.politeMessage()).toBe('<img src=x onerror=alert(1)>');
  });

  describe('typed UX-DR62 helpers', () => {
    const polite = (action: () => void) => {
      action();
      nextFrame();
      const text = announcer.politeMessage();
      vi.advanceTimersByTime(9000);
      return text;
    };

    it('formats the cart, order and result strings', () => {
      expect(polite(() => announcer.announceCart(3, 84000))).toBe(
        'Cart: 3 items, subtotal GH₵ 840.',
      );
      expect(polite(() => announcer.announceCart(1, 42050))).toBe(
        'Cart: 1 item, subtotal GH₵ 420.50.',
      );
      expect(polite(() => announcer.announceNewOrder('OF-1042', 'Ama'))).toBe(
        'New order OF-1042 from Ama.',
      );
      expect(polite(() => announcer.announceUnopenedOrders(2))).toBe('2 orders not opened yet.');
      expect(polite(() => announcer.announceUnopenedOrders(1))).toBe('1 order not opened yet.');
      expect(polite(() => announcer.announceOrderStatus('OF-1042', 'Confirmed'))).toBe(
        'Order OF-1042 is now Confirmed.',
      );
      expect(polite(() => announcer.announceOrderPayment('OF-1042', 'Part-paid'))).toBe(
        'Order OF-1042 payment is now Part-paid.',
      );
      expect(polite(() => announcer.announceResultCount(24))).toBe('24 results.');
    });

    it('formats loading, load-more, undo, countdown and save strings', () => {
      expect(polite(() => announcer.announceLoadMore(24, 48, 96))).toBe(
        '24 more products loaded. Showing 48 of 96.',
      );
      expect(polite(() => announcer.announceLoading())).toBe('Loading.');
      expect(polite(() => announcer.announceLoaded())).toBe('Loaded.');
      expect(polite(() => announcer.announceUndoAvailable())).toBe('Undo available.');
      expect(polite(() => announcer.announceResendCountdown(30))).toBe(
        'You can ask for a new code in 30 seconds.',
      );
      expect(polite(() => announcer.announceResendReady())).toBe('You can ask for a new code now.');
      expect(polite(() => announcer.announceSaved())).toBe('Saved.');
    });

    it('sends the stock conflict and save failure to the assertive region', () => {
      announcer.announceStockConflict();
      nextFrame();
      expect(announcer.assertiveMessage()).toBe(
        'Some items in your cart are no longer available in the quantity you chose.',
      );
      vi.advanceTimersByTime(9000);
      announcer.announceSaveFailed();
      nextFrame();
      expect(announcer.assertiveMessage()).toBe('Could not save. Your changes are kept.');
    });

    it('de-duplicates a repeated helper call', () => {
      announcer.announceSaved();
      nextFrame();
      announcer.announceSaved();
      nextFrame();
      vi.advanceTimersByTime(100);
      expect(announcer.politeMessage()).toBe('Saved.');
    });
  });
});
