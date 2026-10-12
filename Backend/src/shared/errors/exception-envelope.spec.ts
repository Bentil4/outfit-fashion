import { HttpException, HttpStatus } from '@nestjs/common';
import { AppException } from './app-exception.js';
import { resolveError } from './exception-envelope.js';

describe('resolveError', () => {
  it('returns the envelope of an AppException unchanged', () => {
    const exception = new AppException({ status: 409, code: 'conflict', message: 'Taken.' });
    expect(resolveError(exception)).toEqual({
      status: 409,
      envelope: { code: 'conflict', message: 'Taken.' },
    });
  });

  it('derives the code from the status of a Nest HttpException', () => {
    const { status, envelope } = resolveError(new HttpException('Nope', HttpStatus.NOT_FOUND));
    expect(status).toBe(404);
    expect(envelope).toEqual({ code: 'not_found', message: 'Nope' });
  });

  it('reports an exposed body-parser style error as a client error', () => {
    const exception = Object.assign(new SyntaxError('Unexpected token'), {
      status: 400,
      expose: true,
    });
    expect(resolveError(exception)).toEqual({
      status: 400,
      envelope: { code: 'bad_request', message: 'Unexpected token' },
    });
  });

  it('hides the message of an unknown error behind internal_error', () => {
    expect(resolveError(new Error('secret connection string'))).toEqual({
      status: 500,
      envelope: { code: 'internal_error', message: 'Something went wrong.' },
    });
  });

  it('does not expose a 5xx error that merely carries a status', () => {
    const exception = Object.assign(new Error('boom'), { status: 503, expose: true });
    expect(resolveError(exception).status).toBe(500);
  });
});
