const ADMIN_ORIGIN = 'http://admin.invalid';
const ADMIN_PATH = /^\/admin(\/|$)/;
const LOGIN_PATH = /^\/admin\/login(\/|$)/;

export const ADMIN_HOME = '/admin';

export function safeRedirectTarget(candidate: string | null | undefined): string {
  if (
    !candidate ||
    hasUnsafeCharacter(candidate) ||
    candidate.includes('//') ||
    !candidate.startsWith('/')
  ) {
    return ADMIN_HOME;
  }
  const parsed = new URL(candidate, ADMIN_ORIGIN);
  const isAdminPath = parsed.origin === ADMIN_ORIGIN && ADMIN_PATH.test(parsed.pathname);
  return isAdminPath && !LOGIN_PATH.test(parsed.pathname) ? candidate : ADMIN_HOME;
}

function hasUnsafeCharacter(candidate: string): boolean {
  return [...candidate].some((character) => character === '\\' || character.charCodeAt(0) < 32);
}
