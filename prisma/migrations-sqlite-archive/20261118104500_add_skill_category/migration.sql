-- CreateTable
CREATE TABLE "SkillCategory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "SkillCategory_slug_key" ON "SkillCategory"("slug");

-- CreateIndex
CREATE INDEX "SkillCategory_isVisible_sortOrder_idx" ON "SkillCategory"("isVisible", "sortOrder");

INSERT INTO "SkillCategory" ("id", "name", "slug", "sortOrder", "isVisible", "updatedAt") VALUES
    ('seed_skill_cat_language', 'Languages', 'language', 0, 1, CURRENT_TIMESTAMP),
    ('seed_skill_cat_framework', 'Frameworks', 'framework', 1, 1, CURRENT_TIMESTAMP),
    ('seed_skill_cat_library', 'Libraries', 'library', 2, 1, CURRENT_TIMESTAMP),
    ('seed_skill_cat_styling', 'Styling', 'styling', 3, 1, CURRENT_TIMESTAMP),
    ('seed_skill_cat_database', 'Databases', 'database', 4, 1, CURRENT_TIMESTAMP),
    ('seed_skill_cat_backend', 'Backend', 'backend', 5, 1, CURRENT_TIMESTAMP),
    ('seed_skill_cat_tool', 'Tools', 'tool', 6, 1, CURRENT_TIMESTAMP),
    ('seed_skill_cat_other', 'Other', 'other', 7, 1, CURRENT_TIMESTAMP);

ALTER TABLE "TechStack" ADD COLUMN "categoryId" TEXT;

UPDATE "TechStack" SET "categoryId" = 'seed_skill_cat_language' WHERE "category" = 'LANGUAGE';
UPDATE "TechStack" SET "categoryId" = 'seed_skill_cat_framework' WHERE "category" = 'FRAMEWORK';
UPDATE "TechStack" SET "categoryId" = 'seed_skill_cat_library' WHERE "category" = 'LIBRARY';
UPDATE "TechStack" SET "categoryId" = 'seed_skill_cat_styling' WHERE "category" = 'STYLING';
UPDATE "TechStack" SET "categoryId" = 'seed_skill_cat_database' WHERE "category" = 'DATABASE';
UPDATE "TechStack" SET "categoryId" = 'seed_skill_cat_backend' WHERE "category" = 'BACKEND';
UPDATE "TechStack" SET "categoryId" = 'seed_skill_cat_tool' WHERE "category" = 'TOOL';
UPDATE "TechStack" SET "categoryId" = 'seed_skill_cat_other' WHERE "categoryId" IS NULL;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
DROP INDEX "TechStack_category_sortOrder_idx";
CREATE TABLE "new_TechStack" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "level" TEXT,
    "description" TEXT,
    "iconUrl" TEXT,
    "skills" JSONB,
    "websiteUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TechStack_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "SkillCategory" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_TechStack" ("categoryId", "createdAt", "description", "iconUrl", "id", "isFeatured", "isVisible", "level", "name", "skills", "slug", "sortOrder", "updatedAt", "websiteUrl") SELECT "categoryId", "createdAt", "description", "iconUrl", "id", "isFeatured", "isVisible", "level", "name", "skills", "slug", "sortOrder", "updatedAt", "websiteUrl" FROM "TechStack";
DROP TABLE "TechStack";
ALTER TABLE "new_TechStack" RENAME TO "TechStack";
CREATE UNIQUE INDEX "TechStack_slug_key" ON "TechStack"("slug");
CREATE INDEX "TechStack_categoryId_sortOrder_idx" ON "TechStack"("categoryId", "sortOrder");
CREATE INDEX "TechStack_isVisible_sortOrder_idx" ON "TechStack"("isVisible", "sortOrder");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;