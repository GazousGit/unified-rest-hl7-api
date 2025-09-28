-- CreateEnum
CREATE TYPE "public"."AppointmentType" AS ENUM ('routine', 'followup', 'emergency', 'specialist');

-- CreateEnum
CREATE TYPE "public"."AppointmentPriority" AS ENUM ('low', 'high', 'normal', 'urgent');

-- CreateEnum
CREATE TYPE "public"."AppointmentStatus" AS ENUM ('booked', 'confirmed', 'completed', 'cancelled');

-- CreateEnum
CREATE TYPE "public"."PatientGender" AS ENUM ('male', 'female');

-- CreateTable
CREATE TABLE "public"."Appointment" (
    "id" TEXT NOT NULL,
    "appointment_type" "public"."AppointmentType" NOT NULL,
    "description" TEXT NOT NULL,
    "doctor_id" TEXT NOT NULL,
    "doctor_name" TEXT NOT NULL,
    "duration_minutes" INTEGER NOT NULL,
    "end_time" TEXT NOT NULL,
    "notes" TEXT NOT NULL,
    "patient_id" TEXT NOT NULL,
    "patient_name" TEXT NOT NULL,
    "priority" "public"."AppointmentPriority" NOT NULL,
    "reason" TEXT NOT NULL,
    "service_category" TEXT NOT NULL,
    "service_type" TEXT NOT NULL,
    "start_time" TEXT NOT NULL,
    "status" "public"."AppointmentStatus" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Appointment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Patient" (
    "id" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "birth_date" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "address" JSONB NOT NULL,
    "middle_name" TEXT,
    "emergency_contact" JSONB,
    "gender" "public"."PatientGender",
    "patient_number" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Patient_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."Appointment" ADD CONSTRAINT "Appointment_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "public"."Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
