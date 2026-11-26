-- AlterTable
ALTER TABLE "Project" ADD COLUMN "galleryUrls" JSONB;

-- CreateTable
CREATE TABLE "HeroContent" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "heading" TEXT NOT NULL,
    "professionalTitle" TEXT,
    "leadParagraph" TEXT,
    "subtitle" TEXT,
    "description" TEXT,
    "highlightedWords" JSONB,
    "profileImageUrl" TEXT,
    "illustrationUrl" TEXT,
    "scrollHint" TEXT,
    "buttons" JSONB,
    "socialLinks" JSONB,
    "showScrollHint" BOOLEAN NOT NULL DEFAULT true,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AboutBlock" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "heading" TEXT,
    "content" TEXT NOT NULL,
    "highlightTerms" JSONB,
    "imageUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "AboutBlock_isVisible_sortOrder_idx" ON "AboutBlock"("isVisible", "sortOrder");

-- CreateTable
CREATE TABLE "PortfolioSettings" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "siteName" TEXT,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "ogImageUrl" TEXT,
    "faviconUrl" TEXT,
    "footerText" TEXT,
    "copyrightText" TEXT,
    "sectionLabels" JSONB,
    "contactLabels" JSONB,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);