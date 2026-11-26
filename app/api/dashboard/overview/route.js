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

    // Month boundaries
    const startOfMonth = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
    const daysInMonth = new Date(year, month, 0).getDate();

    const [
      categoriesRaw,
      recentTxRaw,
      allSpendsThisMonth,
      categoryExpenses,
    ] = await Promise.all([
      // 1. Categories
      prisma.category.findMany({
        where: {
          OR: [{ userId: user.id }, { userId: null }],
        },
        orderBy: { name: "asc" },
      }),

      // 2. Recent Spends
      prisma.transaction.findMany({
        where: { userId: user.id },
        take: 100,
        orderBy: { date: "desc" },
        include: {
          category: {
            select: { id: true, name: true, icon: true, color: true, allocatedAmount: true },
          },
        },
      }),

      // 3. All spends in selected month for daily trend computation
      prisma.transaction.findMany({
        where: {
          userId: user.id,
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        select: {
          id: true,
          amount: true,
          date: true,
          categoryId: true,
        },
      }),

      // 4. Category breakdown
      prisma.transaction.groupBy({
        by: ["categoryId"],
        where: {
          userId: user.id,
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        _sum: { amount: true },
      }),
    ]);

    // Format Categories Map
    const categoryMap = {};
    let totalAllocated = 0;
    let allocatedCount = 0;
    categoriesRaw.forEach((c) => {
      categoryMap[c.id] = c;
      if (c.allocatedAmount && Number(c.allocatedAmount) > 0) {
        totalAllocated += Number(c.allocatedAmount);
        allocatedCount++;
      }
    });

    // Format Recent Transactions
    const formattedTransactions = recentTxRaw.map((t) => ({
      ...t,
      amount: Number(t.amount),
      categoryName: t.category?.name || "Other",
      categoryColor: t.category?.color || "#94A3B8",
      categoryIcon: t.category?.icon || "Coins",
    }));

    // In-memory calculations
    const totalMonthSpend = allSpendsThisMonth.reduce((sum, s) => sum + Number(s.amount || 0), 0);
    const daysPassed = Math.min(daysInMonth, now.getDate());
    const dailyAverageSpend = daysPassed > 0 ? totalMonthSpend / daysPassed : 0;

    // Daily Trend
    const dailyMap = {};
    for (const sp of allSpendsThisMonth) {
      const d = new Date(sp.date);
      const dayNum = d.getDate();
      dailyMap[dayNum] = (dailyMap[dayNum] || 0) + Number(sp.amount || 0);
    }

    const shortMonth = new Date(year, month - 1, 1).toLocaleString("en-US", { month: "short" });
    const dailyTrend = [];
    let cumulative = 0;
    for (let day = 1; day <= daysInMonth; day++) {
      const amt = dailyMap[day] || 0;
      cumulative += amt;
      const dayPadded = String(day).padStart(2, "0");
      const isFuture = day > daysPassed;

      dailyTrend.push({
        day,
        date: `${year}-${String(month).padStart(2, "0")}-${dayPadded}`,
        label: `${shortMonth} ${day}`,
        shortDate: `${day} ${shortMonth}`,
        amount: isFuture ? null : amt,
        cumulative: isFuture ? null : cumulative,
      });
    }

    // Today & Yesterday spends
    const isCurrentMonth = now.getFullYear() === year && (now.getMonth() + 1) === month;
    const todayNum = now.getDate();
    const todaySpend = isCurrentMonth ? (dailyMap[todayNum] || 0) : 0;
    const yesterdaySpend = isCurrentMonth ? (dailyMap[todayNum - 1] || 0) : 0;

    // Peak day
    const recordedDays = dailyTrend.filter((d) => d.amount !== null && d.amount > 0);
    recordedDays.sort((a, b) => b.amount - a.amount);
    const peakDay = recordedDays.length > 0 ? recordedDays[0] : null;

    // Category Breakdown
    const categoryBreakdown = categoryExpenses.map((item) => {
      const val = Number(item._sum.amount || 0);
      const cat = categoryMap[item.categoryId] || { name: "Other", color: "#94A3B8" };
      return {
        categoryId: item.categoryId,
        name: cat.name,
        color: cat.color || "#94A3B8",
        value: val,
        percentage: totalMonthSpend > 0 ? Number(((val / totalMonthSpend) * 100).toFixed(1)) : 0,
      };
    });

    const summary = {
      totalSpendMonth: totalMonthSpend,
      todaySpend,
      yesterdaySpend,
      dailyAverageSpend,
      totalAllocated,
      remainingTotalAllocated: Math.max(0, totalAllocated - totalMonthSpend),
      allocatedCategoriesCount: allocatedCount,
      unallocatedCategoriesCount: categoriesRaw.length - allocatedCount,
      totalSpendsCount: allSpendsThisMonth.length,
    };

    const analytics = {
      period: { month, year },
      categoryBreakdown,
      dailyTrend,
      peakDay,
      todaySpend,
      yesterdaySpend,
      dailyAverageSpend,
      totalSpendMonth: totalMonthSpend,
    };

    return NextResponse.json({
      period: { month, year },
      categories: categoriesRaw.map((c) => ({
        ...c,
        isCustom: Boolean(c.userId),
      })),
      transactions: formattedTransactions,
      summary,
      analytics,
    });
  } catch (error) {
    if (error?.digest) throw error;
    console.error("Dashboard overview error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard overview data" },
      { status: 500 }
    );
  }
}
