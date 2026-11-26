import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(req) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const categories = await prisma.category.findMany({
      where: {
        OR: [
          { userId: null }, // Default global categories
          { userId: user.id }, // User's custom categories
        ],
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({
      categories: categories.map((c) => ({
        ...c,
        isCustom: Boolean(c.userId),
      })),
    });
  } catch (error) {
    console.error("Fetch categories error:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, icon, color, allocatedAmount, description } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      );
    }

    // Check duplicate category for this user
    const existing = await prisma.category.findFirst({
      where: {
        name: { equals: name.trim(), mode: "insensitive" },
        OR: [{ userId: user.id }, { userId: null }],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: `Category "${name.trim()}" already exists.` },
        { status: 409 }
      );
    }

    const newCategory = await prisma.category.create({
      data: {
        userId: user.id,
        name: name.trim(),
        type: "EXPENSE",
        icon: icon || "Coins",
        color: color || "#10B981",
        allocatedAmount: allocatedAmount != null ? parseFloat(allocatedAmount) : null,
        description: description?.trim() || null,
      },
    });

    return NextResponse.json(
      { category: { ...newCategory, isCustom: Boolean(newCategory.userId) } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create category error:", error);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}
