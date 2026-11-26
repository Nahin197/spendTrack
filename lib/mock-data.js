/**
 * SpendTrack - Personal Spend Tracker Data Models & Default Mock Data
 */

export const DEFAULT_CATEGORIES = [
  {
    id: "cat-pocket-money",
    name: "Pocket Money",
    icon: "Coins",
    color: "#10B981", // Emerald
    allocatedAmount: null, // Flexible by default for new users (can be set by user)
    description: "Daily personal cash & discretionary pocket spending",
  },
  {
    id: "cat-transport",
    name: "Transport",
    icon: "Car",
    color: "#3B82F6", // Blue
    allocatedAmount: null, // Flexible by default
    description: "Daily bus, train, metro, rideshare & fuel",
  },
  {
    id: "cat-food",
    name: "Food & Dining",
    icon: "Utensils",
    color: "#F59E0B", // Amber
    allocatedAmount: null, // Flexible by default
    description: "Groceries, daily lunch, tea, dining & takeout",
  },
  {
    id: "cat-shopping",
    name: "Shopping",
    icon: "ShoppingBag",
    color: "#EC4899", // Pink
    allocatedAmount: null, // Flexible by default
    description: "Clothes, personal items & electronics",
  },
  {
    id: "cat-entertainment",
    name: "Entertainment",
    icon: "Film",
    color: "#8B5CF6", // Purple
    allocatedAmount: null, // Flexible by default
    description: "Movies, outings, subscriptions & games",
  },
  {
    id: "cat-utilities",
    name: "Utilities & Bills",
    icon: "Zap",
    color: "#F97316", // Orange
    allocatedAmount: null, // Flexible by default
    description: "Electricity, gas, internet & phone recharge",
  },
  {
    id: "cat-health",
    name: "Health & Personal Care",
    icon: "HeartPulse",
    color: "#EF4444", // Red
    allocatedAmount: null, // Flexible by default
    description: "Medicine, doctor visits & fitness",
  },
  {
    id: "cat-education",
    name: "Education & Learning",
    icon: "GraduationCap",
    color: "#06B6D4", // Cyan
    allocatedAmount: null, // Flexible by default
    description: "Books, courses & supplies",
  },
  {
    id: "cat-other",
    name: "Other Spends",
    icon: "MoreHorizontal",
    color: "#64748B", // Slate
    allocatedAmount: null, // Flexible by default
    description: "Miscellaneous daily expenses",
  },
];

export const PAYMENT_METHODS = [
  "Cash",
  "bKash",
  "Nagad",
  "Card",
  "Bank",
];

// Rich, realistic daily spend entries for November 2026 (Focus on Daily Basis with Time Log)
export const INITIAL_SPENDS = [
  {
    id: "sp-1",
    title: "Morning Metro Card Recharge",
    amount: 500.0,
    categoryId: "cat-transport",
    categoryName: "Transport",
    categoryColor: "#3B82F6",
    categoryIcon: "Car",
    date: "2026-11-26T08:30:00.000Z",
    paymentMethod: "bKash",
    note: "Monthly metro balance top-up",
  },
  {
    id: "sp-2",
    title: "Afternoon Coffee & Snacks",
    amount: 180.0,
    categoryId: "cat-pocket-money",
    categoryName: "Pocket Money",
    categoryColor: "#10B981",
    categoryIcon: "Coins",
    date: "2026-11-26T16:15:00.000Z",
    paymentMethod: "Cash",
    note: "Tea and samosa break",
  },
  {
    id: "sp-3",
    title: "Daily Office Lunch",
    amount: 220.0,
    categoryId: "cat-food",
    categoryName: "Food & Dining",
    categoryColor: "#F59E0B",
    categoryIcon: "Utensils",
    date: "2026-11-25T13:10:00.000Z",
    paymentMethod: "Cash",
    note: "Lunch with colleagues",
  },
  {
    id: "sp-4",
    title: "Rickshaw Fare to Market",
    amount: 80.0,
    categoryId: "cat-transport",
    categoryName: "Transport",
    categoryColor: "#3B82F6",
    categoryIcon: "Car",
    date: "2026-11-25T17:45:00.000Z",
    paymentMethod: "Cash",
    note: "Short commute",
  },
  {
    id: "sp-5",
    title: "Evening Street Food & Treats",
    amount: 150.0,
    categoryId: "cat-pocket-money",
    categoryName: "Pocket Money",
    categoryColor: "#10B981",
    categoryIcon: "Coins",
    date: "2026-11-25T20:20:00.000Z",
    paymentMethod: "bKash",
    note: "Fuchka and cha with friends",
  },
  {
    id: "sp-6",
    title: "Weekly Fresh Groceries & Fruits",
    amount: 1250.0,
    categoryId: "cat-food",
    categoryName: "Food & Dining",
    categoryColor: "#F59E0B",
    categoryIcon: "Utensils",
    date: "2026-11-24T10:15:00.000Z",
    paymentMethod: "Card",
    note: "Vegetables, eggs, chicken, and milk",
  },
  {
    id: "sp-7",
    title: "Mobile Phone Bill Top-Up",
    amount: 300.0,
    categoryId: "cat-utilities",
    categoryName: "Utilities & Bills",
    categoryColor: "#F97316",
    categoryIcon: "Zap",
    date: "2026-11-24T15:30:00.000Z",
    paymentMethod: "Nagad",
    note: "Monthly data package",
  },
  {
    id: "sp-8",
    title: "Weekend Cinema Tickets",
    amount: 700.0,
    categoryId: "cat-entertainment",
    categoryName: "Entertainment",
    categoryColor: "#8B5CF6",
    categoryIcon: "Film",
    date: "2026-11-22T19:00:00.000Z",
    paymentMethod: "Card",
    note: "Blockbuster movie ticket + popcorn",
  },
  {
    id: "sp-9",
    title: "Bus Pass & Local Transport",
    amount: 120.0,
    categoryId: "cat-transport",
    categoryName: "Transport",
    categoryColor: "#3B82F6",
    categoryIcon: "Car",
    date: "2026-11-22T09:15:00.000Z",
    paymentMethod: "Cash",
    note: "City transit",
  },
  {
    id: "sp-10",
    title: "Casual T-Shirt from Local Store",
    amount: 650.0,
    categoryId: "cat-shopping",
    categoryName: "Shopping",
    categoryColor: "#EC4899",
    categoryIcon: "ShoppingBag",
    date: "2026-11-21T16:40:00.000Z",
    paymentMethod: "bKash",
    note: "Cotton polo shirt",
  },
  {
    id: "sp-11",
    title: "Pocket Money Withdrawal",
    amount: 400.0,
    categoryId: "cat-pocket-money",
    categoryName: "Pocket Money",
    categoryColor: "#10B981",
    categoryIcon: "Coins",
    date: "2026-11-20T11:20:00.000Z",
    paymentMethod: "Cash",
    note: "Loose cash for daily pocket expenses",
  },
  {
    id: "sp-12",
    title: "Daily Lunch & Beverages",
    amount: 240.0,
    categoryId: "cat-food",
    categoryName: "Food & Dining",
    categoryColor: "#F59E0B",
    categoryIcon: "Utensils",
    date: "2026-11-20T13:45:00.000Z",
    paymentMethod: "bKash",
    note: "Rice bowl and fresh juice",
  },
  {
    id: "sp-13",
    title: "Pharmacy & First Aid Kit",
    amount: 420.0,
    categoryId: "cat-health",
    categoryName: "Health & Personal Care",
    categoryColor: "#EF4444",
    categoryIcon: "HeartPulse",
    date: "2026-11-19T18:10:00.000Z",
    paymentMethod: "Cash",
    note: "Vitamins and headache medicine",
  },
  {
    id: "sp-14",
    title: "Rideshare to Airport / Station",
    amount: 450.0,
    categoryId: "cat-transport",
    categoryName: "Transport",
    categoryColor: "#3B82F6",
    categoryIcon: "Car",
    date: "2026-11-18T07:50:00.000Z",
    paymentMethod: "Card",
    note: "Uber ride during rush hour",
  },
  {
    id: "sp-15",
    title: "High-Speed Internet Subscription",
    amount: 1100.0,
    categoryId: "cat-utilities",
    categoryName: "Utilities & Bills",
    categoryColor: "#F97316",
    categoryIcon: "Zap",
    date: "2026-11-17T12:00:00.000Z",
    paymentMethod: "bKash",
    note: "Monthly optical fiber Wi-Fi",
  },
  {
    id: "sp-16",
    title: "Python & AI Programming Book",
    amount: 850.0,
    categoryId: "cat-education",
    categoryName: "Education & Learning",
    categoryColor: "#06B6D4",
    categoryIcon: "GraduationCap",
    date: "2026-11-16T15:15:00.000Z",
    paymentMethod: "Nagad",
    note: "Technical reference book for university project",
  },
  {
    id: "sp-17",
    title: "Daily Commute Fare",
    amount: 110.0,
    categoryId: "cat-transport",
    categoryName: "Transport",
    categoryColor: "#3B82F6",
    categoryIcon: "Car",
    date: "2026-11-15T08:40:00.000Z",
    paymentMethod: "Cash",
    note: "Round-trip local travel",
  },
  {
    id: "sp-18",
    title: "Supermarket Haul & Pantry",
    amount: 1850.0,
    categoryId: "cat-food",
    categoryName: "Food & Dining",
    categoryColor: "#F59E0B",
    categoryIcon: "Utensils",
    date: "2026-11-14T11:00:00.000Z",
    paymentMethod: "Card",
    note: "Cooking essentials, oil, spices & tea",
  },
  {
    id: "sp-19",
    title: "Pocket Spending & Afternoon Treat",
    amount: 250.0,
    categoryId: "cat-pocket-money",
    categoryName: "Pocket Money",
    categoryColor: "#10B981",
    categoryIcon: "Coins",
    date: "2026-11-13T17:25:00.000Z",
    paymentMethod: "Cash",
    note: "Bakery pastries and ice cream",
  },
  {
    id: "sp-20",
    title: "Streaming Platform Subscription",
    amount: 350.0,
    categoryId: "cat-entertainment",
    categoryName: "Entertainment",
    categoryColor: "#8B5CF6",
    categoryIcon: "Film",
    date: "2026-11-12T21:30:00.000Z",
    paymentMethod: "Card",
    note: "Monthly video streaming renewal",
  },
  {
    id: "sp-21",
    title: "Electricity & Gas Bill",
    amount: 2400.0,
    categoryId: "cat-utilities",
    categoryName: "Utilities & Bills",
    categoryColor: "#F97316",
    categoryIcon: "Zap",
    date: "2026-11-10T14:10:00.000Z",
    paymentMethod: "bKash",
    note: "November monthly bill clearance",
  },
  {
    id: "sp-22",
    title: "Transport & Fuel",
    amount: 600.0,
    categoryId: "cat-transport",
    categoryName: "Transport",
    categoryColor: "#3B82F6",
    categoryIcon: "Car",
    date: "2026-11-09T09:00:00.000Z",
    paymentMethod: "Card",
    note: "Fuel tank refill",
  },
  {
    id: "sp-23",
    title: "Pocket Money - Minor Repairs",
    amount: 200.0,
    categoryId: "cat-pocket-money",
    categoryName: "Pocket Money",
    categoryColor: "#10B981",
    categoryIcon: "Coins",
    date: "2026-11-08T16:30:00.000Z",
    paymentMethod: "Cash",
    note: "Watch battery replacement & key duplication",
  },
  {
    id: "sp-24",
    title: "Stationery & Notebooks",
    amount: 320.0,
    categoryId: "cat-education",
    categoryName: "Education & Learning",
    categoryColor: "#06B6D4",
    categoryIcon: "GraduationCap",
    date: "2026-11-06T12:15:00.000Z",
    paymentMethod: "Cash",
    note: "Notebooks, pens, highlighter",
  },
  {
    id: "sp-25",
    title: "Family Dinner Outing",
    amount: 2100.0,
    categoryId: "cat-food",
    categoryName: "Food & Dining",
    categoryColor: "#F59E0B",
    categoryIcon: "Utensils",
    date: "2026-11-04T18:50:00.000Z",
    paymentMethod: "Card",
    note: "Dinner at traditional restaurant",
  },
  {
    id: "sp-26",
    title: "Haircut & Grooming",
    amount: 350.0,
    categoryId: "cat-other",
    categoryName: "Other Spends",
    categoryColor: "#64748B",
    categoryIcon: "MoreHorizontal",
    date: "2026-11-02T10:10:00.000Z",
    paymentMethod: "Cash",
    note: "Barbershop visit",
  },
  {
    id: "sp-27",
    title: "First of the Month Metro Transit",
    amount: 400.0,
    categoryId: "cat-transport",
    categoryName: "Transport",
    categoryColor: "#3B82F6",
    categoryIcon: "Car",
    date: "2026-11-01T08:00:00.000Z",
    paymentMethod: "bKash",
    note: "Transit pass reload",
  },
];

function extractLocalDateStr(dateInput) {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// Helper calculations for Daily Basis spend analytics
export function computeSpendAnalytics(spends = [], categories = DEFAULT_CATEGORIES, selectedMonth = "2026-11") {
  const [yearStr, monthStr] = selectedMonth.split("-");
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);

  // Filter spends for the selected month (using local date to prevent UTC timezone-shifting)
  const monthSpends = spends.filter((s) => {
    if (!s.date) return false;
    const localDateStr = extractLocalDateStr(s.date);
    return localDateStr ? localDateStr.slice(0, 7) === selectedMonth : s.date.slice(0, 7) === selectedMonth;
  });

  const totalSpendMonth = monthSpends.reduce((acc, s) => acc + Number(s.amount || 0), 0);

  // Today and Yesterday spends (dynamically calculated based on real clock)
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonthNum = now.getMonth() + 1;
  const currentDayNum = now.getDate();
  const currentYearMonth = `${currentYear}-${String(currentMonthNum).padStart(2, "0")}`;

  const isCurrentMonth = selectedMonth === currentYearMonth;
  const todayStr = `${currentYear}-${String(currentMonthNum).padStart(2, "0")}-${String(currentDayNum).padStart(2, "0")}`;

  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(now.getDate() - 1);
  const yesterdayStr = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, "0")}-${String(yesterdayDate.getDate()).padStart(2, "0")}`;

  // Days passed in this month
  const daysInMonth = new Date(year, month, 0).getDate();
  const daysPassed = isCurrentMonth ? Math.min(daysInMonth, currentDayNum) : daysInMonth;
  const dailyAverageSpend = daysPassed > 0 ? totalSpendMonth / daysPassed : 0;

  const todaySpend = isCurrentMonth
    ? monthSpends
        .filter((s) => s.date && (extractLocalDateStr(s.date) === todayStr || s.date.slice(0, 10) === todayStr))
        .reduce((acc, s) => acc + Number(s.amount || 0), 0)
    : 0;

  const yesterdaySpend = isCurrentMonth
    ? monthSpends
        .filter((s) => s.date && (extractLocalDateStr(s.date) === yesterdayStr || s.date.slice(0, 10) === yesterdayStr))
        .reduce((acc, s) => acc + Number(s.amount || 0), 0)
    : 0;

  // Group by category (matching by both ID and lowercase categoryName for maximum resilience)
  const categorySpendMap = {};
  monthSpends.forEach((s) => {
    const catId = s.categoryId || "cat-other";
    categorySpendMap[catId] = (categorySpendMap[catId] || 0) + Number(s.amount || 0);
    if (s.categoryName) {
      categorySpendMap[s.categoryName.toLowerCase()] =
        (categorySpendMap[s.categoryName.toLowerCase()] || 0) + Number(s.amount || 0);
    }
  });

  // Category breakdown with allocation status
  const categoryBreakdown = categories.map((cat) => {
    const spent =
      categorySpendMap[cat.id] ||
      (cat.name ? categorySpendMap[cat.name.toLowerCase()] : 0) ||
      0;
    const allocated = cat.allocatedAmount != null && cat.allocatedAmount > 0 ? Number(cat.allocatedAmount) : null;
    const hasAllocation = allocated !== null;
    const remaining = hasAllocation ? allocated - spent : null;
    const percentUsed = hasAllocation && allocated > 0 ? Math.min(100, Math.round((spent / allocated) * 100)) : null;
    const isOverAllocated = hasAllocation && spent > allocated;

    // Daily average for this category
    const catDailyAvg = daysPassed > 0 ? spent / daysPassed : 0;

    return {
      ...cat,
      spent,
      allocatedAmount: allocated,
      hasAllocation,
      remaining,
      percentUsed,
      isOverAllocated,
      dailyAverage: catDailyAvg,
    };
  });

  // Sort descending by spend
  categoryBreakdown.sort((a, b) => b.spent - a.spent);

  // Allocation totals
  const allocatedCategories = categoryBreakdown.filter((c) => c.hasAllocation);
  const totalAllocated = allocatedCategories.reduce((sum, c) => sum + (c.allocatedAmount || 0), 0);
  const spentInAllocated = allocatedCategories.reduce((sum, c) => sum + c.spent, 0);
  const remainingTotalAllocated = Math.max(0, totalAllocated - spentInAllocated);

  // Daily Trend for the entire month
  const dailyTrend = [];
  let cumulative = 0;

  const shortMonth = new Date(year, month - 1, 1).toLocaleString("en-US", { month: "short" });
  for (let day = 1; day <= daysInMonth; day++) {
    const dayPadded = String(day).padStart(2, "0");
    const dateStr = `${yearStr}-${monthStr}-${dayPadded}`;
    const daySpends = monthSpends.filter(
      (s) => s.date && (extractLocalDateStr(s.date) === dateStr || s.date.slice(0, 10) === dateStr)
    );
    const dayAmount = daySpends.reduce((sum, s) => sum + Number(s.amount || 0), 0);
    cumulative += dayAmount;

    // Only include days up to today for active display, or 0 for future
    const isFuture = day > daysPassed;

    dailyTrend.push({
      day: day,
      date: dateStr,
      label: `${shortMonth} ${day}`,
      shortDate: `${day} ${shortMonth}`,
      amount: isFuture ? null : dayAmount,
      cumulative: isFuture ? null : cumulative,
      count: daySpends.length,
    });
  }

  // Peak spending day
  const recordedDays = dailyTrend.filter((d) => d.amount !== null && d.amount > 0);
  recordedDays.sort((a, b) => b.amount - a.amount);
  const peakDay = recordedDays.length > 0 ? recordedDays[0] : null;

  return {
    totalSpendMonth,
    todaySpend,
    yesterdaySpend,
    dailyAverageSpend,
    totalAllocated,
    spentInAllocated,
    remainingTotalAllocated,
    allocatedCategoriesCount: allocatedCategories.length,
    unallocatedCategoriesCount: categories.length - allocatedCategories.length,
    categoryBreakdown,
    dailyTrend,
    peakDay,
    totalSpendsCount: monthSpends.length,
  };
}

// Backward compatibility alias
export const INITIAL_TRANSACTIONS = INITIAL_SPENDS;
