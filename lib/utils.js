import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatCurrencyWithSymbol, getStoredCurrency } from "./currencies";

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
 * Extract YYYY-MM-DD in the user's local timezone (preventing UTC date-shifting)
 */
export function toLocalDateString(dateInput) {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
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
