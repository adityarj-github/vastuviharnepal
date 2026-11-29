-- CreateTable
CREATE TABLE "GalleryHeroImage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "folderId" TEXT NOT NULL,
    "src" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "GalleryHeroImage_folderId_fkey" FOREIGN KEY ("folderId") REFERENCES "GalleryFolder" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "GalleryHeroImage_folderId_order_idx" ON "GalleryHeroImage"("folderId", "order");
