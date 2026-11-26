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
  BarChart3,
  TrendingUp,
  Flame,
  Calendar,
  Sparkles,
  CreditCard,
  Building,
  Banknote,
  Smartphone,
  Plus,
  LayoutGrid,
  Layers,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency, formatDate } from "@/lib/utils";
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
  Legend,
} from "recharts";
import { useCurrency } from "@/context/CurrencyContext";
import Button from "@/components/ui/Button";
import CategoryDailyGraphsGrid from "@/components/reports/CategoryDailyGraphsGrid";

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

export default function CategoryGraphsView({
  categories = [],
  transactions = [],
  onOpenAddSpendWithCategory,
}) {
  const [viewMode, setViewMode] = useState("all-grid"); // "all-grid" or "single-focus"
  const [selectedCatId, setSelectedCatId] = useState(categories[0]?.id || "cat-pocket-money");
  const [chartType, setChartType] = useState("area");
  const { currencySymbol } = useCurrency();

  const selectedCategory = useMemo(() => {
    return categories.find((c) => c.id === selectedCatId) || categories[0];
  }, [categories, selectedCatId]);

  const catSpends = useMemo(() => {
    if (!selectedCategory) return [];
    return transactions.filter(
      (t) => t.categoryId === selectedCategory.id || t.categoryName === selectedCategory.name
    );
  }, [transactions, selectedCategory]);

  const totalSpent = useMemo(() => {
    return catSpends.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  }, [catSpends]);

  const allocated =
    selectedCategory?.allocatedAmount != null && Number(selectedCategory.allocatedAmount) > 0
      ? Number(selectedCategory.allocatedAmount)
      : null;
  const hasAllocation = allocated !== null;
  const remaining = hasAllocation ? allocated - totalSpent : null;
  const percentUsed =
    hasAllocation && allocated > 0
      ? Math.min(100, Math.round((totalSpent / allocated) * 100))
      : null;
  const isOver = hasAllocation && totalSpent > allocated;
  const today = new Date();
  const daysPassed = Math.max(1, today.getDate());
  const dailyAvg = totalSpent / daysPassed;

  // Daily spend in selected category
  const dailyData = useMemo(() => {
    const list = [];
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const daysInMonth = new Date(y, now.getMonth() + 1, 0).getDate();
    const currentDay = now.getDate();
    const monthShort = now.toLocaleString("en-US", { month: "short" });

    for (let day = 1; day <= daysInMonth; day++) {
      const dayPadded = String(day).padStart(2, "0");
      const dateStr = `${y}-${m}-${dayPadded}`;
      const daySpends = catSpends.filter((s) => {
        if (!s.date) return false;
        const dt = new Date(s.date);
        const sy = dt.getFullYear();
        const sm = String(dt.getMonth() + 1).padStart(2, "0");
        const sd = String(dt.getDate()).padStart(2, "0");
        const localKey = `${sy}-${sm}-${sd}`;
        return localKey === dateStr || s.date.slice(0, 10) === dateStr;
      });
      const amount = daySpends.reduce((sum, s) => sum + Number(s.amount || 0), 0);

      list.push({
        day,
        label: `${monthShort} ${day}`,
        shortDate: `${day} ${monthShort}`,
        amount: day > currentDay ? null : amount,
        count: daySpends.length,
      });
    }
    return list;
  }, [catSpends]);

  // Comparative bar chart data across ALL categories
  const comparativeData = useMemo(() => {
    return categories.map((cat) => {
      const catTotal = transactions
        .filter((t) => t.categoryId === cat.id || t.categoryName === cat.name)
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);
      return {
        name: cat.name.length > 12 ? cat.name.slice(0, 10) + "..." : cat.name,
        spent: catTotal,
        allocated: cat.allocatedAmount || 0,
        color: cat.color || "#10B981",
      };
    });
  }, [categories, transactions]);

  const themeColor = selectedCategory?.color || "#10B981";
  const Icon = ICON_MAP[selectedCategory?.icon] || Folder;

  return (
    <div className="space-y-6">
      {/* Page Title & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Category Spending Graphs & Analytics</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
              Daily Tracking
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Interactive day-by-day graphs and allocation metrics for each individual spend category.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs font-bold w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setViewMode("all-grid")}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                viewMode === "all-grid"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>All Categories Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("single-focus")}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                viewMode === "single-focus"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Single Focus</span>
            </button>
          </div>

          {onOpenAddSpendWithCategory && selectedCategory && (
            <Button
              variant="primary"
              icon={Plus}
              onClick={() => onOpenAddSpendWithCategory(selectedCategory.id)}
              className="w-full sm:w-auto text-xs"
            >
              + Log Spend
            </Button>
          )}
        </div>
      </div>

      {/* VIEW MODE 1: ALL CATEGORIES DAILY GRIDS (Primary User Request!) */}
      {viewMode === "all-grid" && (
        <CategoryDailyGraphsGrid
          categories={categories}
          transactions={transactions}
          selectedMonth="2026-11"
        />
      )}

      {/* VIEW MODE 2: SINGLE CATEGORY FOCUS & DEEP DIVE */}
      {viewMode === "single-focus" && (
        <>
          {/* Horizontal Category Selector Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {categories.map((cat) => {
              const isSelected = selectedCategory?.id === cat.id;
              const catSpent = transactions
                .filter((t) => t.categoryId === cat.id || t.categoryName === cat.name)
                .reduce((sum, t) => sum + Number(t.amount || 0), 0);

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCatId(cat.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                    isSelected
                      ? "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white shadow-md ring-2 ring-offset-2 ring-emerald-500 dark:ring-offset-slate-950"
                      : "bg-slate-50 dark:bg-slate-900/60 border-slate-200/60 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: cat.color || "#10B981" }}
                  />
                  <span>{cat.name}</span>
                  <span className="text-[11px] text-slate-400">({formatCurrency(catSpent)})</span>
                </button>
              );
            })}
          </div>

          {/* Selected Category Showcase Banner */}
          {selectedCategory && (
            <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
                    style={{
                      backgroundColor: `${themeColor}20`,
                      color: themeColor,
                      border: `1px solid ${themeColor}40`,
                    }}
                  >
                    <Icon className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                        {selectedCategory.name}
                      </h2>
                      {hasAllocation ? (
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            isOver
                              ? "bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-400"
                              : "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400"
                          }`}
                        >
                          {percentUsed}% allocated budget used
                        </span>
                      ) : (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                          Uncapped / No limit
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {selectedCategory.description || "Daily spending timeline and allocation status"}
                    </p>
                  </div>
                </div>

                {/* Toggle Graph Type */}
                <div className="flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">
                  <button
                    onClick={() => setChartType("area")}
                    className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                      chartType === "area"
                        ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                        : "text-slate-500"
                    }`}
                  >
                    Area Trend
                  </button>
                  <button
                    onClick={() => setChartType("bar")}
                    className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                      chartType === "bar"
                        ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                        : "text-slate-500"
                    }`}
                  >
                    Daily Bars
                  </button>
                </div>
              </div>

              {/* KPI metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 min-w-0 overflow-hidden">
                  <span className="text-[11px] sm:text-xs font-semibold text-slate-400 uppercase truncate block">Total Spent</span>
                  <p className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1 truncate" title={formatCurrency(totalSpent)}>
                    {formatCurrency(totalSpent)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">{catSpends.length} spends logged</p>
                </div>

                <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 min-w-0 overflow-hidden">
                  <span className="text-[11px] sm:text-xs font-semibold text-slate-400 uppercase truncate block">Allocated Allowance</span>
                  <p className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1 truncate" title={hasAllocation ? formatCurrency(allocated) : "Flexible"}>
                    {hasAllocation ? formatCurrency(allocated) : "Flexible"}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                    {hasAllocation ? "Monthly budget" : "No cap"}
                  </p>
                </div>

                <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 min-w-0 overflow-hidden">
                  <span className="text-[11px] sm:text-xs font-semibold text-slate-400 uppercase truncate block">Remaining Money</span>
                  <p
                    className={`text-lg sm:text-2xl font-extrabold mt-1 truncate ${
                      isOver ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"
                    }`}
                    title={hasAllocation ? formatCurrency(Math.max(0, remaining)) : "Unlimited"}
                  >
                    {hasAllocation ? formatCurrency(Math.max(0, remaining)) : "Unlimited"}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                    {hasAllocation ? (isOver ? "Over allocation" : "Available to spend") : "Track freely"}
                  </p>
                </div>

                <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 min-w-0 overflow-hidden">
                  <span className="text-[11px] sm:text-xs font-semibold text-slate-400 uppercase truncate block">Daily Average</span>
                  <p className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1 truncate" title={formatCurrency(dailyAvg)}>
                    {formatCurrency(dailyAvg)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">Average spent per day</p>
                </div>
              </div>

              {/* Big Interactive Chart */}
              <div className="space-y-2">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span>Day-by-Day Spending Timeline: {selectedCategory.name}</span>
                </h3>

                <div className="h-[270px] w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    {chartType === "area" ? (
                      <AreaChart data={dailyData} margin={{ top: 10, right: 15, left: 10, bottom: 0 }}>
                        <defs>
                          <linearGradient id={`main-cat-${selectedCategory.id}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={themeColor} stopOpacity={0.4} />
                            <stop offset="95%" stopColor={themeColor} stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800/80" />
                        <XAxis
                          dataKey="shortDate"
                          className="text-[11px]"
                          tick={{ fill: "#94a3b8" }}
                          axisLine={{ stroke: "#cbd5e1" }}
                        />
                        <YAxis
                          width={65}
                          className="text-[11px]"
                          tick={{ fill: "#94a3b8" }}
                          tickFormatter={(val) => `${currencySymbol}${val}`}
                          axisLine={false}
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const item = payload[0];
                              return (
                                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 text-xs">
                                  <p className="font-semibold text-slate-700 dark:text-slate-200">
                                    {item.payload.label}
                                  </p>
                                  <p className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400 mt-0.5">
                                    {formatCurrency(item.value)}
                                  </p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="amount"
                          stroke={themeColor}
                          strokeWidth={3}
                          fillOpacity={1}
                          fill={`url(#main-cat-${selectedCategory.id})`}
                          dot={{ r: 3, fill: themeColor }}
                        />
                      </AreaChart>
                    ) : (
                      <BarChart data={dailyData} margin={{ top: 10, right: 15, left: 10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800/80" />
                        <XAxis
                          dataKey="shortDate"
                          className="text-[11px]"
                          tick={{ fill: "#94a3b8" }}
                          axisLine={{ stroke: "#cbd5e1" }}
                        />
                        <YAxis
                          width={65}
                          className="text-[11px]"
                          tick={{ fill: "#94a3b8" }}
                          tickFormatter={(val) => `${currencySymbol}${val}`}
                          axisLine={false}
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const item = payload[0];
                              return (
                                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 text-xs">
                                  <p className="font-semibold text-slate-700 dark:text-slate-200">
                                    {item.payload.label}
                                  </p>
                                  <p className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400 mt-0.5">
                                    {formatCurrency(item.value)}
                                  </p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar dataKey="amount" fill={themeColor} radius={[6, 6, 0, 0]} maxBarSize={28} />
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Comparative Across-Category Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Cross-Category Spend Comparison</CardTitle>
          <CardDescription>
            See how much you have spent across each category this month
          </CardDescription>
        </CardHeader>
        <CardContent className="h-[280px] pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparativeData} margin={{ top: 10, right: 15, left: 15, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800/80" />
              <XAxis
                dataKey="name"
                className="text-[11px]"
                tick={{ fill: "#94a3b8" }}
                angle={-20}
                textAnchor="end"
                interval={0}
              />
              <YAxis
                width={65}
                className="text-[11px]"
                tick={{ fill: "#94a3b8" }}
                tickFormatter={(val) => `${currencySymbol}${val}`}
                axisLine={false}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0];
                    return (
                      <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 text-xs">
                        <p className="font-bold text-slate-800 dark:text-slate-100">
                          {item.payload.name}
                        </p>
                        <p className="font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                          Spent: {formatCurrency(item.value)}
                        </p>
                        {item.payload.allocated > 0 && (
                          <p className="text-[11px] text-slate-400">
                            Allocated: {formatCurrency(item.payload.allocated)}
                          </p>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="spent" name="Spent" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
