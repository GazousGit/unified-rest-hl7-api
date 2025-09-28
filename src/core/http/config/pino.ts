import pino from 'pino';
import pinoHttp from 'pino-http';

export const baseLogger = pino({
  level: process.env.LOG_LEVEL ?? 'info'
});

export function loggerMiddleware() {
  return pinoHttp({
    logger: baseLogger,
    customLogLevel: (_req, res, err) => {
      if (err) return 'error';
      const status = res.statusCode;
      if (status >= 500) return 'error';
      if (status >= 400) return 'warn';
      return 'info';
    },
    genReqId: (req) => (req.headers['x-request-id'] as string) ?? undefined
  });
}
