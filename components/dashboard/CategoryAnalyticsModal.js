"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  X,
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
  WalletCards,
  Plus,
  Clock,
  CreditCard,
  Building,
  Banknote,
  Smartphone,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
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
import { useCurrency } from "@/context/CurrencyContext";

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

const PaymentIcon = ({ method }) => {
  switch (method?.toLowerCase()) {
    case "card":
      return <CreditCard className="w-3.5 h-3.5 text-blue-500" />;
    case "bank":
      return <Building className="w-3.5 h-3.5 text-indigo-500" />;
    case "cash":
      return <Banknote className="w-3.5 h-3.5 text-emerald-500" />;
    case "bkash":
    case "nagad":
      return <Smartphone className="w-3.5 h-3.5 text-pink-500" />;
    default:
      return <CreditCard className="w-3.5 h-3.5 text-slate-400" />;
  }
};

export default function CategoryAnalyticsModal({
  isOpen,
  category,
  onClose,
  onOpenEditAllocation,
  onOpenAddSpendWithCategory,
}) {
  const [mounted, setMounted] = useState(false);
  const [chartType, setChartType] = useState("area"); // "area" | "bar"
  const { currencySymbol } = useCurrency();

  useEffect(() => {
    setMounted(true);
  }, []);

  const catSpends = useMemo(() => category?.catSpends || [], [category]);

  // Generate daily spend breakdown for all active days of the current month
  const dailyData = useMemo(() => {
    if (!category) return [];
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
  }, [category, catSpends]);

  if (!category) return null;

  const Icon = ICON_MAP[category.icon] || Folder;
  const themeColor = category.color || "#10B981";

  // Find peak day in this category
  const activeDays = dailyData.filter((d) => d.amount > 0);
  activeDays.sort((a, b) => b.amount - a.amount);
  const peakDay = activeDays.length > 0 ? activeDays[0] : null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="2xl" hideHeader>
      <div className="space-y-5">
        {/* Modal Top Header Bar */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
              style={{
                backgroundColor: `${themeColor}15`,
                color: themeColor,
                border: `1px solid ${themeColor}30`,
              }}
            >
              <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>

            <div className="min-w-0 truncate">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
                  {category.name}
                </h2>
                {category.hasAllocation ? (
                  <span
                    className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      category.isOver
                        ? "bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-400"
                        : "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    {category.percentUsed}% of budget used
                  </span>
                ) : (
                  <span className="text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0">
                    No Allocation Limit
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-md">
                {category.description || "Personal daily spending breakdown and analytics"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenAddSpendWithCategory && (
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => {
                  onClose();
                  onOpenAddSpendWithCategory(category.id);
                }}
              >
                + Log Spend
              </Button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4 KPI Cards (Responsive, Zero Overflow) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Card 1: Total Spent */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 min-w-0 flex flex-col justify-between overflow-hidden shadow-2xs">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider truncate block">
              Total Spent
            </span>
            <p
              className="text-base sm:text-lg lg:text-xl font-black text-slate-900 dark:text-white mt-1 tracking-tight truncate"
              title={formatCurrency(category.totalSpent)}
            >
              {formatCurrency(category.totalSpent)}
            </p>
            <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">
              {catSpends.length} {catSpends.length === 1 ? "spend" : "spends"} logged
            </p>
          </div>

          {/* Card 2: Allocated Money */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 min-w-0 flex flex-col justify-between overflow-hidden shadow-2xs">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider truncate block">
              Allocated Money
            </span>
            <p
              className="text-base sm:text-lg lg:text-xl font-black text-slate-900 dark:text-white mt-1 tracking-tight truncate"
              title={category.hasAllocation ? formatCurrency(category.allocated) : "Flexible"}
            >
              {category.hasAllocation ? formatCurrency(category.allocated) : "Flexible"}
            </p>
            <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">
              {category.hasAllocation ? "Monthly allowance" : "No limit set"}
            </p>
          </div>

          {/* Card 3: Remaining */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 min-w-0 flex flex-col justify-between overflow-hidden shadow-2xs">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider truncate block">
              Remaining
            </span>
            <p
              className={`text-base sm:text-lg lg:text-xl font-black mt-1 tracking-tight truncate ${
                category.isOver ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"
              }`}
              title={category.hasAllocation ? formatCurrency(Math.max(0, category.remaining)) : "Unlimited"}
            >
              {category.hasAllocation
                ? formatCurrency(Math.max(0, category.remaining))
                : "Unlimited"}
            </p>
            <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">
              {category.hasAllocation ? (category.isOver ? "Over budget" : "Available") : "No limit"}
            </p>
          </div>

          {/* Card 4: Daily Average */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 min-w-0 flex flex-col justify-between overflow-hidden shadow-2xs">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider truncate block">
              Daily Average
            </span>
            <p
              className="text-base sm:text-lg lg:text-xl font-black text-slate-900 dark:text-white mt-1 tracking-tight truncate"
              title={formatCurrency(category.dailyAvg)}
            >
              {formatCurrency(category.dailyAvg)}
            </p>
            <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">
              Average per day
            </p>
          </div>
        </div>

        {/* Dedicated Category Daily Spend Graph */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <span>Daily Spending Graph: {category.name}</span>
                {peakDay && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">
                    Peak: {peakDay.label} ({formatCurrency(peakDay.amount)})
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400">
                Daily expenditure trend across November 2026
              </p>
            </div>

            {/* Toggle area vs bar */}
            <div className="flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">
              <button
                onClick={() => setChartType("area")}
                className={`px-2.5 py-1 rounded font-semibold cursor-pointer transition-all ${
                  chartType === "area"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500"
                }`}
              >
                Area
              </button>
              <button
                onClick={() => setChartType("bar")}
                className={`px-2.5 py-1 rounded font-semibold cursor-pointer transition-all ${
                  chartType === "bar"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500"
                }`}
              >
                Bars
              </button>
            </div>
          </div>

          <div className="h-[200px] w-full pt-1">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                {chartType === "area" ? (
                  <AreaChart data={dailyData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                    <defs>
                      <linearGradient id={`gradient-${category.id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={themeColor} stopOpacity={0.4} />
                        <stop offset="95%" stopColor={themeColor} stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800/80" />
                    <XAxis
                      dataKey="shortDate"
                      className="text-[10px]"
                      tick={{ fill: "#94a3b8" }}
                      axisLine={{ stroke: "#cbd5e1" }}
                    />
                    <YAxis
                      width={55}
                      className="text-[10px]"
                      tick={{ fill: "#94a3b8" }}
                      tickFormatter={(val) => {
                        if (val >= 1000) return `${currencySymbol}${(val / 1000).toFixed(1)}k`;
                        return `${currencySymbol}${val}`;
                      }}
                      axisLine={false}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const item = payload[0];
                          return (
                            <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 text-xs">
                              <p className="font-semibold text-slate-700 dark:text-slate-200">
                                {item.payload.label}
                              </p>
                              <p className="font-bold text-sm text-emerald-600 dark:text-emerald-400 mt-0.5">
                                {formatCurrency(item.value)}
                              </p>
                              {item.payload.count > 0 && (
                                <p className="text-[10px] text-slate-400">
                                  {item.payload.count} spend entry
                                </p>
                              )}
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
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill={`url(#gradient-${category.id})`}
                      dot={{ r: 3, fill: themeColor }}
                    />
                  </AreaChart>
                ) : (
                  <BarChart data={dailyData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800/80" />
                    <XAxis
                      dataKey="shortDate"
                      className="text-[10px]"
                      tick={{ fill: "#94a3b8" }}
                      axisLine={{ stroke: "#cbd5e1" }}
                    />
                    <YAxis
                      width={55}
                      className="text-[10px]"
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
                              <p className="font-semibold text-slate-700 dark:text-slate-200">
                                {item.payload.label}
                              </p>
                              <p className="font-bold text-sm text-emerald-600 dark:text-emerald-400 mt-0.5">
                                {formatCurrency(item.value)}
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="amount" fill={themeColor} radius={[4, 4, 0, 0]} maxBarSize={20} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        {/* Spend History under this Category */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Recent Spends in {category.name} ({catSpends.length})
            </h3>
            {category.hasAllocation && onOpenEditAllocation && (
              <button
                onClick={() => {
                  onClose();
                  onOpenEditAllocation(category);
                }}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Edit Allocation Limit
              </button>
            )}
          </div>

          <div className="max-h-[160px] overflow-y-auto space-y-1.5 pr-1">
            {catSpends.length > 0 ? (
              catSpends.map((sp) => (
                <div
                  key={sp.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs"
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <div className="p-1.5 rounded-lg bg-white dark:bg-slate-700 shadow-xs shrink-0">
                      <PaymentIcon method={sp.paymentMethod} />
                    </div>
                    <div className="truncate">
                      <p className="font-bold text-slate-900 dark:text-slate-100 truncate">
                        {sp.title}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate flex items-center gap-1">
                        <span>{formatDate(sp.date)}</span>
                        {formatTime(sp.date) && (
                          <>
                            <span>•</span>
                            <span className="inline-flex items-center gap-0.5 text-slate-500 dark:text-slate-300 font-medium">
                              <Clock className="w-2.5 h-2.5 text-emerald-500" />
                              <span>{formatTime(sp.date)}</span>
                            </span>
                          </>
                        )}
                        <span>•</span>
                        <span>{sp.paymentMethod}</span>
                        {sp.note ? <span>• "{sp.note}"</span> : ""}
                      </p>
                    </div>
                  </div>

                  <div className="font-extrabold text-sm text-slate-900 dark:text-white shrink-0 ml-2">
                    {formatCurrency(sp.amount)}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 text-center py-4">
                No spends logged yet in this category.
              </p>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
