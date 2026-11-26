"use client";

import React, { useState, useEffect, useMemo } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import { Coins, PieChart as PieChartIcon, Calendar } from "lucide-react";

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-white dark:bg-slate-900 p-3 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="w-3 h-3 rounded-full shrink-0"
            style={{ backgroundColor: data.payload.color || "#10B981" }}
          />
          <span className="font-bold text-slate-800 dark:text-slate-100">
            {data.name}
          </span>
          <span className="text-[10px] text-slate-400">
            ({data.payload.count} {data.payload.count === 1 ? "spend" : "spends"})
          </span>
        </div>
        <p className="text-slate-500 dark:text-slate-400 flex items-center justify-between gap-4">
          <span>Total Spent:</span>
          <span className="font-extrabold text-slate-900 dark:text-slate-100">{formatCurrency(data.value)}</span>
        </p>
        <p className="text-slate-500 dark:text-slate-400 flex items-center justify-between gap-4">
          <span>Share:</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">{data.payload.percentage}%</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function CategoryPieChart({
  transactions = [],
  categories = [],
  onOpenAddModal,
}) {
  const [mounted, setMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const [timeframe, setTimeframe] = useState("monthly"); // "daily" | "7d" | "monthly" (default: monthly)

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter transactions based on selected timeframe
  const filteredTransactions = useMemo(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, "0");
    const d = String(today.getDate()).padStart(2, "0");
    const todayStr = `${y}-${m}-${d}`;
    const currentMonthStr = `${y}-${m}`;

    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 6);
    const sy = sevenDaysAgo.getFullYear();
    const sm = String(sevenDaysAgo.getMonth() + 1).padStart(2, "0");
    const sd = String(sevenDaysAgo.getDate()).padStart(2, "0");
    const sevenDaysAgoStr = `${sy}-${sm}-${sd}`;

    const extractKey = (dateStr) => {
      if (!dateStr) return "";
      const dt = new Date(dateStr);
      if (isNaN(dt.getTime())) return dateStr.slice(0, 10);
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
    };

    if (timeframe === "daily") {
      return transactions.filter((t) => {
        if (!t.date) return false;
        const key = extractKey(t.date);
        return key === todayStr || t.date.slice(0, 10) === todayStr;
      });
    }

    if (timeframe === "7d") {
      return transactions.filter((t) => {
        if (!t.date) return false;
        const key = extractKey(t.date);
        return (key >= sevenDaysAgoStr && key <= todayStr) || (t.date.slice(0, 10) >= sevenDaysAgoStr && t.date.slice(0, 10) <= todayStr);
      });
    }

    // Default: monthly
    return transactions.filter((t) => {
      if (!t.date) return true;
      const key = extractKey(t.date);
      return key.slice(0, 7) === currentMonthStr || t.date.slice(0, 7) === currentMonthStr;
    });
  }, [transactions, timeframe]);

  const totalSpend = useMemo(() => {
    return filteredTransactions.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  }, [filteredTransactions]);

  // Group by category name & preserve colors
  const chartData = useMemo(() => {
    const categoryMap = {};
    filteredTransactions.forEach((t) => {
      const name = t.categoryName || t.category?.name || "Other";
      const color = t.categoryColor || t.category?.color || "#94A3B8";
      if (!categoryMap[name]) {
        categoryMap[name] = { name, value: 0, color, count: 0 };
      }
      categoryMap[name].value += Number(t.amount || 0);
      categoryMap[name].count += 1;
    });

    const data = Object.values(categoryMap).map((cat) => ({
      ...cat,
      percentage: totalSpend > 0 ? ((cat.value / totalSpend) * 100).toFixed(1) : 0,
    }));

    // Sort descending by amount
    data.sort((a, b) => b.value - a.value);
    return data;
  }, [filteredTransactions, totalSpend]);

  const timeframeDescription = {
    daily: "Where your money went today (Nov 26)",
    "7d": "Where your money went over the last 7 days",
    monthly: "Where your money went this month",
  }[timeframe];

  return (
    <Card className="h-full flex flex-col overflow-hidden">
      {/* Redesigned Card Header with clean vertical row flow */}
      <CardHeader className="flex flex-col gap-2 pb-3 px-4 sm:px-6">
        {/* Row 1: Title + Timeframe Toggle Pills */}
        <div className="flex items-center justify-between gap-2 w-full">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
              <PieChartIcon className="w-3.5 h-3.5" />
            </div>
            <CardTitle className="text-xs sm:text-base font-bold text-slate-900 dark:text-white truncate">
              Category Spend Distribution
            </CardTitle>
          </div>

          {/* Timeframe Selector: Daily | 7D | Monthly (Monthly is default) */}
          <div className="flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-[11px] sm:text-xs font-semibold shrink-0">
            <button
              type="button"
              onClick={() => setTimeframe("daily")}
              className={`px-2 sm:px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                timeframe === "daily"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Daily
            </button>
            <button
              type="button"
              onClick={() => setTimeframe("7d")}
              className={`px-2 sm:px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                timeframe === "7d"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              7D
            </button>
            <button
              type="button"
              onClick={() => setTimeframe("monthly")}
              className={`px-2 sm:px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                timeframe === "monthly"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Monthly
            </button>
          </div>
        </div>

        {/* Row 2: Subtitle text */}
        <CardDescription className="text-xs text-slate-500 dark:text-slate-400 -mt-0.5 truncate">
          {timeframeDescription}
        </CardDescription>
      </CardHeader>

      {/* Highlights Strip: Symmetrical with TotalSpendChart highlight bar */}
      <div className="px-4 sm:px-6 py-2 border-b border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs bg-slate-50/50 dark:bg-slate-900/30">
        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
          <span className="text-slate-400">Total in period:</span>
          <span className="font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(totalSpend)}
          </span>
        </div>
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          {chartData.length} {chartData.length === 1 ? "category" : "categories"}
        </span>
      </div>

      <CardContent className="flex-1 flex flex-col justify-between pt-3 px-4 sm:px-6">
        {/* Donut Chart with Sleek Center Ring Stat */}
        <div className="h-[200px] w-full relative flex items-center justify-center">
          {mounted && chartData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={82}
                    paddingAngle={2.5}
                    dataKey="value"
                    onMouseEnter={(_, index) => setActiveIndex(index)}
                    onMouseLeave={() => setActiveIndex(null)}
                  >
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        stroke="transparent"
                        className="transition-transform duration-200 hover:scale-105 cursor-pointer outline-none"
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              {/* Center Donut Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                  {timeframe === "daily" ? "Today" : timeframe === "7d" ? "7 Days" : "This Month"}
                </span>
                <span className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                  {formatCurrency(totalSpend)}
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  {chartData.length} {chartData.length === 1 ? "category" : "categories"}
                </span>
              </div>
            </>
          ) : (
            <div className="text-slate-400 text-xs text-center py-8 flex flex-col items-center justify-center">
              <Coins className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-1.5 stroke-1" />
              <p className="font-semibold text-slate-600 dark:text-slate-400">
                No spend logged for {timeframe === "daily" ? "today" : timeframe === "7d" ? "the last 7 days" : "this period"}
              </p>
              {onOpenAddModal && (
                <button
                  type="button"
                  onClick={onOpenAddModal}
                  className="mt-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  + Log a spend now
                </button>
              )}
            </div>
          )}
        </div>

        {/* Enhanced Category breakdown list with Mini Progress Bars */}
        {chartData.length > 0 && (
          <div className="mt-2 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 space-y-2 max-h-[175px] overflow-y-auto pr-1">
            {chartData.map((cat, idx) => (
              <div
                key={idx}
                className="group p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {cat.name}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      ({cat.count})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {formatCurrency(cat.value)}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 text-[10px] font-semibold w-9 text-right bg-slate-100 dark:bg-slate-800/80 px-1 py-0.5 rounded">
                      {cat.percentage}%
                    </span>
                  </div>
                </div>
                {/* Visual Progress Proportion */}
                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${cat.percentage}%`,
                      backgroundColor: cat.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
