"use client";

import React, { useState, useEffect, useMemo } from "react";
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
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import { useCurrency } from "@/context/CurrencyContext";
import { TrendingUp, Flame, Calendar, Sparkles } from "lucide-react";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const item = payload[0];
    const data = item.payload;
    return (
      <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1.5 min-w-[170px]">
        <div className="flex items-center justify-between">
          <p className="font-bold text-slate-800 dark:text-slate-100">{data.date || label}</p>
          {data.count > 0 && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
              {data.count} {data.count === 1 ? "spend" : "spends"}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">
          <span>{formatCurrency(item.value)}</span>
        </div>
        {data.cumulative !== undefined && data.cumulative !== null && (
          <p className="text-[11px] text-slate-400 pt-0.5 border-t border-slate-100 dark:border-slate-800/80">
            Cumulative: <span className="font-semibold text-slate-600 dark:text-slate-300">{formatCurrency(data.cumulative)}</span>
          </p>
        )}
      </div>
    );
  }
  return null;
};

export default function TotalSpendChart({ dailyTrend = [], peakDay = null, dailyAverage = 0 }) {
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState("daily"); // "daily" or "cumulative"
  const [rangeFilter, setRangeFilter] = useState("all"); // "7d", "14d", "all"
  const { currencySymbol } = useCurrency();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter trend data according to user selected timeframe
  const filteredData = useMemo(() => {
    if (!dailyTrend || dailyTrend.length === 0) return [];
    // Only take days with actual data up to today (day <= 26)
    const activeDays = dailyTrend.filter((d) => d.amount !== null);
    if (rangeFilter === "7d") {
      return activeDays.slice(-7);
    }
    if (rangeFilter === "14d") {
      return activeDays.slice(-14);
    }
    return activeDays;
  }, [dailyTrend, rangeFilter]);

  const totalFilteredSpend = useMemo(() => {
    return filteredData.reduce((sum, d) => sum + (d.amount || 0), 0);
  }, [filteredData]);

  return (
    <Card className="h-full flex flex-col overflow-hidden">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 px-4 sm:px-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <CardTitle className="truncate">Total Money Spent</CardTitle>
            <span className="text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 flex items-center gap-1 shrink-0">
              <Sparkles className="w-3 h-3" />
              Daily Tracking
            </span>
          </div>
          <CardDescription className="truncate">
            {viewMode === "daily"
              ? "Day-by-day spend fluctuations across this month"
              : "Running cumulative total of money spent"}
          </CardDescription>
        </div>

        {/* View Mode & Range Controls */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* Toggle Daily vs Cumulative */}
          <div className="flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("daily")}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                viewMode === "daily"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Daily Bars
            </button>
            <button
              type="button"
              onClick={() => setViewMode("cumulative")}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                viewMode === "cumulative"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Cumulative Trend
            </button>
          </div>

          {/* Timeframe Filter */}
          <div className="flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-xs">
            <button
              type="button"
              onClick={() => setRangeFilter("7d")}
              className={`px-2 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                rangeFilter === "7d"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500"
              }`}
            >
              7D
            </button>
            <button
              type="button"
              onClick={() => setRangeFilter("14d")}
              className={`px-2 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                rangeFilter === "14d"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500"
              }`}
            >
              14D
            </button>
            <button
              type="button"
              onClick={() => setRangeFilter("all")}
              className={`px-2 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                rangeFilter === "all"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500"
              }`}
            >
              Month
            </button>
          </div>
        </div>
      </CardHeader>

      {/* Mini Highlights Bar */}
      <div className="px-4 sm:px-6 py-2 border-b border-slate-100 dark:border-slate-800/60 flex items-center justify-between gap-3 text-xs flex-wrap bg-slate-50/50 dark:bg-slate-900/30">
        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
          <span className="text-slate-400">Selected Range Total:</span>
          <span className="font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(totalFilteredSpend)}
          </span>
        </div>
        {peakDay && peakDay.amount > 0 && totalFilteredSpend > 0 && (
          <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 truncate">
            <Flame className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Peak: <strong className="font-bold">{peakDay.label} ({formatCurrency(peakDay.amount)})</strong></span>
          </div>
        )}
        {dailyAverage > 0 && (
          <div className="hidden sm:flex items-center gap-1.5 text-slate-500 dark:text-slate-400 ml-auto">
            <span>Avg / Day: <strong className="font-semibold text-slate-700 dark:text-slate-200">{formatCurrency(dailyAverage)}</strong></span>
          </div>
        )}
      </div>

      <CardContent className="flex-1 min-h-[300px] sm:min-h-[310px] pt-4 px-2 sm:px-6">
        {mounted && filteredData.length > 0 ? (
          <ResponsiveContainer width="100%" height={290}>
            {viewMode === "cumulative" ? (
              <AreaChart data={filteredData} margin={{ top: 10, right: 15, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800/80" />
                <XAxis
                  dataKey="shortDate"
                  className="text-[11px] text-slate-400"
                  tick={{ fill: "#94a3b8" }}
                  axisLine={{ stroke: "#cbd5e1" }}
                />
                <YAxis
                  width={65}
                  domain={[0, (dataMax) => (dataMax > 0 ? Math.ceil(dataMax * 1.15) : 500)]}
                  ticks={totalFilteredSpend === 0 ? [0, 100, 250, 500] : undefined}
                  className="text-[11px] text-slate-400"
                  tick={{ fill: "#94a3b8" }}
                  tickFormatter={(val) => {
                    if (val >= 1000000) return `${currencySymbol}${(val / 1000000).toFixed(1)}M`;
                    if (val >= 1000) return `${currencySymbol}${(val / 1000).toFixed(0)}k`;
                    return `${currencySymbol}${val}`;
                  }}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="cumulative"
                  stroke="#10B981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#spendGradient)"
                  dot={{ r: 3, fill: "#10B981", strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 6, fill: "#059669" }}
                />
              </AreaChart>
            ) : (
              <BarChart data={filteredData} margin={{ top: 10, right: 15, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800/80" />
                <XAxis
                  dataKey="shortDate"
                  className="text-[11px] text-slate-400"
                  tick={{ fill: "#94a3b8" }}
                  axisLine={{ stroke: "#cbd5e1" }}
                />
                <YAxis
                  width={65}
                  domain={[0, (dataMax) => (dataMax > 0 ? Math.ceil(dataMax * 1.15) : 500)]}
                  ticks={totalFilteredSpend === 0 ? [0, 100, 250, 500] : undefined}
                  className="text-[11px] text-slate-400"
                  tick={{ fill: "#94a3b8" }}
                  tickFormatter={(val) => {
                    if (val >= 1000) return `${currencySymbol}${(val / 1000).toFixed(1)}k`;
                    return `${currencySymbol}${val}`;
                  }}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="amount"
                  fill="url(#barGradient)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        ) : (
          <div className="h-[290px] flex items-center justify-center text-slate-400 text-xs">
            Loading spending trend graph...
          </div>
        )}
      </CardContent>
    </Card>
  );
}
