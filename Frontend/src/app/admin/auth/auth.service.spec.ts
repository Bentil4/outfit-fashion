import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { client } from '../../api-client/client.gen';
import { provideHeyApiClient } from '../../api-client/client/client.gen';
import { csrfInterceptor } from '../../core/http/csrf.interceptor';
import { userActivityInterceptor } from '../../core/http/user-activity.interceptor';
import { AuthService } from './auth.service';

const PENDING = { pendingToken: 'token-1', maskedPhone: '024 *** 4567' };
const USER = { id: 'u1', name: 'Ama', role: 'admin' };

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([csrfInterceptor, userActivityInterceptor])),
        provideHttpClientTesting(),
        provideHeyApiClient(client),
      ],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    sessionStorage.clear();
    http.verify();
  });

  const respond = async (url: string, body: object, status = 200) => {
    const request = await vi.waitFor(() => http.expectOne(url));
    request.flush(body, { status, statusText: String(status) });
    return request.request;
  };

  it('stores the pending login and marks the call as user activity', async () => {
    const result = auth.signIn('ama@example.com', 'secret');
    const request = await respond('/api/v1/auth/login', PENDING);
    expect(await result).toEqual({ ok: true, value: PENDING });
    expect(request.headers.get('X-User-Activity')).toBe('1');
    expect(request.headers.get('X-Requested-With')).toBe('XMLHttpRequest');
    expect(auth.pending()).toEqual(PENDING);
    expect(auth.identifier()).toBe('ama@example.com');
  });

  it('returns the API message for a failed login', async () => {
    const result = auth.signIn('ama@example.com', 'wrong');
    await respond('/api/v1/auth/login', { code: 'invalid_credentials', message: 'No match.' }, 401);
    expect(await result).toEqual({
      ok: false,
      failure: expect.objectContaining({ code: 'invalid_credentials', message: 'No match.' }),
    });
    expect(auth.pending()).toBeNull();
  });

  it('starts the session and clears the pending login after a correct code', async () => {
    const signIn = auth.signIn('ama@example.com', 'secret');
    await respond('/api/v1/auth/login', PENDING);
    await signIn;
    const result = auth.verifyCode('123456');
    const request = await respond('/api/v1/auth/verify', USER);
    expect(request.body).toEqual({ pendingToken: 'token-1', code: '123456' });
    expect((await result).ok).toBe(true);
    expect(auth.isSignedIn()).toBe(true);
    expect(auth.pending()).toBeNull();
  });

  it('reads retryAfterSeconds from a resend rate limit', async () => {
    const signIn = auth.signIn('ama@example.com', 'secret');
    await respond('/api/v1/auth/login', PENDING);
    await signIn;
    const result = auth.resendCode();
    await respond(
      '/api/v1/auth/resend-code',
      { code: 'resend_too_soon', message: 'Wait.', details: { retryAfterSeconds: 12 } },
      429,
    );
    expect(await result).toEqual({
      ok: false,
      failure: expect.objectContaining({ retryAfterSeconds: 12 }),
    });
  });

  it('treats an unauthorised me call as signed out, without activity', async () => {
    const result = auth.restoreSession();
    const request = await respond(
      '/api/v1/auth/me',
      { code: 'not_signed_in', message: 'No.' },
      401,
    );
    expect(await result).toBe(false);
    expect(request.headers.has('X-User-Activity')).toBe(false);
    expect(auth.user()).toBeNull();
  });

  const signInAndWait = async () => {
    const signIn = auth.signIn('ama@example.com', 'secret');
    await respond('/api/v1/auth/login', PENDING);
    await signIn;
  };

  it('keeps the pending token, updates the masked phone and re-saves on resend', async () => {
    await signInAndWait();
    const result = auth.resendCode();
    await respond('/api/v1/auth/resend-code', { maskedPhone: '020 *** 1111' });
    expect((await result).ok).toBe(true);
    const renewed = { pendingToken: 'token-1', maskedPhone: '020 *** 1111' };
    expect(auth.pending()).toEqual(renewed);
    expect(JSON.parse(sessionStorage.getItem('outfit.pending-login')!)).toEqual(renewed);
  });

  it('sets the notice and clears storage when the pending login is abandoned', async () => {
    await signInAndWait();
    auth.abandonPendingLogin('x');
    expect(auth.notice()).toBe('x');
    expect(auth.pending()).toBeNull();
    expect(sessionStorage.getItem('outfit.pending-login')).toBeNull();
  });

  it('forgets the identifier and pending state on sign out', async () => {
    await signInAndWait();
    const signOut = auth.signOut();
    const request = await respond('/api/v1/auth/logout', {}, 200);
    await signOut;
    expect(request.headers.get('X-User-Activity')).toBe('1');
    expect(auth.user()).toBeNull();
    expect(auth.identifier()).toBe('');
    expect(auth.pending()).toBeNull();
  });
});
