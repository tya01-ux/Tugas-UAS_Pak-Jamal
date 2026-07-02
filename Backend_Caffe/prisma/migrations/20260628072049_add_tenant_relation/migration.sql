/*
  Warnings:

  - A unique constraint covering the columns `[tenantId,code]` on the table `Criteria` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `tenantId` to the `Cafe` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tenantId` to the `Criteria` table without a default value. This is not possible if the table is not empty.
  - Added the required column `method` to the `Recommendation` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX `Criteria_code_key` ON `criteria`;

-- AlterTable
ALTER TABLE `cafe` ADD COLUMN `tenantId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `criteria` ADD COLUMN `tenantId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `recommendation` ADD COLUMN `method` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `user` ADD COLUMN `tenantId` INTEGER NULL;

-- CreateTable
CREATE TABLE `Tenant` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `Criteria_tenantId_code_key` ON `Criteria`(`tenantId`, `code`);

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_tenantId_fkey` FOREIGN KEY (`tenantId`) REFERENCES `Tenant`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cafe` ADD CONSTRAINT `Cafe_tenantId_fkey` FOREIGN KEY (`tenantId`) REFERENCES `Tenant`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Criteria` ADD CONSTRAINT `Criteria_tenantId_fkey` FOREIGN KEY (`tenantId`) REFERENCES `Tenant`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
