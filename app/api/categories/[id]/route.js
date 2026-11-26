import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function PUT(req, { params }) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { name, icon, color, allocatedAmount, description } = body;

    const existing = await prisma.category.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    // Default categories (userId: null) allow users to update their personal allocation
    // or if custom, full modification
    const updateData = {
      ...(name && { name: name.trim() }),
      ...(icon && { icon }),
      ...(color && { color }),
      ...(description !== undefined && { description: description?.trim() || null }),
      ...(allocatedAmount !== undefined && {
        allocatedAmount: allocatedAmount != null ? parseFloat(allocatedAmount) : null,
      }),
    };

    const updated = await prisma.category.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      category: {
        ...updated,
        isCustom: Boolean(updated.userId),
      },
    });
  } catch (error) {
    console.error("Update category error:", error);
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existing = await prisma.category.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    if (!existing.userId) {
      return NextResponse.json(
        { error: "System default categories cannot be deleted." },
        { status: 403 }
      );
    }

    if (existing.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const fallbackCategory = await prisma.category.findFirst({
      where: {
        id: { not: id },
        OR: [{ userId: null }, { userId: user.id }],
      },
      orderBy: [{ userId: "asc" }, { name: "desc" }],
    });

    const otherSpendsCategory = await prisma.category.findFirst({
      where: {
        id: { not: id },
        name: "Other Spends",
        userId: null,
      },
    });

    const targetFallback = otherSpendsCategory || fallbackCategory;

    const txCount = await prisma.transaction.count({
      where: { categoryId: id, userId: user.id },
    });

    if (txCount > 0) {
      if (!targetFallback) {
        return NextResponse.json(
          { error: "Cannot delete category while spends remain assigned to it." },
          { status: 400 }
        );
      }

      // Preserve existing spends by reassigning them before deleting the custom category
      await prisma.$transaction([
        prisma.transaction.updateMany({
          where: { categoryId: id, userId: user.id },
          data: { categoryId: targetFallback.id },
        }),
        prisma.category.delete({
          where: { id },
        }),
      ]);
    } else {
      await prisma.category.delete({
        where: { id },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Custom category deleted successfully",
      reassignedCount: txCount,
    });
  } catch (error) {
    console.error("Delete category error:", error);
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 });
  }
}
