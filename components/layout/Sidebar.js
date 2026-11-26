"use client";

import React from "react";
import {
  LayoutDashboard,
  Receipt,
  Tags,
  LineChart,
  BarChart3,
  Settings,
  LogOut,
  Coins,
  X,
  Sparkles,
  Flame,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

const NAV_ITEMS = [
  { id: "dashboard", label: "Spend Dashboard", icon: LayoutDashboard },
  { id: "transactions", label: "Daily Spends Log", icon: Receipt },
  { id: "categories", label: "Categories & Allocation", icon: Tags },
  { id: "category-graphs", label: "Category Graphs", icon: LineChart },
  { id: "reports", label: "Reports & Breakdown", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function Sidebar({
  isOpen,
  onClose,
  activeTab = "dashboard",
  setActiveTab,
  transactionCount = 0,
  dailyAverage = 0,
  todaySpend = 0,
  selectedMonth = "2026-11",
}) {
  const { user, logout } = useAuth();

  const monthName = React.useMemo(() => {
    try {
      const [year, month] = selectedMonth.split("-");
      const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
      return date.toLocaleString("en-US", { month: "long" });
    } catch {
      return "this month";
    }
  }, [selectedMonth]);

  const tipData = React.useMemo(() => {
    if (todaySpend > 0) {
      return {
        iconColor: "text-emerald-700 dark:text-emerald-400",
        containerBg: "from-emerald-500/10 via-teal-500/5 to-transparent border-emerald-500/20",
        title: "Daily Spending Active",
        text: `You've logged spending today. Keep an eye on your Pocket Money & Transport allocations!`,
      };
    }
    return {
      iconColor: "text-sky-600 dark:text-sky-400",
      containerBg: "from-sky-500/10 via-blue-500/5 to-transparent border-sky-500/20",
      title: "Daily Spend Tracking",
      text: `Every penny counts! Log pocket money, transport, and daily meals to visualize your daily burn.`,
    };
  }, [todaySpend, monthName]);

  const userInitials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .substring(0, 2)
    : "ST";

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-40 w-72 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0",
          isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        )}
      >
        {/* Brand Header */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  SpendTrack
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                  LIVE
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-400">Personal Spend Tracker</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Daily Spend Menu
          </div>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badgeValue =
              item.id === "transactions" && transactionCount > 0
                ? transactionCount
                : null;

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (setActiveTab) setActiveTab(item.id);
                  if (onClose) onClose();
                }}
                className={cn(
                  "w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group cursor-pointer",
                  isActive
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 font-semibold shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "w-4 h-4 transition-transform group-hover:scale-110",
                      isActive
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                    )}
                  />
                  <span>{item.label}</span>
                </div>

                {badgeValue !== null && (
                  <span
                    className={cn(
                      "text-[11px] font-bold px-2 py-0.5 rounded-full transition-all",
                      isActive
                        ? "bg-emerald-200/70 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-200"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    )}
                  >
                    {badgeValue}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Dynamic Daily Spend Tip */}
        <div className="px-4 py-3">
          <div className={cn("p-4 rounded-2xl bg-gradient-to-br border transition-all duration-300", tipData.containerBg)}>
            <div className={cn("flex items-center gap-2 text-xs font-semibold mb-1", tipData.iconColor)}>
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{tipData.title}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {tipData.text}
            </p>
          </div>
        </div>

        {/* Footer / User Profile & Logout */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800/60">
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <div className="flex items-center gap-3 truncate">
              <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-950/80 flex items-center justify-center font-bold text-emerald-700 dark:text-emerald-400 text-xs shrink-0">
                {userInitials}
              </div>
              <div className="text-left truncate">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight truncate">
                  {user?.name || "Demo User"}
                </p>
                <p className="text-[11px] text-slate-400 leading-tight truncate max-w-[120px]">
                  {user?.email || "user@spendtrack.io"}
                </p>
              </div>
            </div>

            <button
              title="Logout"
              onClick={logout}
              className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-white dark:hover:bg-slate-700/60 transition-colors shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
