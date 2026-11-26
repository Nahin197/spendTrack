"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  CreditCard,
  Building,
  Banknote,
  Smartphone,
  Edit2,
  Trash2,
  Calendar,
  Clock,
  X,
  Flame,
  Coins,
  ChevronDown,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency, formatDate, formatTime, toLocalDateString } from "@/lib/utils";
import { PAYMENT_METHODS } from "@/lib/mock-data";
import EditTransactionModal from "./EditTransactionModal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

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

export default function TransactionsView({
  onOpenAddModal,
  categories = [],
  initialTransactions = [],
  showToast,
  onTransactionChange,
}) {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState("date"); // "date" | "amount"
  const [sortOrder, setSortOrder] = useState("desc"); // "desc" | "asc"

  const [transactionToEdit, setTransactionToEdit] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null, title: "" });

  useEffect(() => {
    if (Array.isArray(initialTransactions)) {
      setTransactions(initialTransactions);
    }
  }, [initialTransactions]);

  // Filter & Sort
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((t) => {
        if (search) {
          const q = search.toLowerCase();
          const matchTitle = (t.title || "").toLowerCase().includes(q);
          const matchNote = (t.note || "").toLowerCase().includes(q);
          const matchCat = (t.categoryName || "").toLowerCase().includes(q);
          if (!matchTitle && !matchNote && !matchCat) return false;
        }

        if (categoryId && t.categoryId !== categoryId && t.category?.id !== categoryId) {
          return false;
        }

        if (paymentMethod && t.paymentMethod !== paymentMethod) {
          return false;
        }

        const txDateKey = t.date ? toLocalDateString(t.date) : "";
        if (startDate && txDateKey && txDateKey < startDate) {
          return false;
        }

        if (endDate && txDateKey && txDateKey > endDate) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "amount") {
          return sortOrder === "desc"
            ? Number(b.amount || 0) - Number(a.amount || 0)
            : Number(a.amount || 0) - Number(b.amount || 0);
        }
        // Date sort
        const dateA = new Date(a.date || 0).getTime();
        const dateB = new Date(b.date || 0).getTime();
        return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
      });
  }, [transactions, search, categoryId, paymentMethod, startDate, endDate, sortBy, sortOrder]);

  // Group filtered transactions by Day (e.g. "2026-11-27")
  const groupedByDay = useMemo(() => {
    const today = new Date();
    const todayStr = toLocalDateString(today);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = toLocalDateString(yesterday);

    const map = new Map();
    filteredTransactions.forEach((t) => {
      const dateKey = t.date ? toLocalDateString(t.date) || t.date.slice(0, 10) : "Other";
      if (!map.has(dateKey)) {
        map.set(dateKey, []);
      }
      map.get(dateKey).push(t);
    });

    return Array.from(map.entries()).map(([dateKey, items]) => {
      const dayTotal = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
      let dayLabel = formatDate(dateKey);
      if (dateKey === todayStr) dayLabel = "Today • " + dayLabel;
      else if (dateKey === yesterdayStr) dayLabel = "Yesterday • " + dayLabel;

      return {
        dateKey,
        dayLabel,
        dayTotal,
        items,
      };
    });
  }, [filteredTransactions]);

  const totalFilteredSum = useMemo(() => {
    return filteredTransactions.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  }, [filteredTransactions]);

  const handleEditClick = (tx) => {
    setTransactionToEdit(tx);
    setIsEditModalOpen(true);
  };

  const handleTransactionUpdated = (updated) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === updated.id ? { ...t, ...updated } : t))
    );
    if (showToast) showToast(`Updated spend "${updated.title}"!`, "success");
    if (onTransactionChange) onTransactionChange();
  };

  const handleDeleteClick = (id, title) => {
    setDeleteConfirm({ isOpen: true, id, title });
  };

  const handleConfirmDelete = async () => {
    const { id, title } = deleteConfirm;
    if (!id) return;
    setDeleteConfirm({ isOpen: false, id: null, title: "" });

    setTransactions((prev) => prev.filter((t) => t.id !== id));
    if (showToast) showToast(`Deleted spend "${title}"`, "delete");

    try {
      await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (onTransactionChange) onTransactionChange();
    } catch (err) {
      console.error(err);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryId("");
    setPaymentMethod("");
    setStartDate("");
    setEndDate("");
  };

  const hasActiveFilters = Boolean(search || categoryId || paymentMethod || startDate || endDate);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Daily Spends Log</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
              {filteredTransactions.length} Logged
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            See how much money you are using on a daily basis, grouped by day and category.
          </p>
        </div>

        <Button onClick={onOpenAddModal} icon={Plus} variant="primary">
          Log Daily Spend
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <Card>
        <CardContent className="p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Search */}
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search spends by title, note, or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
              />
            </div>

            {/* Category Filter */}
            <div>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs cursor-pointer"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Method */}
            <div>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs cursor-pointer"
              >
                <option value="">All Payment Methods</option>
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Toggle */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setSortBy(sortBy === "date" ? "amount" : "date")}
                className="flex-1 py-2 px-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>{sortBy === "date" ? "By Date" : "By Amount"}</span>
              </button>

              <button
                onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                className="py-2 px-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Toggle Sort Order"
              >
                {sortOrder === "desc" ? "↓ Desc" : "↑ Asc"}
              </button>
            </div>
          </div>

          {/* Active Filter Summary and Clear */}
          <div className="flex items-center justify-between text-xs pt-1 flex-wrap gap-2">
            <div className="text-slate-500 dark:text-slate-400">
              Showing <strong className="text-slate-900 dark:text-white">{filteredTransactions.length}</strong> spends • Total:{" "}
              <strong className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                {formatCurrency(totalFilteredSum)}
              </strong>
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear All Filters</span>
              </button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Daily Grouped Spend Timeline */}
      <div className="space-y-6">
        {groupedByDay.length > 0 ? (
          groupedByDay.map(({ dateKey, dayLabel, dayTotal, items }) => (
            <div key={dateKey} className="space-y-2.5">
              {/* Daily Header Banner */}
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 backdrop-blur-xs">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-extrabold text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                    {dayLabel}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    ({items.length} {items.length === 1 ? "spend" : "spends"})
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs sm:text-sm">
                  <span className="text-slate-400 text-xs">Day Total:</span>
                  <span className="font-black text-slate-900 dark:text-white">
                    {formatCurrency(dayTotal)}
                  </span>
                </div>
              </div>

              {/* Spends in this day */}
              <div className="space-y-2">
                {items.map((sp) => {
                  const catColor = sp.categoryColor || sp.category?.color || "#10B981";
                  const catName = sp.categoryName || sp.category?.name || "Spend";

                  return (
                    <div
                      key={sp.id}
                      className="flex items-center justify-between p-3 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-xs transition-all gap-2 min-w-0"
                    >
                      {/* Left: Icon and Details */}
                      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1 truncate">
                        <div
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-xs"
                          style={{
                            backgroundColor: `${catColor}15`,
                            color: catColor,
                            border: `1px solid ${catColor}30`,
                          }}
                        >
                          <PaymentIcon method={sp.paymentMethod} />
                        </div>

                        <div className="min-w-0 flex-1 truncate">
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                            {sp.title}
                          </h4>
                          <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5 text-[11px] sm:text-xs text-slate-400 truncate">
                            <span
                              className="font-semibold shrink-0"
                              style={{ color: catColor }}
                            >
                              {catName}
                            </span>
                            {formatTime(sp.date) && (
                              <>
                                <span className="shrink-0">•</span>
                                <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/90 px-1.5 py-0.5 rounded-md text-[10px] sm:text-[11px] shrink-0 border border-slate-200/60 dark:border-slate-700/60 shadow-2xs">
                                  <Clock className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                  <span>{formatTime(sp.date)}</span>
                                </span>
                              </>
                            )}
                            <span className="shrink-0">•</span>
                            <span className="shrink-0">{sp.paymentMethod}</span>
                            {sp.note && (
                              <>
                                <span className="shrink-0">•</span>
                                <span className="italic truncate max-w-[120px] sm:max-w-[200px]">"{sp.note}"</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Amount and Actions */}
                      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <span className="text-sm sm:text-lg font-black text-slate-900 dark:text-white whitespace-nowrap">
                          {formatCurrency(sp.amount)}
                        </span>

                        <div className="flex items-center gap-0.5 sm:gap-1">
                          <button
                            type="button"
                            onClick={() => handleEditClick(sp)}
                            className="p-1 sm:p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Edit Spend"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteClick(sp.id, sp.title)}
                            className="p-1 sm:p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            title="Delete Spend"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        ) : (
          <Card>
            <CardContent className="py-12 flex flex-col items-center justify-center text-center">
              <Coins className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3 stroke-1" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No spends matched your filters
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Try clearing search terms or log a new spend to record today's pocket money or transport.
              </p>
              <Button onClick={onOpenAddModal} icon={Plus} variant="primary" className="mt-4">
                Log New Spend
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && (
        <EditTransactionModal
          isOpen={isEditModalOpen}
          transaction={transactionToEdit}
          categories={categories}
          onClose={() => setIsEditModalOpen(false)}
          onTransactionUpdated={handleTransactionUpdated}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        title="Delete Spend Record"
        message={`Are you sure you want to delete "${deleteConfirm.title}"? This will update your daily totals.`}
        confirmText="Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, id: null, title: "" })}
      />
    </div>
  );
}
