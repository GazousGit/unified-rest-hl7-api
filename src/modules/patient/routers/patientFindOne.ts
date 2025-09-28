import type { PrismaClient } from '@prisma/client';
import { Router } from 'express';

export default (prisma: PrismaClient) => {
  const router = Router();

  /**
   * @openapi
   * /patients/{id}:
   *   get:
   *     summary: Get a patient by id
   *     tags:
   *       - Patients
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       '200':
   *         description: Patient found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Patient'
   *       '404':
   *         description: Patient not found
   */
  router.get('/patients/:id', async (req, res, next) => {
    try {
      const { id } = req.params;

      const patient = await prisma.patient.findUnique({
        where: { id }
      });

      if (!patient) {
        return res.status(404).json({ error: 'NotFound', message: 'Patient not found' });
      }

      return res.status(200).json(patient);
    } catch (err) {
      next(err);
    }
  });

  return router;
};
