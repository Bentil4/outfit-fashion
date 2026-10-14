import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { Login } from './login';

describe('Login', () => {
  const signIn = vi.fn();
  const notice = signal<string | null>(null);
  let fixture: ComponentFixture<Login>;
  let root: HTMLElement;
  let navigate: ReturnType<typeof vi.spyOn>;

  const field = (id: string) => root.querySelector<HTMLInputElement>(`#${id}`)!;
  const type = (id: string, value: string) => {
    field(id).value = value;
    field(id).dispatchEvent(new Event('input'));
  };
  const submit = async () => {
    root.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    signIn.mockReset();
    notice.set(null);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { signIn, identifier: signal('ama@example.com'), notice },
        },
      ],
    });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(Login);
    root = fixture.nativeElement;
    document.body.appendChild(root);
    fixture.detectChanges();
  });

  afterEach(() => root.remove());

  it('labels the fields and sets the autocomplete hints', () => {
    expect(field('login-identifier').getAttribute('autocomplete')).toBe('username');
    expect(field('login-password').getAttribute('autocomplete')).toBe('current-password');
    expect(root.querySelector('label[for="login-identifier"]')?.textContent).toContain(
      'Email or phone',
    );
    expect(root.querySelectorAll('button[type="submit"]')).toHaveLength(1);
  });

  it('shows the notice banner text from the auth service', () => {
    expect(root.querySelector('app-banner')).toBeNull();
    notice.set('Your sign-in timed out. Sign in again.');
    fixture.detectChanges();
    expect(root.querySelector('app-banner')?.textContent).toContain(
      'Your sign-in timed out. Sign in again.',
    );
  });

  it('toggles the password between hidden and visible', () => {
    const toggle = root.querySelector<HTMLButtonElement>('button[type="button"]')!;
    expect(field('login-password').type).toBe('password');
    toggle.click();
    fixture.detectChanges();
    expect(field('login-password').type).toBe('text');
    expect(toggle.textContent).toContain('Hide password');
  });

  it('shows required errors in the summary without calling the API', async () => {
    type('login-identifier', '');
    await submit();
    expect(signIn).not.toHaveBeenCalled();
    expect(root.querySelector('app-error-summary section')?.textContent).toContain(
      'Enter your password.',
    );
  });

  it('goes to the code step after a correct password', async () => {
    signIn.mockResolvedValue({
      ok: true,
      value: { pendingToken: 't', maskedPhone: '024 *** 4567' },
    });
    type('login-password', 'secret');
    await submit();
    expect(signIn).toHaveBeenCalledWith('ama@example.com', 'secret');
    expect(navigate).toHaveBeenCalledWith(['verify'], expect.objectContaining({}));
  });

  it('shows the API message, keeps the identifier and focuses the summary on failure', async () => {
    signIn.mockResolvedValue({ ok: false, failure: { code: 'x', message: 'Too many tries.' } });
    type('login-password', 'wrong');
    await submit();
    await fixture.whenStable();
    expect(root.querySelector('app-banner')?.textContent).toContain('Too many tries.');
    expect(field('login-identifier').value).toBe('ama@example.com');
    expect(document.activeElement).toBe(root.querySelector('app-error-summary section'));
    expect(navigate).not.toHaveBeenCalled();
  });
});
