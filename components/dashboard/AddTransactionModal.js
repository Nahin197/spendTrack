"use client";

import React, { useState, useEffect } from "react";
import { Plus, X, Coins, CreditCard, Calendar, Clock, Tag, FileText } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { PAYMENT_METHODS } from "@/lib/mock-data";
import { useCurrency } from "@/context/CurrencyContext";

const PRESET_AMOUNTS = [50, 100, 200, 500, 1000];

export default function AddTransactionModal({
  isOpen,
  onClose,
  onAddTransaction,
  categories = [],
  defaultCategoryId = null,
}) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  });
  const [time, setTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  });
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { currencySymbol } = useCurrency();

  useEffect(() => {
    if (defaultCategoryId && categories.some((c) => c.id === defaultCategoryId)) {
      setCategoryId(defaultCategoryId);
    } else if (categories.length > 0 && (!categoryId || !categories.some((c) => c.id === categoryId))) {
      setCategoryId(categories[0].id);
    }
  }, [defaultCategoryId, categories, categoryId]);

  const validate = () => {
    const errs = {};
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      errs.amount = "Please enter a valid spend amount greater than zero.";
    }
    if (!categoryId) errs.category = "Please choose a category.";
    if (!date) errs.date = "Please select a date.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    const matchedCat = categories.find((c) => c.id === categoryId);
    const parsedAmount = parseFloat(amount);
    const resolvedTitle = title.trim() || matchedCat?.name || "Spend";
    
    // Combine date and time into standard ISO UTC string
    const isoDateTime = time
      ? new Date(`${date}T${time}:00`).toISOString()
      : new Date(`${date}T12:00:00`).toISOString();

    const payload = {
      title: resolvedTitle,
      amount: parsedAmount,
      categoryId,
      categoryName: matchedCat?.name || "Other",
      date: isoDateTime,
      paymentMethod,
      note: note.trim() || undefined,
    };

    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrors((prev) => ({ ...prev, submit: data.error || "Failed to save spend record." }));
        setLoading(false);
        return;
      }

      const savedTx = {
        ...data.transaction,
        categoryName: data.transaction?.category?.name || matchedCat?.name || "Other",
        categoryColor: data.transaction?.category?.color || matchedCat?.color || "#94A3B8",
        categoryIcon: data.transaction?.category?.icon || matchedCat?.icon || "Coins",
      };

      onAddTransaction(savedTx);
      onClose();

      // Reset form
      setTitle("");
      setAmount("");
      setNote("");
    } catch (err) {
      console.error("Save spend error:", err);
      // Resilient fallback in case of temporary offline/network glitch
      const optimisticTx = {
        id: "spend-" + Date.now(),
        ...payload,
        categoryColor: matchedCat?.color || "#94A3B8",
        categoryIcon: matchedCat?.icon || "Coins",
        category: matchedCat,
      };
      onAddTransaction(optimisticTx);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Log Daily Spend"
      description="Record what you spent today across pocket money, transport, or custom categories."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.submit && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs font-medium">
            {errors.submit}
          </div>
        )}
        {/* Amount Input with Currency Symbol */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Amount Spent <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
              {currencySymbol}
            </span>
            <input
              type="number"
              step="any"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xl font-extrabold rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
              required
              autoFocus
            />
          </div>
          {errors.amount && (
            <p className="text-rose-500 text-xs mt-1 font-medium">{errors.amount}</p>
          )}

          {/* Quick Preset Buttons */}
          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
            <span className="text-[11px] text-slate-400 mr-1 font-medium">Quick add:</span>
            {PRESET_AMOUNTS.map((amt) => (
              <button
                type="button"
                key={amt}
                onClick={() => setAmount(String(amt))}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                +{currencySymbol}{amt}
              </button>
            ))}
          </div>
        </div>

        {/* Category Picker */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Spend Category <span className="text-rose-500">*</span>
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full px-3 py-2.5 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-xs"
            required
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.allocatedAmount ? `(Allocated: ${currencySymbol}${c.allocatedAmount})` : "(Uncapped)"}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="text-rose-500 text-xs mt-1 font-medium">{errors.category}</p>
          )}
        </div>

        {/* Title / Description (Optional) */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
            <span>
              Description / What was this for?{" "}
              <span className="text-slate-400 font-normal text-[11px]">(Optional)</span>
            </span>
          </label>
          <Input
            placeholder="e.g. Afternoon tea & snacks, Bus fare (or keep blank)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={errors.title}
          />
        </div>

        {/* Date, Time & Payment Method */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Date</span> <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-xs dark:[color-scheme:dark]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Time Log</span>
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-xs dark:[color-scheme:dark]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
              <CreditCard className="w-3.5 h-3.5 text-slate-400" />
              <span>Payment Method</span>
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-xs"
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Optional Note */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Additional Note (Optional)
          </label>
          <textarea
            rows={2}
            placeholder="Extra details about this daily spend..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs resize-none"
          />
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading} icon={Plus}>
            Log Spend
          </Button>
        </div>
      </form>
    </Modal>
  );
}
