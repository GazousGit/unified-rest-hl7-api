import type { PrismaClient } from '@prisma/client';
import { PatientGender, Prisma } from '@prisma/client';
import { Router } from 'express';
import type { z } from 'zod';

import { validateOneOf } from '../../../core/helpers/validateOneOf';
import { PatientCreateHealthCareProSchema, PatientCreateSchedulerSchema } from '../models/patient';

export default (prisma: PrismaClient) => {
  const router = Router();
  const PatientUpdateHealthCareProSchema = PatientCreateHealthCareProSchema.partial();
  const PatientUpdateSchedulerSchema = PatientCreateSchedulerSchema.partial();

  /**
   * @openapi
   * /patients/{id}:
   *   put:
   *     summary: Update a patient (Using MedScheduler or HealthCarePro AppointmentCreate input)
   *     description: >
   *       Validates the request body against **one of** two schemas
   *       (`PatientCreateHealthCareProSchema` or `PatientCreateSchedulerSchema`) but as **partial** updates.
   *       Only provided fields are updated. If both schemas are valid, the server prefers HealthCarePro.
   *     tags:
   *       - Patients
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             oneOf:
   *               - $ref: '#/components/schemas/PatientCreateHealthCareProSchema'
   *               - $ref: '#/components/schemas/PatientCreateSchedulerSchema'
   *           examples:
   *             healthCarePro:
   *               summary: Partial HealthCarePro update
   *               value:
   *                 email: "new.mail@example.com"
   *                 emergency_contact:
   *                   phone: "+33 6 00 00 00 00"
   *             scheduler:
   *               summary: Partial Scheduler update
   *               value:
   *                 address: "12 Avenue des Champs-Élysées, 75008 Paris, FR"
   *                 phone: "+33 1 23 45 67 89"
   *     responses:
   *       '200':
   *         description: Patient updated
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Patient'
   *       '400':
   *         description: Validation failed for both schemas
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: ValidationError
   *                 message:
   *                   type: string
   *                   example: Payload does not match any accepted schema.
   *       '404':
   *         description: Patient not found
   */
  router.put(
    '/patients/:id',
    validateOneOf(
      {
        healthCarePro: PatientUpdateHealthCareProSchema,
        scheduler: PatientUpdateSchedulerSchema
      },
      'healthCarePro'
    ),
    async (req, res, next) => {
      try {
        const id = req.params.id;
        const model = res.locals.model as 'healthCarePro' | 'scheduler';
        const data: Prisma.PatientUpdateInput = {};

        if (model === 'scheduler') {
          const input = res.locals.body as z.infer<typeof PatientUpdateSchedulerSchema>;

          if (input.first_name !== undefined) data.first_name = input.first_name;
          if (input.last_name !== undefined) data.last_name = input.last_name;
          if (input.birth_date !== undefined) data.birth_date = input.birth_date;
          if (input.email !== undefined) data.email = input.email;
          if (input.phone !== undefined) data.phone = input.phone;
          if (input.address !== undefined) data.completeAddress = input.address;
        }
        if (model === 'healthCarePro') {
          const input = res.locals.body as z.infer<typeof PatientUpdateHealthCareProSchema>;
          const emergency_contact =
            input.emergency_contact === undefined
              ? undefined
              : input.emergency_contact === null
                ? Prisma.DbNull
                : input.emergency_contact;
          const addressJson = input.address === undefined ? undefined : (input.address as any);

          if (input.first_name !== undefined) data.first_name = input.first_name;
          if (input.last_name !== undefined) data.last_name = input.last_name;
          if (input.birth_date !== undefined) data.birth_date = input.birth_date;
          if (input.email !== undefined) data.email = input.email;
          if (input.phone !== undefined) data.phone = input.phone;
          if (input.middle_name !== undefined) data.middle_name = input.middle_name;
          if (input.gender !== undefined) data.gender = input.gender ?? PatientGender.unknown;
          if (input.patient_number !== undefined) data.patient_number = input.patient_number;
          if (addressJson !== undefined) data.address = addressJson;
          if (emergency_contact !== undefined) data.emergency_contact = emergency_contact;
        }

        const patient = await prisma.patient.update({
          where: { id },
          data
        });

        return res.status(200).json(patient);
      } catch (err: any) {
        if (err?.code === 'P2025') {
          return res.status(404).json({ error: 'NotFound', message: 'Patient not found' });
        }
        next(err);
      }
    }
  );

  return router;
};
