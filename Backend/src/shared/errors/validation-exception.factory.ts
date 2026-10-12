import { HttpStatus } from '@nestjs/common';
import type { ValidationError } from 'class-validator';
import { AppException } from './app-exception.js';

interface FieldIssue {
  field: string;
  issues: string[];
}

export function createValidationException(errors: ValidationError[]): AppException {
  return new AppException({
    status: HttpStatus.BAD_REQUEST,
    code: 'validation_failed',
    message: 'The request is invalid.',
    details: errors.flatMap((error) => toFieldIssues(error)),
  });
}

function toFieldIssues(error: ValidationError, parentField = ''): FieldIssue[] {
  const field = parentField ? `${parentField}.${error.property}` : error.property;
  const own = error.constraints ? [{ field, issues: Object.values(error.constraints) }] : [];
  const nested = (error.children ?? []).flatMap((child) => toFieldIssues(child, field));
  return [...own, ...nested];
}
