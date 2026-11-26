"use client";

import React, { useState, useEffect, useMemo } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import { Plus, Coins } from "lucide-react";

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-white dark:bg-slate-900 p-3 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: data.payload.color || "#10B981" }}
          />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {data.name}
          </span>
        </div>
        <p className="text-slate-500 dark:text-slate-400">
          Total Spent: <span className="font-bold text-slate-800 dark:text-slate-100">{formatCurrency(data.value)}</span>
        </p>
        <p className="text-slate-400 text-[11px] mt-0.5">
          Share of Total: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{data.payload.percentage}%</span>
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
    const todayStr = "2026-11-26"; // Current demo reference date
    const sevenDaysAgoStr = "2026-11-20";

    if (timeframe === "daily") {
      return transactions.filter(
        (t) => t.date && t.date.slice(0, 10) === todayStr
      );
    }

    if (timeframe === "7d") {
      return transactions.filter(
        (t) =>
          t.date &&
          t.date.slice(0, 10) >= sevenDaysAgoStr &&
          t.date.slice(0, 10) <= todayStr
      );
    }

    // Default: monthly (e.g. 2026-11)
    return transactions.filter(
      (t) => !t.date || t.date.slice(0, 7) === "2026-11"
    );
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
    "7d": "Where your money went over last 7 days",
    monthly: "Where your money went this month",
  }[timeframe];

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle>Category Spend Distribution</CardTitle>
            </div>
            <CardDescription>{timeframeDescription}</CardDescription>
          </div>

          {/* Timeframe Selector: Daily | 7D | Monthly (Monthly is default) */}
          <div className="flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-xs font-semibold self-start sm:self-auto">
            <button
              onClick={() => setTimeframe("daily")}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                timeframe === "daily"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => setTimeframe("7d")}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                timeframe === "7d"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              7D
            </button>
            <button
              onClick={() => setTimeframe("monthly")}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                timeframe === "monthly"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Monthly
            </button>
          </div>
        </div>

        {/* Selected Period Total Summary */}
        <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-100 dark:border-slate-800/60 text-slate-500">
          <span>
            Total in period: <strong className="text-slate-900 dark:text-white font-bold">{formatCurrency(totalSpend)}</strong>
          </span>
          <span className="font-semibold text-slate-400">
            {chartData.length} {chartData.length === 1 ? "category" : "categories"}
          </span>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col justify-between pt-1">
        <div className="h-[195px] w-full relative flex items-center justify-center">
          {mounted && chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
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
          ) : (
            <div className="text-slate-400 text-xs text-center py-8 flex flex-col items-center justify-center">
              <Coins className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-1.5 stroke-1" />
              <p className="font-semibold text-slate-600 dark:text-slate-400">
                No spend logged for {timeframe === "daily" ? "today" : timeframe === "7d" ? "the last 7 days" : "this period"}
              </p>
              {onOpenAddModal && (
                <button
                  onClick={onOpenAddModal}
                  className="mt-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  + Log a spend now
                </button>
              )}
            </div>
          )}
        </div>

        {/* Category breakdown pill list */}
        {chartData.length > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2 max-h-[160px] overflow-y-auto pr-1">
            {chartData.slice(0, 5).map((cat, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs py-1 px-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center gap-2 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
                    {cat.name}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    ({cat.count})
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {formatCurrency(cat.value)}
                  </span>
                  <span className="text-slate-400 text-[10px] w-9 text-right font-semibold">
                    {cat.percentage}%
                  </span>
                </div>
              </div>
            ))}
            {chartData.length > 5 && (
              <p className="text-[11px] text-center text-slate-400 pt-1">
                +{chartData.length - 5} more categories
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
