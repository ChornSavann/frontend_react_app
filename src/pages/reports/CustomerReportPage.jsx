// src/pages/reports/CustomerReportPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import Layout from "../../components/Layout";
import CustomerReportInvoiceModal from "../../components/CustomerReportInvoiceModal";
import { CustomerReports } from "../../services/reportService";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";
import {
  Search,
  Users,
  DollarSign,
  TrendingUp,
  RefreshCw,
  Printer,
  Eye,
  X,
  Phone,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  PieChart,
} from "lucide-react";

const PAGE_SIZE = 10;
const DONUT_COLORS = ["#1f8a7d", "#e08e1b", "#2f7cf6", "#9fb5b0"];

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.cr {
  --ink:#0f3733; --text:#26514b; --muted:#5b7873;
  --teal:#1f8a7d; --teal-d:#176f65; --mint:#e4f3ee;
  --line:#e1ece8; --line-2:#cfe0db;
  --surface:#ffffff; --surface-2:#f3f9f7; --head-bg:#f3f9f7; --pager-bg:#f7fbf9; --row-hover:#f4f9f7;
  --track:#e8f0ed; --axis:#7a9692; --grid:#e5efec;
  --shadow: 0 10px 24px -20px rgba(14,90,81,.48);
  --shadow-lg: 0 18px 34px -20px rgba(14,90,81,.58);
  --ease: cubic-bezier(.22, 1, .36, 1);
  --spring: cubic-bezier(.34, 1.35, .64, 1);
  position: relative;
  min-height: calc(100vh - 72px);
  text-align: left;
  color: var(--ink);
  color-scheme: light;
  line-height: 1.6;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  background: radial-gradient(760px 380px at 92% -6%, rgba(127,209,194,.24), transparent 70%), #f4f9f7;
}

:is([data-theme="dark"], .dark, [data-theme="dark"] .cr, .dark .cr) {
  --ink:#ecf5f3; --text:#c7dcd7; --muted:#8ea8a3;
  --teal:#2aa595; --teal-d:#5ed0c0; --mint:#163632;
  --line:#203d39; --line-2:#2a4944;
  --surface:#10211f; --surface-2:#17302d; --head-bg:#152c29; --pager-bg:#122523; --row-hover:#17302d;
  --track:#1f3834; --axis:#84a39e; --grid:#1e3632;
  --shadow: 0 12px 26px -22px rgba(0,0,0,.72);
  --shadow-lg: 0 18px 34px -22px rgba(0,0,0,.82);
  color-scheme: dark;
  background: radial-gradient(760px 380px at 92% -6%, rgba(31,138,125,.16), transparent 70%), #0a1615;
}

.cr *, .cr *::before, .cr *::after { box-sizing: border-box; }
.cr-body { padding: 24px 28px 44px; max-width: 1600px; width: 100%; margin: 0 auto; }

.cr-in { animation: cr-rise .5s var(--ease) both; animation-delay: calc(var(--d, 0) * 65ms); }
@keyframes cr-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }

/* Header */
.cr-head { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 20px; }
.cr-head-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.cr-titlewrap { display: flex; align-items: center; gap: 13px; }
.cr-titleico {
  width: 48px; height: 48px; border-radius: 15px; flex-shrink: 0;
  display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65);
  box-shadow: 0 11px 20px -10px rgba(23,111,101,.62), inset 0 1px 0 rgba(255,255,255,.35);
}
.cr .cr-title { margin: 0; font-size: 22px; line-height: 1.35; font-weight: 800; letter-spacing: -.01em; color: var(--ink); }
.cr .cr-title small { font-weight: 600; font-size: 13px; color: var(--muted); margin-left: 8px; }
.cr .cr-sub { margin: 2px 0 0; color: var(--muted); font-size: 12.5px; }

.cr-year-select {
  height: 40px; padding: 0 13px; border-radius: 12px;
  border: 1.35px solid var(--line-2); background: var(--surface); color: var(--text);
  font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer; outline: none;
  box-shadow: var(--shadow); transition: border-color .18s, color .18s;
}
.cr-year-select:hover, .cr-year-select:focus-visible { border-color: var(--teal); color: var(--teal-d); }

.cr-btn {
  all: unset; box-sizing: border-box; cursor: pointer;
  display: inline-flex; align-items: center; gap: 7px; height: 40px; padding: 0 15px;
  border-radius: 12px; font-family: inherit; font-weight: 700; font-size: 13px;
  transition: transform .2s var(--spring), background .18s, border-color .18s, color .18s;
}
.cr-btn:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.cr-btn.ghost {
  color: var(--text); background: var(--surface);
  border: 1.35px solid var(--line-2); box-shadow: var(--shadow);
}
.cr-btn.ghost:hover { background: var(--mint); border-color: var(--teal); color: var(--teal-d); transform: translateY(-1.5px); }
.cr-btn:disabled { opacity: .55; cursor: not-allowed; }
.cr-spin { animation: cr-spin .8s linear infinite; }
@keyframes cr-spin { to { transform: rotate(360deg); } }

/* Stat cards */
.cr-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-bottom: 18px; }
.cr-stat {
  display: flex; align-items: center; gap: 14px; padding: 17px 18px;
  background: var(--surface); border: 1px solid var(--line); border-radius: 18px;
  box-shadow: var(--shadow); transition: transform .22s var(--spring), box-shadow .22s, border-color .2s;
}
.cr-stat:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); border-color: var(--line-2); }
.cr-stat.hero {
  border-color: transparent; color: #fff;
  background:
    radial-gradient(220px 110px at 100% 0%, rgba(255,255,255,.22), transparent 65%),
    linear-gradient(150deg, #19917f 0%, #0e5a51 60%, #0b463f 100%);
  box-shadow: 0 16px 28px -16px rgba(11,70,63,.68);
}
.cr-stat.hero .cr-statlabel, .cr-stat.hero .cr-statnum small { color: rgba(255,255,255,.82); }
.cr-stat.hero .cr-statnum { color: #fff; }
.cr-statico { width: 46px; height: 46px; border-radius: 14px; flex-shrink: 0; display: grid; place-items: center; }
.cr-statico.t1 { background: #dff1ea; color: #176f65; }
.cr-statico.t2 { background: rgba(255,255,255,.18); color: #fff; }
.cr-statico.t3 { background: #e0f0f7; color: #0f6d8f; }
:is([data-theme="dark"], .dark) .cr-statico.t1 { background: rgba(42,165,149,.18); color: #5ed0c0; }
:is([data-theme="dark"], .dark) .cr-statico.t3 { background: rgba(56,189,248,.16); color: #7dd3fc; }
.cr-statlabel { font-size: 12px; color: var(--muted); font-weight: 600; }
.cr-statnum { font-size: 22px; line-height: 1.25; font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; margin-top: 2px; }
.cr-statnum small { font-size: 12.5px; font-weight: 600; color: var(--muted); margin-left: 4px; }

/* Charts */
.cr-charts { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr); gap: 14px; margin-bottom: 18px; }
.cr-chart-card {
  background: var(--surface); border: 1px solid var(--line); border-radius: 20px;
  padding: 18px 20px; display: flex; flex-direction: column; gap: 14px; min-width: 0;
  box-shadow: var(--shadow); transition: box-shadow .22s var(--ease), border-color .22s;
}
.cr-chart-card:hover { box-shadow: var(--shadow-lg); border-color: var(--line-2); }
.cr-chead { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding-bottom: 10px; border-bottom: 1px solid var(--line); }
.cr-ctitle { display: inline-flex; align-items: center; gap: 9px; font-size: 14.5px; font-weight: 700; color: var(--ink); margin: 0; }
.cr-ctitle > span { width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.cr-select {
  height: 34px; padding: 0 11px; border-radius: 10px;
  border: 1.35px solid var(--line-2); background: var(--surface-2); color: var(--ink);
  font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; outline: none;
}
.cr-select:focus { border-color: var(--teal); }

.cr-bar-svg { display: block; width: 100%; height: auto; overflow: visible; }
.cr-gridline { stroke: var(--grid); }
.cr-axis { font-size: 10.5px; fill: var(--axis); font-family: inherit; font-variant-numeric: tabular-nums; }
.cr-bar-val { font-size: 10.5px; font-weight: 800; fill: var(--ink); font-family: inherit; font-variant-numeric: tabular-nums; transition: fill .18s ease; }
.cr-bar-rect { transform-box: fill-box; transform-origin: bottom; animation: cr-grow .68s var(--spring) backwards; transition: filter .2s var(--ease), opacity .18s ease; }
.cr-bar-zero { fill: var(--line-2); }
@keyframes cr-grow { from { transform: scaleY(0); opacity: .45; } to { transform: scaleY(1); opacity: 1; } }

/* Donut */
.cr-donut-box { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; flex: 1; }
.cr-donut-wrap { position: relative; width: 168px; height: 168px; flex-shrink: 0; }
.cr-donut-svg { display: block; width: 100%; height: 100%; overflow: visible; animation: cr-pie-in .75s var(--ease) both; }
@keyframes cr-pie-in { from { opacity: 0; transform: scale(.9) rotate(-120deg); } to { opacity: 1; transform: none; } }
.cr-pie-empty { fill: var(--track); }
.cr-pie-hole { fill: var(--surface); stroke: var(--line); stroke-width: 1.4; }
.cr-pie-slice-g { cursor: pointer; transform-origin: 80px 80px; transition: transform .24s var(--spring), opacity .2s ease; }
.cr-pie-slice-g:hover { transform: scale(1.04); }
.cr-pie-slice { stroke: var(--surface); stroke-width: 2.2; stroke-linejoin: round; }
.cr-pie-pct { fill: #ffffff; font-size: 11px; font-weight: 800; font-variant-numeric: tabular-nums; pointer-events: none; text-shadow: 0 1px 2px rgba(0,0,0,.4); }
.cr-donut-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 34px; pointer-events: none; }
.cr-donut-center b { font-size: 22px; font-weight: 800; line-height: 1.15; color: var(--ink); font-variant-numeric: tabular-nums; }
.cr-donut-center span { font-size: 11px; font-weight: 700; color: var(--muted); margin-top: 2px; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cr-donut-center em { font-style: normal; font-size: 10.5px; font-weight: 800; color: var(--teal-d); margin-top: 1px; font-variant-numeric: tabular-nums; }

.cr-dleg { list-style: none; margin: 0; padding: 0; flex: 1; min-width: 180px; display: grid; gap: 6px; font-size: 12.5px; }
.cr-dleg li {
  display: flex; align-items: center; gap: 9px; padding: 7px 10px; border-radius: 10px;
  border: 1px solid transparent; cursor: pointer;
  transition: background-color .18s, border-color .18s, transform .2s var(--spring), opacity .2s;
}
.cr-dleg li:hover, .cr-dleg li.on { background: var(--surface-2); border-color: var(--line); transform: translateX(3px); }
.cr-dleg li.dim { opacity: .45; }
.cr-dleg i { width: 9px; height: 9px; border-radius: 2.5px; flex-shrink: 0; }
.cr-dleg b { margin-left: auto; font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; }
.cr-dleg small { font-size: 11px; font-weight: 600; color: var(--muted); margin-left: 5px; font-variant-numeric: tabular-nums; }

/* Panel & Table */
.cr-panel { background: var(--surface); border: 1px solid var(--line); border-radius: 20px; overflow: hidden; box-shadow: var(--shadow); }
.cr-toolbar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.cr-search { position: relative; flex: 1 1 280px; max-width: 420px; display: flex; align-items: center; }
.cr-search > svg { position: absolute; left: 13px; color: var(--muted); pointer-events: none; }
.cr-search input {
  width: 100%; height: 40px; padding: 0 38px 0 40px; font-size: 13px; font-family: inherit;
  color: var(--ink); background: var(--surface-2); border: 1.35px solid var(--line); border-radius: 12px; outline: none;
  transition: border-color .18s, background .18s;
}
.cr-search input:focus { background: var(--surface); border-color: var(--teal); }
.cr-clear { all: unset; cursor: pointer; position: absolute; right: 7px; width: 26px; height: 26px; display: grid; place-items: center; border-radius: 8px; color: var(--muted); }
.cr-clear:hover { background: var(--mint); color: var(--teal-d); }
.cr-count { margin-left: auto; font-size: 12px; font-weight: 700; padding: 5px 13px; border-radius: 99px; background: var(--mint); color: var(--teal-d); font-variant-numeric: tabular-nums; }

.cr-tablewrap { overflow-x: auto; }
.cr-table { width: 100%; min-width: 820px; table-layout: fixed; border-collapse: collapse; text-align: left; }
.cr-table th { padding: 12px 16px; background: var(--head-bg); color: var(--muted); font-size: 12px; font-weight: 700; white-space: nowrap; border-bottom: 1px solid var(--line); }
.cr-table td { padding: 12px 16px; font-size: 13.5px; border-bottom: 1px solid var(--line); vertical-align: middle; }
.cr-table tbody tr:last-child td { border-bottom: 0; }
.cr-row { animation: cr-fadein .38s var(--ease) both; animation-delay: calc(min(var(--i), 10) * 30ms); transition: background .16s; }
.cr-row:hover { background: var(--row-hover); }
@keyframes cr-fadein { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }

.cr-id { display: inline-block; padding: 2px 10px; border-radius: 99px; background: var(--mint); color: var(--teal-d); font-weight: 700; font-size: 12px; font-variant-numeric: tabular-nums; }
.cr-cust { display: flex; align-items: center; gap: 10px; min-width: 0; }
.cr-cav { width: 35px; height: 35px; border-radius: 11px; flex-shrink: 0; display: grid; place-items: center; font-size: 13px; font-weight: 800; color: #fff; background: linear-gradient(145deg, #2aa595, #176f65); }
.cr-name { all: unset; cursor: pointer; display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 700; font-size: 13.5px; color: var(--ink); }
.cr-name:hover { color: var(--teal-d); text-decoration: underline; text-underline-offset: 3px; }
.cr-phone { display: inline-flex; align-items: center; gap: 6px; color: var(--text); font-size: 13px; white-space: nowrap; }
.cr-phone svg { color: var(--muted); }
.cr-dash { color: var(--muted); }
.cr-orders { display: inline-block; padding: 2px 10px; border-radius: 99px; background: #e0f0f7; color: #0f6d8f; font-weight: 700; font-size: 12px; white-space: nowrap; }
:is([data-theme="dark"], .dark) .cr-orders { background: rgba(56,189,248,.16); color: #7dd3fc; }
.cr-spent { text-align: right; }
.cr-spent b { display: block; font-weight: 800; color: var(--teal-d); font-variant-numeric: tabular-nums; }
.cr-bar { height: 5px; margin: 5px 0 0 auto; width: 100%; max-width: 108px; border-radius: 999px; background: var(--track); overflow: hidden; }
.cr-bar i { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, #1f8a7d, #7ac142); transition: width .55s var(--ease); }

.cr-acts { display: inline-flex; gap: 4px; }
.cr-act { all: unset; cursor: pointer; width: 32px; height: 32px; display: grid; place-items: center; border-radius: 10px; color: var(--muted); transition: background .16s, color .16s, transform .15s; }
.cr-act:hover { background: var(--mint); color: var(--teal-d); transform: translateY(-1px); }

/* Pager */
.cr-pager { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 12px 18px; border-top: 1px solid var(--line); background: var(--pager-bg); }
.cr-pinfo { font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; }
.cr-pinfo b { color: var(--ink); font-weight: 700; }
.cr-pnav { display: flex; align-items: center; gap: 10px; }
.cr-pbtn {
  all: unset; cursor: pointer; width: 35px; height: 35px; display: grid; place-items: center;
  border-radius: 10px; color: var(--ink); background: var(--surface); border: 1.35px solid var(--line-2);
  transition: background .16s, color .16s, border-color .16s, transform .15s var(--spring);
}
.cr-pbtn:hover:not(:disabled) { background: var(--mint); color: var(--teal-d); border-color: var(--teal); transform: translateY(-1px); }
.cr-pbtn:disabled { opacity: .4; cursor: not-allowed; }
.cr-ppage { min-width: 52px; text-align: center; font-size: 13.5px; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }

/* States */
.cr-error { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; padding: 13px 16px; border-radius: 14px; background: #fff4f2; color: #b42318; border: 1px solid #fcd5cf; font-size: 13.5px; }
.cr-error button { all: unset; cursor: pointer; font-weight: 700; padding: 5px 12px; border-radius: 9px; background: var(--surface); box-shadow: inset 0 0 0 1px #fcd5cf; }
.cr-skel-row { display: flex; align-items: center; gap: 20px; padding: 16px 20px; border-bottom: 1px solid var(--line); }
.cr-skel { height: 14px; border-radius: 8px; background: linear-gradient(90deg, var(--surface-2) 25%, var(--head-bg) 37%, var(--surface-2) 63%); background-size: 400% 100%; animation: cr-shim 1.4s ease infinite; }
@keyframes cr-shim { from { background-position: 100% 0; } to { background-position: 0 0; } }
.cr-empty { padding: 56px 20px; text-align: center; }
.cr-emptyico { width: 68px; height: 68px; margin: 0 auto 14px; border-radius: 22px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.cr .cr-emptytitle { margin: 0 0 4px; font-size: 16.5px; font-weight: 700; color: var(--ink); }
.cr-emptytext { margin: 0 0 18px; color: var(--muted); font-size: 13.5px; }

@media (max-width: 1100px) { .cr-charts { grid-template-columns: 1fr; } }
@media (max-width: 960px) { .cr-stats { grid-template-columns: 1fr; } }
@media (max-width: 720px) {
  .cr-body { padding: 18px 14px 36px; }
  .cr .cr-title small { display: block; margin: 0; }
  .cr-count { margin-left: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .cr *, .cr *::before, .cr *::after { animation: none !important; transition: none !important; }
}
@media print {
  .cr-noprint { display: none !important; }
  .cr { background: #fff !important; color: #0f3733 !important; }
}
`;

const money = (val) =>
  Number(val || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const shortMoney = (n) => {
  const num = Number(n || 0);
  if (num >= 1000000) return `$${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `$${(num / 1000).toFixed(1)}k`;
  return `$${num.toFixed(0)}`;
};

function niceMax(val, isOrders) {
  const num = Number(val || 0);
  if (num <= 0) return isOrders ? 4 : 100;
  const step = isOrders
    ? Math.max(1, Math.ceil(num / 4))
    : Math.max(10, Math.ceil((num * 1.15) / 40) * 10);
  return step * 4;
}

function makeTopRoundedBarPath(x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height);
  const bottom = y + height;
  return [
    `M ${x} ${bottom}`,
    `L ${x} ${y + r}`,
    `Q ${x} ${y} ${x + r} ${y}`,
    `L ${x + width - r} ${y}`,
    `Q ${x + width} ${y} ${x + width} ${y + r}`,
    `L ${x + width} ${bottom}`,
    "Z",
  ].join(" ");
}

function TopCustomersBarChart({
  customers = [],
  metric = "spent",
  onSelectCustomer,
}) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const topItems = useMemo(() => {
    return [...customers]
      .map((c, idx) => ({
        raw: c,
        id: c.id ?? idx,
        name: c.name || `Customer #${idx + 1}`,
        spent: Number(c.total_spent || 0),
        orders: Number(c.orders_count ?? c.orders?.length ?? 0),
      }))
      .sort((a, b) =>
        metric === "orders" ? b.orders - a.orders : b.spent - a.spent,
      )
      .slice(0, 5);
  }, [customers, metric]);

  const W = 520;
  const H = 212;
  const L = 48;
  const R = 14;
  const T = 26;
  const B = 30;
  const plotH = H - T - B;
  const baseY = T + plotH;

  const isOrders = metric === "orders";
  const maxVal = Math.max(
    0,
    ...topItems.map((d) => (isOrders ? d.orders : d.spent)),
  );
  const yMax = niceMax(maxVal, isOrders);
  const ticks = [0, yMax * 0.25, yMax * 0.5, yMax * 0.75, yMax];
  const yOf = (v) => T + plotH * (1 - v / (yMax || 1));

  const n = Math.max(topItems.length, 1);
  const slot = (W - L - R) / n;
  const barW = Math.min(36, Math.max(18, slot * 0.36));

  return (
    <svg
      key={metric}
      viewBox={`0 0 ${W} ${H}`}
      className="cr-bar-svg"
      role="img"
      aria-label="Top customers bar chart"
      onMouseLeave={() => setHoverIdx(null)}
    >
      <defs>
        <linearGradient id="cr-top-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#34c0ad" />
          <stop offset="100%" stopColor="#12685d" />
        </linearGradient>
      </defs>

      {ticks.map((t, i) => {
        const gy = yOf(t);
        const rounded = Math.round(t);
        return (
          <g key={i}>
            <line
              x1={L}
              x2={W - R}
              y1={gy}
              y2={gy}
              className="cr-gridline"
              strokeDasharray={i === 0 ? undefined : "3 4"}
            />
            <text x={L - 8} y={gy + 3.5} textAnchor="end" className="cr-axis">
              {rounded === 0 ? "0" : isOrders ? rounded : shortMoney(rounded)}
            </text>
          </g>
        );
      })}

      {topItems.map((item, i) => {
        const val = isOrders ? item.orders : item.spent;
        const bh = val > 0 ? Math.max(6, (val / (yMax || 1)) * plotH) : 0;
        const bx = L + slot * i + (slot - barW) / 2;
        const by = baseY - bh;
        const active = hoverIdx === i;
        const shortLabel =
          item.name.length > 11 ? `${item.name.slice(0, 10)}…` : item.name;
        const valLabel = isOrders
          ? `${val.toLocaleString("en-US")}`
          : `$${money(val)}`;

        return (
          <g
            key={item.id}
            style={{
              cursor: "pointer",
              opacity: hoverIdx !== null && !active ? 0.55 : 1,
              transition: "opacity .18s ease",
            }}
            onMouseEnter={() => setHoverIdx(i)}
            onClick={() => onSelectCustomer?.(item.raw)}
          >
            <title>{`${item.name}: ${isOrders ? `${val} orders` : `$${money(val)}`}`}</title>
            <rect
              x={L + slot * i + 4}
              y={T}
              width={Math.max(slot - 8, 12)}
              height={plotH}
              rx={8}
              fill="var(--teal)"
              opacity={active ? "0.06" : "0"}
            />
            {bh > 0 ? (
              <path
                d={makeTopRoundedBarPath(bx, by, barW, bh, 7)}
                fill="url(#cr-top-bar)"
                className="cr-bar-rect"
                style={{
                  animationDelay: `${i * 55}ms`,
                  filter: active
                    ? "brightness(1.08) drop-shadow(0 6px 12px rgba(20,108,97,.26))"
                    : "none",
                }}
              />
            ) : (
              <rect
                x={bx + barW / 2 - 6}
                y={baseY - 2}
                width={12}
                height={2}
                rx={1}
                className="cr-bar-zero"
              />
            )}
            <text
              x={bx + barW / 2}
              y={Math.max(13, by - 7)}
              textAnchor="middle"
              className="cr-bar-val"
              style={{ fill: active ? "var(--teal-d)" : "var(--ink)" }}
            >
              {valLabel}
            </text>
            <text
              x={bx + barW / 2}
              y={H - 8}
              textAnchor="middle"
              className="cr-axis"
              style={{
                fontWeight: active ? 800 : 500,
                fill: active ? "var(--ink)" : "var(--axis)",
              }}
            >
              {shortLabel}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function CustomerTierDonut({ customers = [], isKm }) {
  const [active, setActive] = useState(null);

  const segments = useMemo(() => {
    const groups = {
      vip: {
        label: isKm ? "VIP (≥ $500)" : "VIP (≥ $500)",
        short: "VIP",
        value: 0,
        spent: 0,
        color: DONUT_COLORS[0],
      },
      gold: {
        label: isKm ? "Gold ($200–$499)" : "Gold ($200–$499)",
        short: "Gold",
        value: 0,
        spent: 0,
        color: DONUT_COLORS[1],
      },
      silver: {
        label: isKm ? "Silver ($50–$199)" : "Silver ($50–$199)",
        short: "Silver",
        value: 0,
        spent: 0,
        color: DONUT_COLORS[2],
      },
      standard: {
        label: isKm ? "Standard (< $50)" : "Standard (< $50)",
        short: "Standard",
        value: 0,
        spent: 0,
        color: DONUT_COLORS[3],
      },
    };

    customers.forEach((c) => {
      const spent = Number(c.total_spent || 0);
      if (spent >= 500) {
        groups.vip.value += 1;
        groups.vip.spent += spent;
      } else if (spent >= 200) {
        groups.gold.value += 1;
        groups.gold.spent += spent;
      } else if (spent >= 50) {
        groups.silver.value += 1;
        groups.silver.spent += spent;
      } else {
        groups.standard.value += 1;
        groups.standard.spent += spent;
      }
    });

    return Object.values(groups).filter((g) => g.value > 0);
  }, [customers, isKm]);

  const total = customers.length;
  const cx = 80;
  const cy = 80;
  const outerR = 72;
  const innerR = 35;
  const midR = (outerR + innerR) / 2;

  const polarToCartesian = (angleDeg, radius) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
  };

  const createSlicePath = (startDeg, endDeg) => {
    const sweep = Math.min(endDeg - startDeg, 359.999);
    const largeArc = sweep > 180 ? 1 : 0;
    const p1 = polarToCartesian(startDeg, outerR);
    const p2 = polarToCartesian(startDeg + sweep, outerR);
    const p3 = polarToCartesian(startDeg + sweep, innerR);
    const p4 = polarToCartesian(startDeg, innerR);
    return [
      `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
      `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
      `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
      "Z",
    ].join(" ");
  };

  let curAngle = 0;
  const slices = segments.map((seg, idx) => {
    const pct = total > 0 ? (seg.value / total) * 100 : 0;
    const spanDeg = (pct / 100) * 360;
    const startDeg = curAngle;
    const endDeg = startDeg + spanDeg;
    const midDeg = startDeg + spanDeg / 2;
    const labelPos = polarToCartesian(midDeg, midR);
    curAngle = endDeg;
    return {
      ...seg,
      idx,
      pct,
      spanDeg,
      path: createSlicePath(startDeg, endDeg),
      labelPos,
    };
  });

  const act = active !== null ? slices[active] : null;

  return (
    <div className="cr-donut-box">
      <div className="cr-donut-wrap">
        <svg
          viewBox="0 0 160 160"
          className="cr-donut-svg"
          role="img"
          aria-label="Customers by spending tier"
          onMouseLeave={() => setActive(null)}
        >
          <circle cx={cx} cy={cy} r={outerR} className="cr-pie-empty" />
          {slices.map((s) => {
            if (s.spanDeg <= 0.2) return null;
            const isHovered = active === s.idx;
            const showPct = s.spanDeg >= 26;
            return (
              <g
                key={s.label}
                className="cr-pie-slice-g"
                onMouseEnter={() => setActive(s.idx)}
                style={{ opacity: active !== null && !isHovered ? 0.62 : 1 }}
              >
                <path d={s.path} fill={s.color} className="cr-pie-slice" />
                {showPct && (
                  <text
                    x={s.labelPos.x.toFixed(2)}
                    y={(s.labelPos.y + 4).toFixed(2)}
                    textAnchor="middle"
                    className="cr-pie-pct"
                  >
                    {Math.round(s.pct)}%
                  </text>
                )}
              </g>
            );
          })}
          <circle cx={cx} cy={cy} r={innerR} className="cr-pie-hole" />
        </svg>

        <div className="cr-donut-center">
          <b>{act ? act.value : total}</b>
          <span>{act ? act.short : isKm ? "អតិថិជន" : "Customers"}</span>
          {act && <em>${money(act.spent)}</em>}
        </div>
      </div>

      <ul className="cr-dleg">
        {segments.length === 0 ? (
          <li style={{ color: "var(--muted)" }}>
            {isKm ? "គ្មានទិន្នន័យ" : "No data"}
          </li>
        ) : (
          slices.map((s) => {
            const isOn = active === s.idx;
            const isDim = active !== null && !isOn;
            return (
              <li
                key={s.label}
                className={`${isOn ? "on" : ""}${isDim ? " dim" : ""}`}
                onMouseEnter={() => setActive(s.idx)}
                onMouseLeave={() => setActive(null)}
              >
                <i style={{ background: s.color }} />
                <span
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {s.label}
                </span>
                <b>{s.value}</b>
                <small>{Math.round(s.pct)}%</small>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}

export default function CustomerReportPage() {
  const { lang, t } = useTranslation();
  const tcr = t.customerReports || {};
  const isKm = lang === "km" || lang === "kh";

  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [availableYears, setAvailableYears] = useState([currentYear]);

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [chartMetric, setChartMetric] = useState("spent");
  const [page, setPage] = useState(1);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [printPending, setPrintPending] = useState(false);

  useEffect(() => {
    fetchCustomers(selectedYear);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedYear]);

  useEffect(() => {
    setPage(1);
  }, [search, selectedYear]);

  const fetchCustomers = async (targetYear = selectedYear) => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await CustomerReports({ year: targetYear });
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : [];
      if (
        Array.isArray(res?.available_years) &&
        res.available_years.length > 0
      ) {
        setAvailableYears(res.available_years);
      }
      setCustomers(list);
    } catch (err) {
      console.error("Error fetching customer reports:", err);
      const msg =
        err?.message || tcr.fetchError || "Failed to load customer reports";
      setErrorMsg(msg);
      toastr.error(tcr.toastErrorTitle || "Error", msg);
    } finally {
      setLoading(false);
    }
  };

  const closeSheet = () => {
    setPrintPending(false);
    setSelectedCustomer(null);
  };

  const openView = (c) => {
    setPrintPending(false);
    setSelectedCustomer(c);
  };

  const openPrint = (c) => {
    setSelectedCustomer(c);
    setPrintPending(true);
  };

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) => {
      const name = c.name?.toLowerCase() || "";
      const phone = c.phone?.toLowerCase() || "";
      const email = c.email?.toLowerCase() || "";
      return name.includes(q) || phone.includes(q) || email.includes(q);
    });
  }, [customers, search]);

  const stats = useMemo(() => {
    const totalCustomers = customers.length;
    const grandTotalSpent = customers.reduce(
      (sum, c) => sum + Number(c.total_spent || 0),
      0,
    );
    const maxSpent = customers.reduce(
      (m, c) => Math.max(m, Number(c.total_spent || 0)),
      0,
    );
    const average = totalCustomers ? grandTotalSpent / totalCustomers : 0;
    return { totalCustomers, grandTotalSpent, maxSpent, average };
  }, [customers]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / PAGE_SIZE),
  );
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageItems = filteredCustomers.slice(start, start + PAGE_SIZE);

  const statCards = [
    {
      label: tcr.statTotalCustomers || "Total Customers",
      value: stats.totalCustomers,
      unit: tcr.personSuffix || "",
      icon: Users,
      tone: "t1",
      hero: false,
    },
    {
      label: tcr.statTotalRevenue || "Total Revenue",
      value: `$${money(stats.grandTotalSpent)}`,
      icon: DollarSign,
      tone: "t2",
      hero: true,
    },
    {
      label: tcr.statAverage || "Average Spend",
      value: `$${money(stats.average)}`,
      icon: TrendingUp,
      tone: "t3",
      hero: false,
    },
  ];

  const hasSearch = search.trim() !== "";

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="cr">
        <div className="cr-body">
          <div className="cr-head cr-in" style={{ "--d": 0 }}>
            <div className="cr-titlewrap">
              <div className="cr-titleico">
                <Users size={23} strokeWidth={1.9} />
              </div>
              <div>
                <h2 className="cr-title">
                  {tcr.heading || "Customer Reports"}
                  {isKm && <small>Customer Reports</small>}
                </h2>
                <p className="cr-sub">
                  {tcr.subHeading || "Overview of customer orders and spending"}
                </p>
              </div>
            </div>

            <div className="cr-head-actions">
              <select
                className="cr-year-select"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                aria-label={isKm ? "ជ្រើសរើសឆ្នាំ" : "Select year"}
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {isKm ? `ឆ្នាំ ${y}` : y}
                  </option>
                ))}
              </select>

              <button
                className="cr-btn ghost"
                onClick={() => fetchCustomers(selectedYear)}
                disabled={loading}
              >
                <RefreshCw size={15} className={loading ? "cr-spin" : ""} />
                <span>{tcr.refresh || "Refresh"}</span>
              </button>
            </div>
          </div>

          <div className="cr-stats">
            {statCards.map((c, i) => {
              const Icon = c.icon;
              return (
                <div
                  className={`cr-stat cr-in${c.hero ? " hero" : ""}`}
                  style={{ "--d": i + 1 }}
                  key={c.label}
                >
                  <div className={`cr-statico ${c.tone}`}>
                    <Icon size={22} strokeWidth={1.9} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="cr-statlabel">{c.label}</div>
                    <div className="cr-statnum">
                      {c.value}
                      {c.unit && <small>{c.unit}</small>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {errorMsg && (
            <div className="cr-error" role="alert">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => fetchCustomers(selectedYear)}
              >
                {tcr.tryAgain || "Try again"}
              </button>
            </div>
          )}

          {!loading && filteredCustomers.length > 0 && (
            <div className="cr-charts cr-in" style={{ "--d": 3 }}>
              <section className="cr-chart-card">
                <div className="cr-chead">
                  <h3 className="cr-ctitle">
                    <span>
                      <PieChart size={16} />
                    </span>
                    {isKm
                      ? "អតិថិជនតាមកម្រិតចំណាយ"
                      : "Customers by Spending Tier"}
                  </h3>
                </div>
                <CustomerTierDonut customers={filteredCustomers} isKm={isKm} />
              </section>

              <section className="cr-chart-card">
                <div className="cr-chead">
                  <h3 className="cr-ctitle">
                    <span>
                      <BarChart3 size={16} />
                    </span>
                    {isKm
                      ? "អតិថិជនចំណាយច្រើនបំផុត (Top 5)"
                      : "Top 5 Customers"}
                  </h3>
                  <select
                    className="cr-select"
                    value={chartMetric}
                    onChange={(e) => setChartMetric(e.target.value)}
                    aria-label="Chart metric"
                  >
                    <option value="spent">
                      {isKm ? "ចំណាយសរុប ($)" : "Total Spent ($)"}
                    </option>
                    <option value="orders">
                      {isKm ? "ចំនួនការកម្ម៉ង់" : "Orders Count"}
                    </option>
                  </select>
                </div>
                <TopCustomersBarChart
                  customers={filteredCustomers}
                  metric={chartMetric}
                  onSelectCustomer={openView}
                />
              </section>
            </div>
          )}

          <div className="cr-panel cr-in" style={{ "--d": 4 }}>
            <div className="cr-toolbar">
              <div className="cr-search">
                <Search size={16} />
                <input
                  type="text"
                  placeholder={tcr.searchPlaceholder || "Search customer..."}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label={tcr.searchPlaceholder || "Search customer"}
                />
                {hasSearch && (
                  <button
                    type="button"
                    className="cr-clear"
                    onClick={() => setSearch("")}
                    aria-label={tcr.clearSearch || "Clear"}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              {!loading && (
                <div className="cr-count">
                  {filteredCustomers.length} / {customers.length}{" "}
                  {tcr.personSuffix || ""}
                </div>
              )}
            </div>

            {loading ? (
              <div aria-busy="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div className="cr-skel-row" key={i}>
                    <div className="cr-skel" style={{ width: 50 }} />
                    <div
                      className="cr-skel"
                      style={{ width: 35, height: 35, borderRadius: 11 }}
                    />
                    <div className="cr-skel" style={{ width: "18%" }} />
                    <div className="cr-skel" style={{ width: "12%" }} />
                    <div
                      className="cr-skel"
                      style={{ width: "12%", marginLeft: "auto" }}
                    />
                  </div>
                ))}
              </div>
            ) : filteredCustomers.length === 0 ? (
              <div className="cr-empty">
                <div className="cr-emptyico">
                  <Users size={30} strokeWidth={1.7} />
                </div>
                <h3 className="cr-emptytitle">
                  {hasSearch
                    ? tcr.emptySearch || "No matching customers"
                    : tcr.emptyNoData || "No customer data"}
                </h3>
                <p className="cr-emptytext">
                  {hasSearch
                    ? tcr.emptySubSearch || "Try another keyword"
                    : tcr.emptySubNoData ||
                      "Reports will appear once orders exist"}
                </p>
                {hasSearch && (
                  <button
                    className="cr-btn ghost"
                    onClick={() => setSearch("")}
                  >
                    <X size={15} />
                    <span>{tcr.clearSearch || "Clear search"}</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="cr-tablewrap">
                  <table className="cr-table">
                    <colgroup>
                      <col style={{ width: 84 }} />
                      <col />
                      <col style={{ width: 170 }} />
                      <col style={{ width: 125 }} />
                      <col style={{ width: 165 }} />
                      <col style={{ width: 96 }} />
                    </colgroup>
                    <thead>
                      <tr>
                        <th>{tcr.colId || "#ID"}</th>
                        <th>{tcr.colCustomerName || "Customer"}</th>
                        <th>{tcr.colPhone || "Phone"}</th>
                        <th style={{ textAlign: "center" }}>
                          {tcr.colOrdersCount || "Orders"}
                        </th>
                        <th style={{ textAlign: "right" }}>
                          {tcr.colTotalSpent || "Total Spent"}
                        </th>
                        <th style={{ textAlign: "center" }}>
                          {tcr.colActions || "Actions"}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageItems.map((c, idx) => {
                        const spent = Number(c.total_spent || 0);
                        const pct =
                          stats.maxSpent > 0
                            ? Math.max(4, (spent / stats.maxSpent) * 100)
                            : 0;
                        return (
                          <tr
                            className="cr-row"
                            style={{ "--i": idx }}
                            key={c.id || start + idx}
                          >
                            <td>
                              <span className="cr-id">#{c.id}</span>
                            </td>
                            <td>
                              <div className="cr-cust">
                                <span className="cr-cav">
                                  {(c.name || "?")
                                    .trim()
                                    .charAt(0)
                                    .toUpperCase()}
                                </span>
                                <button
                                  type="button"
                                  className="cr-name"
                                  onClick={() => openView(c)}
                                >
                                  {c.name}
                                </button>
                              </div>
                            </td>
                            <td>
                              {c.phone ? (
                                <span className="cr-phone">
                                  <Phone size={13} />
                                  {c.phone}
                                </span>
                              ) : (
                                <span className="cr-dash">-</span>
                              )}
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <span className="cr-orders">
                                {c.orders_count ?? c.orders?.length ?? 0}{" "}
                                {tcr.ordersSuffix || ""}
                              </span>
                            </td>
                            <td className="cr-spent">
                              <b>${money(spent)}</b>
                              <div className="cr-bar" aria-hidden="true">
                                <i style={{ width: `${pct}%` }} />
                              </div>
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <div className="cr-acts">
                                <button
                                  type="button"
                                  className="cr-act"
                                  onClick={() => openView(c)}
                                  title={tcr.viewTitle || "View"}
                                  aria-label={`${tcr.viewTitle || "View"} ${c.name}`}
                                >
                                  <Eye size={16} />
                                </button>
                                <button
                                  type="button"
                                  className="cr-act"
                                  onClick={() => openPrint(c)}
                                  title={tcr.printTitle || "Print"}
                                  aria-label={`${tcr.printTitle || "Print"} ${c.name}`}
                                >
                                  <Printer size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="cr-pager">
                  <div className="cr-pinfo">
                    {tcr.showing || "Showing"}{" "}
                    <b>
                      {start + 1}–{start + pageItems.length}
                    </b>{" "}
                    / <b>{filteredCustomers.length}</b> {tcr.personSuffix || ""}
                  </div>
                  <div className="cr-pnav">
                    <button
                      type="button"
                      className="cr-pbtn"
                      onClick={() => setPage(safePage - 1)}
                      disabled={safePage <= 1}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={17} />
                    </button>
                    <span className="cr-ppage" aria-live="polite">
                      {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      className="cr-pbtn"
                      onClick={() => setPage(safePage + 1)}
                      disabled={safePage >= totalPages}
                      aria-label="Next page"
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {selectedCustomer && (
          <CustomerReportInvoiceModal
            customer={selectedCustomer}
            autoPrint={printPending}
            onAfterPrint={() => setPrintPending(false)}
            onClose={closeSheet}
          />
        )}
      </div>
    </Layout>
  );
}
