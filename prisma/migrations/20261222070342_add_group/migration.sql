/*
  Warnings:

  - A unique constraint covering the columns `[name,branch_id]` on the table `groups` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `branch_id` to the `groups` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "groups" ADD COLUMN     "branch_id" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "groups_name_branch_id_key" ON "groups"("name", "branch_id");

-- AddForeignKey
ALTER TABLE "groups" ADD CONSTRAINT "groups_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
