-- DropIndex
DROP INDEX "groups_branch_id_name_key";

-- AlterTable
ALTER TABLE "groups" ADD COLUMN     "end_time" TEXT NOT NULL DEFAULT '00:00';
