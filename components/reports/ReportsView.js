"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Download,
  Calendar,
  FileSpreadsheet,
  TrendingUp,
  Activity,
  Flame,
  PieChart as PieIcon,
  BarChart3,
  Filter,
  CreditCard,
  Building,
  Banknote,
  Smartphone,
  Sparkles,
  WalletCards,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency, formatTime, toLocalDateString } from "@/lib/utils";
import { useCurrency } from "@/context/CurrencyContext";
import { DEFAULT_CATEGORIES, INITIAL_SPENDS, PAYMENT_METHODS } from "@/lib/mock-data";
import CategoryDailyGraphsGrid from "./CategoryDailyGraphsGrid";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-900 p-3 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 text-xs space-y-1">
        <p className="font-semibold text-slate-800 dark:text-slate-200">{label}</p>
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center gap-2" style={{ color: entry.color }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span>
              {entry.name}: {formatCurrency(entry.value)}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function ReportsView({
  categories: propCategories = [],
  transactions: propTransactions = [],
  selectedMonth,
}) {
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());
  const effectiveMonth = useMemo(() => {
    if (selectedMonth) return selectedMonth;
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }, [selectedMonth]);
  const { currencySymbol } = useCurrency();
  const [activeTab, setActiveTab] = useState("daily-graphs"); // "daily-graphs", "monthly-trend", "category-breakdown"
  const [chartView, setChartView] = useState("area"); // "area", "bar"

  const categories = propCategories && propCategories.length > 0 ? propCategories : DEFAULT_CATEGORIES;
  const transactions = Array.isArray(propTransactions) ? propTransactions : INITIAL_SPENDS;

  // Monthly 12-month data (for selectedYear) calculated strictly from real user transactions
  const monthlyData = useMemo(() => {
    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    return monthNames.map((monthName, idx) => {
      const monthNum = idx + 1;
      const monthTxs = transactions.filter((t) => {
        if (!t.date) return false;
        const d = new Date(t.date);
        return d.getFullYear() === selectedYear && (d.getMonth() + 1) === monthNum;
      });

      const spend = monthTxs.reduce((sum, t) => sum + Number(t.amount || 0), 0);
      return {
        monthName,
        month: monthNum,
        spend,
        count: monthTxs.length,
      };
    });
  }, [transactions, selectedYear]);

  // Aggregate annual spend figures
  const annualTotalSpend = useMemo(() => {
    return monthlyData.reduce((sum, m) => sum + Number(m.spend || 0), 0);
  }, [monthlyData]);

  const activeMonthsWithSpend = monthlyData.filter((m) => m.spend > 0).length;
  const avgMonthlySpend = activeMonthsWithSpend > 0 ? annualTotalSpend / activeMonthsWithSpend : 0;

  const now = new Date();
  const isCurrentYear = selectedYear === now.getFullYear();
  const startOfYear = new Date(selectedYear, 0, 1);
  const endPoint = isCurrentYear ? now : new Date(selectedYear, 11, 31);
  const daysPassedInYear = Math.max(1, Math.floor((endPoint - startOfYear) / (1000 * 60 * 60 * 24)) + 1);
  const avgDailySpend = annualTotalSpend > 0 ? annualTotalSpend / daysPassedInYear : 0;

  // Category breakdown
  const categoryData = useMemo(() => {
    const map = {};
    let total = 0;
    transactions.forEach((t) => {
      const name = t.categoryName || "Other";
      const color = t.categoryColor || "#10B981";
      if (!map[name]) {
        map[name] = { name, color, totalAmount: 0, count: 0 };
      }
      const amt = Number(t.amount || 0);
      map[name].totalAmount += amt;
      map[name].count += 1;
      total += amt;
    });

    const list = Object.values(map).map((c) => ({
      ...c,
      percentage: total > 0 ? ((c.totalAmount / total) * 100).toFixed(1) : 0,
    }));
    list.sort((a, b) => b.totalAmount - a.totalAmount);
    return { categories: list, grandTotal: total };
  }, [transactions]);

  // CSV Export Filter State
  const [exportStartDate, setExportStartDate] = useState("");
  const [exportEndDate, setExportEndDate] = useState("");
  const [exportCategoryId, setExportCategoryId] = useState("");
  const [exportPaymentMethod, setExportPaymentMethod] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  // Handle CSV Download
  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      // Filter transactions locally or fetch
      const filtered = transactions.filter((t) => {
        const txDateKey = t.date ? toLocalDateString(t.date) : "";
        if (exportStartDate && txDateKey && txDateKey < exportStartDate) return false;
        if (exportEndDate && txDateKey && txDateKey > exportEndDate) return false;
        if (exportCategoryId && t.categoryId !== exportCategoryId) return false;
        if (exportPaymentMethod && t.paymentMethod !== exportPaymentMethod) return false;
        return true;
      });

      const headers = ["ID", "Date", "Time", "Spend Title", "Category", "Amount", "Payment Method", "Note"];
      const rows = filtered.map((t) => [
        `"${t.id}"`,
        `"${t.date ? toLocalDateString(t.date) : ""}"`,
        `"${formatTime(t.date)}"`,
        `"${(t.title || "").replace(/"/g, '""')}"`,
        `"${(t.categoryName || "").replace(/"/g, '""')}"`,
        Number(t.amount || 0).toFixed(2),
        `"${t.paymentMethod || "Cash"}"`,
        `"${(t.note || "").replace(/"/g, '""')}"`,
      ]);

      const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `spendtrack-spends-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      alert("Failed to export CSV. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Report & Breakdown</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
              Personal Spend Analytics
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Daily spending graphs for each category, monthly spend trends, and downloadable CSV reports.
          </p>
        </div>

        {/* Year Selector */}
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
            className="px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer shadow-xs"
          >
            <option value={2026}>Year 2026</option>
            <option value={2025}>Year 2025</option>
            <option value={2024}>Year 2024</option>
          </select>
        </div>
      </div>

      {/* Annual Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Spent ({selectedYear})
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <h3 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(annualTotalSpend)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">Total money used year-to-date</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Monthly Average
            </span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <h3 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(avgMonthlySpend)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">Average spend per active month</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Daily Average Pace
            </span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <h3 className="mt-2 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {formatCurrency(avgDailySpend)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">Average burn rate per day</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Top Spending Category
            </span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white truncate">
            {categoryData.categories?.[0]?.name || "N/A"}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {categoryData.categories?.[0]
              ? `${formatCurrency(categoryData.categories[0].totalAmount)} (${categoryData.categories[0].percentage}% of total)`
              : "No spend logged"}
          </p>
        </Card>
      </div>

      {/* Main View Switcher Tabs (Responsive grid on mobile, 3-column on desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 max-w-2xl w-full">
        <button
          type="button"
          onClick={() => setActiveTab("daily-graphs")}
          className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 text-center ${
            activeTab === "daily-graphs"
              ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Daily Category Graphs</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("monthly-trend")}
          className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 text-center ${
            activeTab === "monthly-trend"
              ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Monthly Trend (12M)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("category-breakdown")}
          className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 text-center ${
            activeTab === "category-breakdown"
              ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          <PieIcon className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Category Share</span>
        </button>
      </div>

      {/* TAB 1: DAILY SPENDING GRAPH OF EACH CATEGORY (User's primary requirement!) */}
      {activeTab === "daily-graphs" && (
        <CategoryDailyGraphsGrid
          categories={categories}
          transactions={transactions}
          selectedMonth={effectiveMonth}
        />
      )}

      {/* TAB 2: MONTHLY SPENDING TREND (12 Months) */}
      {activeTab === "monthly-trend" && (
        <Card>
          <CardHeader className="flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <CardTitle>Monthly Spending Trend ({selectedYear})</CardTitle>
              <CardDescription>
                Month-by-month spending pattern across the entire year
              </CardDescription>
            </div>

            {/* Toggle Area vs Bar */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setChartView("area")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  chartView === "area"
                    ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                Area Trend
              </button>
              <button
                onClick={() => setChartView("bar")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  chartView === "bar"
                    ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                Monthly Bars
              </button>
            </div>
          </CardHeader>

          <CardContent className="min-h-[340px] pt-4">
            <ResponsiveContainer width="100%" height={320}>
              {chartView === "area" ? (
                <AreaChart data={monthlyData} margin={{ top: 10, right: 15, left: 15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="monthlyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
                  <XAxis dataKey="monthName" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <YAxis
                    width={65}
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    tickFormatter={(val) => {
                      if (val >= 1000) return `${currencySymbol}${(val / 1000).toFixed(0)}k`;
                      return `${currencySymbol}${val}`;
                    }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="spend"
                    name="Money Spent"
                    stroke="#10B981"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#monthlyAreaGrad)"
                    dot={{ r: 4, fill: "#10B981" }}
                  />
                </AreaChart>
              ) : (
                <BarChart data={monthlyData} margin={{ top: 10, right: 15, left: 15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
                  <XAxis dataKey="monthName" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <YAxis
                    width={65}
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    tickFormatter={(val) => {
                      if (val >= 1000) return `${currencySymbol}${(val / 1000).toFixed(0)}k`;
                      return `${currencySymbol}${val}`;
                    }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="spend"
                    name="Money Spent"
                    fill="#10B981"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* TAB 3: CATEGORY SHARE & BREAKDOWN */}
      {activeTab === "category-breakdown" && (
        <Card>
          <CardHeader>
            <CardTitle>Spending Distribution by Category</CardTitle>
            <CardDescription>
              Proportional breakdown of total money spent across categories
            </CardDescription>
          </CardHeader>
          <CardContent className="min-h-[340px] pt-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Donut Chart */}
              <div className="md:col-span-6 h-[300px]">
                {categoryData.categories.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData.categories}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={105}
                        paddingAngle={3}
                        dataKey="totalAmount"
                      >
                        {categoryData.categories.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color || "#10B981"} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name) => [formatCurrency(value), name]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                    No spend data available
                  </div>
                )}
              </div>

              {/* Category Breakdown Table */}
              <div className="md:col-span-6 space-y-2 max-h-[300px] overflow-y-auto pr-2">
                {categoryData.categories.map((cat, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {cat.name}
                      </span>
                      <span className="text-slate-400 text-[11px]">
                        ({cat.count} {cat.count === 1 ? "spend" : "spends"})
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-extrabold text-slate-900 dark:text-white block">
                        {formatCurrency(cat.totalAmount)}
                      </span>
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                        {cat.percentage}% of total
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* CSV Export Center */}
      <Card className="p-6 border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Export Personal Spend Records
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xl">
              Download your personal daily spend log as a clean CSV file compatible with Excel, Google Sheets, or budgeting spreadsheets.
            </p>
          </div>

          {/* Export Filters & Button */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <input
                type="date"
                value={exportStartDate}
                onChange={(e) => setExportStartDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs focus:outline-none flex-1 sm:w-36 dark:[color-scheme:dark]"
                title="Start Date"
              />
              <span className="text-slate-400 text-xs shrink-0">to</span>
              <input
                type="date"
                value={exportEndDate}
                onChange={(e) => setExportEndDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs focus:outline-none flex-1 sm:w-36 dark:[color-scheme:dark]"
                title="End Date"
              />
            </div>

            <select
              value={exportCategoryId}
              onChange={(e) => setExportCategoryId(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs focus:outline-none cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <Button
              onClick={handleExportCSV}
              loading={isExporting}
              icon={Download}
              variant="primary"
              className="w-full sm:w-auto shadow-sm shadow-emerald-600/30 font-semibold"
            >
              Export CSV
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
