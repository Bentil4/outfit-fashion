import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AnnouncerService } from '../../../core/announcer.service';
import { AuthService } from '../auth.service';
import { Forgot } from './forgot';

const CONFIRMATION = 'If that account exists, we sent a code on WhatsApp.';

describe('Forgot', () => {
  const requestPasswordReset = vi.fn();
  const announcePolite = vi.fn();
  let fixture: ComponentFixture<Forgot>;
  let root: HTMLElement;

  const field = () => root.querySelector<HTMLInputElement>('#forgot-identifier')!;
  const submit = async (value: string) => {
    field().value = value;
    field().dispatchEvent(new Event('input'));
    root.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(() => {
    requestPasswordReset.mockReset();
    announcePolite.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AnnouncerService, useValue: { announcePolite } },
        { provide: AuthService, useValue: { requestPasswordReset, identifier: signal('') } },
      ],
    });
    fixture = TestBed.createComponent(Forgot);
    root = fixture.nativeElement;
    document.body.appendChild(root);
    fixture.detectChanges();
  });

  afterEach(() => root.remove());

  it('labels the identifier field with the username autocomplete and links to reset', () => {
    expect(field().getAttribute('autocomplete')).toBe('username');
    expect(root.querySelector('label[for="forgot-identifier"]')?.textContent).toContain(
      'Email or phone',
    );
    expect(root.querySelector('a[href="/admin/login/reset"]')).not.toBeNull();
  });

  it('shows the confirmation and announces it politely', async () => {
    requestPasswordReset.mockResolvedValue({ ok: true, value: { message: CONFIRMATION } });
    await submit(' ama@example.com ');
    expect(requestPasswordReset).toHaveBeenCalledWith('ama@example.com');
    expect(root.querySelector('app-banner')?.textContent).toContain(CONFIRMATION);
    expect(announcePolite).toHaveBeenCalledWith(CONFIRMATION);
  });

  it('shows the same confirmation whatever the account is', async () => {
    requestPasswordReset.mockResolvedValue({ ok: true, value: { message: CONFIRMATION } });
    await submit('known@example.com');
    const known = root.querySelector('app-banner')?.textContent;
    await submit('0200000000');
    expect(root.querySelector('app-banner')?.textContent).toBe(known);
  });

  it('requires an identifier without calling the API', async () => {
    await submit('');
    expect(requestPasswordReset).not.toHaveBeenCalled();
    expect(root.querySelector('app-error-summary section')?.textContent).toContain(
      'Enter your email or phone.',
    );
  });

  it('shows a rate-limit failure as an alert and no confirmation', async () => {
    requestPasswordReset.mockResolvedValue({
      ok: false,
      failure: { code: 'rate_limited', message: 'Too many requests. Try again in a few minutes.' },
    });
    await submit('ama@example.com');
    expect(root.querySelector('app-banner')?.textContent).toContain('Too many requests');
    expect(root.textContent).not.toContain('we sent a code');
    expect(field().value).toBe('ama@example.com');
  });

  it('treats a whitespace-only identifier as missing', async () => {
    await submit('   ');
    expect(requestPasswordReset).not.toHaveBeenCalled();
    expect(root.querySelector('app-error-summary section')).not.toBeNull();
  });

  it('clears the old errors once a valid request starts', async () => {
    requestPasswordReset.mockResolvedValue({ ok: true, value: { message: CONFIRMATION } });
    await submit('');
    expect(root.querySelector('app-error-summary section')).not.toBeNull();
    await submit('ama@example.com');
    expect(root.querySelector('app-error-summary section')).toBeNull();
    expect(root.querySelector('#forgot-identifier-error')).toBeNull();
  });
});
