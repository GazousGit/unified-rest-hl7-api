import rateLimit from 'express-rate-limit';

export function rateLimitMiddleware() {
  const windowMs = Number(60_000);
  const max = Number(120);

  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too Many Requests',
      message: 'Rate limit exceeded. Please try again later.'
    }
  });
}
