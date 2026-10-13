import { TestBed } from '@angular/core/testing';
import { AnnouncerService } from '../announcer.service';
import { LiveRegions } from './live-regions';

describe('LiveRegions', () => {
  it('mounts one empty status and one empty alert region before any message', () => {
    const fixture = TestBed.createComponent(LiveRegions);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const status = root.querySelectorAll('[role="status"]');
    const alert = root.querySelectorAll('[role="alert"]');
    expect(status).toHaveLength(1);
    expect(alert).toHaveLength(1);
    expect(status[0].getAttribute('aria-live')).toBe('polite');
    expect(alert[0].getAttribute('aria-live')).toBe('assertive');
    expect(status[0].textContent?.trim()).toBe('');
    expect(alert[0].textContent?.trim()).toBe('');
  });

  it('renders announcements as text in the same persistent elements', async () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(LiveRegions);
    fixture.detectChanges();
    const status = (fixture.nativeElement as HTMLElement).querySelector('[role="status"]');
    TestBed.inject(AnnouncerService).announcePolite('<b>Saved.</b>');
    vi.advanceTimersByTime(20);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="status"]')).toBe(status);
    expect(status?.textContent?.trim()).toBe('<b>Saved.</b>');
    expect(status?.querySelector('b')).toBeNull();
    vi.useRealTimers();
  });
});
