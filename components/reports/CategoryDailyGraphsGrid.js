"use client";

import React, { useState, useMemo } from "react";
import {
  Coins,
  Car,
  Utensils,
  ShoppingBag,
  Film,
  Zap,
  HeartPulse,
  GraduationCap,
  MoreHorizontal,
  Folder,
  Calendar,
  Flame,
  Activity,
  BarChart2,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import { useCurrency } from "@/context/CurrencyContext";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const ICON_MAP = {
  Coins: Coins,
  Car: Car,
  Utensils: Utensils,
  ShoppingBag: ShoppingBag,
  Film: Film,
  Zap: Zap,
  HeartPulse: HeartPulse,
  GraduationCap: GraduationCap,
  MoreHorizontal: MoreHorizontal,
};

const CustomDailyTooltip = ({ active, payload, currencySymbol }) => {
  if (active && payload && payload.length) {
    const item = payload[0];
    const data = item.payload;
    return (
      <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1">
        <p className="font-bold text-slate-800 dark:text-slate-100">{data.label}</p>
        <p className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400">
          {currencySymbol}{Number(item.value || 0).toLocaleString()}
        </p>
        {data.count > 0 && (
          <p className="text-[10px] text-slate-400">
            {data.count} {data.count === 1 ? "spend" : "spends"} logged
          </p>
        )}
      </div>
    );
  }
  return null;
};

export default function CategoryDailyGraphsGrid({
  categories = [],
  transactions = [],
  selectedMonth = "2026-11",
}) {
  const { currencySymbol } = useCurrency();
  const [chartType, setChartType] = useState("area"); // "area" | "bar"
  const [searchFilter, setSearchFilter] = useState("");

  // Compute daily spend history for each category
  const categoryGraphsData = useMemo(() => {
    const [yearStr, monthStr] = selectedMonth.split("-");
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10);
    const totalDays = new Date(year, month, 0).getDate();
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() + 1 === month;
    const currentDay = isCurrentMonth ? today.getDate() : totalDays;
    const shortMonth = new Date(year, month - 1, 1).toLocaleString("en-US", { month: "short" });

    return categories.map((cat) => {
      const catSpends = transactions.filter(
        (t) => t.categoryId === cat.id || t.categoryName === cat.name
      );
      const totalSpent = catSpends.reduce((sum, t) => sum + Number(t.amount || 0), 0);
      const allocated =
        cat.allocatedAmount != null && Number(cat.allocatedAmount) > 0
          ? Number(cat.allocatedAmount)
          : null;
      const hasAllocation = allocated !== null;
      const remaining = hasAllocation ? allocated - totalSpent : null;
      const percentUsed =
        hasAllocation && allocated > 0
          ? Math.min(100, Math.round((totalSpent / allocated) * 100))
          : null;
      const isOver = hasAllocation && totalSpent > allocated;
      const dailyAvg = totalSpent / Math.max(1, currentDay);

      // Generate day-by-day array for chart
      const dailyPoints = [];
      for (let day = 1; day <= totalDays; day++) {
        const dayPadded = String(day).padStart(2, "0");
        const dateStr = `${yearStr}-${monthStr}-${dayPadded}`;
        const daySpends = catSpends.filter((t) => {
          if (!t.date) return false;
          const dt = new Date(t.date);
          const sy = dt.getFullYear();
          const sm = String(dt.getMonth() + 1).padStart(2, "0");
          const sd = String(dt.getDate()).padStart(2, "0");
          const localKey = `${sy}-${sm}-${sd}`;
          return localKey === dateStr || t.date.slice(0, 10) === dateStr;
        });
        const dayAmount = daySpends.reduce((sum, t) => sum + Number(t.amount || 0), 0);

        dailyPoints.push({
          day,
          label: `${shortMonth} ${day}`,
          shortDate: `${day}`,
          amount: isCurrentMonth && day > currentDay ? null : dayAmount,
          count: daySpends.length,
        });
      }

      // Find peak day for this category
      const activeDays = dailyPoints.filter((d) => d.amount > 0);
      activeDays.sort((a, b) => b.amount - a.amount);
      const peakDay = activeDays.length > 0 ? activeDays[0] : null;

      return {
        ...cat,
        totalSpent,
        allocated,
        hasAllocation,
        remaining,
        percentUsed,
        isOver,
        dailyAvg,
        dailyPoints,
        peakDay,
        spendsCount: catSpends.length,
      };
    });
  }, [categories, transactions, selectedMonth]);

  const filteredGraphs = useMemo(() => {
    if (!searchFilter.trim()) return categoryGraphsData;
    return categoryGraphsData.filter((c) =>
      c.name.toLowerCase().includes(searchFilter.toLowerCase())
    );
  }, [categoryGraphsData, searchFilter]);

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div>
          <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <span>Daily Spending Graph of Each Category</span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
              {filteredGraphs.length} Categories
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Day-by-day (Nov 1 - Nov 26) spending trends across Pocket Money, Transport, and every custom category.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Search filter */}
          <input
            type="text"
            placeholder="Filter category..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          {/* Toggle Area vs Bar */}
          <div className="flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">
            <button
              onClick={() => setChartType("area")}
              className={`px-3 py-1 rounded-lg font-semibold cursor-pointer transition-all ${
                chartType === "area"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500"
              }`}
            >
              Smooth Area
            </button>
            <button
              onClick={() => setChartType("bar")}
              className={`px-3 py-1 rounded-lg font-semibold cursor-pointer transition-all ${
                chartType === "bar"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500"
              }`}
            >
              Daily Bars
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Daily Spending Graphs for Every Category */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredGraphs.map((cat) => {
          const Icon = ICON_MAP[cat.icon] || Folder;
          const themeColor = cat.color || "#10B981";

          return (
            <Card
              key={cat.id}
              className="group relative overflow-hidden hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
            >
              {/* Category Color Accent Strip */}
              <div
                className="h-1.5 w-full transition-opacity opacity-85 group-hover:opacity-100"
                style={{ backgroundColor: themeColor }}
              />

              <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
                {/* Header */}
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-xs"
                        style={{
                          backgroundColor: `${themeColor}15`,
                          color: themeColor,
                          border: `1px solid ${themeColor}30`,
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-tight">
                          {cat.name}
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {cat.spendsCount} {cat.spendsCount === 1 ? "spend" : "spends"} logged
                        </p>
                      </div>
                    </div>

                    {/* Allocation Status Badge */}
                    {cat.hasAllocation ? (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          cat.isOver
                            ? "bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-400"
                            : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400"
                        }`}
                      >
                        {cat.percentUsed}% of budget
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                        Uncapped / Flexible
                      </span>
                    )}
                  </div>

                  {/* Financial Metrics Row */}
                  <div className="mt-3 flex items-baseline justify-between pt-2 border-t border-slate-100 dark:border-slate-800/60 min-w-0 gap-2">
                    <div className="min-w-0 flex-1 truncate">
                      <span className="text-[11px] text-slate-400 block truncate">Total Spent</span>
                      <p className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate" title={formatCurrency(cat.totalSpent)}>
                        {formatCurrency(cat.totalSpent)}
                      </p>
                    </div>

                    <div className="text-right min-w-0 shrink-0">
                      <span className="text-[11px] text-slate-400 block truncate">
                        {cat.hasAllocation ? "Allocated Allowance" : "Allocation Limit"}
                      </span>
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">
                        {cat.hasAllocation ? formatCurrency(cat.allocated) : "No limit"}
                      </p>
                    </div>
                  </div>

                  {/* Daily Average & Peak Day Info */}
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      Avg: <strong className="text-slate-700 dark:text-slate-300">{formatCurrency(cat.dailyAvg)}/day</strong>
                    </span>
                    {cat.peakDay ? (
                      <span className="text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1">
                        <Flame className="w-3 h-3" />
                        Peak: {cat.peakDay.label} ({formatCurrency(cat.peakDay.amount)})
                      </span>
                    ) : (
                      <span>No spend yet</span>
                    )}
                  </div>
                </div>

                {/* THE DAILY SPENDING GRAPH FOR THIS SPECIFIC CATEGORY */}
                <div className="pt-2">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                    <span className="font-semibold uppercase tracking-wider">
                      Daily Spending (Day 1 - 26)
                    </span>
                    <span>November 2026</span>
                  </div>

                  <div className="h-[140px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      {chartType === "area" ? (
                        <AreaChart
                          data={cat.dailyPoints}
                          margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id={`grad-grid-${cat.id}`} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={themeColor} stopOpacity={0.45} />
                              <stop offset="95%" stopColor={themeColor} stopOpacity={0.0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="2 2"
                            className="stroke-slate-100 dark:stroke-slate-800/80"
                          />
                          <XAxis
                            dataKey="shortDate"
                            className="text-[9px]"
                            tick={{ fill: "#94a3b8" }}
                            interval={4}
                            axisLine={false}
                          />
                          <YAxis
                            width={35}
                            className="text-[9px]"
                            tick={{ fill: "#94a3b8" }}
                            axisLine={false}
                            tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : `${v}`)}
                          />
                          <Tooltip
                            content={<CustomDailyTooltip currencySymbol={currencySymbol} />}
                          />
                          <Area
                            type="monotone"
                            dataKey="amount"
                            stroke={themeColor}
                            strokeWidth={2}
                            fillOpacity={1}
                            fill={`url(#grad-grid-${cat.id})`}
                            dot={{ r: 2, fill: themeColor }}
                            activeDot={{ r: 5, fill: themeColor }}
                          />
                        </AreaChart>
                      ) : (
                        <BarChart
                          data={cat.dailyPoints}
                          margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
                        >
                          <CartesianGrid
                            strokeDasharray="2 2"
                            className="stroke-slate-100 dark:stroke-slate-800/80"
                          />
                          <XAxis
                            dataKey="shortDate"
                            className="text-[9px]"
                            tick={{ fill: "#94a3b8" }}
                            interval={4}
                            axisLine={false}
                          />
                          <YAxis
                            width={35}
                            className="text-[9px]"
                            tick={{ fill: "#94a3b8" }}
                            axisLine={false}
                            tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : `${v}`)}
                          />
                          <Tooltip
                            content={<CustomDailyTooltip currencySymbol={currencySymbol} />}
                          />
                          <Bar
                            dataKey="amount"
                            fill={themeColor}
                            radius={[3, 3, 0, 0]}
                            maxBarSize={12}
                          />
                        </BarChart>
                      )}
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
