/*
  Warnings:

  - Added the required column `end_date` to the `Appointment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `start_date` to the `Appointment` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Appointment" ADD COLUMN     "end_date" TEXT NOT NULL,
ADD COLUMN     "start_date" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."Patient" ALTER COLUMN "email" DROP NOT NULL,
ALTER COLUMN "phone" DROP NOT NULL;
