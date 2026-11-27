"use client";

import React from "react";
import { Flame, Calendar, Activity, WalletCards, ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";

export default function SummaryCards({
  analytics = null,
  spends = [],
  selectedMonth = "2026-11",
}) {
  const todaySpend = analytics?.todaySpend ?? 0;
  const yesterdaySpend = analytics?.yesterdaySpend ?? 0;
  const totalSpendMonth = analytics?.totalSpendMonth ?? spends.reduce((sum, s) => sum + Number(s.amount || 0), 0);
  const daysPassedFallback = Math.max(1, new Date().getDate());
  const dailyAverageSpend = analytics?.dailyAverageSpend ?? (totalSpendMonth / daysPassedFallback);
  const totalAllocated = analytics?.totalAllocated ?? 0;
  const remainingTotalAllocated = analytics?.remainingTotalAllocated ?? 0;
  const allocatedCount = analytics?.allocatedCategoriesCount ?? 0;
  const unallocatedCount = analytics?.unallocatedCategoriesCount ?? 0;

  // Comparison between today and daily average
  const todayDiff = todaySpend - dailyAverageSpend;
  const isHigherThanAvg = todayDiff > 0;

  const cards = [
    {
      title: "Today's Spending",
      amount: todaySpend,
      icon: Flame,
      color: "amber",
      badgeText: todaySpend > 0 ? (isHigherThanAvg ? "Above Daily Avg" : "Under Daily Avg") : "No spend today yet",
      badgeType: isHigherThanAvg ? "warning" : "positive",
      subtext: `Yesterday: ${formatCurrency(yesterdaySpend)}`,
      iconBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20",
    },
    {
      title: "This Month's Total Spend",
      amount: totalSpendMonth,
      icon: Calendar,
      color: "emerald",
      badgeText: `${spends.length} spends logged`,
      badgeType: "positive",
      subtext: "Total money used this month",
      iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
    },
    {
      title: "Daily Average Spend",
      amount: dailyAverageSpend,
      icon: Activity,
      color: "cyan",
      badgeText: "Burn pace",
      badgeType: "neutral",
      subtext: "Average spending per day",
      iconBg: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20",
    },
    {
      title: "Category Allocations",
      amount: totalAllocated,
      icon: WalletCards,
      color: "indigo",
      badgeText: `${allocatedCount} allocated • ${unallocatedCount} flexible`,
      badgeType: "positive",
      subtext: totalAllocated > 0 ? `${formatCurrency(remainingTotalAllocated)} remaining allowance` : "Uncapped / No limits",
      iconBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;

        return (
          <Card
            key={idx}
            className="relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-xs"
          >
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.title}
                </span>
                <div className={`p-2.5 rounded-2xl ${card.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div className="mt-3 sm:mt-4 min-w-0">
                <h3
                  className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white truncate"
                  title={formatCurrency(card.amount)}
                >
                  {formatCurrency(card.amount)}
                </h3>

                <div className="mt-2.5 sm:mt-3 flex items-center justify-between text-xs gap-1.5 min-w-0">
                  <span
                    className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-md shrink-0 text-[11px] sm:text-xs truncate max-w-[140px] sm:max-w-none ${
                      card.badgeType === "positive"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                        : card.badgeType === "warning"
                        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {card.badgeText}
                  </span>

                  <span
                    className="text-slate-400 dark:text-slate-500 truncate max-w-[120px] sm:max-w-[140px] text-[11px] text-right"
                    title={card.subtext}
                  >
                    {card.subtext}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
