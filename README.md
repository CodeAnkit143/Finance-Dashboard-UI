# 💰 FinLens — Finance Dashboard

A clean, interactive personal finance dashboard built with **React**. Track transactions, visualize spending patterns, and gain financial insights — all from a polished, responsive UI.

---

## 📸 Features at a Glance

| Feature | Description |
|---|---|
| 📊 Dashboard Overview | Summary cards, balance trend line chart, spending donut chart, monthly bar chart |
| 📋 Transactions | Full transaction table with search, filters, sorting, add/edit/delete |
| 💡 Insights | Savings rate, top spending category, best/worst month, expense ratio |
| 🔐 Role-Based UI | Admin (full CRUD) vs Viewer (read-only), switchable via dropdown |
| 🌙 Dark Mode | One-click toggle, full dark theme |
| ⬇️ Export | Download filtered transactions as CSV or JSON |
| 📱 Responsive | Works on desktop, tablet, and mobile |

---

## 🚀 Getting Started

### Prerequisites

- Node.js v16+
- npm or yarn

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/finlens-dashboard.git
cd finlens-dashboard

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

The app will be running at `http://localhost:5173` (Vite) or `http://localhost:3000` (CRA).

### Build for Production

```bash
npm run build
```

---

## 🗂️ Project Structure

```
finlens-dashboard/
├── src/
│   ├── App.jsx          # Root component and AppProvider (global state)
│   ├── main.jsx         # Entry point
│   └── index.css        # (optional) global resets
├── public/
├── package.json
└── README.md
```

Since this is a single-file implementation, all components live in `App.jsx`:

| Component | Purpose |
|---|---|
| `AppProvider` | Global state (transactions, role, dark mode, active tab) |
| `Navbar` | Top bar — branding, role switcher, dark mode toggle |
| `Sidebar` | Navigation between Dashboard, Transactions, Insights |
| `DashboardTab` | Overview with summary cards and charts |
| `TransactionsTab` | Transaction table with filtering, sorting, and CRUD |
| `InsightsTab` | Financial insight cards and category breakdown |
| `TransactionModal` | Add / Edit transaction form modal |
| Chart components | `BalanceTrendChart`, `SpendingChart`, `MonthlyBarChart` |

---

## 🧩 Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 (functional components + hooks) |
| Charts | Recharts |
| Styling | Custom CSS with CSS variables (light/dark theming) |
| Fonts | DM Serif Display + DM Sans (Google Fonts) |
| State | React Context API + `useState` / `useCallback` |
| Build Tool | Vite (recommended) or Create React App |

No external UI libraries — fully custom-styled for a unique, distinctive look.

---

## 🔐 Role-Based UI

The app simulates two roles, switchable from the navbar dropdown:

| Role | Capabilities |
|---|---|
| **Admin** | View all data, add transactions, edit transactions, delete transactions |
| **Viewer** | View-only — all write actions (add, edit, delete buttons) are hidden |

This is a **frontend simulation only** — no backend authentication is involved. Role state is held in memory and resets on page refresh.

---

## 📊 Dashboard Overview

- **Summary Cards** — Total Balance, Total Income, Total Expenses with color-coded accents
- **Balance Trend** — Line chart showing monthly income, expenses, and cumulative balance
- **Spending Breakdown** — Donut pie chart of expenses by category
- **Monthly Comparison** — Grouped bar chart comparing income vs expenses per month

---

## 📋 Transactions

- **Search** — Filter by description or category keyword
- **Type Filter** — All / Income / Expense
- **Category Filter** — Filter by any of the 10 spending categories
- **Month Filter** — Filter to a specific month
- **Sortable Columns** — Click any column header (Date, Category, Type, Amount) to sort ascending/descending
- **Add Transaction** *(Admin only)* — Modal form with date, description, category, type, and amount
- **Edit Transaction** *(Admin only)* — Pre-filled modal to update any transaction
- **Delete Transaction** *(Admin only)* — One-click delete with instant state update
- **Export CSV** — Downloads the current filtered view as a `.csv` file
- **Export JSON** — Downloads the current filtered view as a `.json` file

---

## 💡 Insights

| Insight | Description |
|---|---|
| Highest Spending Category | The category with most total expense spend |
| Savings Rate | Percentage of income saved, with a visual progress bar |
| Best Savings Month | Month with the highest net positive flow |
| Toughest Month | Month with the lowest net flow |
| Expense Ratio | Total expenses as a percentage of total income |
| Avg Monthly Expense | Average spending per month across all recorded months |
| Category Breakdown | Ranked list of all expense categories with relative bar widths and percentages |

---

## 🎨 Design Decisions

- **Typography** — DM Serif Display for headings gives a refined editorial feel; DM Sans for body text ensures readability
- **Color Palette** — Warm terracotta (`#c8622a`) as the primary accent in light mode; amber (`#e07840`) in dark mode — deliberately non-generic
- **CSS Variables** — All colors, borders, and surfaces are CSS custom properties, making theming seamless
- **No UI library** — Every component is hand-crafted for full visual control and a unique aesthetic
- **Responsive Layout** — Sidebar collapses on mobile and is replaced with a horizontal tab bar

---

## 📦 Dependencies

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "recharts": "^2.12.7"
}
```

Install with:

```bash
npm install react react-dom recharts
```

---

## 🛠️ Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start local development server |
| `npm run build` | Build optimized production bundle |
| `npm run preview` | Preview production build locally |

---

## 📝 Assumptions & Notes

- All data is **mock/static** — no backend or API integration
- Data does **not persist** across page refreshes (no localStorage used)
- Role switching is for **UI demonstration only** and has no security implications
- The app is designed for **evaluation purposes** as per the assignment brief

---

## 📄 Assignment Compliance

| Requirement | Status |
|---|---|
| Dashboard with summary cards | ✅ |
| Time-based visualization (balance trend) | ✅ |
| Categorical visualization (spending breakdown) | ✅ |
| Transactions list with date, amount, category, type | ✅ |
| Search and filtering | ✅ |
| Sorting | ✅ |
| Role-based UI (Admin / Viewer) | ✅ |
| Insights section | ✅ |
| State management (Context API) | ✅ |
| Responsive design | ✅ |
| Empty/no-data handling | ✅ |
| Dark mode *(optional)* | ✅ |
| Export CSV/JSON *(optional)* | ✅ |
| Advanced filtering/grouping *(optional)* | ✅ |

---

## 👤 Author

Built as part of a frontend evaluation assignment.  
Feel free to reach out with any questions about the implementation approach.
