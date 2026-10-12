import { HttpException } from '@nestjs/common';
import type { ErrorEnvelope } from './error-envelope.js';

export interface AppExceptionOptions {
  status: number;
  code: string;
  message: string;
  details?: unknown;
}

export class AppException extends HttpException {
  readonly envelope: ErrorEnvelope;

  constructor({ status, code, message, details }: AppExceptionOptions) {
    super(message, status);
    this.envelope = details === undefined ? { code, message } : { code, message, details };
  }
}
