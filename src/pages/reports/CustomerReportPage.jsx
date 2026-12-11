// src/pages/reports/CustomerReportPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import Sidebar, { SIDEBAR_WIDTH } from "../../components/Sidebar";
import Appbar from "../../components/Appbar";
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

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.cr { --ink:#0f3733; --text:#26514b; --muted:#5b7873; --teal:#1f8a7d; --teal-d:#176f65; --mint:#e4f3ee; --line:#e1ece8;
  --surface:#ffffff; --surface-2:#f6faf8; --head-bg:#f3f9f7; --pager-bg:#fcfefd; --row-hover:#f6fbf9;
  --track:#e8f0ed; --axis:#7a9692; --grid:#e5efec; --bar-top:#1f8a7d; --bar-bot:#157065;
  position: fixed; inset: 0; z-index: 1; overflow-x: hidden; overflow-y: auto; display: block; margin: 0; padding: 0; max-width: none; text-align: left;
  color: var(--ink); color-scheme: light; line-height: 1.6;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  background: radial-gradient(760px 380px at 92% -6%, rgba(127,209,194,.24), transparent 70%), #f4f9f7; }

:is([data-theme="dark"], .dark, [data-theme="dark"] .cr, .dark .cr) {
  --ink:#e6f4f1; --text:#c4ded8; --muted:#8aa9a3; --teal:#2dd4bf; --teal-d:#5eead4; --mint:rgba(45,212,191,.14); --line:#1f3835;
  --surface:#0f1d1c; --surface-2:#142625; --head-bg:#132423; --pager-bg:#0d1918; --row-hover:#162928;
  --track:#1b312e; --axis:#84a39e; --grid:#1e3632; --bar-top:#2dd4bf; --bar-bot:#14b8a6;
  color-scheme: dark;
  background: radial-gradient(760px 380px at 92% -6%, rgba(45,212,191,.12), transparent 70%), #091211; }

.cr *, .cr *::before, .cr *::after { box-sizing: border-box; }
.cr-main { min-height: 100%; display: flex; flex-direction: column; min-width: 0; transition: margin-left .26s cubic-bezier(.4,0,.2,1); }
.cr-body { padding: 28px 32px 44px; }

.cr-in { animation: cr-rise .6s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--d, 0) * 70ms); }
@keyframes cr-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }

/* ---------- header ---------- */
.cr-head { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 24px; }
.cr-titlewrap { display: flex; align-items: center; gap: 14px; }
.cr-titleico { width: 52px; height: 52px; border-radius: 17px; flex-shrink: 0; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65); box-shadow: 0 14px 24px -12px rgba(23,111,101,.65), inset 0 1px 0 rgba(255,255,255,.35); }
.cr .cr-title { margin: 0; font-size: 23px; line-height: 1.5; font-weight: 700; letter-spacing: 0; color: var(--ink); }
.cr .cr-title small { font-weight: 600; font-size: 14px; color: var(--muted); margin-left: 8px; }
.cr .cr-sub { margin: 2px 0 0; color: var(--muted); font-size: 13.5px; line-height: 1.7; }

.cr-btn { all: unset; box-sizing: border-box; cursor: pointer; position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 18px;
  border-radius: 13px; font-family: inherit; font-weight: 700; font-size: 14px; transition: transform .15s, box-shadow .25s, background .2s, border-color .2s; }
.cr-btn:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.cr-btn.primary { color: #fff; background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 10px 20px -8px rgba(23,111,101,.55); }
.cr-btn.primary::after { content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; transform: skewX(-20deg);
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.28), transparent); transition: left .7s ease; }
.cr-btn.primary:hover::after { left: 130%; }
.cr-btn.primary:hover { transform: translateY(-1px); box-shadow: 0 14px 26px -10px rgba(23,111,101,.6); }
.cr-btn.ghost { color: var(--text); background: var(--surface); box-shadow: inset 0 0 0 1.5px var(--line); }
.cr-btn.ghost:hover { background: var(--mint); box-shadow: inset 0 0 0 1.5px var(--teal); color: var(--teal-d); }
.cr-btn:active { transform: scale(.98); }
.cr-btn:disabled { opacity: .7; cursor: not-allowed; }
.cr-spin { animation: cr-spin .8s linear infinite; }
@keyframes cr-spin { to { transform: rotate(360deg); } }

/* ---------- stat cards ---------- */
.cr-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-bottom: 20px; }
.cr-stat { display: flex; align-items: center; gap: 14px; padding: 18px 20px; background: var(--surface); border: 1px solid var(--line); border-radius: 18px;
  box-shadow: 0 12px 26px -20px rgba(14,90,81,.55); transition: transform .2s, box-shadow .2s; }
.cr-stat:hover { transform: translateY(-2px); box-shadow: 0 16px 30px -18px rgba(14,90,81,.6); }
.cr-statico { width: 48px; height: 48px; border-radius: 15px; flex-shrink: 0; display: grid; place-items: center; }
.cr-statico.t1 { background: #dff1ea; color: #176f65; }
.cr-statico.t2 { background: #e8f5d6; color: #4d7c0f; }
.cr-statico.t3 { background: #e0f0f7; color: #0f6d8f; }
:is([data-theme="dark"], .dark) .cr-statico.t1 { background: rgba(45,212,191,.16); color: #5eead4; }
:is([data-theme="dark"], .dark) .cr-statico.t2 { background: rgba(163,230,53,.15); color: #bef264; }
:is([data-theme="dark"], .dark) .cr-statico.t3 { background: rgba(56,189,248,.15); color: #7dd3fc; }
.cr-statlabel { font-size: 13px; color: var(--muted); font-weight: 500; }
.cr-statnum { font-size: 24px; line-height: 1.35; font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; }
.cr-statnum.money { color: var(--teal-d); }
.cr-statnum small { font-size: 13px; font-weight: 600; color: var(--muted); margin-left: 4px; }

/* ---------- charts row ---------- */
.cr-charts { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr); gap: 16px; margin-bottom: 20px; }
.cr-chart-card { background: var(--surface); border: 1px solid var(--line); border-radius: 20px; padding: 20px 22px; display: flex; flex-direction: column; gap: 14px; min-width: 0;
  box-shadow: 0 12px 26px -20px rgba(14,90,81,.55); }
.cr-chead { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.cr-ctitle { display: inline-flex; align-items: center; gap: 10px; font-size: 15.5px; font-weight: 700; color: var(--ink); margin: 0; }
.cr-ctitle > span { width: 34px; height: 34px; border-radius: 11px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.cr-select { height: 34px; padding: 0 10px; border-radius: 10px; border: 1.5px solid var(--line); background: var(--surface-2); color: var(--ink);
  font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; outline: none; }
.cr-select:focus { border-color: var(--teal); }

.cr-bar-svg { display: block; width: 100%; height: auto; overflow: visible; }
.cr-gridline { stroke: var(--grid); }
.cr-axis { font-size: 11px; fill: var(--axis); font-family: inherit; font-variant-numeric: tabular-nums; }
.cr-bar-val { font-size: 11px; font-weight: 800; fill: var(--ink); font-family: inherit; font-variant-numeric: tabular-nums; transition: fill .18s ease; }
.cr-bar-rect { transform-box: fill-box; transform-origin: bottom; animation: cr-grow .7s cubic-bezier(.22,1,.36,1) backwards; transition: opacity .18s ease; }
@keyframes cr-grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }

/* Pie / Donut Chart */
.cr-donut-box { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
.cr-donut-wrap { position: relative; width: 164px; height: 164px; flex-shrink: 0; }
.cr-donut-svg { display: block; width: 100%; height: 100%; overflow: visible; animation: cr-pie-in .75s cubic-bezier(.22,1,.36,1) both; }
@keyframes cr-pie-in { from { opacity: 0; transform: scale(.92) rotate(-14deg); } to { opacity: 1; transform: none; } }
.cr-pie-empty { fill: var(--track); }
.cr-pie-hole { fill: var(--surface); stroke: var(--line); stroke-width: 1.2; transition: fill .2s ease; }
.cr-pie-slice-g { cursor: pointer; transform-origin: 80px 80px; transition: transform .28s cubic-bezier(.34,1.4,.64,1), opacity .22s ease; }
.cr-pie-slice-g:hover { transform: scale(1.04); }
.cr-pie-slice { stroke: var(--surface); stroke-width: 2.2; stroke-linejoin: round; transition: opacity .18s ease; }
.cr-pie-pct {
  fill: #ffffff; font-size: 11.5px; font-weight: 800; font-variant-numeric: tabular-nums;
  pointer-events: none; text-shadow: 0 1px 2px rgba(0,0,0,.38);
}
.cr-donut-center {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center; padding: 0 34px; pointer-events: none;
}
.cr-donut-center b { font-size: 23px; font-weight: 800; line-height: 1.15; letter-spacing: -.4px; color: var(--ink); font-variant-numeric: tabular-nums; }
.cr-donut-center span { font-size: 11px; font-weight: 700; color: var(--muted); margin-top: 2px; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cr-donut-center em { font-style: normal; font-size: 10.5px; font-weight: 800; color: var(--teal-d); margin-top: 1px; font-variant-numeric: tabular-nums; }

.cr-dleg { list-style: none; margin: 0; padding: 0; flex: 1; min-width: 175px; display: grid; gap: 6px; font-size: 13px; }
.cr-dleg li {
  display: flex; align-items: center; gap: 9px; padding: 7px 10px; border-radius: 12px;
  border: 1px solid transparent; cursor: pointer;
  transition: background-color .2s, border-color .2s, transform .22s ease, opacity .2s ease;
}
.cr-dleg li:hover, .cr-dleg li.on { background: var(--surface-2); border-color: var(--line); transform: translateX(3px); }
.cr-dleg li.dim { opacity: .45; }
.cr-dleg i { width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; transition: transform .25s ease; }
.cr-dleg li:hover i, .cr-dleg li.on i { transform: scale(1.2); }
.cr-dleg b { margin-left: auto; font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; }
.cr-dleg small { font-size: 11.5px; font-weight: 600; color: var(--muted); margin-left: 4px; font-variant-numeric: tabular-nums; }

/* ---------- panel: toolbar + table + pager ---------- */
.cr-panel { background: var(--surface); border: 1px solid var(--line); border-radius: 20px; overflow: hidden; box-shadow: 0 16px 34px -26px rgba(14,90,81,.6); }
.cr-toolbar { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; padding: 16px 20px; border-bottom: 1px solid var(--line); }
.cr-search { position: relative; flex: 1 1 280px; max-width: 480px; display: flex; align-items: center; }
.cr-search > svg { position: absolute; left: 14px; color: var(--muted); pointer-events: none; transition: color .2s; }
.cr-search:focus-within > svg { color: var(--teal); }
.cr-search input { width: 100%; height: 44px; padding: 0 40px 0 42px; font-size: 14px; font-family: inherit; color: var(--ink); background: var(--surface-2);
  border: 1.5px solid var(--line); border-radius: 13px; outline: none; transition: border-color .2s, box-shadow .2s, background .2s; }
.cr-search input::placeholder { color: var(--muted); }
.cr-search input:hover { border-color: var(--teal); }
.cr-search input:focus { background: var(--surface); border-color: var(--teal); box-shadow: 0 0 0 4px rgba(31,138,125,.13); }
.cr-clear { all: unset; cursor: pointer; position: absolute; right: 8px; width: 28px; height: 28px; display: grid; place-items: center; border-radius: 8px; color: var(--muted); transition: background .2s, color .2s; }
.cr-clear:hover { background: var(--mint); color: var(--teal-d); }
.cr-clear:focus-visible { outline: 2px solid var(--teal); }
.cr-count { margin-left: auto; font-size: 13px; color: var(--muted); }
.cr-count b { color: var(--ink); font-weight: 700; }

.cr-tablewrap { overflow-x: auto; }
.cr-table { width: 100%; min-width: 820px; table-layout: fixed; border-collapse: collapse; text-align: left; }
.cr-table th { padding: 11px 16px; background: var(--head-bg); color: var(--muted); font-size: 12.5px; font-weight: 700; letter-spacing: .3px; white-space: nowrap; border-bottom: 1px solid var(--line); }
.cr-table td { padding: 9px 16px; font-size: 13.5px; border-bottom: 1px solid var(--line); vertical-align: middle; }
.cr-table tbody tr:last-child td { border-bottom: 0; }
.cr-row { animation: cr-fadein .4s ease both; animation-delay: calc(min(var(--i), 12) * 30ms); transition: background .15s; }
.cr-row:hover { background: var(--row-hover); }
@keyframes cr-fadein { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }

.cr-id { display: inline-block; padding: 2px 10px; border-radius: 99px; background: var(--mint); color: var(--teal-d); font-weight: 700; font-size: 12.5px; font-variant-numeric: tabular-nums; }
.cr-cust { display: flex; align-items: center; gap: 10px; min-width: 0; }
.cr-cav { width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0; display: grid; place-items: center; font-size: 13px; font-weight: 800; color: #fff; background: linear-gradient(145deg, #3bb5a4, #1a7d70); }
.cr-name { all: unset; cursor: pointer; display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 700; font-size: 14px; color: var(--ink); transition: color .15s; }
.cr-name:hover { color: var(--teal-d); text-decoration: underline; text-underline-offset: 3px; }
.cr-name:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; border-radius: 4px; }
.cr-phone { display: inline-flex; align-items: center; gap: 7px; color: var(--text); font-size: 13px; white-space: nowrap; }
.cr-phone svg { color: var(--muted); }
.cr-dash { color: var(--muted); }
.cr-orders { display: inline-block; padding: 2px 10px; border-radius: 99px; background: #e0f0f7; color: #0f6d8f; font-weight: 700; font-size: 12px; white-space: nowrap; }
:is([data-theme="dark"], .dark) .cr-orders { background: rgba(56,189,248,.16); color: #7dd3fc; }
.cr-spent { text-align: right; }
.cr-spent b { display: block; font-weight: 800; color: var(--teal-d); font-variant-numeric: tabular-nums; }
.cr-bar { height: 4px; margin: 4px 0 0 auto; width: 100%; max-width: 100px; border-radius: 99px; background: var(--surface-2); overflow: hidden; }
.cr-bar i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #3bb5a4, #1a7d70); transition: width .6s cubic-bezier(.2,.8,.2,1); }

.cr-acts { display: inline-flex; gap: 4px; }
.cr-act { all: unset; cursor: pointer; width: 32px; height: 32px; display: grid; place-items: center; border-radius: 10px; color: var(--muted); transition: background .18s, color .18s, transform .15s; }
.cr-act:hover { background: var(--mint); color: var(--teal-d); transform: translateY(-1px); }
.cr-act:focus-visible { outline: 2px solid var(--teal); outline-offset: 1px; }

/* ---------- pager ---------- */
.cr-pager { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 12px 20px; border-top: 1px solid var(--line); background: var(--pager-bg); }
.cr-pinfo { font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; }
.cr-pinfo b { color: var(--ink); font-weight: 700; }
.cr-pnav { display: flex; align-items: center; gap: 12px; }
.cr-pbtn { all: unset; cursor: pointer; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 11px; color: var(--text); background: var(--surface);
  box-shadow: inset 0 0 0 1.5px var(--line); transition: background .2s, color .2s, box-shadow .2s, transform .15s; }
.cr-pbtn:hover:not(:disabled) { background: var(--mint); color: var(--teal-d); box-shadow: inset 0 0 0 1.5px var(--teal); transform: translateY(-1px); }
.cr-pbtn:active:not(:disabled) { transform: scale(.95); }
.cr-pbtn:disabled { opacity: .4; cursor: not-allowed; }
.cr-pbtn:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.cr-ppage { min-width: 52px; text-align: center; font-size: 14px; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }

/* ---------- states ---------- */
.cr-error { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; padding: 13px 16px; border-radius: 14px;
  background: #fff4f2; color: #b42318; border: 1px solid #fcd5cf; font-size: 14px; animation: cr-fadein .3s ease both; }
.cr-error button { all: unset; cursor: pointer; font-weight: 700; padding: 5px 12px; border-radius: 9px; background: var(--surface); box-shadow: inset 0 0 0 1px #fcd5cf; }
.cr-error button:hover { background: #fde8e6; }
.cr-skel-row { display: flex; align-items: center; gap: 24px; padding: 16px 20px; border-bottom: 1px solid var(--line); }
.cr-skel { height: 14px; border-radius: 8px; background: linear-gradient(90deg, var(--surface-2) 25%, var(--head-bg) 37%, var(--surface-2) 63%); background-size: 400% 100%; animation: cr-shim 1.4s ease infinite; }
@keyframes cr-shim { from { background-position: 100% 0; } to { background-position: 0 0; } }
.cr-empty { padding: 60px 20px 64px; text-align: center; }
.cr-emptyico { width: 72px; height: 72px; margin: 0 auto 16px; border-radius: 24px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); animation: cr-float 4s ease-in-out infinite alternate; }
@keyframes cr-float { from { transform: translateY(0); } to { transform: translateY(-6px); } }
.cr .cr-emptytitle { margin: 0 0 4px; font-size: 17px; font-weight: 700; color: var(--ink); }
.cr-emptytext { margin: 0 0 20px; color: var(--muted); font-size: 14px; }

@media (max-width: 1100px) { .cr-charts { grid-template-columns: 1fr; } }
@media (max-width: 720px) {
  .cr-body { padding: 20px 16px 36px; }
  .cr .cr-title small { display: block; margin: 0; }
  .cr-count { margin-left: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .cr *, .cr *::before, .cr *::after { animation-duration: .01ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
@media print {
  .cr-noprint { display: none !important; }
  .cr { position: static !important; overflow: visible !important; inset: auto !important; background: #fff !important; color: #0f3733 !important; }
}
`;

const money = (val) =>
  Number(val || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const shortMoney = (n) => {
  const num = Number(n || 0);
  if (num >= 1000) return `$${(num / 1000).toFixed(1)}k`;
  return `$${num.toFixed(0)}`;
};

const DONUT_COLORS = ["#157065", "#e08e1b", "#1696c4", "#9aa5a6"];

function niceMax(val, isOrders) {
  const num = Number(val || 0);
  if (num <= 0) return isOrders ? 4 : 100;
  const step = isOrders
    ? Math.max(1, Math.ceil(num / 4))
    : Math.max(10, Math.ceil((num * 1.15) / 40) * 10);
  return step * 4;
}

function TopCustomersBarChart({ customers = [], metric = "spent", onSelectCustomer }) {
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
      .sort((a, b) => (metric === "orders" ? b.orders - a.orders : b.spent - a.spent))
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
  const barW = Math.min(34, Math.max(18, slot * 0.34));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="cr-bar-svg"
      role="img"
      aria-label="Top customers bar chart"
      onMouseLeave={() => setHoverIdx(null)}
    >
      <defs>
        <linearGradient id="cr-top-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--bar-top)" />
          <stop offset="100%" stopColor="var(--bar-bot)" />
        </linearGradient>
        <linearGradient id="cr-top-bar-hi" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#0f766e" />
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
        const bh = val > 0 ? Math.max(5, (val / (yMax || 1)) * plotH) : 0;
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
              opacity: hoverIdx !== null && !active ? 0.62 : 1,
              transition: "opacity .18s ease",
            }}
            onMouseEnter={() => setHoverIdx(i)}
            onClick={() => onSelectCustomer?.(item.raw)}
          >
            <rect
              x={L + slot * i + 4}
              y={T}
              width={Math.max(slot - 8, 12)}
              height={plotH}
              fill="var(--teal)"
              opacity={active ? "0.07" : "0"}
              style={{ transition: "opacity .18s ease" }}
            />

            {bh > 0 && (
              <rect
                x={bx}
                y={by}
                width={barW}
                height={bh}
                rx="0"
                fill={active ? "url(#cr-top-bar-hi)" : "url(#cr-top-bar)"}
                className="cr-bar-rect"
                style={{ animationDelay: `${i * 60}ms` }}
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
      vip: { label: isKm ? "VIP (≥ $500)" : "VIP (≥ $500)", short: "VIP", value: 0, spent: 0, color: DONUT_COLORS[0] },
      gold: { label: isKm ? "Gold ($200–$499)" : "Gold ($200–$499)", short: "Gold", value: 0, spent: 0, color: DONUT_COLORS[1] },
      silver: { label: isKm ? "Silver ($50–$199)" : "Silver ($50–$199)", short: "Silver", value: 0, spent: 0, color: DONUT_COLORS[2] },
      standard: { label: isKm ? "Standard (< $50)" : "Standard (< $50)", short: "Standard", value: 0, spent: 0, color: DONUT_COLORS[3] },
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
  const innerR = 34;
  const midR = (outerR + innerR) / 2;

  const polarToCartesian = (angleDeg, radius) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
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
                style={{ opacity: active !== null && !isHovered ? 0.65 : 1 }}
              >
                <path
                  d={s.path}
                  fill={s.color}
                  className="cr-pie-slice"
                  style={{ opacity: isHovered ? 0.95 : 1 }}
                />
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
          {act && <em>${shortMoney(act.spent).slice(1)}</em>}
        </div>
      </div>

      <ul className="cr-dleg">
        {segments.length === 0 ? (
          <li style={{ color: "var(--muted)" }}>{isKm ? "គ្មានទិន្នន័យ" : "No data"}</li>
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
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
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
  const tcr = t.customerReports;
  const isKm = lang === "km" || lang === "kh";

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [chartMetric, setChartMetric] = useState("spent");
  const [page, setPage] = useState(1);
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_WIDTH);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [printPending, setPrintPending] = useState(false);

  useEffect(() => {
    fetchCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await CustomerReports();
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setCustomers(list);
    } catch (err) {
      console.error("Error fetching customer reports:", err);
      const msg = err?.message || tcr.fetchError;
      setErrorMsg(msg);
      toastr.error(tcr.toastErrorTitle, msg);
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
    return customers.filter((c) => {
      const q = search.trim().toLowerCase();
      const name = c.name?.toLowerCase() || "";
      const phone = c.phone?.toLowerCase() || "";
      const email = c.email?.toLowerCase() || "";
      return !q || name.includes(q) || phone.includes(q) || email.includes(q);
    });
  }, [customers, search]);

  const stats = useMemo(() => {
    const totalCustomers = customers.length;
    const grandTotalSpent = customers.reduce((sum, c) => sum + Number(c.total_spent || 0), 0);
    const maxSpent = customers.reduce((m, c) => Math.max(m, Number(c.total_spent || 0)), 0);
    const average = totalCustomers ? grandTotalSpent / totalCustomers : 0;
    return { totalCustomers, grandTotalSpent, maxSpent, average };
  }, [customers]);

  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageItems = filteredCustomers.slice(start, start + PAGE_SIZE);

  const statCards = [
    { label: tcr.statTotalCustomers, value: stats.totalCustomers, unit: tcr.personSuffix, icon: Users, tone: "t1" },
    { label: tcr.statTotalRevenue, value: `$${money(stats.grandTotalSpent)}`, icon: DollarSign, tone: "t2", money: true },
    { label: tcr.statAverage, value: `$${money(stats.average)}`, icon: TrendingUp, tone: "t3" },
  ];

  const hasSearch = search.trim() !== "";

  return (
    <>
      <style>{css}</style>
      <ToastrContainer />
      <div className="cr">
        <div className="cr-noprint">
          <Sidebar onCollapseChange={(_, width) => setSidebarWidth(width)} />
        </div>

        <div className="cr-main cr-noprint" style={{ marginLeft: `${sidebarWidth}px` }}>
          <Appbar />

          <div className="cr-body">
            {/* Header */}
            <div className="cr-head cr-in" style={{ "--d": 0 }}>
              <div className="cr-titlewrap">
                <div className="cr-titleico">
                  <Users size={26} strokeWidth={1.9} />
                </div>
                <div>
                  <h2 className="cr-title">
                    {tcr.heading}
                    {lang === "km" && <small>Customer Reports</small>}
                  </h2>
                  <p className="cr-sub">{tcr.subHeading}</p>
                </div>
              </div>

              <button className="cr-btn ghost" onClick={fetchCustomers} disabled={loading}>
                <RefreshCw size={16} className={loading ? "cr-spin" : ""} />
                <span>{tcr.refresh}</span>
              </button>
            </div>

            {/* Stat Cards */}
            <div className="cr-stats">
              {statCards.map((c, i) => {
                const Icon = c.icon;
                return (
                  <div className="cr-stat cr-in" style={{ "--d": i + 1 }} key={c.label}>
                    <div className={`cr-statico ${c.tone}`}>
                      <Icon size={24} strokeWidth={1.9} />
                    </div>
                    <div>
                      <div className="cr-statlabel">{c.label}</div>
                      <div className={`cr-statnum${c.money ? " money" : ""}`}>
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
                <button type="button" onClick={fetchCustomers}>
                  {tcr.tryAgain}
                </button>
              </div>
            )}

            {/* Charts: Donut + Bar Chart */}
            {!loading && filteredCustomers.length > 0 && (
              <div className="cr-charts cr-in" style={{ "--d": 3 }}>
                <section className="cr-chart-card">
                  <div className="cr-chead">
                    <h3 className="cr-ctitle">
                      <span>
                        <PieChart size={17} />
                      </span>
                      {isKm ? "អតិថិជនតាមកម្រិតចំណាយ" : "Customers by Spending Tier"}
                    </h3>
                  </div>
                  <CustomerTierDonut customers={filteredCustomers} isKm={isKm} />
                </section>

                <section className="cr-chart-card">
                  <div className="cr-chead">
                    <h3 className="cr-ctitle">
                      <span>
                        <BarChart3 size={17} />
                      </span>
                      {isKm ? "អតិថិជនលក់ច្រើនបំផុត (Top 5)" : "Top 5 Customers"}
                    </h3>
                    <select
                      className="cr-select"
                      value={chartMetric}
                      onChange={(e) => setChartMetric(e.target.value)}
                      aria-label="Chart metric"
                    >
                      <option value="spent">{isKm ? "ចំណាយសរុប ($)" : "Total Spent ($)"}</option>
                      <option value="orders">{isKm ? "ចំនួនការកម្ម៉ង់" : "Orders Count"}</option>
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

            {/* Search + Table + Pager */}
            <div className="cr-panel cr-in" style={{ "--d": 4 }}>
              <div className="cr-toolbar">
                <div className="cr-search">
                  <Search size={17} />
                  <input
                    type="text"
                    placeholder={tcr.searchPlaceholder}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label={tcr.searchPlaceholder}
                  />
                  {hasSearch && (
                    <button type="button" className="cr-clear" onClick={() => setSearch("")} aria-label={tcr.clearSearch}>
                      <X size={16} />
                    </button>
                  )}
                </div>
                {!loading && (
                  <div className="cr-count">
                    {tcr.showing} <b>{filteredCustomers.length}</b> / {customers.length} {tcr.personSuffix}
                  </div>
                )}
              </div>

              {loading ? (
                <div aria-busy="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div className="cr-skel-row" key={i}>
                      <div className="cr-skel" style={{ width: 50 }} />
                      <div className="cr-skel" style={{ width: 40, height: 40, borderRadius: "50%" }} />
                      <div className="cr-skel" style={{ width: "18%" }} />
                      <div className="cr-skel" style={{ width: "12%" }} />
                      <div className="cr-skel" style={{ width: "12%", marginLeft: "auto" }} />
                    </div>
                  ))}
                </div>
              ) : filteredCustomers.length === 0 ? (
                <div className="cr-empty">
                  <div className="cr-emptyico">
                    <Users size={32} strokeWidth={1.7} />
                  </div>
                  <h3 className="cr-emptytitle">
                    {hasSearch ? tcr.emptySearch : tcr.emptyNoData}
                  </h3>
                  <p className="cr-emptytext">
                    {hasSearch ? tcr.emptySubSearch : tcr.emptySubNoData}
                  </p>
                  {hasSearch && (
                    <button className="cr-btn ghost" onClick={() => setSearch("")}>
                      <X size={16} />
                      <span>{tcr.clearSearch}</span>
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
                        <col style={{ width: 120 }} />
                        <col style={{ width: 160 }} />
                        <col style={{ width: 96 }} />
                      </colgroup>
                      <thead>
                        <tr>
                          <th style={{ width: 80 }}>{tcr.colId}</th>
                          <th>{tcr.colCustomerName}</th>
                          <th>{tcr.colPhone}</th>
                          <th style={{ textAlign: "center" }}>{tcr.colOrdersCount}</th>
                          <th style={{ textAlign: "right" }}>{tcr.colTotalSpent}</th>
                          <th style={{ textAlign: "center" }}>{tcr.colActions}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageItems.map((c, idx) => {
                          const spent = Number(c.total_spent || 0);
                          const pct = stats.maxSpent > 0 ? Math.max(4, (spent / stats.maxSpent) * 100) : 0;
                          return (
                            <tr className="cr-row" style={{ "--i": idx }} key={c.id || start + idx}>
                              <td>
                                <span className="cr-id">#{c.id}</span>
                              </td>
                              <td>
                                <div className="cr-cust">
                                  <span className="cr-cav">{(c.name || "?").trim().charAt(0).toUpperCase()}</span>
                                  <button type="button" className="cr-name" onClick={() => openView(c)}>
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
                                <span className="cr-orders">{c.orders_count ?? c.orders?.length ?? 0} {tcr.ordersSuffix}</span>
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
                                    title={tcr.viewTitle}
                                    aria-label={`${tcr.viewTitle} ${c.name}`}
                                  >
                                    <Eye size={17} />
                                  </button>
                                  <button
                                    type="button"
                                    className="cr-act"
                                    onClick={() => openPrint(c)}
                                    title={tcr.printTitle}
                                    aria-label={`${tcr.printTitle} ${c.name}`}
                                  >
                                    <Printer size={17} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Pager */}
                  <div className="cr-pager">
                    <div className="cr-pinfo">
                      {tcr.showing} <b>{start + 1}–{start + pageItems.length}</b> / <b>{filteredCustomers.length}</b> {tcr.personSuffix}
                    </div>
                    <div className="cr-pnav">
                      <button
                        type="button"
                        className="cr-pbtn"
                        onClick={() => setPage(safePage - 1)}
                        disabled={safePage <= 1}
                        aria-label="Previous page"
                      >
                        <ChevronLeft size={18} />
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
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* CUSTOMER INVOICE MODAL */}
        {selectedCustomer && (
          <CustomerReportInvoiceModal
            customer={selectedCustomer}
            autoPrint={printPending}
            onAfterPrint={() => setPrintPending(false)}
            onClose={closeSheet}
          />
        )}
      </div>
    </>
  );
}