import { HttpException, HttpStatus } from '@nestjs/common';
import { AppException } from './app-exception.js';
import type { ErrorEnvelope } from './error-envelope.js';

interface ExposedClientError {
  expose: true;
  status: number;
  message: string;
}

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
  if (isExposedClientError(exception)) {
    return { status: exception.status, envelope: envelopeFor(exception.status, exception.message) };
  }
  return {
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    envelope: { code: 'internal_error', message: 'Something went wrong.' },
  };
}

function envelopeFromHttpException(exception: HttpException): ErrorEnvelope {
  return envelopeFor(exception.getStatus(), exception.message);
}

function envelopeFor(status: number, message: string): ErrorEnvelope {
  return { code: codeForStatus(status), message };
}

// Express body-parser throws http-errors objects that are not Nest HttpExceptions.
function isExposedClientError(exception: unknown): exception is ExposedClientError {
  if (typeof exception !== 'object' || exception === null) {
    return false;
  }
  const { expose, status, message } = exception as Partial<ExposedClientError>;
  return (
    expose === true &&
    typeof message === 'string' &&
    typeof status === 'number' &&
    status >= HttpStatus.BAD_REQUEST &&
    status < HttpStatus.INTERNAL_SERVER_ERROR
  );
}

function codeForStatus(status: number): string {
  const name = HttpStatus[status];
  return name ? name.toLowerCase() : `http_${status}`;
}
