# SpendTrack – Personal Spend Tracker & Daily Spending Analytics

SpendTrack is a modern, high-aesthetic personal spend tracking web application built to help individuals monitor their money usage on a **daily basis**, organize spending across core and custom categories (such as Pocket Money, Transport, Food & Dining, Shopping, etc.), set optional budget allocations without friction, and visualize spending habits through interactive, beautiful graphs.

---

## Key Highlights

- **Pure Personal Spend Tracking**: Replaces complicated income/expense accounting with a clean, laser-focused daily spend tracker.
- **Daily Spend Logging & Timeline**: Monitor exact expenditures day by day (Today, Yesterday, and historical dates) with automatic daily totals and average burn rate.
- **Core & Custom Categories**:
  - Pre-configured defaults: **Pocket Money**, **Transport**, **Food & Dining**, **Shopping**, **Entertainment**, **Utilities & Bills**, **Health & Personal Care**, **Education & Learning**, and **Other Spends**.
  - Add, edit, and manage custom categories with custom icons, color palettes, and descriptions.
- **Flexible Category Allocations (Non-Problematic)**:
  - Allocate spending money/budget to any category anytime.
  - If you choose not to allocate money to a category, it is completely non-problematic! The app tracks your spends uncapped without alarms or red alerts.
- **Rich Visuals & Attractive Graphs**:
  - **Total Money Spent Graph**: Interactive daily fluctuations vs. cumulative monthly curves with 7D, 14D, and full-month filters.
  - **Each Category Has Its Own Graph**: Dedicated day-by-day spending graph and 7-day mini sparklines for every individual category.
  - **Category Spend Distribution**: Interactive Donut chart showing percentage share and total money spent.
  - **Cross-Category Comparison**: Side-by-side bar chart comparing expenditures and allocations across all categories.
- **Multi-Currency Ready**: Native support for Bangladeshi Taka (**৳ BDT**), US Dollar (**$ USD**), Euro (**€ EUR**), British Pound (**£ GBP**), and 30+ currencies worldwide.
- **Modern Tech Stack**: Built with Next.js 16 (App Router), React 19, Tailwind CSS v4, Recharts, and Prisma ORM.

---

## Technology Stack

- **Framework**: Next.js 16 (App Router, JavaScript)
- **UI & Styling**: React 19, Tailwind CSS v4, Lucide React icons
- **Data Visualization**: Recharts (Area, Bar, Pie, and Sparkline charts)
- **Database & ORM**: PostgreSQL (Neon Cloud) with Prisma ORM 6.19
- **State & Context**: React Context for Auth, Currency, and Dark/Light Theme
- **Session & Security**: JWT session cookies with `jose` and `bcryptjs`

---

## Project Structure

```
spendTrack/
├── app/
│   ├── globals.css                # Global Tailwind CSS v4 variables & styles
│   ├── layout.js                  # Root Layout with metadata, Theme, Auth & Currency providers
│   ├── page.js                    # Server component entry with Suspense boundary
│   ├── login/                     # Secure sign-in page with split-screen illustration
│   ├── register/                  # Registration with 2-step onboarding & currency selection
│   └── api/                       # REST API Route Handlers
│       ├── auth/                  # Register, login, logout, session verification
│       ├── categories/            # Category management (name, icon, color, allocatedAmount)
│       ├── transactions/          # Spends CRUD (amount, categoryId, date, paymentMethod, note)
│       ├── dashboard/             # Aggregated daily spend overview & analytics
│       └── reports/               # Monthly reports & CSV data export
├── components/
│   ├── dashboard/
│   │   ├── DashboardClient.js         # Core reactive dashboard state manager
│   │   ├── SummaryCards.js            # Today's spend, monthly spend, daily avg, allocations
│   │   ├── TotalSpendChart.js         # Interactive total spend chart (Daily vs Cumulative)
│   │   ├── CategoryPieChart.js        # Donut category distribution chart with legend
│   │   ├── CategoryAllocationCards.js # Cards with 7-day mini graphs and allocation progress
│   │   ├── CategoryAnalyticsModal.js  # Dedicated deep-dive graph & spend history modal
│   │   ├── RecentTransactions.js      # Recent daily spends with payment method badges
│   │   └── AddTransactionModal.js     # Fast "Log Daily Spend" modal with amount presets
│   ├── categories/
│   │   ├── CategoriesView.js          # Full category management & filter view
│   │   ├── CategoryGraphsView.js      # Dedicated category graphs and comparative analytics
│   │   └── AddCategoryModal.js        # Create custom category & allocate money
│   ├── transactions/
│   │   ├── TransactionsView.js        # Daily spends log grouped by day with day totals
│   │   └── EditTransactionModal.js    # Edit logged spend details
│   ├── layout/
│   │   ├── Header.js                  # Header with search, month selector, theme & Log Spend button
│   │   └── Sidebar.js                 # Responsive navigation with dynamic spend counter
│   ├── reports/
│   │   └── ReportsView.js             # Monthly spend breakdown and CSV data export
│   ├── settings/
│   │   └── SettingsView.js            # Multi-currency switcher, profile, theme toggle
│   └── ui/                            # Card, Button, Input, Modal, Badge, ConfirmDialog
├── context/
│   ├── AuthContext.js                 # User auth state
│   ├── CurrencyContext.js             # Currency symbol & code management
│   └── ThemeContext.js                # Dark/Light mode switcher
├── lib/
│   ├── mock-data.js                   # SpendTrack prototype dataset & analytics calculator
│   ├── currencies.js                  # 35+ global currencies with flags and symbols
│   ├── prisma.js                      # Prisma client singleton
│   └── utils.js                       # Formatting helpers
└── prisma/
    ├── schema.prisma                  # PostgreSQL schema with User, Category, Transaction
    └── seed.mjs                       # Database seed script for SpendTrack default categories
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and configure your database connection string and session secret:
```env
DATABASE_URL="your_postgresql_database_url"
JWT_SECRET="your_secure_32_character_jwt_secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Generate Prisma Client & Push Schema
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## License
MIT
