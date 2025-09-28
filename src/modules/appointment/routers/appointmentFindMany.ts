import type { PrismaClient } from '@prisma/client';
import { Router } from 'express';

export default (prisma: PrismaClient) => {
  const router = Router();

  /**
   * @openapi
   * /appointments:
   *   get:
   *     summary: Get All appointments
   *     tags:
   *       - Appointments
   *     responses:
   *       '200':
   *         description: appointments found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Appointment'
   *       '404':
   *         description: appointments not found
   */
  router.get('/appointments', async (_req, res, next) => {
    try {
      const appointments = await prisma.appointment.findMany();

      if (!appointments) {
        return res.status(404).json({ error: 'NotFound', message: 'appointments not found' });
      }

      return res.status(200).json(appointments);
    } catch (err) {
      next(err);
    }
  });

  return router;
};
