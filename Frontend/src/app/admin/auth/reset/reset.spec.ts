import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AnnouncerService } from '../../../core/announcer.service';
import { AuthService } from '../auth.service';
import { Reset } from './reset';

describe('Reset', () => {
  const resetPassword = vi.fn();
  const requestPasswordReset = vi.fn();
  const announcer = {
    announceResendCountdown: vi.fn(),
    announceResendReady: vi.fn(),
    announcePolite: vi.fn(),
  };
  const identifierForReset = signal('ama@example.com');
  let fixture: ComponentFixture<Reset>;
  let root: HTMLElement;
  let router: Router;

  const input = (id: string) => root.querySelector<HTMLInputElement>(`#${id}`)!;
  const type = (id: string, value: string) => {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
  };
  const fill = (code = '123456', password = 'a brand new passphrase', confirm = password) => {
    type('reset-code', code);
    type('reset-new-password', password);
    type('reset-confirm-password', confirm);
  };
  const submit = async () => {
    root.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const create = () => {
    fixture = TestBed.createComponent(Reset);
    root = fixture.nativeElement;
    document.body.appendChild(root);
    fixture.detectChanges();
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    resetPassword.mockReset();
    requestPasswordReset.mockReset();
    Object.values(announcer).forEach((mock) => mock.mockReset());
    identifierForReset.set('ama@example.com');
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AnnouncerService, useValue: announcer },
        {
          provide: AuthService,
          useValue: { resetPassword, requestPasswordReset, identifierForReset },
        },
      ],
    });
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => {
    root?.remove();
    vi.useRealTimers();
  });

  it('sets the autocomplete hints and states the rules before typing', () => {
    create();
    expect(input('reset-code').getAttribute('autocomplete')).toBe('one-time-code');
    expect(input('reset-code').getAttribute('inputmode')).toBe('numeric');
    for (const id of ['reset-new-password', 'reset-confirm-password']) {
      expect(input(id).getAttribute('autocomplete')).toBe('new-password');
    }
    const rules = root.querySelector('#reset-new-password-hint')!;
    expect(rules.textContent).toContain('At least 12 characters');
    expect(input('reset-new-password').getAttribute('aria-describedby')).toContain(rules.id);
  });

  it('returns to the forgot page when no identifier is remembered', () => {
    identifierForReset.set('');
    create();
    expect(router.navigate).toHaveBeenCalledWith(['/admin/login/forgot'], { replaceUrl: true });
  });

  it('toggles each password field on its own', () => {
    create();
    const toggle = root.querySelectorAll<HTMLButtonElement>('button[type="button"]')[0];
    toggle.click();
    fixture.detectChanges();
    expect(input('reset-new-password').type).toBe('text');
    expect(input('reset-confirm-password').type).toBe('password');
    expect(toggle.textContent).toContain('Hide new password');
  });

  it('shows a mismatch inline and keeps every field', async () => {
    create();
    fill('123456', 'a brand new passphrase', 'something else entirely');
    await submit();
    expect(resetPassword).not.toHaveBeenCalled();
    expect(root.querySelector('#reset-confirm-password-error')?.textContent).toContain(
      'The two passwords do not match.',
    );
    expect(input('reset-code').value).toBe('123456');
    expect(input('reset-new-password').value).toBe('a brand new passphrase');
    expect(input('reset-confirm-password').value).toBe('something else entirely');
  });

  it('lists every missing field in the summary', async () => {
    create();
    await submit();
    const summary = root.querySelector('app-error-summary section')!.textContent;
    expect(summary).toContain('Enter the code we sent you.');
    expect(summary).toContain('Enter a new password.');
    expect(summary).toContain('Enter the new password again.');
  });

  it('goes to sign in after a successful reset', async () => {
    resetPassword.mockResolvedValue({ ok: true, value: undefined });
    create();
    fill(' 123456 ');
    await submit();
    expect(resetPassword).toHaveBeenCalledWith({
      code: '123456',
      newPassword: 'a brand new passphrase',
    });
    expect(router.navigate).toHaveBeenCalledWith(['/admin/login']);
  });

  it('names the broken password rule and keeps the entered code and fields', async () => {
    resetPassword.mockResolvedValue({
      ok: false,
      failure: {
        code: 'password_rule_violated',
        message: 'The password must be at least 12 characters.',
      },
    });
    create();
    fill('123456', 'short', 'short');
    await submit();
    expect(root.querySelector('#reset-new-password-error')?.textContent).toContain(
      'at least 12 characters',
    );
    expect(input('reset-code').value).toBe('123456');
    expect(input('reset-confirm-password').value).toBe('short');
  });

  it('shows a wrong code on the code field and asks for a new one at the limit', async () => {
    resetPassword.mockResolvedValue({
      ok: false,
      failure: { code: 'invalid_code', message: 'That code is not right.', restartRequired: true },
    });
    create();
    fill();
    await submit();
    expect(root.querySelector('#reset-code-error')?.textContent).toContain(
      'That code is not right. Too many wrong tries. Send a new code.',
    );
    expect(input('reset-code').value).toBe('123456');
  });

  it('resends the code, restarts the countdown and confirms politely', async () => {
    requestPasswordReset.mockResolvedValue({ ok: true, value: { message: 'ok' } });
    create();
    vi.advanceTimersByTime(30_000);
    fixture.detectChanges();
    const resend = root.querySelectorAll<HTMLButtonElement>('button')[3];
    resend.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(requestPasswordReset).toHaveBeenCalledWith('ama@example.com');
    expect(announcer.announcePolite).toHaveBeenCalledWith('A new code was sent.');
    expect(resend.getAttribute('aria-disabled')).toBe('true');
  });

  it('announces the 30 second countdown once and re-enables resend', () => {
    create();
    expect(announcer.announceResendCountdown).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(30_000);
    fixture.detectChanges();
    expect(announcer.announceResendReady).toHaveBeenCalledTimes(1);
  });

  it('treats a whitespace-only code as missing', async () => {
    create();
    fill('   ');
    await submit();
    expect(resetPassword).not.toHaveBeenCalled();
    expect(root.querySelector('#reset-code-error')?.textContent).toContain(
      'Enter the code we sent you.',
    );
  });

  it('clears stale field errors when a banner-level failure is shown', async () => {
    resetPassword.mockResolvedValue({
      ok: false,
      failure: { code: 'rate_limited', message: 'Too many requests.' },
    });
    create();
    await submit();
    expect(root.querySelector('app-error-summary section')).not.toBeNull();
    fill();
    await submit();
    expect(root.querySelector('app-error-summary section')).toBeNull();
    expect(root.querySelector('#reset-code-error')).toBeNull();
    expect(root.querySelector('app-banner')?.textContent).toContain('Too many requests.');
  });

  it('ignores a resend while the cooldown is running', async () => {
    create();
    await (fixture.componentInstance as unknown as { resend(): Promise<void> }).resend();
    expect(requestPasswordReset).not.toHaveBeenCalled();
  });
});
