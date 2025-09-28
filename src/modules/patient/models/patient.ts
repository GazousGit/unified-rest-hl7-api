import { z } from 'zod';

export const PatientGender = z.enum(['male', 'female', 'other', 'unknown']);

const NonEmpty = z.string().trim().min(1);
const Email = z.email();

const BirthDateHealthCarePro = z
  .string()
  .trim()
  .regex(/^\d{2}\.\d{2}\.\d{4}$/, 'Use DD.MM.YYYY');

const BirthDateSheduler = z
  .string()
  .trim()
  .regex(/^\d{2}[-/]\d{2}[-/]\d{4}$/, 'Use DD-MM-YYYY or DD/MM/YYYY');

export const PatientCreateHealthCareProSchema = z.object({
  active: z.boolean().optional().default(true),
  address: z
    .object({
      city: z.string().trim().optional(),
      country: z.string().trim().optional(),
      postal_code: z.string().trim().optional(),
      street: z.string().trim().optional()
    })
    .optional(),
  birth_date: BirthDateHealthCarePro,
  email: Email,
  emergency_contact: z
    .object({
      name: z.string().trim().optional(),
      phone: z.string().trim().optional(),
      relationship: z.string().trim().optional()
    })
    .partial()
    .nullable()
    .optional(),
  first_name: NonEmpty,
  gender: PatientGender.optional(),
  last_name: NonEmpty,
  middle_name: z.string().trim().optional(),
  patient_number: z.string().trim().optional(),
  phone: z.string().trim().optional()
});

export const PatientCreateSchedulerSchema = z.object({
  address: z.string().trim().optional(),
  birth_date: BirthDateSheduler,
  email: Email.optional(),
  first_name: NonEmpty,
  last_name: NonEmpty,
  phone: NonEmpty
});

export type PatientCreateSchedulerInput = z.input<typeof PatientCreateSchedulerSchema>;
export type PatientCreateScheduler = z.output<typeof PatientCreateSchedulerSchema>;
export type PatientCreateHealthCareProInput = z.input<typeof PatientCreateHealthCareProSchema>;
export type PatientCreateHealthCarePro = z.output<typeof PatientCreateHealthCareProSchema>;
