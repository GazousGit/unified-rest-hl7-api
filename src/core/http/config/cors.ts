import cors, { type CorsOptions } from 'cors';

export function corsMiddleware(options?: CorsOptions) {
  return cors({
    origin: true,
    credentials: false,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
    ...options
  });
}
