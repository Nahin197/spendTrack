"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import SummaryCards from "@/components/dashboard/SummaryCards";
import TotalSpendChart from "@/components/dashboard/TotalSpendChart";
import CategoryPieChart from "@/components/dashboard/CategoryPieChart";
import CategoryAllocationCards from "@/components/dashboard/CategoryAllocationCards";
import RecentTransactions from "@/components/dashboard/RecentTransactions";
import AddTransactionModal from "@/components/dashboard/AddTransactionModal";
import AddCategoryModal from "@/components/categories/AddCategoryModal";
import TransactionsView from "@/components/transactions/TransactionsView";
import CategoriesView from "@/components/categories/CategoriesView";
import CategoryGraphsView from "@/components/categories/CategoryGraphsView";
import ReportsView from "@/components/reports/ReportsView";
import SettingsView from "@/components/settings/SettingsView";
import { CheckCircle2, AlertCircle, Trash2, X } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useAuth } from "@/context/AuthContext";
import { DEFAULT_CATEGORIES, INITIAL_SPENDS, computeSpendAnalytics } from "@/lib/mock-data";

export default function DashboardClient() {
  const { user, loading: authLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [preselectedCategoryId, setPreselectedCategoryId] = useState(null);
  const [categoryToEdit, setCategoryToEdit] = useState(null);
  const [isEditCategoryModalOpen, setIsEditCategoryModalOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });

  // State initialized: empty for authenticated users, prototype spends only for demo/guest
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [transactions, setTransactions] = useState(() => (user?.email === "demo@spendtrack.io" ? INITIAL_SPENDS : []));
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null, title: "" });
  const toastTimeoutRef = useRef(null);

  const showToast = useCallback((message, type = "success", title = null) => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToast({ message, type, title });
    const duration = type === "error" ? 6000 : type === "delete" ? 4000 : 3500;
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, duration);
  }, []);

  // Compute rich real-time analytics from spends & categories
  const analytics = useMemo(() => {
    return computeSpendAnalytics(transactions, categories, selectedMonth);
  }, [transactions, categories, selectedMonth]);

  // Load backend data if connected, otherwise keep prototype data
  const loadDashboardData = useCallback(async () => {
    try {
      const [yearStr, monthStr] = selectedMonth.split("-");
      const res = await fetch(`/api/dashboard/overview?month=${monthStr}&year=${yearStr}`);
      if (res.ok) {
        const data = await res.json();
        if (data.categories && data.categories.length > 0) {
          // Merge any custom category allocations
          setCategories(data.categories);
        }
        if (Array.isArray(data.transactions)) {
          setTransactions(
            data.transactions.map((t) => ({
              ...t,
              categoryName: t.category?.name || t.categoryName || "Other",
              categoryColor: t.category?.color || t.categoryColor || "#94A3B8",
              categoryIcon: t.category?.icon || t.categoryIcon || "Coins",
            }))
          );
        }
      }
    } catch (err) {
      // In offline / prototype mode, in-memory data is perfectly active
    }
  }, [selectedMonth]);

  const prevUserIdRef = useRef(null);

  useEffect(() => {
    if (user) {
      if (prevUserIdRef.current && prevUserIdRef.current !== user.id) {
        // User account switched - cleanly reset data for the new account
        setTransactions([]);
        setCategories(DEFAULT_CATEGORIES);
      }
      prevUserIdRef.current = user.id;
      loadDashboardData();
    }
  }, [user?.id, selectedMonth, loadDashboardData]);

  // Instant optimistic spend addition
  const handleAddSpendSuccess = (newSpend) => {
    setTransactions((prev) => [newSpend, ...prev.filter((t) => t.id !== newSpend.id)]);
    showToast(`Logged spend "${newSpend.title}" successfully!`, "success");
    loadDashboardData();
  };

  const handleOpenAddSpendWithCategory = (catId) => {
    setPreselectedCategoryId(catId);
    setIsAddModalOpen(true);
  };

  const handleOpenEditAllocation = (cat) => {
    setCategoryToEdit(cat);
    setIsEditCategoryModalOpen(true);
  };

  const handleCategorySaved = (savedCat, isEdit) => {
    if (isEdit) {
      setCategories((prev) =>
        prev.map((c) => (c.id === savedCat.id ? { ...c, ...savedCat } : c))
      );
      showToast(`Updated category "${savedCat.name}"!`, "success");
    } else {
      setCategories((prev) => {
        const exists = prev.some((c) => c.id === savedCat.id || c.name?.toLowerCase() === savedCat.name?.toLowerCase());
        if (exists) {
          return prev.map((c) => (c.id === savedCat.id || c.name?.toLowerCase() === savedCat.name?.toLowerCase() ? { ...c, ...savedCat } : c));
        }
        return [...prev, savedCat];
      });
      showToast(`Added custom category "${savedCat.name}"!`, "success");
    }
    loadDashboardData();
  };

  const handleRequestDeleteCategory = (cat) => {
    if (!(cat?.isCustom || cat?.userId)) return;
    setDeleteConfirm({ isOpen: true, id: cat.id, title: cat.name });
  };

  const handleCategoryDeleted = (deletedId) => {
    setCategories((prev) => prev.filter((c) => c.id !== deletedId));
  };

  const handleConfirmDeleteCategory = async () => {
    const { id, title } = deleteConfirm;
    if (!id) return;
    setDeleteConfirm({ isOpen: false, id: null, title: "" });
    handleCategoryDeleted(id);

    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || `Could not delete "${title}".`, "error");
        loadDashboardData();
        return;
      }
      showToast(`Deleted custom category "${title}".`, "delete", "Category Deleted");
      loadDashboardData();
    } catch (err) {
      console.error(err);
      showToast(`Failed to delete "${title}".`, "error");
      loadDashboardData();
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Loading SpendTrack...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 right-4 sm:right-6 left-4 sm:left-auto max-w-md z-50 flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-2xl text-xs backdrop-blur-md transition-all duration-300 border animate-in slide-in-from-bottom-5 fade-in ${
            toast.type === "delete"
              ? "bg-slate-900/95 dark:bg-slate-900/95 text-slate-100 border-rose-500/40 shadow-rose-950/40"
              : toast.type === "error"
              ? "bg-rose-950/95 text-rose-100 border-rose-500/60 shadow-rose-950/60"
              : "bg-slate-900/95 dark:bg-slate-900/95 text-slate-100 border-emerald-500/40 shadow-emerald-950/40"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            {toast.type === "delete" ? (
              <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/30">
                <Trash2 className="w-4 h-4" />
              </div>
            ) : toast.type === "error" ? (
              <div className="w-8 h-8 rounded-xl bg-rose-500/25 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/40">
                <AlertCircle className="w-4 h-4" />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            )}
            <div className="flex flex-col min-w-0">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  toast.type === "delete"
                    ? "text-rose-400"
                    : toast.type === "error"
                    ? "text-rose-400"
                    : "text-emerald-400"
                }`}
              >
                {toast.title || (toast.type === "delete" ? "Spend Deleted" : toast.type === "error" ? "Alert" : "Success")}
              </span>
              <span className="text-xs font-medium text-slate-200 truncate">{toast.message}</span>
            </div>
          </div>

          <button
            onClick={() => setToast(null)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors ml-2 cursor-pointer shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Sidebar with dynamic Spend count & live tip */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        transactionCount={transactions.length}
        dailyAverage={analytics.dailyAverageSpend}
        todaySpend={analytics.todaySpend}
        selectedMonth={selectedMonth}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-72 transition-all duration-300">
        <Header
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenAddModal={() => {
            setPreselectedCategoryId(null);
            setIsAddModalOpen(true);
          }}
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
        />

        {/* Dynamic Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto w-full">
          {activeTab === "dashboard" && (
            <>
              {/* Top Summary Cards */}
              <SummaryCards
                analytics={analytics}
                spends={transactions}
                selectedMonth={selectedMonth}
              />

              {/* Top Visual Graphs: Total Money Spent & Category Pie Chart */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7">
                  <TotalSpendChart
                    dailyTrend={analytics.dailyTrend}
                    peakDay={analytics.peakDay}
                    dailyAverage={analytics.dailyAverageSpend}
                  />
                </div>
                <div className="lg:col-span-5">
                  <CategoryPieChart
                    transactions={transactions}
                    categories={categories}
                    onOpenAddModal={() => {
                      setPreselectedCategoryId(null);
                      setIsAddModalOpen(true);
                    }}
                  />
                </div>
              </div>

              {/* Bottom Section: Category Allocations & Mini Graphs + Recent Spends */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8">
                  <CategoryAllocationCards
                    categories={categories}
                    transactions={transactions}
                    onOpenAddSpendWithCategory={handleOpenAddSpendWithCategory}
                    onOpenEditAllocation={handleOpenEditAllocation}
                    onRequestDeleteCategory={handleRequestDeleteCategory}
                  />
                </div>
                <div className="lg:col-span-4">
                  <RecentTransactions
                    transactions={transactions}
                    onViewAll={() => setActiveTab("transactions")}
                    onOpenAddModal={() => {
                      setPreselectedCategoryId(null);
                      setIsAddModalOpen(true);
                    }}
                  />
                </div>
              </div>
            </>
          )}

          {activeTab === "transactions" && (
            <TransactionsView
              onOpenAddModal={() => {
                setPreselectedCategoryId(null);
                setIsAddModalOpen(true);
              }}
              categories={categories}
              initialTransactions={transactions}
              showToast={showToast}
              onTransactionChange={loadDashboardData}
            />
          )}

          {activeTab === "categories" && (
            <CategoriesView
              initialCategories={categories}
              transactions={transactions}
              onCategoryChange={loadDashboardData}
              onCategorySaved={handleCategorySaved}
              onCategoryDeleted={handleCategoryDeleted}
              showToast={showToast}
              onOpenAddSpendWithCategory={handleOpenAddSpendWithCategory}
            />
          )}

          {activeTab === "category-graphs" && (
            <CategoryGraphsView
              categories={categories}
              transactions={transactions}
              selectedMonth={selectedMonth}
              onOpenAddSpendWithCategory={handleOpenAddSpendWithCategory}
            />
          )}

          {activeTab === "reports" && (
            <ReportsView
              categories={categories}
              transactions={transactions}
              selectedMonth={selectedMonth}
            />
          )}

          {activeTab === "settings" && <SettingsView showToast={showToast} />}
        </main>
      </div>

      {/* Log Spend Modal */}
      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setPreselectedCategoryId(null);
        }}
        onAddTransaction={handleAddSpendSuccess}
        categories={categories}
        defaultCategoryId={preselectedCategoryId}
      />

      {/* Edit Category / Allocation Modal */}
      {isEditCategoryModalOpen && (
        <AddCategoryModal
          isOpen={isEditCategoryModalOpen}
          categoryToEdit={categoryToEdit}
          onClose={() => {
            setIsEditCategoryModalOpen(false);
            setCategoryToEdit(null);
          }}
          onCategorySaved={handleCategorySaved}
        />
      )}

      {/* Confirm Custom Category Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        title="Delete Custom Category"
        message={`Are you sure you want to delete the custom category "${deleteConfirm.title}"? Spends in this category will not be removed.`}
        confirmText="Delete Category"
        variant="danger"
        onConfirm={handleConfirmDeleteCategory}
        onCancel={() => setDeleteConfirm({ isOpen: false, id: null, title: "" })}
      />
    </div>
  );
}
