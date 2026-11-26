import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatCurrencyWithSymbol, getStoredCurrency } from "./currencies.js";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Format number as currency using user's chosen currency symbol (e.g. ৳, $, €, £, ₹)
 */
export function formatCurrency(amount, currency) {
  return formatCurrencyWithSymbol(amount, currency || getStoredCurrency());
}

/**
 * Format ISO date string or Date object to readable date
 */
export function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

/**
 * Extract YYYY-MM-DD in the user's local timezone (preventing UTC date-shifting).
 */
export function toLocalDateString(dateInput) {
  if (!dateInput) return "";
  if (typeof dateInput === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    return dateInput.trim();
  }
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) {
    return typeof dateInput === "string" && /^\d{4}-\d{2}-\d{2}/.test(dateInput)
      ? dateInput.slice(0, 10)
      : "";
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Build a local-date daily spend array ending today for mini sparkline cards.
 */
export function buildRecentDailyTrend(spends = [], daysCount = 7, referenceDate = new Date()) {
  const miniDays = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(referenceDate);
    d.setDate(referenceDate.getDate() - i);
    const dateStr = toLocalDateString(d);
    const day = String(d.getDate()).padStart(2, "0");
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const amount = spends
      .filter((t) => t.date && toLocalDateString(t.date) === dateStr)
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    miniDays.push({ day, label, amount });
  }
  const maxMini = Math.max(...miniDays.map((m) => m.amount), 1);
  return { miniDays, maxMini };
}

/**
 * Format ISO date string or Date object to readable 12-hour time (e.g. "10:30 AM", "04:15 PM")
 */
export function formatTime(dateString) {
  if (!dateString) return "";
  // If it's a date-only string like "YYYY-MM-DD" without time component, return empty
  if (typeof dateString === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateString.trim())) {
    return "";
  }
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

/**
 * Format ISO date string or Date object to combined date and time
 */
export function formatDateTime(dateString) {
  if (!dateString) return "";
  const d = formatDate(dateString);
  const t = formatTime(dateString);
  return t ? `${d} • ${t}` : d;
}
