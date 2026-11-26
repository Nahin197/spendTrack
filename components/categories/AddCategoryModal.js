"use client";

import React, { useState, useEffect } from "react";
import { Plus, X, Palette, Tag, Coins, Car, Utensils, ShoppingBag, Film, Zap, HeartPulse, GraduationCap, Coffee, Dumbbell, Music, Book, MoreHorizontal } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useCurrency } from "@/context/CurrencyContext";

const PRESET_COLORS = [
  "#10B981", // Emerald
  "#06B6D4", // Cyan
  "#3B82F6", // Blue
  "#6366F1", // Indigo
  "#8B5CF6", // Purple
  "#EC4899", // Pink
  "#F43F5E", // Rose
  "#EF4444", // Red
  "#F97316", // Orange
  "#F59E0B", // Amber
  "#EAB308", // Yellow
  "#14B8A6", // Teal
  "#64748B", // Slate
];

const AVAILABLE_ICONS = [
  "Coins", "Car", "Utensils", "ShoppingBag", "Film", "Zap",
  "HeartPulse", "GraduationCap", "Coffee", "Dumbbell", "Music",
  "Book", "Tag", "MoreHorizontal"
];

export default function AddCategoryModal({
  isOpen,
  onClose,
  onCategorySaved,
  categoryToEdit = null,
}) {
  const [name, setName] = useState("");
  const [allocatedAmount, setAllocatedAmount] = useState("");
  const [color, setColor] = useState("#10B981");
  const [icon, setIcon] = useState("Coins");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { currencySymbol } = useCurrency();

  useEffect(() => {
    if (categoryToEdit) {
      setName(categoryToEdit.name || "");
      setAllocatedAmount(categoryToEdit.allocatedAmount != null ? String(categoryToEdit.allocatedAmount) : "");
      setColor(categoryToEdit.color || "#10B981");
      setIcon(categoryToEdit.icon || "Coins");
      setDescription(categoryToEdit.description || "");
    } else {
      setName("");
      setAllocatedAmount("");
      setColor("#10B981");
      setIcon("Coins");
      setDescription("");
    }
    setError("");
  }, [categoryToEdit, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    const parsedAllocation = allocatedAmount.trim() ? parseFloat(allocatedAmount) : null;
    if (allocatedAmount.trim() && (isNaN(parsedAllocation) || parsedAllocation < 0)) {
      setError("Allocated money must be a valid positive number or left blank.");
      return;
    }

    const isEdit = Boolean(categoryToEdit);
    setLoading(true);

    try {
      const url = categoryToEdit
        ? `/api/categories/${categoryToEdit.id}`
        : "/api/categories";
      const method = categoryToEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          allocatedAmount: parsedAllocation,
          color,
          icon,
          description: description.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save category. Please try again.");
        setLoading(false);
        return;
      }

      const savedCat = data.category || {
        id: categoryToEdit ? categoryToEdit.id : "cat-" + Date.now(),
        name: name.trim(),
        allocatedAmount: parsedAllocation,
        color,
        icon,
        description: description.trim() || undefined,
        isCustom: true,
      };

      onCategorySaved(savedCat, isEdit);
      onClose();
    } catch (e) {
      console.error("Save category error:", e);
      setError("Network error saving category. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={categoryToEdit ? `Edit Category: ${categoryToEdit.name}` : "Create Custom Spend Category"}
      description="Organize your daily spending with custom categories and optional budget allocations."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs">
            {error}
          </div>
        )}

        {/* Category Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Category Name <span className="text-rose-500">*</span>
          </label>
          <Input
            placeholder="e.g. Pocket Money, Transport, Gym, Books"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
          />
        </div>

        {/* Allocated Money (Optional Budget/Allowance) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Allocated Money / Allowance (Optional)
            </label>
            <span className="text-[11px] text-slate-400">
              Leave blank for uncapped
            </span>
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
              {currencySymbol}
            </span>
            <input
              type="number"
              step="any"
              min="0"
              placeholder="e.g. 5000 (or leave empty)"
              value={allocatedAmount}
              onChange={(e) => setAllocatedAmount(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
            />
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            If you do not allocate money, you can freely track spending with no limit or warnings.
          </p>
        </div>

        {/* Description / Note */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Description (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Daily pocket cash & minor spending"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
          />
        </div>

        {/* Icon Picker */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Select Category Icon
          </label>
          <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1">
            {AVAILABLE_ICONS.map((ic) => (
              <button
                type="button"
                key={ic}
                onClick={() => setIcon(ic)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                  icon === ic
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 shadow-xs"
                    : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                }`}
              >
                <span>{ic}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Color Picker */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Category Theme Color
          </label>
          <div className="flex flex-wrap gap-2.5">
            {PRESET_COLORS.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setColor(c)}
                style={{ backgroundColor: c }}
                className={`w-7 h-7 rounded-full transition-transform cursor-pointer shadow-xs ${
                  color === c ? "scale-125 ring-2 ring-offset-2 ring-emerald-500 dark:ring-offset-slate-900" : "hover:scale-110"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading} icon={Plus}>
            {categoryToEdit ? "Save Changes" : "Create Category"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
