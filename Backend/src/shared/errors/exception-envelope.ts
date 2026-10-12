import { HttpException, HttpStatus } from '@nestjs/common';
import { AppException } from './app-exception.js';
import type { ErrorEnvelope } from './error-envelope.js';

export interface ResolvedError {
  status: number;
  envelope: ErrorEnvelope;
}

export function resolveError(exception: unknown): ResolvedError {
  if (exception instanceof AppException) {
    return { status: exception.getStatus(), envelope: exception.envelope };
  }
  if (exception instanceof HttpException) {
    return { status: exception.getStatus(), envelope: envelopeFromHttpException(exception) };
  }
  return {
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    envelope: { code: 'internal_error', message: 'Something went wrong.' },
  };
}

function envelopeFromHttpException(exception: HttpException): ErrorEnvelope {
  const status = exception.getStatus();
  return { code: codeForStatus(status), message: exception.message };
}

function codeForStatus(status: number): string {
  const name = HttpStatus[status];
  return name ? name.toLowerCase() : `http_${status}`;
}
