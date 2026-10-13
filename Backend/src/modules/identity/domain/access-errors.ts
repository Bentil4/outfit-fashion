import { HttpStatus } from '@nestjs/common';
import { AppException } from '../../../shared/errors/index.js';

export function invalidCredentials(): AppException {
  return new AppException({
    status: HttpStatus.UNAUTHORIZED,
    code: 'invalid_credentials',
    message: 'The details you entered are not correct.',
  });
}

export function notSignedIn(): AppException {
  return new AppException({
    status: HttpStatus.UNAUTHORIZED,
    code: 'unauthorized',
    message: 'Sign in to continue.',
  });
}

export function accessDenied(code: string): AppException {
  return new AppException({
    status: HttpStatus.FORBIDDEN,
    code,
    message: 'You do not have access to this.',
  });
}
