import { Page, Request } from '@playwright/test';

const PENDING = { pendingToken: 'pending-1', maskedPhone: '024 *** 4567' };
const USER = { id: 'u1', name: 'Ama', role: 'admin' };

export interface AuthApiOptions {
  loginReply?: { status: number; body: object };
  verifyReply?: { status: number; body: object };
  forgotReply?: { status: number; body: object };
  resetReply?: { status: number; body?: object };
}

export const FORGOT_CONFIRMATION = 'If that account exists, we sent a code on WhatsApp.';

export interface AuthApiMock {
  readonly requests: Request[];
}

export async function mockAuthApi(page: Page, options: AuthApiOptions = {}): Promise<AuthApiMock> {
  const requests: Request[] = [];
  let signedIn = false;
  await page.route('**/api/v1/auth/**', async (route) => {
    const request = route.request();
    requests.push(request);
    const path = new URL(request.url()).pathname;
    const reply = replyFor(path, signedIn, options);
    signedIn = signedIn || (path.endsWith('/verify') && reply.status === 200);
    await route.fulfill(
      reply.body === undefined
        ? { status: reply.status }
        : { status: reply.status, json: reply.body },
    );
  });
  return { requests };
}

function replyFor(
  path: string,
  signedIn: boolean,
  options: AuthApiOptions,
): { status: number; body?: object } {
  if (path.endsWith('/forgot')) {
    return options.forgotReply ?? { status: 202, body: { message: FORGOT_CONFIRMATION } };
  }
  if (path.endsWith('/reset')) {
    return options.resetReply ?? { status: 204 };
  }
  if (path.endsWith('/login')) {
    return options.loginReply ?? { status: 200, body: PENDING };
  }
  if (path.endsWith('/verify')) {
    return options.verifyReply ?? { status: 200, body: USER };
  }
  if (path.endsWith('/me')) {
    return signedIn ? { status: 200, body: USER } : unauthorised();
  }
  return { status: 200, body: PENDING };
}

function unauthorised() {
  return { status: 401, body: { code: 'not_signed_in', message: 'Sign in to continue.' } };
}
