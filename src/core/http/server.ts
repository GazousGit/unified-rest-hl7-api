import type { PrismaClient } from '@prisma/client';
import express from 'express';

import {
  appointmentCreate,
  appointmentDelete,
  appointmentFindMany,
  appointmentFindOne,
  appointmentUpdate
} from '../../modules/appointment/routers';
import {
  patientCreate,
  patientFindMany,
  patientFindOne,
  patientSampleHL7,
  patientUpdate
} from '../../modules/patient/routers';
import { corsMiddleware } from './config/cors';
import { helmetMiddleware } from './config/helmet';
import { jsonParser } from './config/json';
import { loggerMiddleware } from './config/pino';
import { rateLimitMiddleware } from './config/rateLimit';
import { setupSwagger } from './config/swagger';
import { errorHandler } from './errors/errorHandler';
import { notFoundHandler } from './errors/notFound';

export async function createExpressServer(prisma: PrismaClient): Promise<express.Application> {
  const app = express();
  setupSwagger(app);

  app.use(corsMiddleware());
  app.use(loggerMiddleware());
  app.use(helmetMiddleware());
  app.use(jsonParser());
  app.use(rateLimitMiddleware());

  /**
   * @openapi
   * /health:
   *   get:
   *     summary: Health check
   *     description: Returns a simple status payload to confirm the API is running.
   *     tags:
   *       - Health
   *     responses:
   *       '200':
   *         description: API is up and running
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: ok
   */
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // appointments
  app.use('/', appointmentCreate(prisma));
  app.use('/', appointmentDelete(prisma));
  app.use('/', appointmentFindMany(prisma));
  app.use('/', appointmentFindOne(prisma));
  app.use('/', appointmentUpdate(prisma));

  // patients
  app.use('/', patientCreate(prisma));
  app.use('/', patientFindMany(prisma));
  app.use('/', patientFindOne(prisma));
  app.use('/', patientUpdate(prisma));

  // hl7
  app.use('/hl7', express.raw({ type: ['application/hl7-v2', 'text/plain'] }));
  app.use('/hl7', patientSampleHL7(prisma));

  // error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
