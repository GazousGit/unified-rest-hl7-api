import type { PrismaClient } from '@prisma/client';
import { Router } from 'express';

export default (prisma: PrismaClient) => {
  const router = Router();

  /**
   * @openapi
   * /appointments/{id}:
   *   delete:
   *     summary: Delete a appointment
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
   *         description: appointment deleted
   *       '404':
   *         description: appointment not found
   */
  router.delete('/appointments/:id', async (req, res, next) => {
    try {
      const { id } = req.params;

      await prisma.appointment.delete({
        where: { id }
      });

      return res.status(200).send();
    } catch (err: any) {
      if (err?.code === 'P2025') {
        return res.status(404).json({ error: 'NotFound', message: 'appointment not found' });
      }
      next(err);
    }
  });

  return router;
};
