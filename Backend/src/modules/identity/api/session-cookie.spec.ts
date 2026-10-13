import {
  SESSION_COOKIE_NAME,
  clearSessionCookie,
  readSessionToken,
  setSessionCookie,
} from './session-cookie.js';

function captureSetCookie(
  write: (response: { append: (name: string, value: string) => void }) => void,
) {
  const headers: string[] = [];
  write({ append: (_name, value) => headers.push(value) });
  return headers[0];
}

describe('session cookie', () => {
  const expiresAt = new Date('2026-10-14T10:00:00Z');

  it('is HTTP-only, SameSite and scoped to the whole site', () => {
    const header = captureSetCookie((response) =>
      setSessionCookie(
        response as never,
        { token: 'abc', expiresAt },
        { secure: false, sameSite: 'lax' },
      ),
    );
    expect(header).toContain(`${SESSION_COOKIE_NAME}=abc`);
    expect(header).toMatch(/HttpOnly/i);
    expect(header).toMatch(/SameSite=Lax/i);
    expect(header).toContain('Path=/');
    expect(header).not.toMatch(/Secure/i);
  });

  it('is Secure when the site runs over https', () => {
    const header = captureSetCookie((response) =>
      setSessionCookie(
        response as never,
        { token: 'abc', expiresAt },
        { secure: true, sameSite: 'strict' },
      ),
    );
    expect(header).toMatch(/Secure/i);
    expect(header).toMatch(/SameSite=Strict/i);
  });

  it('expires immediately when cleared', () => {
    const header = captureSetCookie((response) =>
      clearSessionCookie(response as never, { secure: true, sameSite: 'lax' }),
    );
    expect(header).toMatch(/Expires=Thu, 01 Jan 1970/i);
  });

  it('reads the token from the Cookie header', () => {
    const headers = { cookie: `other=1; ${SESSION_COOKIE_NAME}=token-value` };
    expect(readSessionToken({ headers })).toBe('token-value');
    expect(readSessionToken({ headers: {} })).toBeUndefined();
  });
});
