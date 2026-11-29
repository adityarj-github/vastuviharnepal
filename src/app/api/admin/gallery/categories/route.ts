import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, canAccessMedia } from "@/lib/auth";
import {
  getLiveExhibitionCategories,
  seedDefaultExhibitionCategoriesIfEmpty,
  slugifyCategoryName,
} from "@/lib/exhibition-categories";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user || !canAccessMedia(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: media team or root admin access required" },
      { status: 403 }
    );
  }

  const [categories, folders] = await Promise.all([
    getLiveExhibitionCategories({ includeHidden: true }),
    prisma.galleryFolder.findMany({
      include: { images: { orderBy: { order: "asc" } } },
      orderBy: { order: "asc" },
    }),
  ]);

  return NextResponse.json({ categories, folders });
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user || !canAccessMedia(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: media team or root admin access required" },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();

    if (body?.action === "seedDefaults") {
      const seeded = await seedDefaultExhibitionCategoriesIfEmpty();
      revalidatePath("/gallery");
      const categories = await getLiveExhibitionCategories({ includeHidden: true });
      return NextResponse.json({ success: true, seeded, categories });
    }

    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const description = typeof body?.description === "string" ? body.description.trim() : "";
    const isVisible = typeof body?.isVisible === "boolean" ? body.isVisible : true;

    if (!name || name.length > 80) {
      return NextResponse.json(
        { error: "Category name is required (max 80 characters)." },
        { status: 400 }
      );
    }

    const baseSlug = slugifyCategoryName(
      typeof body?.slug === "string" && body.slug.trim() ? body.slug : name
    );
    if (!baseSlug) {
      return NextResponse.json(
        { error: "Enter a valid category name." },
        { status: 400 }
      );
    }

    let slug = baseSlug;
    let suffix = 2;
    while (await prisma.exhibitionCategory.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const maxOrder = await prisma.exhibitionCategory.aggregate({
      _max: { order: true },
    });
    const nextOrder = (maxOrder._max.order ?? -1) + 1;

    const category = await prisma.exhibitionCategory.create({
      data: {
        name,
        slug,
        description: description.slice(0, 300),
        order: nextOrder,
        isVisible,
      },
      include: { photos: { orderBy: { order: "asc" } } },
    });

    revalidatePath("/gallery");
    return NextResponse.json({ success: true, category }, { status: 201 });
  } catch (error) {
    console.error("Create exhibition category error:", error);
    return NextResponse.json(
      { error: "Failed to create exhibition category" },
      { status: 500 }
    );
  }
}
