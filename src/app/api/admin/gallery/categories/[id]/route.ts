import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, canAccessMedia } from "@/lib/auth";

export async function PATCH(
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
    const body = await request.json();

    const existing = await prisma.exhibitionCategory.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    const data: {
      name?: string;
      description?: string;
      isVisible?: boolean;
      order?: number;
    } = {};

    if (typeof body?.name === "string") {
      const name = body.name.trim();
      if (!name || name.length > 80) {
        return NextResponse.json(
          { error: "Category name must be 1–80 characters." },
          { status: 400 }
        );
      }
      data.name = name;
    }

    if (typeof body?.description === "string") {
      data.description = body.description.trim().slice(0, 300);
    }

    if (typeof body?.isVisible === "boolean") {
      data.isVisible = body.isVisible;
    }

    if (typeof body?.order === "number" && Number.isInteger(body.order)) {
      data.order = body.order;
    }

    const category = await prisma.exhibitionCategory.update({
      where: { id },
      data,
      include: { photos: { orderBy: { order: "asc" } } },
    });

    revalidatePath("/gallery");
    return NextResponse.json({ success: true, category });
  } catch (error) {
    console.error("Update exhibition category error:", error);
    return NextResponse.json(
      { error: "Failed to update category" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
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
    const existing = await prisma.exhibitionCategory.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    await prisma.exhibitionCategory.delete({ where: { id } });

    revalidatePath("/gallery");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete exhibition category error:", error);
    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 }
    );
  }
}
