import helmet from 'helmet';

export function helmetMiddleware() {
  return helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  });
}
