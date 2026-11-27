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

    // 1. Category breakdown for the specified month
    const categoryExpenses = await prisma.transaction.groupBy({
      by: ["categoryId"],
      where: {
        userId: user.id,
        date: { gte: startOfMonth, lte: endOfMonth },
      },
      _sum: { amount: true },
      _count: { _all: true },
    });

    // Fetch category names & colors
    const categoryIds = categoryExpenses.map((c) => c.categoryId);
    const categories = await prisma.category.findMany({
      where: { id: { in: categoryIds } },
      select: { id: true, name: true, color: true, icon: true, allocatedAmount: true },
    });

    const categoryMap = {};
    categories.forEach((c) => {
      categoryMap[c.id] = c;
    });

    let totalMonthSpend = 0;
    const categoryBreakdown = categoryExpenses.map((item) => {
      const val = Number(item._sum.amount || 0);
      totalMonthSpend += val;
      const cat = categoryMap[item.categoryId] || { name: "Other", color: "#94A3B8" };
      return {
        categoryId: item.categoryId,
        name: cat.name,
        color: cat.color || "#94A3B8",
        icon: cat.icon || "Coins",
        value: val,
        count: item._count?._all || 0,
        allocated: cat.allocatedAmount ? Number(cat.allocatedAmount) : null,
      };
    });

    const categoryBreakdownWithPercent = categoryBreakdown.map((item) => ({
      ...item,
      percentage:
        totalMonthSpend > 0
          ? Number(((item.value / totalMonthSpend) * 100).toFixed(1))
          : 0,
    }));
    categoryBreakdownWithPercent.sort((a, b) => b.value - a.value);

    // 2. Rolling 12-month Spending Trend (Single indexed query instead of 12 N+1 queries)
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const firstWindowDate = new Date(year, month - 1 - 11, 1);
    const rangeStart = new Date(Date.UTC(firstWindowDate.getFullYear(), firstWindowDate.getMonth(), 1));
    const rangeEnd = endOfMonth;

    const yearlySpends = await prisma.transaction.findMany({
      where: {
        userId: user.id,
        date: { gte: rangeStart, lte: rangeEnd },
      },
      select: { amount: true, date: true },
    });

    const monthOffsets = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
    const bucketMap = {};
    for (const sp of yearlySpends) {
      const d = new Date(sp.date);
      const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
      if (!bucketMap[key]) bucketMap[key] = { spend: 0, count: 0 };
      bucketMap[key].spend += Number(sp.amount || 0);
      bucketMap[key].count += 1;
    }

    const monthlyTrend = monthOffsets.map((i) => {
      const targetDate = new Date(year, month - 1 - i, 1);
      const m = targetDate.getMonth();
      const y = targetDate.getFullYear();
      const bucket = bucketMap[`${y}-${m}`] || { spend: 0, count: 0 };

      return {
        month: monthNames[m],
        year: y,
        spend: bucket.spend,
        count: bucket.count,
      };
    });

    return NextResponse.json({
      period: { month, year },
      totalMonthSpend,
      categoryBreakdown: categoryBreakdownWithPercent,
      monthlyTrend,
    });
  } catch (error) {
    if (error?.digest) throw error;
    console.error("Dashboard analytics error:", error);
    return NextResponse.json(
      { error: "Failed to generate analytics" },
      { status: 500 }
    );
  }
}
