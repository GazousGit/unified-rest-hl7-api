import type { RequestHandler } from 'express';
import type { z } from 'zod';

export function validateOneOf<
  S extends Record<string, z.ZodTypeAny>,
  L extends Extract<keyof S, string>
>(schemas: S, preferred: L): RequestHandler {
  const labels = Object.keys(schemas) as L[];

  if (labels.length === 0) {
    throw new Error('validateOneOf requires at least one schema');
  }

  return async (req, res, next) => {
    const parseWith = async (label: L) => ({
      label,
      parsed: await schemas[label].safeParseAsync(req.body)
    });

    // Try the "preferred schema first"
    const pref = await parseWith(preferred);
    if (pref.parsed.success) {
      res.locals.model = pref.label;
      res.locals.body = pref.parsed.data;
      res.setHeader('X-Input-Model', String(pref.label));
      return next();
    }

    // Try the other schemas
    for (const label of labels) {
      if (label === preferred) continue;
      const r = await parseWith(label);
      if (r.parsed.success) {
        res.locals.model = r.label;
        res.locals.body = r.parsed.data;
        res.setHeader('X-Input-Model', String(r.label));
        return next();
      }
    }

    // Returns an error if no schema matched the input
    const attempts = await Promise.all(labels.map(parseWith));
    const issues = Object.fromEntries(
      attempts.map(({ label, parsed }) => [
        label as string,
        parsed.success ? [] : parsed.error.issues
      ])
    );

    return res.status(400).json({
      error: 'ValidationError',
      message: 'Payload does not match any accepted schema.',
      issues
    });
  };
}
