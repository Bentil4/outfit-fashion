import { HttpStatus } from '@nestjs/common';
import type { ValidationError } from 'class-validator';
import { AppException } from './app-exception.js';

export function createValidationException(errors: ValidationError[]): AppException {
  return new AppException({
    status: HttpStatus.BAD_REQUEST,
    code: 'validation_failed',
    message: 'The request is invalid.',
    details: errors.map(toFieldIssue),
  });
}

function toFieldIssue(error: ValidationError): { field: string; issues: string[] } {
  return { field: error.property, issues: Object.values(error.constraints ?? {}) };
}
