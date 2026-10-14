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
    expect(router.navigate).toHaveBeenCalledWith(['/admin/login'], {
      queryParamsHandling: 'preserve',
    });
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

  const waitOutCooldown = () => {
    vi.advanceTimersByTime(30_000);
    fixture.detectChanges();
  };

  it('restarts sign in when the login expired without restartRequired', async () => {
    verifyCode.mockResolvedValue({
      ok: false,
      failure: { code: 'login_expired', message: 'Your sign-in timed out.' },
    });
    create();
    await submit('123456');
    expect(abandonPendingLogin).toHaveBeenCalledWith('Your sign-in timed out.');
    expect(router.navigate).toHaveBeenCalledWith(['/admin/login'], {
      queryParamsHandling: 'preserve',
    });
  });

  it('restarts sign in when a resend finds the login expired', async () => {
    resendCode.mockResolvedValue({
      ok: false,
      failure: { code: 'login_expired', message: 'Your sign-in timed out.' },
    });
    create();
    waitOutCooldown();
    resendButton().click();
    await fixture.whenStable();
    expect(abandonPendingLogin).toHaveBeenCalledWith('Your sign-in timed out.');
    expect(router.navigate).toHaveBeenCalledWith(['/admin/login'], {
      queryParamsHandling: 'preserve',
    });
  });

  it('restarts the cooldown and confirms a successful resend without an error', async () => {
    resendCode.mockResolvedValue({ ok: true, value: PENDING });
    create();
    waitOutCooldown();
    resendButton().click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(announcer.announcePolite).toHaveBeenCalledWith('A new code was sent.');
    expect(resendButton().getAttribute('aria-disabled')).toBe('true');
    expect(root.querySelector('app-banner')).toBeNull();
  });

  it('ignores a second resend click while one is in flight', async () => {
    let finish: (value: unknown) => void = () => undefined;
    resendCode.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    create();
    waitOutCooldown();
    resendButton().click();
    resendButton().click();
    expect(resendCode).toHaveBeenCalledTimes(1);
    finish({ ok: true, value: PENDING });
    await fixture.whenStable();
  });

  it('links the wrong-code alert to the input and clears it on edit', async () => {
    verifyCode.mockResolvedValue({
      ok: false,
      failure: { code: 'invalid_code', message: 'That code is not right.' },
    });
    create();
    await submit('000000');
    const alert = root.querySelector('[role="alert"]')!;
    expect(code().getAttribute('aria-describedby')).toBe(alert.id);
    expect(code().getAttribute('aria-invalid')).toBe('true');
    code().value = '00000';
    code().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(root.querySelector('[role="alert"]')).toBeNull();
    expect(code().hasAttribute('aria-describedby')).toBe(false);
  });
});
