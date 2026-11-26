"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Plus,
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
  Edit2,
  Trash2,
  BarChart2,
  WalletCards,
  Sparkles,
  Tag,
  CheckCircle2,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import AddCategoryModal from "./AddCategoryModal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import CategoryAnalyticsModal from "@/components/dashboard/CategoryAnalyticsModal";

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

export default function CategoriesView({
  initialCategories = [],
  transactions = [],
  onCategoryChange,
  onCategorySaved,
  onCategoryDeleted,
  showToast,
  onOpenAddSpendWithCategory,
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [filterType, setFilterType] = useState("ALL"); // ALL, ALLOCATED, FLEXIBLE, CUSTOM
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState(null);
  const [selectedForAnalytics, setSelectedForAnalytics] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null, name: "" });

  useEffect(() => {
    if (initialCategories.length > 0) {
      setCategories(initialCategories);
    }
  }, [initialCategories]);

  // Compute spend stats per category
  const enrichedCategories = useMemo(() => {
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
      const today = new Date();
      const daysPassed = Math.max(1, today.getDate());
      const dailyAvg = totalSpent / daysPassed;

      // Dynamic 7-day mini trend ending today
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
            const td = new Date(t.date);
            const ty = td.getFullYear();
            const tm = String(td.getMonth() + 1).padStart(2, "0");
            const tday = String(td.getDate()).padStart(2, "0");
            const tDateStr = `${ty}-${tm}-${tday}`;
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

  // Filtered categories
  const filteredCategories = useMemo(() => {
    return enrichedCategories.filter((cat) => {
      if (filterType === "ALLOCATED") return cat.hasAllocation;
      if (filterType === "FLEXIBLE") return !cat.hasAllocation;
      if (filterType === "CUSTOM") return Boolean(cat.isCustom || cat.userId);
      return true;
    });
  }, [enrichedCategories, filterType]);

  const totalAllocatedSum = useMemo(() => {
    return enrichedCategories
      .filter((c) => c.hasAllocation)
      .reduce((sum, c) => sum + (c.allocated || 0), 0);
  }, [enrichedCategories]);

  const handleOpenAdd = () => {
    setCategoryToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setCategoryToEdit(cat);
    setIsModalOpen(true);
  };

  const handleCategorySaved = (savedCat, isEdit) => {
    if (isEdit) {
      setCategories((prev) =>
        prev.map((c) => (c.id === savedCat.id ? { ...c, ...savedCat } : c))
      );
      if (showToast) showToast(`Updated category "${savedCat.name}"!`, "success");
    } else {
      setCategories((prev) => {
        const exists = prev.some((c) => c.id === savedCat.id);
        if (exists) {
          return prev.map((c) => (c.id === savedCat.id ? { ...c, ...savedCat } : c));
        }
        return [...prev, savedCat];
      });
      if (showToast) showToast(`Added custom category "${savedCat.name}"!`, "success");
    }
    if (onCategorySaved) onCategorySaved(savedCat, isEdit);
    if (onCategoryChange) onCategoryChange();
  };

  const requestDelete = (id, name) => {
    setDeleteConfirm({ isOpen: true, id, name });
  };

  const handleConfirmDelete = async () => {
    const { id, name } = deleteConfirm;
    if (!id) return;
    setDeleteConfirm({ isOpen: false, id: null, name: "" });

    setCategories((prev) => prev.filter((c) => c.id !== id));

    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (showToast) showToast(data.error || `Could not delete "${name}".`, "error");
        if (onCategoryChange) onCategoryChange();
        return;
      }

      if (showToast) showToast(`Deleted custom category "${name}".`, "delete", "Category Deleted");
      if (onCategoryDeleted) onCategoryDeleted(id);
      if (onCategoryChange) onCategoryChange();
    } catch (err) {
      console.error(err);
      if (showToast) showToast(`Failed to delete "${name}".`, "error");
      if (onCategoryChange) onCategoryChange();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Categories & Allocations</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
              Personal Tracking
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Allocate money to Pocket Money, Transport, and custom categories, or track them flexibly with no limits.
          </p>
        </div>

        <Button onClick={handleOpenAdd} icon={Plus} variant="primary">
          Add Custom Category
        </Button>
      </div>

      {/* 3 Summary Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase">Total Categories</span>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {categories.length}
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Tag className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase">Total Allocated Money</span>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {formatCurrency(totalAllocatedSum)}
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <WalletCards className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase">Flexible / Uncapped</span>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {enrichedCategories.filter((c) => !c.hasAllocation).length} Categories
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 max-w-md w-full">
        <button
          type="button"
          onClick={() => setFilterType("ALL")}
          className={`py-1.5 px-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer text-center truncate ${
            filterType === "ALL"
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          All ({categories.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterType("ALLOCATED")}
          className={`py-1.5 px-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer text-center truncate ${
            filterType === "ALLOCATED"
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          Allocated ({enrichedCategories.filter((c) => c.hasAllocation).length})
        </button>
        <button
          type="button"
          onClick={() => setFilterType("FLEXIBLE")}
          className={`py-1.5 px-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer text-center truncate ${
            filterType === "FLEXIBLE"
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          Flexible ({enrichedCategories.filter((c) => !c.hasAllocation).length})
        </button>
        <button
          type="button"
          onClick={() => setFilterType("CUSTOM")}
          className={`py-1.5 px-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer text-center truncate ${
            filterType === "CUSTOM"
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          Custom ({enrichedCategories.filter((c) => Boolean(c.isCustom || c.userId)).length})
        </button>
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCategories.map((cat) => {
          const Icon = ICON_MAP[cat.icon] || Folder;
          const themeColor = cat.color || "#10B981";

          return (
            <Card
              key={cat.id}
              className="group relative overflow-hidden hover:shadow-md transition-all flex flex-col justify-between"
            >
              {/* Category Color Bar */}
              <div
                className="h-1.5 w-full transition-opacity opacity-85 group-hover:opacity-100"
                style={{ backgroundColor: themeColor }}
              />

              <CardContent className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  {/* Category Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-xs"
                        style={{
                          backgroundColor: `${themeColor}15`,
                          color: themeColor,
                          border: `1px solid ${themeColor}30`,
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                            {cat.name}
                          </h3>
                          {(cat.isCustom || cat.userId) && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300">
                              Custom
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {cat.spendsCount} spends logged
                        </p>
                      </div>
                    </div>

                    {/* Allocation Badge */}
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
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                        No limit set
                      </span>
                    )}
                  </div>

                  {/* Amounts */}
                  <div className="mt-4 flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-slate-400">Total Spent</span>
                      <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                        {formatCurrency(cat.totalSpent)}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-400">
                        {cat.hasAllocation ? "Allocated Allowance" : "Allocation"}
                      </span>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {cat.hasAllocation ? formatCurrency(cat.allocated) : "Flexible"}
                      </p>
                    </div>
                  </div>

                  {/* Progress bar or flexible indicator */}
                  <div className="mt-3">
                    {cat.hasAllocation ? (
                      <div className="space-y-1">
                        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.min(100, cat.percentUsed || 0)}%`,
                              backgroundColor: cat.isOver ? "#EF4444" : themeColor,
                            }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>
                            {cat.isOver
                              ? `${formatCurrency(Math.abs(cat.remaining))} over budget`
                              : `${formatCurrency(cat.remaining)} remaining`}
                          </span>
                          <span>Daily avg: {formatCurrency(cat.dailyAvg)}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1">
                        <span>No cap set • track without limit</span>
                        <span>Daily avg: {formatCurrency(cat.dailyAvg)}</span>
                      </div>
                    )}
                  </div>

                  {/* Mini Sparkline 7-Day Graph */}
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                      <span className="font-semibold uppercase tracking-wider">7-Day Daily Trend</span>
                      <span>Nov 20-26</span>
                    </div>
                    <div className="flex items-end justify-between gap-1 h-7">
                      {cat.miniDays.map((m, idx) => {
                        const heightPct = m.amount > 0 ? Math.max(15, (m.amount / cat.maxMini) * 100) : 8;
                        return (
                          <div
                            key={idx}
                            className="flex-1 flex flex-col items-center"
                            title={`Nov ${m.day}: ${formatCurrency(m.amount)}`}
                          >
                            <div
                              className="w-full rounded-t-xs transition-all"
                              style={{
                                height: `${heightPct}%`,
                                backgroundColor: m.amount > 0 ? themeColor : "#94A3B830",
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSelectedForAnalytics(cat)}
                    className="flex-1 py-1.5 px-2.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <BarChart2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>View Graphs</span>
                  </button>

                  <button
                    onClick={() => handleOpenEdit(cat)}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Edit or Allocate Money"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  {(cat.isCustom || cat.userId) && (
                    <button
                      type="button"
                      onClick={() => requestDelete(cat.id, cat.name)}
                      className="py-1.5 px-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/70 transition-colors cursor-pointer flex items-center gap-1"
                      title="Delete custom category"
                      aria-label={`Delete custom category ${cat.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Add / Edit Category Modal */}
      {isModalOpen && (
        <AddCategoryModal
          isOpen={isModalOpen}
          categoryToEdit={categoryToEdit}
          onClose={() => setIsModalOpen(false)}
          onCategorySaved={handleCategorySaved}
        />
      )}

      {/* Category Dedicated Analytics Modal */}
      {selectedForAnalytics && (
        <CategoryAnalyticsModal
          isOpen={!!selectedForAnalytics}
          category={selectedForAnalytics}
          onClose={() => setSelectedForAnalytics(null)}
          onOpenEditAllocation={handleOpenEdit}
          onOpenAddSpendWithCategory={onOpenAddSpendWithCategory}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        title="Delete Category"
        message={`Are you sure you want to delete the category "${deleteConfirm.name}"? Spends in this category will not be removed.`}
        confirmText="Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, id: null, name: "" })}
      />
    </div>
  );
}
