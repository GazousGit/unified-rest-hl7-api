import type { PrismaClient } from '@prisma/client';
import { Router } from 'express';

export default (prisma: PrismaClient) => {
  const router = Router();

  /**
   * @openapi
   * /patients:
   *   get:
   *     summary: Get All Patients
   *     tags:
   *       - Patients
   *     responses:
   *       '200':
   *         description: Patients found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Patient'
   *       '404':
   *         description: Patients not found
   */
  router.get('/patients', async (_req, res, next) => {
    try {
      const patients = await prisma.patient.findMany();

      if (!patients) {
        return res.status(404).json({ error: 'NotFound', message: 'Patients not found' });
      }

      return res.status(200).json(patients);
    } catch (err) {
      next(err);
    }
  });

  return router;
};
