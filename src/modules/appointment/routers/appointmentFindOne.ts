import type { PrismaClient } from '@prisma/client';
import { Router } from 'express';

export default (prisma: PrismaClient) => {
  const router = Router();

  /**
   * @openapi
   * /appointments/{id}:
   *   get:
   *     summary: Get a appointment by id
   *     tags:
   *       - Appointments
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       '200':
   *         description: appointment found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Appointment'
   *       '404':
   *         description: appointment not found
   */
  router.get('/appointments/:id', async (req, res, next) => {
    try {
      const { id } = req.params;

      const appointment = await prisma.appointment.findUnique({
        where: { id }
      });

      if (!appointment) {
        return res.status(404).json({ error: 'NotFound', message: 'appointment not found' });
      }

      return res.status(200).json(appointment);
    } catch (err) {
      next(err);
    }
  });

  return router;
};
