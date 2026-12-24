/*
  Warnings:

  - A unique constraint covering the columns `[name,branch_id]` on the table `rooms` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "rooms_name_branch_id_key" ON "rooms"("name", "branch_id");
