"use client";

import React, { useState } from "react";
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
  ArrowRight,
  TrendingUp,
  BarChart2,
  Calendar,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import CategoryAnalyticsModal from "./CategoryAnalyticsModal";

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

export default function CategoryAllocationCards({
  categories = [],
  transactions = [],
  onOpenAddSpendWithCategory,
  onOpenEditAllocation,
  onRequestDeleteCategory,
}) {
  const [selectedCategoryForModal, setSelectedCategoryForModal] = useState(null);

  // Group spends by category and by day for mini sparklines
  const categoryData = React.useMemo(() => {
    return categories.map((cat) => {
      const catSpends = transactions.filter((t) => (t.categoryId === cat.id) || (t.categoryName === cat.name));
      const totalSpent = catSpends.reduce((sum, t) => sum + Number(t.amount || 0), 0);
      const allocated = cat.allocatedAmount != null && Number(cat.allocatedAmount) > 0 ? Number(cat.allocatedAmount) : null;
      const hasAllocation = allocated !== null;
      const remaining = hasAllocation ? allocated - totalSpent : null;
      const percentUsed = hasAllocation && allocated > 0 ? Math.min(100, Math.round((totalSpent / allocated) * 100)) : null;
      const isOver = hasAllocation && totalSpent > allocated;
      const today = new Date();
      const daysPassed = Math.max(1, today.getDate());
      const dailyAvg = totalSpent / daysPassed;

      // Generate last 7 days mini bar data ending today
      const miniDays = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        const dateStr = `${y}-${m}-${day}`;

        const daySum = catSpends
          .filter((t) => {
            if (!t.date) return false;
            const dt = new Date(t.date);
            const dy = dt.getFullYear();
            const dm = String(dt.getMonth() + 1).padStart(2, "0");
            const dday = String(dt.getDate()).padStart(2, "0");
            const tDateStr = `${dy}-${dm}-${dday}`;
            return tDateStr === dateStr || t.date.slice(0, 10) === dateStr;
          })
          .reduce((sum, t) => sum + Number(t.amount || 0), 0);

        miniDays.push({ day, amount: daySum });
      }

      const maxMini = Math.max(...miniDays.map((m) => m.amount), 1);

      return {
        ...cat,
        totalSpent,
        allocated,
        hasAllocation,
        remaining,
        percentUsed,
        isOver,
        dailyAvg,
        spendsCount: catSpends.length,
        miniDays,
        maxMini,
        catSpends,
      };
    });
  }, [categories, transactions]);

  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <span>Category Daily Allocations & Tracking</span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                {categories.length} Categories
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Each category tracks daily spending with optional budget allocations and dedicated mini graphs.
            </p>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {categoryData.map((cat) => {
            const Icon = ICON_MAP[cat.icon] || Folder;
            const themeColor = cat.color || "#10B981";

            return (
              <Card
                key={cat.id}
                className="group relative overflow-hidden hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                {/* Top color accent strip */}
                <div
                  className="h-1.5 w-full transition-opacity opacity-80 group-hover:opacity-100"
                  style={{ backgroundColor: themeColor }}
                />

                <CardContent className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
                          style={{
                            backgroundColor: `${themeColor}15`,
                            color: themeColor,
                            border: `1px solid ${themeColor}30`,
                          }}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                              {cat.name}
                            </h3>
                            {(cat.isCustom || cat.userId) && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300">
                                Custom
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 truncate max-w-[130px]">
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
                          {cat.percentUsed}% used
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                          Flexible / Uncapped
                        </span>
                      )}
                    </div>

                    {/* Spend Metrics */}
                    <div className="mt-2 flex items-baseline justify-between">
                      <div>
                        <span className="text-xs text-slate-400 font-medium">Spent this month</span>
                        <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                          {formatCurrency(cat.totalSpent)}
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs text-slate-400 font-medium">
                          {cat.hasAllocation ? "Allocated Money" : "Limit"}
                        </span>
                        <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {cat.hasAllocation ? formatCurrency(cat.allocated) : "No limit"}
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar (if allocated) or Flexible Bar */}
                    <div className="mt-3">
                      {cat.hasAllocation ? (
                        <div className="space-y-1.5">
                          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${Math.min(100, cat.percentUsed || 0)}%`,
                                backgroundColor: cat.isOver ? "#EF4444" : themeColor,
                              }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                            <span>
                              {cat.isOver
                                ? `${formatCurrency(Math.abs(cat.remaining))} over allocated`
                                : `${formatCurrency(cat.remaining)} remaining`}
                            </span>
                            <span>Daily avg: {formatCurrency(cat.dailyAvg)}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400">
                          <span>Tracking spending freely</span>
                          <span>Daily avg: {formatCurrency(cat.dailyAvg)}</span>
                        </div>
                      )}
                    </div>

                    {/* 7-Day Mini Daily Spend Bars (The per-category mini graph!) */}
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5">
                        <span className="font-semibold uppercase tracking-wider">7-Day Daily Trend</span>
                        <span>Nov 20 - 26</span>
                      </div>
                      <div className="flex items-end justify-between gap-1 h-8 pt-1">
                        {cat.miniDays.map((m, idx) => {
                          const heightPct = m.amount > 0 ? Math.max(15, (m.amount / cat.maxMini) * 100) : 6;
                          return (
                            <div
                              key={idx}
                              className="flex-1 flex flex-col items-center gap-1 group/bar relative"
                              title={`Nov ${m.day}: ${formatCurrency(m.amount)}`}
                            >
                              <div
                                className="w-full rounded-t-sm transition-all"
                                style={{
                                  height: `${heightPct}%`,
                                  backgroundColor: m.amount > 0 ? themeColor : "#94A3B840",
                                }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Actions: View Graphs & Details */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center gap-2">
                    <button
                      onClick={() => setSelectedCategoryForModal(cat)}
                      className="flex-1 py-1.5 px-2.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <BarChart2 className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Category Graphs</span>
                    </button>

                    {onOpenAddSpendWithCategory && (
                      <button
                        onClick={() => onOpenAddSpendWithCategory(cat.id)}
                        className="py-1.5 px-2.5 rounded-xl text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors cursor-pointer"
                        title="Quick spend in this category"
                      >
                        + Spend
                      </button>
                    )}

                    {(cat.isCustom || cat.userId) && onRequestDeleteCategory && (
                      <button
                        type="button"
                        onClick={() => onRequestDeleteCategory(cat)}
                        className="p-1.5 rounded-xl text-rose-500 hover:text-rose-600 bg-rose-50/70 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                        title="Delete custom category"
                        aria-label={`Delete custom category ${cat.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Interactive Category Graph & Deep Dive Modal */}
      {selectedCategoryForModal && (
        <CategoryAnalyticsModal
          isOpen={!!selectedCategoryForModal}
          category={selectedCategoryForModal}
          onClose={() => setSelectedCategoryForModal(null)}
          onOpenEditAllocation={onOpenEditAllocation}
          onOpenAddSpendWithCategory={onOpenAddSpendWithCategory}
        />
      )}
    </>
  );
}
