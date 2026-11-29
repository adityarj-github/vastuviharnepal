import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, canAccessMedia } from "@/lib/auth";

const VALID_LOCAL_IMAGE = /^\/(?!\/)[\w./-]+\.(?:avif|gif|jpe?g|png|webp)$/i;

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user || !canAccessMedia(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: media team or root admin access required" },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const category = await prisma.exhibitionCategory.findUnique({ where: { id } });
    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    const { photos } = await request.json();
    if (!Array.isArray(photos) || photos.length === 0) {
      return NextResponse.json(
        { error: "At least one photo is required." },
        { status: 400 }
      );
    }

    const cleanPhotos = photos
      .map((p: { src?: string; alt?: string; caption?: string | null }) => {
        const src = typeof p?.src === "string" ? p.src.trim() : "";
        const alt = typeof p?.alt === "string" ? p.alt.trim() : "";
        const caption = typeof p?.caption === "string" ? p.caption.trim() || null : null;
        return { src, alt: alt || category.name, caption };
      })
      .filter(
        (p) =>
          VALID_LOCAL_IMAGE.test(p.src) &&
          !p.src.split("/").some((seg) => seg === "." || seg === "..") &&
          p.src.length <= 2048
      );

    if (cleanPhotos.length === 0) {
      return NextResponse.json(
        { error: "Provide valid site-relative image paths." },
        { status: 400 }
      );
    }

    const maxOrder = await prisma.exhibitionCategoryPhoto.aggregate({
      where: { categoryId: id },
      _max: { order: true },
    });
    const baseOrder = (maxOrder._max.order ?? -1) + 1;

    await prisma.exhibitionCategoryPhoto.createMany({
      data: cleanPhotos.map((p, idx) => ({
        categoryId: id,
        src: p.src,
        alt: p.alt.slice(0, 200),
        caption: p.caption ? p.caption.slice(0, 250) : null,
        order: baseOrder + idx,
      })),
    });

    const updated = await prisma.exhibitionCategory.findUnique({
      where: { id },
      include: { photos: { orderBy: { order: "asc" } } },
    });

    revalidatePath("/gallery");
    return NextResponse.json({ success: true, category: updated }, { status: 201 });
  } catch (error) {
    console.error("Assign category photos error:", error);
    return NextResponse.json(
      { error: "Failed to assign photos" },
      { status: 500 }
    );
  }
}
