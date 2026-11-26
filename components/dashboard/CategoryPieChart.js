"use client";

import React, { useState, useEffect } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-white dark:bg-slate-900 p-3 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: data.payload.color || "#10B981" }}
          />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {data.name}
          </span>
        </div>
        <p className="text-slate-500 dark:text-slate-400">
          Total Spent: <span className="font-bold text-slate-800 dark:text-slate-100">{formatCurrency(data.value)}</span>
        </p>
        <p className="text-slate-400 text-[11px] mt-0.5">
          Share of Total: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{data.payload.percentage}%</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function CategoryPieChart({ transactions = [], categories = [] }) {
  const [mounted, setMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalSpend = transactions.reduce((sum, t) => sum + Number(t.amount || 0), 0);

  // Group by category name & preserve colors
  const categoryMap = {};
  transactions.forEach((t) => {
    const name = t.categoryName || t.category?.name || "Other";
    const color = t.categoryColor || t.category?.color || "#94A3B8";
    if (!categoryMap[name]) {
      categoryMap[name] = { name, value: 0, color };
    }
    categoryMap[name].value += Number(t.amount || 0);
  });

  const chartData = Object.values(categoryMap).map((cat) => ({
    ...cat,
    percentage: totalSpend > 0 ? ((cat.value / totalSpend) * 100).toFixed(1) : 0,
  }));

  // Sort descending by amount
  chartData.sort((a, b) => b.value - a.value);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between w-full">
          <div>
            <CardTitle>Category Spend Distribution</CardTitle>
            <CardDescription>Where your money went this month</CardDescription>
          </div>
          <span className="text-xs font-semibold px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-400">
            {chartData.length} Categories
          </span>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col justify-between pt-2">
        <div className="h-[200px] w-full relative flex items-center justify-center">
          {mounted && chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      stroke="transparent"
                      className="transition-transform duration-200 hover:scale-105 cursor-pointer outline-none"
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-slate-400 text-xs text-center">
              No spend logged yet this period.
            </div>
          )}
        </div>

        {/* Category breakdown pill list */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2 max-h-[160px] overflow-y-auto pr-1">
          {chartData.slice(0, 5).map((cat, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between text-xs py-1 px-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="flex items-center gap-2 truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
                  {cat.name}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {formatCurrency(cat.value)}
                </span>
                <span className="text-slate-400 text-[10px] w-9 text-right font-semibold">
                  {cat.percentage}%
                </span>
              </div>
            </div>
          ))}
          {chartData.length > 5 && (
            <p className="text-[11px] text-center text-slate-400 pt-1">
              +{chartData.length - 5} more categories
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
