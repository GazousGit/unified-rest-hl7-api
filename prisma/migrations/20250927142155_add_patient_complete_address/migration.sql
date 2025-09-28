-- AlterTable
ALTER TABLE "public"."Patient" ADD COLUMN     "completeAddress" TEXT,
ALTER COLUMN "address" DROP NOT NULL;
