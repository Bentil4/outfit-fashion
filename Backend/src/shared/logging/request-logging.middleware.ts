import type { NextFunction, Request, Response } from 'express';
import type { Logger } from 'pino';
import { generateUuidV7 } from '../ids/index.js';

export const REQUEST_ID_HEADER = 'x-request-id';

export function createRequestLogger(logger: Logger) {
  return (request: Request, response: Response, next: NextFunction): void => {
    const requestId = generateUuidV7();
    const startedAt = process.hrtime.bigint();
    response.setHeader(REQUEST_ID_HEADER, requestId);
    response.on('finish', () => {
      logger.info(
        describeRequest({ request, response, requestId, startedAt }),
        'request completed',
      );
    });
    next();
  };
}

interface RequestSummaryInput {
  request: Request;
  response: Response;
  requestId: string;
  startedAt: bigint;
}

function describeRequest({ request, response, requestId, startedAt }: RequestSummaryInput) {
  const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
  return {
    requestId,
    method: request.method,
    path: request.path,
    status: response.statusCode,
    durationMs: Math.round(durationMs),
  };
}
