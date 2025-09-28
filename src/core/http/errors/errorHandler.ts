import type { ErrorRequestHandler } from 'express';

import { baseLogger } from '../config/pino';

type Problem = {
  error: string;
  message: string;
  details?: unknown;
  requestId?: string;
};

export const errorHandler: ErrorRequestHandler = (err, req, res) => {
  const status = typeof (err as any)?.status === 'number' ? (err as any).status : 500;

  const body: Problem = {
    error: (err?.name as string) || 'Error',
    message:
      (err?.message as string) || (status === 500 ? 'Internal Server Error' : 'Request failed'),
    requestId: (req.headers['x-request-id'] as string) || undefined
  };

  baseLogger.error(
    {
      status,
      path: req.originalUrl,
      method: req.method,
      err
    },
    'request_error'
  );

  res.status(status).json(body);
};
