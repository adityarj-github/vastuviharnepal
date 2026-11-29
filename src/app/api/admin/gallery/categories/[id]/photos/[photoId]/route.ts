import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, canAccessMedia } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; photoId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user || !canAccessMedia(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: media team or root admin access required" },
      { status: 403 }
    );
  }

  try {
    const { id, photoId } = await context.params;
    const existing = await prisma.exhibitionCategoryPhoto.findFirst({
      where: { id: photoId, categoryId: id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Photo assignment not found" }, { status: 404 });
    }

    const body = await request.json();
    const data: { alt?: string; caption?: string | null; order?: number } = {};

    if (typeof body?.alt === "string") {
      const alt = body.alt.trim();
      if (alt) data.alt = alt.slice(0, 200);
    }
    if (body?.caption !== undefined) {
      data.caption = typeof body.caption === "string" ? body.caption.trim().slice(0, 250) || null : null;
    }
    if (typeof body?.order === "number" && Number.isInteger(body.order)) {
      data.order = body.order;
    }

    const photo = await prisma.exhibitionCategoryPhoto.update({
      where: { id: photoId },
      data,
    });

    revalidatePath("/gallery");
    return NextResponse.json({ success: true, photo });
  } catch (error) {
    console.error("Update category photo error:", error);
    return NextResponse.json(
      { error: "Failed to update photo" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; photoId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user || !canAccessMedia(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: media team or root admin access required" },
      { status: 403 }
    );
  }

  try {
    const { id, photoId } = await context.params;
    const existing = await prisma.exhibitionCategoryPhoto.findFirst({
      where: { id: photoId, categoryId: id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Photo assignment not found" }, { status: 404 });
    }

    await prisma.exhibitionCategoryPhoto.delete({ where: { id: photoId } });

    revalidatePath("/gallery");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Remove category photo error:", error);
    return NextResponse.json(
      { error: "Failed to remove photo" },
      { status: 500 }
    );
  }
}
