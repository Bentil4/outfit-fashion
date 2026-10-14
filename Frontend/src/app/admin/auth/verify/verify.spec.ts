import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AnnouncerService } from '../../../core/announcer.service';
import { AuthService } from '../auth.service';
import { Verify } from './verify';

const PENDING = { pendingToken: 't', maskedPhone: '024 *** 4567' };

describe('Verify', () => {
  const verifyCode = vi.fn();
  const resendCode = vi.fn();
  const abandonPendingLogin = vi.fn();
  const announcer = {
    announceResendCountdown: vi.fn(),
    announceResendReady: vi.fn(),
    announcePolite: vi.fn(),
  };
  const pending = signal<typeof PENDING | null>(PENDING);
  let fixture: ComponentFixture<Verify>;
  let root: HTMLElement;
  let router: Router;

  const code = () => root.querySelector<HTMLInputElement>('#login-code')!;
  const resendButton = () => root.querySelectorAll<HTMLButtonElement>('button')[1];
  const submit = async (value: string) => {
    code().value = value;
    code().dispatchEvent(new Event('input'));
    root.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
  };
  const create = () => {
    fixture = TestBed.createComponent(Verify);
    root = fixture.nativeElement;
    document.body.appendChild(root);
    fixture.detectChanges();
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    [verifyCode, resendCode, abandonPendingLogin].forEach((mock) => mock.mockReset());
    Object.values(announcer).forEach((mock) => mock.mockReset());
    pending.set(PENDING);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AnnouncerService, useValue: announcer },
        {
          provide: AuthService,
          useValue: { pending, verifyCode, resendCode, abandonPendingLogin },
        },
      ],
    });
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => {
    root?.remove();
    vi.useRealTimers();
  });

  it('renders one numeric code field and where the code was sent', () => {
    create();
    expect(code().getAttribute('type')).toBe('text');
    expect(code().getAttribute('inputmode')).toBe('numeric');
    expect(code().getAttribute('autocomplete')).toBe('one-time-code');
    expect(code().getAttribute('pattern')).toBe('[0-9]*');
    expect(root.querySelectorAll('input')).toHaveLength(1);
    expect(root.textContent).toContain('Sent to WhatsApp on 024 *** 4567');
  });

  it('returns to sign in when there is no pending login', () => {
    pending.set(null);
    create();
    expect(router.navigate).toHaveBeenCalledWith(['/admin/login'], { replaceUrl: true });
  });

  it('goes to the admin home after a correct code', async () => {
    verifyCode.mockResolvedValue({ ok: true, value: { id: 'u', name: 'Ama', role: 'admin' } });
    create();
    await submit('123456');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/admin');
  });

  it('shows an inline alert and refocuses the field on a wrong code', async () => {
    verifyCode.mockResolvedValue({
      ok: false,
      failure: { code: 'invalid_code', message: 'That code is not right.' },
    });
    create();
    await submit('000000');
    expect(root.querySelector('[role="alert"]')?.textContent).toContain('That code is not right.');
    expect(document.activeElement).toBe(code());
    expect(code().value).toBe('000000');
  });

  it('returns to sign in when the attempt limit needs a fresh login', async () => {
    verifyCode.mockResolvedValue({
      ok: false,
      failure: { code: 'invalid_code', message: 'Sign in again.', restartRequired: true },
    });
    create();
    await submit('000000');
    expect(abandonPendingLogin).toHaveBeenCalledWith('Sign in again.');
    expect(router.navigate).toHaveBeenCalledWith(['/admin/login'], expect.objectContaining({}));
  });

  it('disables resend for 30 seconds, announcing once, then enables it', () => {
    create();
    expect(resendButton().getAttribute('aria-disabled')).toBe('true');
    expect(announcer.announceResendCountdown).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(29_000);
    fixture.detectChanges();
    expect(resendButton().getAttribute('aria-disabled')).toBe('true');
    vi.advanceTimersByTime(1_000);
    fixture.detectChanges();
    expect(resendButton().hasAttribute('aria-disabled')).toBe(false);
    expect(announcer.announceResendReady).toHaveBeenCalledTimes(1);
    expect(announcer.announceResendCountdown).toHaveBeenCalledTimes(1);
  });

  it('honours retryAfterSeconds from a rate-limited resend', async () => {
    resendCode.mockResolvedValue({
      ok: false,
      failure: { code: 'resend_too_soon', message: 'Wait.', retryAfterSeconds: 12 },
    });
    create();
    vi.advanceTimersByTime(30_000);
    fixture.detectChanges();
    resendButton().click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(announcer.announceResendCountdown).toHaveBeenLastCalledWith(12);
    expect(resendButton().getAttribute('aria-disabled')).toBe('true');
  });
});
