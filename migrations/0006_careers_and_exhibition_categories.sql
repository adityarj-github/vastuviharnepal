-- Migration 0006: bring D1 in line with the Prisma schema
-- Mirrors prisma/migrations:
--   20261128052520_add_application_department
--   20261128055915_add_job_opening_description
--   20261129044051_add_exhibition_categories

ALTER TABLE "JobApplication" ADD COLUMN "department" TEXT;

ALTER TABLE "JobOpening" ADD COLUMN "jobDescription" TEXT NOT NULL DEFAULT '[]';

CREATE TABLE IF NOT EXISTS "ExhibitionCategory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "order" INTEGER NOT NULL DEFAULT 0,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "ExhibitionCategory_slug_key" ON "ExhibitionCategory"("slug");

CREATE TABLE IF NOT EXISTS "ExhibitionCategoryPhoto" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "categoryId" TEXT NOT NULL,
    "src" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "caption" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ExhibitionCategoryPhoto_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ExhibitionCategory" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
