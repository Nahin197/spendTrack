"use client";

import React, { useMemo } from "react";
import { Menu, Sun, Moon, Plus, Calendar, Bell } from "lucide-react";
import Button from "@/components/ui/Button";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";

export default function Header({
  onOpenSidebar,
  onOpenAddModal,
  selectedMonth,
  setSelectedMonth,
}) {
  const { theme, toggleTheme, mounted } = useTheme();
  const { user } = useAuth();

  const months = useMemo(() => {
    const list = [];
    const date = new Date();
    for (let i = 0; i < 6; i++) {
      const d = new Date(date.getFullYear(), date.getMonth() - i, 1);
      const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const lbl = d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
      list.push({ value: val, label: lbl });
    }
    return list;
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-8 py-3.5 sm:py-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        {/* Left: Mobile trigger & Welcome message */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            onClick={onOpenSidebar}
            className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            aria-label="Open sidebar menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
              Welcome back, {user?.name || "there"} 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate max-w-[260px] sm:max-w-none">
              Track your daily spending and category allocations with ease.
            </p>
          </div>
        </div>

        {/* Right: Month Selector, Theme Toggle, Add Transaction */}
        <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto">
          {/* Month Selector */}
          <div className="relative flex items-center flex-1 sm:flex-initial">
            <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400 absolute left-2.5 sm:left-3 pointer-events-none" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full sm:w-auto pl-8 sm:pl-9 pr-6 sm:pr-8 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-xs"
            >
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 sm:p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer shadow-xs shrink-0"
          >
            {mounted && theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* Log Spend Button */}
          <Button
            onClick={onOpenAddModal}
            icon={Plus}
            variant="primary"
            className="shadow-sm shadow-emerald-600/30 font-semibold text-xs sm:text-sm shrink-0 whitespace-nowrap"
          >
            Log Spend
          </Button>
        </div>
      </div>
    </header>
  );
}
