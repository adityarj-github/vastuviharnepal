import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, canAccessMedia } from "@/lib/auth";
import { normalizeHeroImages } from "@/lib/galleryHero";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const user = await getAuthenticatedUser();
  if (!user || !canAccessMedia(user.role)) {
    return NextResponse.json({ error: "Forbidden: media team or root admin access required" }, { status: 403 });
  }

  const { id } = await params;

  try {
    const existingFolder = await prisma.galleryFolder.findUnique({ where: { id } });
    if (!existingFolder) {
      return NextResponse.json({ error: "Gallery folder not found." }, { status: 404 });
    }

    const body = await request.json();
    const dataToUpdate: Record<string, unknown> = {};

    if (body.title !== undefined) dataToUpdate.title = body.title.trim();
    if (body.category !== undefined) dataToUpdate.category = body.category.trim();
    if (body.description !== undefined) dataToUpdate.description = body.description.trim();
    if (body.coverImage !== undefined) dataToUpdate.coverImage = body.coverImage.trim();
    if (body.order !== undefined) dataToUpdate.order = Number(body.order);

    if (body.slug !== undefined) {
      const cleanSlug = body.slug
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      const existing = await prisma.galleryFolder.findFirst({
        where: { slug: cleanSlug, NOT: { id } },
      });
      if (existing) {
        return NextResponse.json({ error: "Slug already in use." }, { status: 400 });
      }
      dataToUpdate.slug = cleanSlug;
    }

    let heroImagesToSave: { src: string; alt: string }[] | undefined;
    if (body.heroImages !== undefined) {
      const folderTitle =
        typeof dataToUpdate.title === "string" && dataToUpdate.title
          ? dataToUpdate.title
          : existingFolder.title;
      const heroResult = normalizeHeroImages(body.heroImages, folderTitle);
      if ("error" in heroResult) {
        return NextResponse.json({ error: heroResult.error }, { status: 400 });
      }
      heroImagesToSave = heroResult.images;
    }

    if (heroImagesToSave !== undefined) {
      await prisma.$transaction([
        ...(Object.keys(dataToUpdate).length > 0
          ? [prisma.galleryFolder.update({ where: { id }, data: dataToUpdate })]
          : []),
        prisma.galleryHeroImage.deleteMany({ where: { folderId: id } }),
        ...heroImagesToSave.map((img, idx) =>
          prisma.galleryHeroImage.create({
            data: {
              folderId: id,
              src: img.src,
              alt: img.alt,
              order: idx,
            },
          })
        ),
      ]);
    } else if (Object.keys(dataToUpdate).length > 0) {
      await prisma.galleryFolder.update({
        where: { id },
        data: dataToUpdate,
      });
    }

    const folder = await prisma.galleryFolder.findUnique({
      where: { id },
      include: {
        images: { orderBy: { order: "asc" } },
        heroImages: { orderBy: { order: "asc" } },
      },
    });

    try {
      revalidatePath("/gallery");
      if (folder?.slug) revalidatePath(`/gallery/${folder.slug}`);
      if (existingFolder.slug && existingFolder.slug !== folder?.slug) {
        revalidatePath(`/gallery/${existingFolder.slug}`);
      }
    } catch {
      // ignore revalidation errors in non-Next runtime
    }

    return NextResponse.json({ success: true, folder });
  } catch (error) {
    console.error("Update folder error:", error);
    return NextResponse.json({ error: "Failed to update folder" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const user = await getAuthenticatedUser();
  if (!user || !canAccessMedia(user.role)) {
    return NextResponse.json({ error: "Forbidden: media team or root admin access required" }, { status: 403 });
  }

  const { id } = await params;

  try {
    const deleted = await prisma.galleryFolder.delete({ where: { id } });
    try {
      revalidatePath("/gallery");
      revalidatePath(`/gallery/${deleted.slug}`);
    } catch {
      // ignore
    }
    return NextResponse.json({ success: true, message: "Gallery folder deleted successfully" });
  } catch (error) {
    console.error("Delete gallery folder error:", error);
    return NextResponse.json({ error: "Failed to delete folder" }, { status: 500 });
  }
}
