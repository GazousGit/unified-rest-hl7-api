import type { Prisma, PrismaClient } from '@prisma/client';
import { Router } from 'express';
import type { z } from 'zod';

import { validateOneOf } from '../../../core/helpers/validateOneOf';
import {
  AppointmentCreateHealthCareProSchema,
  AppointmentCreateSchedulerSchema
} from '../models/appointment';

export default (prisma: PrismaClient) => {
  const router = Router();

  /**
   * @openapi
   * /appointments:
   *   post:
   *     summary: Create an appointment (Using MedScheduler or HealthCarePro AppointmentCreate input)
   *     description: >
   *       Validates the request body against **one of** two schemas:
   *       `AppointmentCreateHealthCareProSchema` or `AppointmentCreateSchedulerSchema`. If both are valid, the server
   *       prefers the HealthCarePro model. If neither is valid, returns 400 with both error sets.
   *     tags:
   *       - Appointments
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             oneOf:
   *               - $ref: '#/components/schemas/AppointmentCreateHealthCareProSchema'
   *               - $ref: '#/components/schemas/AppointmentCreateSchedulerSchema'
   *           examples:
   *             healthCarePro:
   *               summary: HealthCarePro payload
   *               value:
   *                 appointment_type: routine
   *                 description: Consultation de suivi médical général
   *                 doctor_id: "dr-garcia"
   *                 doctor_name: "Dr. Elena Garcia"
   *                 duration_minutes: 30
   *                 start_time: "22 Mar 2024, 10:00"
   *                 end_time: "22 Mar 2024, 10:30"
   *                 notes: "Bring previous test results"
   *                 patient_id: "hcp-patient-001"
   *                 priority: normal
   *                 reason: "General check-up"
   *                 service_category: "General Practice"
   *                 service_type: "Consultation"
   *                 status: booked
   *             scheduler:
   *               summary: Scheduler payload
   *               value:
   *                 appointment_date: "20-03-2024"
   *                 appointment_time: "2:30 PM"
   *                 doctor_name: "Dr. Elena Garcia"
   *                 duration_minutes: 30
   *                 notes: "First visit"
   *                 patient_id: "hcp-patient-001"
   *                 status: scheduled
   *                 type: consultation
   *     responses:
   *       '201':
   *         description: Appointment created
   *         headers:
   *           X-Input-Model:
   *             description: Which input schema matched the request body.
   *             schema:
   *               type: string
   *               enum: [healthCarePro, scheduler]
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Appointment'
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
   *         description: Patient Not Found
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
   *                   example: The patient matching patient_id parameter was not found.
   */
  router.post(
    '/appointments',
    validateOneOf(
      {
        healthCarePro: AppointmentCreateHealthCareProSchema,
        scheduler: AppointmentCreateSchedulerSchema
      },
      'healthCarePro'
    ),
    async (_req, res, next) => {
      try {
        const model = res.locals.model as 'healthCarePro' | 'scheduler';
        const patient = await prisma.patient.findUnique({
          where: {
            id: res.locals.body.patient_id
          }
        });

        if (!patient) {
          return res.status(404).json({ error: 'NotFound', message: 'Patient Not Found' });
        }

        if (model === 'scheduler') {
          const input = res.locals.body as z.infer<typeof AppointmentCreateSchedulerSchema>;
          const start_time = `${input.appointment_date} ${input.appointment_time}`;
          const data: Prisma.AppointmentCreateInput = {
            patient: { connect: { id: input.patient_id } },
            doctor_name: input.doctor_name,
            duration_minutes: input.duration_minutes ?? 30,
            notes: input.notes ?? undefined,
            status: input.status,
            type: input.type,
            start_time
          };

          const appointment = await prisma.appointment.create({ data });
          return res.status(201).json({ model, appointment });
        }
        if (model === 'healthCarePro') {
          const input = res.locals.body as z.infer<typeof AppointmentCreateHealthCareProSchema>;
          const data: Prisma.AppointmentCreateInput = {
            patient: { connect: { id: input.patient_id } },
            type: input.appointment_type,
            description: input.description,
            doctor_id: input.doctor_id,
            doctor_name: input.doctor_name ?? undefined,
            duration_minutes: input.duration_minutes ?? 30,
            end_time: input.end_time,
            notes: input.notes ?? undefined,
            priority: input.priority,
            reason: input.reason ?? undefined,
            service_category: input.service_category ?? 'General Practice',
            service_type: input.service_type ?? 'Consultation',
            start_time: input.start_time,
            status: input.status
          };

          const appointment = await prisma.appointment.create({ data });
          return res.status(201).json(appointment);
        }
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
};
