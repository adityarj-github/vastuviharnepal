import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import commonStyles from "@/components/admin/AdminCommon.module.css";
import { canAccessMedia, getAuthenticatedUser } from "@/lib/auth";
import { getLiveExhibitionCategories } from "@/lib/exhibition-categories";
import { prisma } from "@/lib/prisma";
import ExhibitionCategoriesManager from "./ExhibitionCategoriesManager";

export const dynamic = "force-dynamic";

export default async function AdminGalleryCategoriesPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/admin/login");
  if (!canAccessMedia(user.role)) notFound();

  const [categories, folders] = await Promise.all([
    getLiveExhibitionCategories({ includeHidden: true }),
    prisma.galleryFolder.findMany({
      include: { images: { orderBy: { order: "asc" } } },
      orderBy: { order: "asc" },
    }),
  ]);

  return (
    <div>
      <div className={commonStyles.cardHeader}>
        <div>
          <h1 className={commonStyles.cardTitle}>3D Exhibition Categories</h1>
          <p className={commonStyles.cardSubtitle}>
            Create, rename, reorder, hide/show, and assign photographs to dynamic 3D gallery walls. The Main Exhibition wall remains separate.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <Link href="/gallery" target="_blank" className={commonStyles.btnSky}>
            View 3D Gallery ↗
          </Link>
          <Link href="/admin/gallery/walls" className={commonStyles.btnSecondary}>
            Main 3D Wall Images
          </Link>
          <Link href="/admin/gallery" className={commonStyles.btnSecondary}>
            Back to Gallery
          </Link>
        </div>
      </div>

      <ExhibitionCategoriesManager
        initialCategories={categories}
        folders={folders.map((f) => ({
          id: f.id,
          title: f.title,
          category: f.category,
          coverImage: f.coverImage,
          images: f.images.map((img) => ({
            id: img.id,
            src: img.src,
            alt: img.alt,
            caption: img.caption,
          })),
        }))}
      />
    </div>
  );
}
