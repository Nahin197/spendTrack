"use client";

import React from "react";
import {
  CreditCard,
  Building,
  Banknote,
  Smartphone,
  ArrowRight,
  Coins,
  Receipt,
  Plus,
  Clock,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";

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
      return <Receipt className="w-3.5 h-3.5 text-slate-400" />;
  }
};

export default function RecentTransactions({
  transactions = [],
  onViewAll,
  onOpenAddModal,
}) {
  const recentSpends = transactions.slice(0, 7);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Daily Spends</CardTitle>
          <CardDescription>Latest money spent across your categories</CardDescription>
        </div>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </CardHeader>

      <CardContent className="flex-1 flex flex-col justify-between pt-2">
        {recentSpends.length > 0 ? (
          <div className="space-y-3">
            {recentSpends.map((sp) => {
              const catColor = sp.categoryColor || sp.category?.color || "#10B981";
              const catName = sp.categoryName || sp.category?.name || "Spend";

              return (
                <div
                  key={sp.id}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-800 gap-2 min-w-0"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 truncate">
                    <div
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
                      style={{
                        backgroundColor: `${catColor}15`,
                        color: catColor,
                        border: `1px solid ${catColor}30`,
                      }}
                    >
                      <PaymentIcon method={sp.paymentMethod} />
                    </div>

                    <div className="min-w-0 flex-1 truncate">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {sp.title}
                      </p>
                      <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5 text-[11px] text-slate-400 truncate">
                        <span
                          className="font-semibold shrink-0"
                          style={{ color: catColor }}
                        >
                          {catName}
                        </span>
                        <span className="shrink-0">•</span>
                        <span className="shrink-0">{formatDate(sp.date)}</span>
                        {formatTime(sp.date) && (
                          <>
                            <span className="shrink-0">•</span>
                            <span className="shrink-0 font-medium text-slate-500 dark:text-slate-400 flex items-center gap-0.5">
                              <Clock className="w-2.5 h-2.5 text-emerald-500" />
                              <span>{formatTime(sp.date)}</span>
                            </span>
                          </>
                        )}
                        <span className="shrink-0">•</span>
                        <span className="truncate">{sp.paymentMethod}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 pl-1">
                    <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white whitespace-nowrap">
                      {formatCurrency(sp.amount)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
            <Coins className="w-10 h-10 text-slate-300 dark:text-slate-600 mb-2 stroke-1" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
              No spends recorded yet
            </p>
            <p className="text-xs text-slate-400 mt-1 max-w-[220px]">
              Click below to log your daily pocket money, transport, or groceries.
            </p>
            {onOpenAddModal && (
              <button
                onClick={onOpenAddModal}
                className="mt-4 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 text-xs font-bold hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                + Log First Spend
              </button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
