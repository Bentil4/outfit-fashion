import type { Request } from 'express';

export const CSRF_HEADER = 'x-requested-with';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function isCsrfHeaderMissing(request: Pick<Request, 'method' | 'headers'>): boolean {
  if (!STATE_CHANGING_METHODS.has(request.method.toUpperCase())) {
    return false;
  }
  return !request.headers[CSRF_HEADER];
}
