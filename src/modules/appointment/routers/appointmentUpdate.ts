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
  const AppointmentUpdateHealthCareProSchema = AppointmentCreateHealthCareProSchema.partial();
  const AppointmentUpdateSchedulerSchema = AppointmentCreateSchedulerSchema.partial();

  /**
   * @openapi
   * /appointments/{id}:
   *   put:
   *     summary: Update an appointment (Using MedScheduler or HealthCarePro AppointmentCreate input)
   *     description: >
   *       Validates the body against **one of** the two appointment schemas (partial forms of the create models).
   *       Only provided fields are updated. If both are valid, the server prefers HealthCarePro.
   *     tags:
   *       - Appointments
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
   *               - $ref: '#/components/schemas/AppointmentCreateHealthCareProSchema'
   *               - $ref: '#/components/schemas/AppointmentCreateSchedulerSchema'
   *           examples:
   *             healthCarePro:
   *               summary: Partial HealthCarePro update
   *               value:
   *                 description: "Updated description"
   *                 end_time: "22 Mar 2024, 10:45"
   *                 status: "confirmed"
   *             scheduler:
   *               summary: Partial Scheduler update
   *               value:
   *                 appointment_date: "21-03-2024"
   *                 appointment_time: "3:00 PM"
   *                 status: "confirmed"
   *     responses:
   *       '200':
   *         description: Appointment updated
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
   *         description: Appointment not found
   */
  router.put(
    '/appointments/:id',
    validateOneOf(
      {
        healthCarePro: AppointmentUpdateHealthCareProSchema,
        scheduler: AppointmentUpdateSchedulerSchema
      },
      'healthCarePro'
    ),
    async (req, res, next) => {
      try {
        const { id } = req.params;
        const model = res.locals.model as 'healthCarePro' | 'scheduler';
        const data: Prisma.AppointmentUpdateInput = {};

        if (model === 'scheduler') {
          const input = res.locals.body as z.infer<typeof AppointmentUpdateSchedulerSchema>;

          if (input.patient_id !== undefined) {
            data.patient = {
              connect: {
                id: input.patient_id
              }
            };
          }
          if (input.doctor_name !== undefined) data.doctor_name = input.doctor_name;
          if (input.duration_minutes !== undefined) data.duration_minutes = input.duration_minutes;
          if (input.notes !== undefined) data.notes = input.notes;
          if (input.status !== undefined) data.status = input.status;
          if (input.type !== undefined) data.type = input.type;
          if (input.appointment_date !== undefined && input.appointment_time !== undefined) {
            data.start_time = `${input.appointment_date} ${input.appointment_time}`;
          }
        }
        if (model === 'healthCarePro') {
          const input = res.locals.body as z.infer<typeof AppointmentUpdateHealthCareProSchema>;

          if (input.patient_id !== undefined) {
            data.patient = { connect: { id: input.patient_id } };
          }
          if (input.appointment_type !== undefined) data.type = input.appointment_type;
          if (input.description !== undefined) data.description = input.description;
          if (input.doctor_id !== undefined) data.doctor_id = input.doctor_id;
          if (input.doctor_name !== undefined) data.doctor_name = input.doctor_name;
          if (input.duration_minutes !== undefined) data.duration_minutes = input.duration_minutes;
          if (input.end_time !== undefined) data.end_time = input.end_time;
          if (input.notes !== undefined) data.notes = input.notes;
          if (input.priority !== undefined) data.priority = input.priority;
          if (input.reason !== undefined) data.reason = input.reason;
          if (input.service_category !== undefined) data.service_category = input.service_category;
          if (input.service_type !== undefined) data.service_type = input.service_type;
          if (input.start_time !== undefined) data.start_time = input.start_time;
          if (input.status !== undefined) data.status = input.status;
        }

        const appointment = await prisma.appointment.update({
          where: { id },
          data
        });

        return res.status(200).json(appointment);
      } catch (err: any) {
        if (err?.code === 'P2025') {
          return res.status(404).json({ error: 'NotFound', message: 'Appointment not found' });
        }
        next(err);
      }
    }
  );

  return router;
};
