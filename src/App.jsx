
import './App.css'
import { useState, useMemo, useContext, createContext, useEffect, useCallback } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

// ─── MOCK DATA ──────────────────────────────────────────────────────────────
const CATEGORIES = ["Food", "Transport", "Entertainment", "Health", "Shopping", "Salary", "Freelance", "Utilities", "Rent", "Investment"];
const COLORS = ["#f97316","#3b82f6","#8b5cf6","#10b981","#ec4899","#14b8a6","#f59e0b","#6366f1","#ef4444","#84cc16"];

const RAW_TRANSACTIONS = [
  { id:1, date:"2024-01-05", amount:4500, category:"Salary",        type:"income",  description:"Monthly Salary" },
  { id:2, date:"2024-01-07", amount:800,  category:"Rent",           type:"expense", description:"January Rent" },
  { id:3, date:"2024-01-10", amount:120,  category:"Food",           type:"expense", description:"Grocery Store" },
  { id:4, date:"2024-01-14", amount:45,   category:"Transport",      type:"expense", description:"Uber rides" },
  { id:5, date:"2024-01-18", amount:200,  category:"Freelance",      type:"income",  description:"Web design gig" },
  { id:6, date:"2024-01-20", amount:60,   category:"Entertainment",  type:"expense", description:"Netflix & Spotify" },
  { id:7, date:"2024-01-22", amount:90,   category:"Health",         type:"expense", description:"Gym membership" },
  { id:8, date:"2024-01-25", amount:150,  category:"Shopping",       type:"expense", description:"Clothes" },
  { id:9, date:"2024-01-28", amount:80,   category:"Utilities",      type:"expense", description:"Electricity Bill" },
  { id:10,date:"2024-02-05", amount:4500, category:"Salary",        type:"income",  description:"Monthly Salary" },
  { id:11,date:"2024-02-08", amount:800,  category:"Rent",           type:"expense", description:"February Rent" },
  { id:12,date:"2024-02-12", amount:95,   category:"Food",           type:"expense", description:"Dine out" },
  { id:13,date:"2024-02-15", amount:500,  category:"Investment",     type:"income",  description:"Dividend payout" },
  { id:14,date:"2024-02-17", amount:35,   category:"Transport",      type:"expense", description:"Metro card" },
  { id:15,date:"2024-02-20", amount:180,  category:"Shopping",       type:"expense", description:"Electronics" },
  { id:16,date:"2024-02-22", amount:60,   category:"Entertainment",  type:"expense", description:"Movie & dinner" },
  { id:17,date:"2024-02-26", amount:300,  category:"Freelance",      type:"income",  description:"Logo design" },
  { id:18,date:"2024-02-28", amount:75,   category:"Utilities",      type:"expense", description:"Internet bill" },
  { id:19,date:"2024-03-04", amount:4500, category:"Salary",        type:"income",  description:"Monthly Salary" },
  { id:20,date:"2024-03-06", amount:800,  category:"Rent",           type:"expense", description:"March Rent" },
  { id:21,date:"2024-03-10", amount:140,  category:"Food",           type:"expense", description:"Grocery + snacks" },
  { id:22,date:"2024-03-14", amount:220,  category:"Health",         type:"expense", description:"Doctor visit" },
  { id:23,date:"2024-03-18", amount:55,   category:"Transport",      type:"expense", description:"Cab fares" },
  { id:24,date:"2024-03-20", amount:400,  category:"Investment",     type:"income",  description:"Stock profit" },
  { id:25,date:"2024-03-24", amount:110,  category:"Entertainment",  type:"expense", description:"Concert tickets" },
  { id:26,date:"2024-03-27", amount:90,   category:"Shopping",       type:"expense", description:"Books" },
  { id:27,date:"2024-03-30", amount:85,   category:"Utilities",      type:"expense", description:"Gas bill" },
  { id:28,date:"2024-04-05", amount:4800, category:"Salary",        type:"income",  description:"Monthly Salary + bonus" },
  { id:29,date:"2024-04-07", amount:800,  category:"Rent",           type:"expense", description:"April Rent" },
  { id:30,date:"2024-04-12", amount:130,  category:"Food",           type:"expense", description:"Restaurant" },
  { id:31,date:"2024-04-16", amount:600,  category:"Freelance",      type:"income",  description:"App development" },
  { id:32,date:"2024-04-19", amount:70,   category:"Transport",      type:"expense", description:"Car fuel" },
  { id:33,date:"2024-04-22", amount:200,  category:"Shopping",       type:"expense", description:"Home decor" },
  { id:34,date:"2024-04-25", amount:95,   category:"Entertainment",  type:"expense", description:"Gaming" },
  { id:35,date:"2024-04-28", amount:80,   category:"Utilities",      type:"expense", description:"Water & electric" },
];

// ─── CONTEXT ─────────────────────────────────────────────────────────────────
const AppContext = createContext(null);

function useApp() { return useContext(AppContext); }

// ─── HELPER FUNCTIONS ─────────────────────────────────────────────────────────
function fmt(n) {
  return new Intl.NumberFormat("en-US", { style:"currency", currency:"USD", maximumFractionDigits:0 }).format(n);
}
function fmtFull(n) {
  return new Intl.NumberFormat("en-US", { style:"currency", currency:"USD" }).format(n);
}
function getMonthLabel(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleString("default", { month:"short", year:"2-digit" });
}

// ─── EXPORT HELPER ────────────────────────────────────────────────────────────
function exportCSV(data) {
  const headers = ["ID","Date","Description","Category","Type","Amount"];
  const rows = data.map(t => [t.id, t.date, t.description, t.category, t.type, t.amount]);
  const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
  const blob = new Blob([csv], { type:"text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download="transactions.csv"; a.click();
  URL.revokeObjectURL(url);
}
function exportJSON(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type:"application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download="transactions.json"; a.click();
  URL.revokeObjectURL(url);
}

// ─── ICONS (inline SVG) ───────────────────────────────────────────────────────
const Icon = {
  wallet:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>,
  arrow_up: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>,
  arrow_dn: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>,
  chart:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  list:     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
  bulb:     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="9" y1="18" x2="15" y2="18"/><line x1="10" y1="22" x2="14" y2="22"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>,
  moon:     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>,
  sun:      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
  plus:     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  download: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
  search:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  filter:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
  trash:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
  edit:     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const injectStyles = () => {
  if (document.getElementById("fd-styles")) return;
  const style = document.createElement("style");
  style.id = "fd-styles";
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500;600;700&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --bg:       #f4f3ef;
      --surface:  #ffffff;
      --surface2: #f9f8f5;
      --border:   #e8e6de;
      --text:     #1a1917;
      --text2:    #6b6860;
      --accent:   #c8622a;
      --accent2:  #1a3a5c;
      --green:    #2d7a50;
      --red:      #c0392b;
      --shadow:   0 2px 12px rgba(0,0,0,0.07);
      --shadow-lg:0 8px 32px rgba(0,0,0,0.12);
      --radius:   14px;
    }

    [data-dark="true"] {
      --bg:       #111110;
      --surface:  #1c1c1a;
      --surface2: #242422;
      --border:   #2e2e2c;
      --text:     #e8e6de;
      --text2:    #888880;
      --accent:   #e07840;
      --accent2:  #5b9bd5;
      --green:    #3da86b;
      --red:      #e05a5a;
      --shadow:   0 2px 12px rgba(0,0,0,0.4);
      --shadow-lg:0 8px 32px rgba(0,0,0,0.6);
    }

    body { font-family:'DM Sans',sans-serif; background:var(--bg); color:var(--text); transition:background .3s,color .3s; }

    .fd-root { min-height:100vh; display:flex; flex-direction:column; }

    /* NAVBAR */
    .fd-nav { background:var(--surface); border-bottom:1px solid var(--border); padding:0 24px; height:62px;
      display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; z-index:100;
      box-shadow:var(--shadow); }
    .fd-nav-brand { font-family:'DM Serif Display',serif; font-size:22px; color:var(--accent); letter-spacing:-.5px; display:flex; align-items:center; gap:8px; }
    .fd-nav-brand svg { width:22px; height:22px; }
    .fd-nav-right { display:flex; align-items:center; gap:12px; }
    .fd-role-badge { font-size:11px; font-weight:600; letter-spacing:.08em; text-transform:uppercase;
      padding:4px 10px; border-radius:99px; background:var(--accent); color:#fff; }
    .fd-role-badge.viewer { background:var(--accent2); }

    /* LAYOUT */
    .fd-layout { display:flex; flex:1; overflow:hidden; }
    .fd-sidebar { width:220px; min-width:220px; background:var(--surface); border-right:1px solid var(--border);
      padding:20px 12px; display:flex; flex-direction:column; gap:4px; }
    .fd-sidebar-item { display:flex; align-items:center; gap:10px; padding:10px 14px; border-radius:10px;
      cursor:pointer; font-size:14px; font-weight:500; color:var(--text2); transition:all .15s; border:none;
      background:transparent; width:100%; text-align:left; }
    .fd-sidebar-item svg { width:18px; height:18px; flex-shrink:0; }
    .fd-sidebar-item:hover { background:var(--surface2); color:var(--text); }
    .fd-sidebar-item.active { background:var(--accent); color:#fff; }
    .fd-main { flex:1; overflow-y:auto; padding:28px 28px 48px; }

    /* CARDS */
    .fd-card { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius);
      padding:22px; box-shadow:var(--shadow); }
    .fd-card-title { font-size:13px; font-weight:600; letter-spacing:.06em; text-transform:uppercase;
      color:var(--text2); margin-bottom:16px; }
    .fd-summary-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:16px; margin-bottom:24px; }
    .fd-summary-card { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius);
      padding:20px 22px; box-shadow:var(--shadow); position:relative; overflow:hidden; }
    .fd-summary-card::before { content:''; position:absolute; top:0; left:0; right:0; height:3px; background:var(--accent); }
    .fd-summary-card.income::before { background:var(--green); }
    .fd-summary-card.expenses::before { background:var(--red); }
    .fd-summary-card .sc-label { font-size:12px; font-weight:600; letter-spacing:.07em; text-transform:uppercase; color:var(--text2); }
    .fd-summary-card .sc-value { font-family:'DM Serif Display',serif; font-size:28px; margin-top:4px; }
    .fd-summary-card .sc-icon { position:absolute; top:18px; right:18px; width:32px; height:32px; color:var(--text2); opacity:.3; }

    /* CHARTS ROW */
    .fd-charts-row { display:grid; grid-template-columns:1fr 360px; gap:16px; margin-bottom:24px; }

    /* TRANSACTIONS */
    .fd-toolbar { display:flex; align-items:center; gap:10px; margin-bottom:16px; flex-wrap:wrap; }
    .fd-input { background:var(--surface2); border:1px solid var(--border); border-radius:8px; padding:8px 12px;
      font-size:13px; color:var(--text); font-family:'DM Sans',sans-serif; outline:none; }
    .fd-input:focus { border-color:var(--accent); }
    .fd-select { background:var(--surface2); border:1px solid var(--border); border-radius:8px; padding:8px 12px;
      font-size:13px; color:var(--text); font-family:'DM Sans',sans-serif; cursor:pointer; outline:none; }
    .fd-btn { display:inline-flex; align-items:center; gap:6px; padding:8px 14px; border-radius:8px;
      font-size:13px; font-weight:600; cursor:pointer; border:1px solid var(--border); background:var(--surface2);
      color:var(--text); font-family:'DM Sans',sans-serif; transition:all .15s; }
    .fd-btn:hover { background:var(--surface); box-shadow:var(--shadow); }
    .fd-btn svg { width:14px; height:14px; }
    .fd-btn.primary { background:var(--accent); color:#fff; border-color:var(--accent); }
    .fd-btn.primary:hover { opacity:.88; }
    .fd-btn.danger { color:var(--red); }
    .fd-table-wrap { overflow-x:auto; }
    .fd-table { width:100%; border-collapse:collapse; font-size:13.5px; }
    .fd-table th { text-align:left; padding:10px 14px; font-size:11px; font-weight:700; letter-spacing:.07em;
      text-transform:uppercase; color:var(--text2); border-bottom:2px solid var(--border); cursor:pointer; user-select:none; white-space:nowrap; }
    .fd-table th:hover { color:var(--text); }
    .fd-table td { padding:11px 14px; border-bottom:1px solid var(--border); }
    .fd-table tr:last-child td { border-bottom:none; }
    .fd-table tr:hover td { background:var(--surface2); }
    .fd-badge { display:inline-block; padding:3px 9px; border-radius:99px; font-size:11px; font-weight:600; }
    .fd-badge.income { background:rgba(45,122,80,.12); color:var(--green); }
    .fd-badge.expense { background:rgba(192,57,43,.12); color:var(--red); }
    .fd-amount.income { color:var(--green); font-weight:700; }
    .fd-amount.expense { color:var(--red); font-weight:700; }

    /* MODAL */
    .fd-modal-backdrop { position:fixed; inset:0; background:rgba(0,0,0,.45); z-index:200;
      display:flex; align-items:center; justify-content:center; animation:fadeIn .15s; }
    .fd-modal { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius);
      padding:28px; width:420px; max-width:calc(100vw - 32px); box-shadow:var(--shadow-lg);
      animation:slideUp .2s; }
    .fd-modal h3 { font-family:'DM Serif Display',serif; font-size:20px; margin-bottom:20px; }
    .fd-form-row { display:flex; flex-direction:column; gap:6px; margin-bottom:14px; }
    .fd-form-row label { font-size:12px; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color:var(--text2); }
    .fd-modal-actions { display:flex; gap:10px; justify-content:flex-end; margin-top:20px; }

    /* INSIGHTS */
    .fd-insights-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:16px; }
    .fd-insight-card { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius);
      padding:20px; box-shadow:var(--shadow); }
    .fd-insight-card .ic-label { font-size:11px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--text2); margin-bottom:8px; }
    .fd-insight-card .ic-value { font-family:'DM Serif Display',serif; font-size:22px; color:var(--accent); }
    .fd-insight-card .ic-sub { font-size:13px; color:var(--text2); margin-top:4px; }
    .fd-bar-mini { height:6px; border-radius:99px; background:var(--border); margin-top:10px; overflow:hidden; }
    .fd-bar-mini-fill { height:100%; border-radius:99px; background:var(--accent); transition:width .6s; }

    /* TOGGLE */
    .fd-toggle { width:44px; height:24px; background:var(--border); border-radius:99px; position:relative;
      cursor:pointer; border:none; transition:background .2s; }
    .fd-toggle.on { background:var(--accent); }
    .fd-toggle::after { content:''; width:18px; height:18px; background:#fff; border-radius:50%;
      position:absolute; top:3px; left:3px; transition:transform .2s; }
    .fd-toggle.on::after { transform:translateX(20px); }

    /* EMPTY */
    .fd-empty { text-align:center; padding:48px 20px; color:var(--text2); font-size:14px; }
    .fd-empty svg { width:48px; height:48px; opacity:.3; margin:0 auto 12px; display:block; }

    /* SECTION TITLE */
    .fd-section-title { font-family:'DM Serif Display',serif; font-size:18px; margin-bottom:16px; }

    /* RESPONSIVE */
    @media(max-width:900px) {
      .fd-charts-row { grid-template-columns:1fr; }
      .fd-sidebar { display:none; }
    }
    @media(max-width:600px) {
      .fd-main { padding:16px 12px; }
      .fd-summary-grid { grid-template-columns:1fr 1fr; }
    }

    @keyframes fadeIn { from{opacity:0} to{opacity:1} }
    @keyframes slideUp { from{transform:translateY(20px);opacity:0} to{transform:translateY(0);opacity:1} }
  `;
  document.head.appendChild(style);
};

// ─── APP PROVIDER ─────────────────────────────────────────────────────────────
function AppProvider({ children }) {
  const [dark, setDark] = useState(false);
  const [role, setRole] = useState("admin"); // admin | viewer
  const [transactions, setTransactions] = useState(RAW_TRANSACTIONS);
  const [activeTab, setActiveTab] = useState("dashboard");

  useEffect(() => {
    injectStyles();
    document.documentElement.setAttribute("data-dark", dark);
  }, [dark]);

  const addTransaction = useCallback((tx) => {
    setTransactions(prev => [{ ...tx, id: Date.now() }, ...prev]);
  }, []);
  const deleteTransaction = useCallback((id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, []);
  const updateTransaction = useCallback((updated) => {
    setTransactions(prev => prev.map(t => t.id === updated.id ? updated : t));
  }, []);

  return (
    <AppContext.Provider value={{ dark, setDark, role, setRole, transactions, addTransaction, deleteTransaction, updateTransaction, activeTab, setActiveTab }}>
      {children}
    </AppContext.Provider>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function Navbar() {
  const { dark, setDark, role, setRole } = useApp();
  return (
    <nav className="fd-nav">
      <div className="fd-nav-brand">
        <span style={{width:24,height:24}}>{Icon.wallet}</span>
        FinLens
      </div>
      <div className="fd-nav-right">
        <select
          className="fd-select"
          value={role}
          onChange={e => setRole(e.target.value)}
          style={{ fontSize:12 }}
        >
          <option value="admin">👑 Admin</option>
          <option value="viewer">👁 Viewer</option>
        </select>
        <span className={`fd-role-badge ${role === "viewer" ? "viewer" : ""}`}>{role}</span>
        <button
          className={`fd-toggle ${dark ? "on" : ""}`}
          onClick={() => setDark(d => !d)}
          title="Toggle dark mode"
          aria-label="Toggle dark mode"
        />
        <span style={{ width:16, height:16, color:"var(--text2)" }}>
          {dark ? Icon.moon : Icon.sun}
        </span>
      </div>
    </nav>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar() {
  const { activeTab, setActiveTab } = useApp();
  const tabs = [
    { id:"dashboard",    label:"Dashboard",    icon:Icon.chart },
    { id:"transactions", label:"Transactions", icon:Icon.list  },
    { id:"insights",     label:"Insights",     icon:Icon.bulb  },
  ];
  return (
    <aside className="fd-sidebar">
      {tabs.map(t => (
        <button
          key={t.id}
          className={`fd-sidebar-item ${activeTab === t.id ? "active" : ""}`}
          onClick={() => setActiveTab(t.id)}
        >
          <span style={{ width:18, height:18 }}>{t.icon}</span>
          {t.label}
        </button>
      ))}
    </aside>
  );
}

// ─── SUMMARY CARDS ────────────────────────────────────────────────────────────
function SummaryCards({ transactions }) {
  const totalIncome   = transactions.filter(t => t.type==="income").reduce((a,t)=>a+t.amount,0);
  const totalExpenses = transactions.filter(t => t.type==="expense").reduce((a,t)=>a+t.amount,0);
  const balance       = totalIncome - totalExpenses;

  return (
    <div className="fd-summary-grid">
      {[
        { label:"Total Balance", value:balance,       cls:"",        icon:Icon.wallet   },
        { label:"Total Income",  value:totalIncome,   cls:"income",  icon:Icon.arrow_up },
        { label:"Total Expenses",value:totalExpenses, cls:"expenses",icon:Icon.arrow_dn },
      ].map(c => (
        <div key={c.label} className={`fd-summary-card ${c.cls}`}>
          <div className="sc-label">{c.label}</div>
          <div className="sc-value" style={{ color: c.cls==="income"?"var(--green)":c.cls==="expenses"?"var(--red)":"var(--text)" }}>
            {fmt(c.value)}
          </div>
          <div className="sc-icon">{c.icon}</div>
        </div>
      ))}
    </div>
  );
}

// ─── BALANCE TREND CHART ──────────────────────────────────────────────────────
function BalanceTrendChart({ transactions }) {
  const data = useMemo(() => {
    const byMonth = {};
    transactions.forEach(t => {
      const k = getMonthLabel(t.date);
      if (!byMonth[k]) byMonth[k] = { month:k, income:0, expenses:0 };
      if (t.type==="income") byMonth[k].income += t.amount;
      else byMonth[k].expenses += t.amount;
    });
    let balance = 0;
    return Object.values(byMonth).map(m => {
      balance += m.income - m.expenses;
      return { ...m, balance };
    });
  }, [transactions]);

  return (
    <div className="fd-card">
      <div className="fd-card-title">Balance Trend</div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top:4, right:16, left:0, bottom:0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="month" tick={{ fontSize:11, fill:"var(--text2)" }} />
          <YAxis tick={{ fontSize:11, fill:"var(--text2)" }} tickFormatter={v=>`$${v/1000}k`} width={48} />
          <Tooltip formatter={(v,n)=>[fmtFull(v),n.charAt(0).toUpperCase()+n.slice(1)]}
                   contentStyle={{ background:"var(--surface)", border:"1px solid var(--border)", borderRadius:8, fontSize:12 }} />
          <Legend wrapperStyle={{ fontSize:12 }} />
          <Line type="monotone" dataKey="income" stroke="var(--green)" strokeWidth={2.5} dot={{ r:4 }} name="Income" />
          <Line type="monotone" dataKey="expenses" stroke="var(--red)" strokeWidth={2.5} dot={{ r:4 }} name="Expenses" />
          <Line type="monotone" dataKey="balance" stroke="var(--accent)" strokeWidth={2.5} dot={{ r:4 }} strokeDasharray="4 2" name="Balance" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── SPENDING BREAKDOWN CHART ─────────────────────────────────────────────────
function SpendingChart({ transactions }) {
  const data = useMemo(() => {
    const byCat = {};
    transactions.filter(t=>t.type==="expense").forEach(t => {
      byCat[t.category] = (byCat[t.category]||0) + t.amount;
    });
    return Object.entries(byCat).map(([name,value]) => ({ name, value })).sort((a,b)=>b.value-a.value);
  }, [transactions]);

  return (
    <div className="fd-card">
      <div className="fd-card-title">Spending Breakdown</div>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
               dataKey="value" nameKey="name" paddingAngle={2}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip formatter={(v)=>[fmtFull(v),"Amount"]}
                   contentStyle={{ background:"var(--surface)", border:"1px solid var(--border)", borderRadius:8, fontSize:12 }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize:11 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── MONTHLY BAR CHART ────────────────────────────────────────────────────────
function MonthlyBarChart({ transactions }) {
  const data = useMemo(() => {
    const byMonth = {};
    transactions.forEach(t => {
      const k = getMonthLabel(t.date);
      if (!byMonth[k]) byMonth[k] = { month:k, income:0, expenses:0 };
      if (t.type==="income") byMonth[k].income += t.amount;
      else byMonth[k].expenses += t.amount;
    });
    return Object.values(byMonth);
  }, [transactions]);

  return (
    <div className="fd-card" style={{ marginBottom:24 }}>
      <div className="fd-card-title">Monthly Income vs Expenses</div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top:4, right:16, left:0, bottom:0 }} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="month" tick={{ fontSize:11, fill:"var(--text2)" }} />
          <YAxis tick={{ fontSize:11, fill:"var(--text2)" }} tickFormatter={v=>`$${v/1000}k`} width={48} />
          <Tooltip formatter={(v,n)=>[fmtFull(v),n.charAt(0).toUpperCase()+n.slice(1)]}
                   contentStyle={{ background:"var(--surface)", border:"1px solid var(--border)", borderRadius:8, fontSize:12 }} />
          <Legend wrapperStyle={{ fontSize:12 }} />
          <Bar dataKey="income" fill="var(--green)" name="Income" radius={[4,4,0,0]} />
          <Bar dataKey="expenses" fill="var(--red)" name="Expenses" radius={[4,4,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── ADD / EDIT MODAL ─────────────────────────────────────────────────────────
function TransactionModal({ existing, onClose, onSave }) {
  const [form, setForm] = useState(existing || {
    date: new Date().toISOString().slice(0,10),
    description: "",
    category: "Food",
    type: "expense",
    amount: "",
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => {
    if (!form.description.trim() || !form.amount || isNaN(+form.amount) || +form.amount <= 0) {
      alert("Please fill all fields with valid values."); return;
    }
    onSave({ ...form, amount: parseFloat(form.amount) });
    onClose();
  };

  return (
    <div className="fd-modal-backdrop" onClick={e => { if (e.target===e.currentTarget) onClose(); }}>
      <div className="fd-modal">
        <h3>{existing ? "Edit Transaction" : "Add Transaction"}</h3>
        <div className="fd-form-row">
          <label>Date</label>
          <input className="fd-input" type="date" value={form.date} onChange={e=>set("date",e.target.value)} />
        </div>
        <div className="fd-form-row">
          <label>Description</label>
          <input className="fd-input" type="text" value={form.description} placeholder="e.g. Grocery Store"
                 onChange={e=>set("description",e.target.value)} />
        </div>
        <div className="fd-form-row">
          <label>Category</label>
          <select className="fd-select fd-input" value={form.category} onChange={e=>set("category",e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="fd-form-row">
          <label>Type</label>
          <select className="fd-select fd-input" value={form.type} onChange={e=>set("type",e.target.value)}>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
        <div className="fd-form-row">
          <label>Amount ($)</label>
          <input className="fd-input" type="number" min="0" step="0.01" value={form.amount}
                 onChange={e=>set("amount",e.target.value)} placeholder="0.00" />
        </div>
        <div className="fd-modal-actions">
          <button className="fd-btn" onClick={onClose}>Cancel</button>
          <button className="fd-btn primary" onClick={handleSave}>
            {existing ? "Save Changes" : "Add Transaction"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── TRANSACTIONS TAB ─────────────────────────────────────────────────────────
function TransactionsTab() {
  const { transactions, role, addTransaction, deleteTransaction, updateTransaction } = useApp();
  const [search, setSearch]       = useState("");
  const [filterType, setFilterType]     = useState("all");
  const [filterCat, setFilterCat]       = useState("all");
  const [filterMonth, setFilterMonth]   = useState("all");
  const [sortKey, setSortKey]           = useState("date");
  const [sortDir, setSortDir]           = useState("desc");
  const [showModal, setShowModal]       = useState(false);
  const [editTx, setEditTx]             = useState(null);

  const months = useMemo(() => {
    const s = new Set(transactions.map(t => getMonthLabel(t.date)));
    return [...s];
  }, [transactions]);

  const filtered = useMemo(() => {
    let list = transactions.filter(t => {
      if (filterType !== "all" && t.type !== filterType) return false;
      if (filterCat !== "all" && t.category !== filterCat) return false;
      if (filterMonth !== "all" && getMonthLabel(t.date) !== filterMonth) return false;
      if (search && ![t.description,t.category].some(v=>v.toLowerCase().includes(search.toLowerCase()))) return false;
      return true;
    });
    list = [...list].sort((a,b) => {
      let va=a[sortKey], vb=b[sortKey];
      if (sortKey==="amount") { va=+va; vb=+vb; }
      if (va < vb) return sortDir==="asc" ? -1 : 1;
      if (va > vb) return sortDir==="asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [transactions, search, filterType, filterCat, filterMonth, sortKey, sortDir]);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d==="asc"?"desc":"asc");
    else { setSortKey(key); setSortDir("asc"); }
  };
  const sortArrow = (key) => sortKey===key ? (sortDir==="asc"?" ↑":" ↓") : "";

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16, flexWrap:"wrap", gap:10 }}>
        <div className="fd-section-title">Transactions</div>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          <button className="fd-btn" onClick={()=>exportCSV(filtered)}>
            <span style={{width:14,height:14}}>{Icon.download}</span> CSV
          </button>
          <button className="fd-btn" onClick={()=>exportJSON(filtered)}>
            <span style={{width:14,height:14}}>{Icon.download}</span> JSON
          </button>
          {role === "admin" && (
            <button className="fd-btn primary" onClick={()=>{ setEditTx(null); setShowModal(true); }}>
              <span style={{width:14,height:14}}>{Icon.plus}</span> Add
            </button>
          )}
        </div>
      </div>

      <div className="fd-toolbar">
        <div style={{ position:"relative", flex:1, minWidth:180 }}>
          <span style={{ position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",width:14,height:14,color:"var(--text2)" }}>{Icon.search}</span>
          <input className="fd-input" style={{ paddingLeft:30, width:"100%" }} placeholder="Search description or category…"
                 value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <select className="fd-select" value={filterType} onChange={e=>setFilterType(e.target.value)}>
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select className="fd-select" value={filterCat} onChange={e=>setFilterCat(e.target.value)}>
          <option value="all">All Categories</option>
          {CATEGORIES.map(c=><option key={c}>{c}</option>)}
        </select>
        <select className="fd-select" value={filterMonth} onChange={e=>setFilterMonth(e.target.value)}>
          <option value="all">All Months</option>
          {months.map(m=><option key={m}>{m}</option>)}
        </select>
      </div>

      <div className="fd-card" style={{ padding:0, overflow:"hidden" }}>
        <div className="fd-table-wrap">
          {filtered.length === 0 ? (
            <div className="fd-empty">
              <div>{Icon.list}</div>
              No transactions match your filters.
            </div>
          ) : (
            <table className="fd-table">
              <thead>
                <tr>
                  <th onClick={()=>toggleSort("date")}>Date{sortArrow("date")}</th>
                  <th>Description</th>
                  <th onClick={()=>toggleSort("category")}>Category{sortArrow("category")}</th>
                  <th onClick={()=>toggleSort("type")}>Type{sortArrow("type")}</th>
                  <th onClick={()=>toggleSort("amount")} style={{textAlign:"right"}}>Amount{sortArrow("amount")}</th>
                  {role==="admin" && <th style={{ width:80 }}></th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t.id}>
                    <td style={{ color:"var(--text2)", whiteSpace:"nowrap" }}>{t.date}</td>
                    <td>{t.description}</td>
                    <td>
                      <span style={{
                        display:"inline-block", padding:"2px 8px", borderRadius:99, fontSize:11, fontWeight:600,
                        background: COLORS[CATEGORIES.indexOf(t.category)%COLORS.length]+"22",
                        color: COLORS[CATEGORIES.indexOf(t.category)%COLORS.length]
                      }}>{t.category}</span>
                    </td>
                    <td><span className={`fd-badge ${t.type}`}>{t.type}</span></td>
                    <td style={{ textAlign:"right" }}>
                      <span className={`fd-amount ${t.type}`}>{t.type==="income"?"+":"-"}{fmtFull(t.amount)}</span>
                    </td>
                    {role==="admin" && (
                      <td>
                        <div style={{ display:"flex", gap:4 }}>
                          <button className="fd-btn" style={{ padding:"4px 8px" }}
                            onClick={()=>{ setEditTx(t); setShowModal(true); }}>
                            <span style={{width:13,height:13}}>{Icon.edit}</span>
                          </button>
                          <button className="fd-btn danger" style={{ padding:"4px 8px" }}
                            onClick={()=>deleteTransaction(t.id)}>
                            <span style={{width:13,height:13}}>{Icon.trash}</span>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <TransactionModal
          existing={editTx}
          onClose={()=>{ setShowModal(false); setEditTx(null); }}
          onSave={editTx ? updateTransaction : addTransaction}
        />
      )}
    </div>
  );
}

// ─── INSIGHTS TAB ─────────────────────────────────────────────────────────────
function InsightsTab() {
  const { transactions } = useApp();

  const expenses = transactions.filter(t => t.type==="expense");
  const income   = transactions.filter(t => t.type==="income");
  const totalExp = expenses.reduce((a,t)=>a+t.amount,0);
  const totalInc = income.reduce((a,t)=>a+t.amount,0);

  // Highest spending category
  const byCat = {};
  expenses.forEach(t => { byCat[t.category]=(byCat[t.category]||0)+t.amount; });
  const catEntries = Object.entries(byCat).sort((a,b)=>b[1]-a[1]);
  const topCat = catEntries[0] || ["—", 0];

  // Monthly savings
  const byMonth = {};
  transactions.forEach(t => {
    const k = getMonthLabel(t.date);
    if (!byMonth[k]) byMonth[k]={income:0,expense:0};
    byMonth[k][t.type] += t.amount;
  });
  const monthlyData = Object.entries(byMonth).map(([m,v])=>({ m, savings:v.income-v.expense, income:v.income, expense:v.expense }));
  const bestMonth = [...monthlyData].sort((a,b)=>b.savings-a.savings)[0];
  const worstMonth = [...monthlyData].sort((a,b)=>a.savings-b.savings)[0];
  const savingsRate = totalInc > 0 ? ((totalInc-totalExp)/totalInc*100).toFixed(1) : "0";

  return (
    <div>
      <div className="fd-section-title" style={{ marginBottom:20 }}>Financial Insights</div>
      <div className="fd-insights-grid">
        {/* Top spending */}
        <div className="fd-insight-card">
          <div className="ic-label">🏆 Highest Spending Category</div>
          <div className="ic-value">{topCat[0]}</div>
          <div className="ic-sub">{fmtFull(topCat[1])} spent ({totalExp>0?(topCat[1]/totalExp*100).toFixed(1):0}% of total)</div>
          <div className="fd-bar-mini"><div className="fd-bar-mini-fill" style={{ width:`${totalExp>0?(topCat[1]/totalExp*100):0}%` }} /></div>
        </div>

        {/* Savings rate */}
        <div className="fd-insight-card">
          <div className="ic-label">💰 Savings Rate</div>
          <div className="ic-value">{savingsRate}%</div>
          <div className="ic-sub">{fmtFull(totalInc-totalExp)} saved out of {fmtFull(totalInc)} earned</div>
          <div className="fd-bar-mini"><div className="fd-bar-mini-fill" style={{ width:`${Math.max(0,Math.min(100,savingsRate))}%`, background:"var(--green)" }} /></div>
        </div>

        {/* Best month */}
        <div className="fd-insight-card">
          <div className="ic-label">📈 Best Savings Month</div>
          <div className="ic-value">{bestMonth?.m}</div>
          <div className="ic-sub">Saved {fmtFull(bestMonth?.savings || 0)} this month</div>
        </div>

        {/* Worst month */}
        <div className="fd-insight-card">
          <div className="ic-label">📉 Toughest Month</div>
          <div className="ic-value">{worstMonth?.m}</div>
          <div className="ic-sub">Net {fmtFull(worstMonth?.savings || 0)}</div>
        </div>

        {/* Expense ratio */}
        <div className="fd-insight-card">
          <div className="ic-label">⚖️ Expense Ratio</div>
          <div className="ic-value">{totalInc>0?(totalExp/totalInc*100).toFixed(1):0}%</div>
          <div className="ic-sub">of income goes to expenses — {totalExp/totalInc < .7 ? "healthy!" : "keep an eye on spending."}</div>
          <div className="fd-bar-mini"><div className="fd-bar-mini-fill" style={{ width:`${totalInc>0?Math.min(100,totalExp/totalInc*100):0}%`, background:"var(--red)" }} /></div>
        </div>

        {/* Avg monthly expense */}
        <div className="fd-insight-card">
          <div className="ic-label">📊 Avg Monthly Expense</div>
          <div className="ic-value">{fmtFull(monthlyData.length>0?monthlyData.reduce((a,m)=>a+m.expense,0)/monthlyData.length:0)}</div>
          <div className="ic-sub">Across {monthlyData.length} months recorded</div>
        </div>
      </div>

      {/* Category breakdown list */}
      <div className="fd-card" style={{ marginTop:24 }}>
        <div className="fd-card-title">All Categories Breakdown</div>
        {catEntries.map(([cat, amt], i) => (
          <div key={cat} style={{ display:"flex", alignItems:"center", gap:12, marginBottom:12 }}>
            <span style={{
              display:"inline-block", width:10, height:10, borderRadius:"50%",
              background:COLORS[CATEGORIES.indexOf(cat)%COLORS.length], flexShrink:0
            }}/>
            <span style={{ flex:1, fontSize:13, fontWeight:500 }}>{cat}</span>
            <div style={{ flex:2, background:"var(--border)", borderRadius:99, height:6, overflow:"hidden" }}>
              <div style={{ width:`${(amt/topCat[1]*100).toFixed(1)}%`, height:"100%",
                background:COLORS[CATEGORIES.indexOf(cat)%COLORS.length], borderRadius:99, transition:"width .5s" }} />
            </div>
            <span style={{ fontSize:13, fontWeight:700, width:80, textAlign:"right" }}>{fmtFull(amt)}</span>
            <span style={{ fontSize:11, color:"var(--text2)", width:42, textAlign:"right" }}>
              {(amt/totalExp*100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── DASHBOARD TAB ────────────────────────────────────────────────────────────
function DashboardTab() {
  const { transactions } = useApp();
  return (
    <div>
      <div className="fd-section-title" style={{ marginBottom:20 }}>Overview</div>
      <SummaryCards transactions={transactions} />
      <div className="fd-charts-row">
        <BalanceTrendChart transactions={transactions} />
        <SpendingChart transactions={transactions} />
      </div>
      <MonthlyBarChart transactions={transactions} />
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
function AppInner() {
  const { activeTab, role } = useApp();
  return (
    <div className="fd-root">
      <Navbar />
      <div className="fd-layout">
        <Sidebar />
        <main className="fd-main">
          {role === "viewer" && (
            <div style={{
              background:"var(--accent2)", color:"#fff", borderRadius:10, padding:"10px 16px",
              fontSize:13, marginBottom:20, opacity:.85
            }}>
              👁 Viewer mode — read-only access. Switch to Admin to add or edit transactions.
            </div>
          )}
          {activeTab === "dashboard"    && <DashboardTab />}
          {activeTab === "transactions" && <TransactionsTab />}
          {activeTab === "insights"     && <InsightsTab />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
