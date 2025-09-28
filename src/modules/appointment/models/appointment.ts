import { z } from 'zod';

export const AppointmentTypeHCP = z.enum(['routine', 'followup', 'emergency', 'specialist']);

export const AppointmentPriorityHCP = z.enum(['low', 'normal', 'high', 'urgent']);

export const AppointmentStatusHCP = z.enum(['booked', 'confirmed', 'completed', 'cancelled']);

export const AppointmentStatusScheduler = z.enum([
  'scheduled',
  'confirmed',
  'completed',
  'cancelled'
]);

export const AppointmentTypeScheduler = z.enum([
  'consultation',
  'specialist',
  'emergency',
  'followup'
]);

export const AppointmentCreateHealthCareProSchema = z.object({
  appointment_type: AppointmentTypeHCP.optional().default('routine'),
  description: z.string().trim().min(1, 'description is required'),
  doctor_id: z.string().trim().min(1, 'doctor_id is required'),
  doctor_name: z.string().trim().optional(),
  duration_minutes: z.coerce.number().int().positive().optional().default(30),
  end_time: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  patient_id: z.string().trim().min(1, 'patient_id is required'),
  priority: AppointmentPriorityHCP.optional().default('normal'),
  reason: z.string().trim().optional(),
  service_category: z.string().trim().optional().default('General Practice'),
  service_type: z.string().trim().optional().default('Consultation'),
  start_time: z.string().trim().optional(),
  status: AppointmentStatusHCP.optional().default('booked')
});

export const AppointmentCreateSchedulerSchema = z.object({
  appointment_date: z.string().trim().min(1, 'appointment_date is required'),
  appointment_time: z.string().trim().min(1, 'appointment_time is required'),
  doctor_name: z.string().trim().min(1, 'doctor_name is required'),
  duration_minutes: z.coerce.number().int().positive().optional().default(30),
  notes: z.string().trim().optional(),
  patient_id: z.string().trim().min(1, 'patient_id is required'),
  status: AppointmentStatusScheduler.optional().default('scheduled'),
  type: AppointmentTypeScheduler.optional().default('consultation')
});

export type AppointmentCreateHealthCareProInput = z.input<
  typeof AppointmentCreateHealthCareProSchema
>;
export type AppointmentCreateHealthCarePro = z.output<typeof AppointmentCreateHealthCareProSchema>;
export type AppointmentCreateSchedulerInput = z.input<typeof AppointmentCreateSchedulerSchema>;
export type AppointmentCreateScheduler = z.output<typeof AppointmentCreateSchedulerSchema>;
