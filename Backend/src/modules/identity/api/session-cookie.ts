import { parseCookie, stringifySetCookie } from 'cookie';
import type { Request, Response } from 'express';
import type { AuthConfig } from '../../../shared/config/index.js';

export const SESSION_COOKIE_NAME = 'outfits_session';

export function readSessionToken(request: Pick<Request, 'headers'>): string | undefined {
  const header = request.headers.cookie;
  return header ? parseCookie(header)[SESSION_COOKIE_NAME] : undefined;
}

export function setSessionCookie(
  response: Pick<Response, 'append'>,
  session: { token: string; expiresAt: Date },
  cookieSettings: AuthConfig['cookie'],
): void {
  response.append(
    'Set-Cookie',
    stringifySetCookie({
      name: SESSION_COOKIE_NAME,
      value: session.token,
      expires: session.expiresAt,
      path: '/',
      httpOnly: true,
      secure: cookieSettings.secure,
      sameSite: cookieSettings.sameSite,
    }),
  );
}

export function clearSessionCookie(
  response: Pick<Response, 'append'>,
  cookieSettings: AuthConfig['cookie'],
): void {
  setSessionCookie(response, { token: '', expiresAt: new Date(0) }, cookieSettings);
}
