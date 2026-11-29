import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, canAccessMedia } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user || !canAccessMedia(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: media team or root admin access required" },
      { status: 403 }
    );
  }

  try {
    const { orderedIds } = await request.json();
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return NextResponse.json(
        { error: "orderedIds array is required." },
        { status: 400 }
      );
    }

    await prisma.$transaction(
      orderedIds.map((id: string, index: number) =>
        prisma.exhibitionCategory.update({
          where: { id },
          data: { order: index },
        })
      )
    );

    revalidatePath("/gallery");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Reorder exhibition categories error:", error);
    return NextResponse.json(
      { error: "Failed to reorder categories" },
      { status: 500 }
    );
  }
}
