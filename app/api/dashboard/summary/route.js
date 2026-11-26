import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(req) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const now = new Date();
    const month = parseInt(searchParams.get("month") || (now.getMonth() + 1).toString(), 10);
    const year = parseInt(searchParams.get("year") || now.getFullYear().toString(), 10);

    const startOfMonth = new Date(Date.UTC(year, month - 1, 1));
    const endOfMonth = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
    const daysInMonth = new Date(year, month, 0).getDate();
    const daysPassed = Math.min(daysInMonth, now.getDate());

    const startOfToday = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0));
    const endOfToday = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999));

    // Parallel aggregate queries
    const [allTimeAgg, monthlyAgg, todayAgg, categories] = await Promise.all([
      // All-time spend
      prisma.transaction.aggregate({
        where: { userId: user.id },
        _sum: { amount: true },
        _count: { _all: true },
      }),

      // Current month spend
      prisma.transaction.aggregate({
        where: {
          userId: user.id,
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        _sum: { amount: true },
        _count: { _all: true },
      }),

      // Today's spend
      prisma.transaction.aggregate({
        where: {
          userId: user.id,
          date: { gte: startOfToday, lte: endOfToday },
        },
        _sum: { amount: true },
      }),

      // Categories and allocated money
      prisma.category.findMany({
        where: {
          OR: [{ userId: user.id }, { userId: null }],
        },
        select: { id: true, allocatedAmount: true },
      }),
    ]);

    const allTimeSpend = Number(allTimeAgg._sum.amount || 0);
    const totalTransactions = allTimeAgg._count?._all || 0;

    const monthlySpend = Number(monthlyAgg._sum.amount || 0);
    const monthlyTransactionCount = monthlyAgg._count?._all || 0;

    const todaySpend = Number(todayAgg._sum.amount || 0);
    const dailyAverageSpend = daysPassed > 0 ? monthlySpend / daysPassed : 0;

    let totalAllocated = 0;
    let allocatedCount = 0;
    categories.forEach((c) => {
      if (c.allocatedAmount && Number(c.allocatedAmount) > 0) {
        totalAllocated += Number(c.allocatedAmount);
        allocatedCount++;
      }
    });

    const remainingAllocated = Math.max(0, totalAllocated - monthlySpend);

    return NextResponse.json({
      period: { month, year },
      summary: {
        allTimeSpend,
        monthlySpend,
        todaySpend,
        dailyAverageSpend,
        totalAllocated,
        remainingAllocated,
        allocatedCount,
        unallocatedCount: categories.length - allocatedCount,
        monthlyTransactionCount,
        totalTransactions,
      },
    });
  } catch (error) {
    if (error?.digest) throw error;
    console.error("Dashboard summary error:", error);
    return NextResponse.json(
      { error: "Failed to calculate dashboard summary" },
      { status: 500 }
    );
  }
}
