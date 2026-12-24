/*
  Warnings:

  - The values [thuesday] on the enum `WeekDays` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "WeekDays_new" AS ENUM ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');
ALTER TABLE "groups" ALTER COLUMN "week_days" TYPE "WeekDays_new"[] USING ("week_days"::text::"WeekDays_new"[]);
ALTER TYPE "WeekDays" RENAME TO "WeekDays_old";
ALTER TYPE "WeekDays_new" RENAME TO "WeekDays";
DROP TYPE "public"."WeekDays_old";
COMMIT;
