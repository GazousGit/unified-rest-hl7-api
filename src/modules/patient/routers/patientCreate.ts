import type { PrismaClient } from '@prisma/client';
import { PatientGender, Prisma } from '@prisma/client';
import { Router } from 'express';
import type { z } from 'zod';

import { validateOneOf } from '../../../core/helpers/validateOneOf';
import { PatientCreateHealthCareProSchema, PatientCreateSchedulerSchema } from '../models/patient';

export default (prisma: PrismaClient) => {
  const router = Router();

  /**
   * @openapi
   * /patients:
   *   post:
   *     summary: Create a patient (Using MedScheduler or HealthCarePro PatientCreate input)
   *     description: >
   *       Validates the request body against one of two schemas:
   *       `PatientCreateHealthCareProSchema` or `PatientCreateSchedulerSchema`. If both are valid, the server
   *       prefers the Pro model. If neither is valid, returns 400 with both error sets.
   *     tags:
   *       - Patients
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
   *               summary: HealthCarePro payload
   *               value:
   *                 active: true
   *                 address:
   *                   city: Paris
   *                   country: FR
   *                   postal_code: "75001"
   *                   street: "10 Rue de Rivoli"
   *                 birth_date: "08.11.1978"
   *                 email: "pierre.dubois@email.com"
   *                 emergency_contact:
   *                   name: "Marie Dubois"
   *                   phone: "+33 6 12 34 56 78"
   *                   relationship: "spouse"
   *                 first_name: "Pierre"
   *                 gender: "male"
   *                 last_name: "Dubois"
   *                 middle_name: "Jean"
   *                 phone: "+33 1 23 45 67 89"
   *             scheduler:
   *               summary: Scheduler payload
   *               value:
   *                 address: "10 Rue de Rivoli, 75001 Paris, FR"
   *                 birth_date: "15/03/1985"
   *                 email: "pierre.dubois@email.com"
   *                 first_name: "Pierre"
   *                 last_name: "Dubois"
   *                 phone: "+33 1 23 45 67 89"
   *     responses:
   *       '201':
   *         description: Patient created
   *         headers:
   *           X-Input-Model:
   *             description: Which input schema matched the request body.
   *             schema:
   *               type: string
   *               enum: [healthCarePro, scheduler]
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
   */
  router.post(
    '/patients',
    validateOneOf(
      {
        healthCarePro: PatientCreateHealthCareProSchema,
        scheduler: PatientCreateSchedulerSchema
      },
      'healthCarePro'
    ),
    async (_req, res, next) => {
      try {
        const model = res.locals.model as 'healthCarePro' | 'scheduler';

        let newPatient;
        if (model === 'scheduler') {
          const input = res.locals.body as z.infer<typeof PatientCreateSchedulerSchema>;
          const data: Prisma.PatientCreateInput = {
            first_name: input.first_name,
            last_name: input.last_name,
            birth_date: input.birth_date,
            email: input.email ?? undefined,
            phone: input.phone,
            completeAddress: input.address ?? undefined
          };
          newPatient = await prisma.patient.create({
            data
          });
        }
        if (model === 'healthCarePro') {
          const input = res.locals.body as z.infer<typeof PatientCreateHealthCareProSchema>;
          const data: Prisma.PatientCreateInput = {
            first_name: input.first_name,
            last_name: input.last_name,
            birth_date: input.birth_date,
            email: input.email,
            phone: input.phone ?? undefined,
            middle_name: input.middle_name ?? undefined,
            gender: input.gender ?? PatientGender.unknown,
            address:
              input.address === undefined
                ? undefined
                : input.address === null
                  ? Prisma.DbNull
                  : input.address,
            emergency_contact:
              input.emergency_contact === undefined
                ? undefined
                : input.emergency_contact === null
                  ? Prisma.DbNull
                  : input.emergency_contact,
            patient_number: input.patient_number
          };
          newPatient = await prisma.patient.create({
            data
          });
        }

        return res.status(201).json({
          model,
          newPatient
        });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
};
