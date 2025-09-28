/*
  Warnings:

  - You are about to drop the column `appointment_type` on the `Appointment` table. All the data in the column will be lost.

*/
-- AlterEnum
ALTER TYPE "public"."AppointmentStatus" ADD VALUE 'scheduled';

-- AlterEnum
ALTER TYPE "public"."AppointmentType" ADD VALUE 'consultation';

-- AlterTable
ALTER TABLE "public"."Appointment" DROP COLUMN "appointment_type",
ADD COLUMN     "type" "public"."AppointmentType",
ALTER COLUMN "description" DROP NOT NULL,
ALTER COLUMN "doctor_id" DROP NOT NULL,
ALTER COLUMN "doctor_name" DROP NOT NULL,
ALTER COLUMN "duration_minutes" DROP NOT NULL,
ALTER COLUMN "end_time" DROP NOT NULL,
ALTER COLUMN "notes" DROP NOT NULL,
ALTER COLUMN "patient_name" DROP NOT NULL,
ALTER COLUMN "priority" DROP NOT NULL,
ALTER COLUMN "reason" DROP NOT NULL,
ALTER COLUMN "service_category" DROP NOT NULL,
ALTER COLUMN "service_type" DROP NOT NULL,
ALTER COLUMN "start_time" DROP NOT NULL,
ALTER COLUMN "status" DROP NOT NULL,
ALTER COLUMN "end_date" DROP NOT NULL,
ALTER COLUMN "start_date" DROP NOT NULL;
