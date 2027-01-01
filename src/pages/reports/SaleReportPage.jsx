import React, { useState, useEffect, useMemo } from "react";
import Sidebar, { SIDEBAR_WIDTH } from "../../components/Sidebar";
import Appbar from "../../components/Appbar";
import SaleInvoiceModal from "../../components/SaleInvoiceModal";
import {
  Search,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  XCircle,
  RefreshCw,
  Printer,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  PieChart,
} from "lucide-react";
import { getSalesReports } from "../../services/reportService";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";

const PAGE_SIZE = 10;
const PIE_COLORS = [
  "#0f766e",
  "#2f7cf6",
  "#f59e0b",
  "#8b5cf6",
  "#84cc16",
  "#94a3b8",
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.sr {
  --ink: #0f3733;
  --text: #26514b;
  --muted: #5b7873;
  --teal: #1f8a7d;
  --teal-d: #176f65;
  --mint: #e4f3ee;
  --line: #e1ece8;
  --card: #ffffff;
  --card-soft: #f3f9f7;
  --card-border: #e1ece8;
  --grid-line: #e5efec;
  --tip-bg: #172826;
  --tip-text: #ffffff;

  position: fixed; inset: 0; z-index: 1; overflow-x: hidden; overflow-y: auto; display: block; margin: 0; padding: 0; max-width: none; text-align: left;
  color: var(--ink); color-scheme: light; line-height: 1.55;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  background: radial-gradient(760px 380px at 92% -6%, rgba(127,209,194,.24), transparent 70%), #f4f9f7;
}
.invoice-paper,
.invoice-preview,
.print-area {
  background: #ffffff !important;
  color: #111827 !important;
  color-scheme: light !important;
}
:is(.dark, [data-theme="dark"]) .sr,
.sr:is(.dark, [data-theme="dark"]) {
  --ink: #ecf5f3;
  --text: #c7dcd7;
  --muted: #8ea8a3;
  --teal: #2aa595;
  --teal-d: #5ed0c0;
  --mint: #163632;
  --line: #203d39;
  --card: #10211f;
  --card-soft: #17302d;
  --card-border: #203d39;
  --grid-line: #213c38;
  --tip-bg: #e6f4f1;
  --tip-text: #0f2623;
  color-scheme: dark;
  background: radial-gradient(760px 380px at 92% -6%, rgba(31,138,125,.14), transparent 70%), #0a1615;
}

.sr *, .sr *::before, .sr *::after { box-sizing: border-box; }
.sr-main { min-height: 100%; display: flex; flex-direction: column; min-width: 0; transition: margin-left .26s cubic-bezier(.4,0,.2,1); }
.sr-body { padding: 20px 24px 36px; font-size: 13.5px; }

.sr-in { animation: sr-rise .5s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--d, 0) * 55ms); }
@keyframes sr-rise { from { opacity: 0; transform: translateY(11px); } to { opacity: 1; transform: none; } }

/* ---------- header ---------- */
.sr-head { display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 18px; }
.sr-head-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.sr-titlewrap { display: flex; align-items: center; gap: 12px; }
.sr-titleico { width: 46px; height: 46px; border-radius: 15px; flex-shrink: 0; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65); box-shadow: 0 11px 20px -10px rgba(23,111,101,.62), inset 0 1px 0 rgba(255,255,255,.35); }
.sr .sr-title { margin: 0; font-size: 21px; line-height: 1.35; font-weight: 800; letter-spacing: -.01em; color: var(--ink); }
.sr .sr-title small { font-weight: 600; font-size: 13px; color: var(--muted); margin-left: 7px; }
.sr .sr-sub { margin: 1px 0 0; color: var(--muted); font-size: 12.5px; line-height: 1.5; }

.sr-year-select {
  height: 40px;
  padding: 0 13px;
  border-radius: 11.5px;
  border: 1.35px solid var(--card-border);
  background: var(--card);
  color: var(--text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  outline: none;
  transition: border-color .2s, color .2s;
}
.sr-year-select:hover, .sr-year-select:focus-visible { border-color: var(--teal); color: var(--teal-d); }

.sr-btn { all: unset; box-sizing: border-box; cursor: pointer; position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 7px; height: 40px; padding: 0 15px;
  border-radius: 11.5px; font-family: inherit; font-weight: 700; font-size: 13px; transition: transform .15s, box-shadow .22s, background .2s, border-color .2s; }
.sr-btn:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.sr-btn.primary { color: #fff; background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 9px 18px -8px rgba(23,111,101,.55); }
.sr-btn.primary:hover { transform: translateY(-1px); box-shadow: 0 13px 22px -9px rgba(23,111,101,.6); }
.sr-btn.ghost { color: var(--text); background: var(--card); box-shadow: inset 0 0 0 1.35px var(--card-border); }
.sr-btn.ghost:hover { background: var(--mint); box-shadow: inset 0 0 0 1.35px var(--teal); color: var(--teal-d); }
.sr-btn:active { transform: scale(.98); }
.sr-btn:disabled { opacity: .65; cursor: not-allowed; }
.sr-spin { animation: sr-spin .8s linear infinite; }
@keyframes sr-spin { to { transform: rotate(360deg); } }

/* ---------- stat cards ---------- */
.sr-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 16px; }
.sr-stat { display: flex; align-items: center; gap: 13px; padding: 18px 18px; background: var(--card); border: 1px solid var(--card-border); border-radius: 16px;
  box-shadow: 0 10px 22px -18px rgba(14,90,81,.52); transition: transform .2s, box-shadow .2s; min-width: 0; }
.sr-stat:hover { transform: translateY(-1.5px); box-shadow: 0 14px 26px -16px rgba(14,90,81,.58); }
.sr-statico { width: 44px; height: 44px; border-radius: 13px; flex-shrink: 0; display: grid; place-items: center; }
.sr-statico.t1 { background: #dff1ea; color: #176f65; }
.sr-statico.t2 { background: #e0f0f7; color: #0f6d8f; }
.sr-statico.t3 { background: #e8f5d6; color: #4d7c0f; }
.sr-statico.t4 { background: #fdeceb; color: #b9382d; }
.sr-statlabel { font-size: 12px; color: var(--muted); font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sr-statnum { font-size: 21px; line-height: 1.3; font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; }
.sr-statnum.money { color: var(--teal-d); }
.sr-statnum.cancel { color: #b9382d; }
.sr-statnum small { font-size: 12px; font-weight: 600; color: var(--muted); margin-left: 4px; }

/* ---------- charts grid ---------- */
.sr-charts { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 14px; margin-bottom: 16px; }
.sr-chartcard { background: var(--card); border: 1px solid var(--card-border); border-radius: 17px; padding: 15px 18px 14px; min-width: 0;
  display: flex; flex-direction: column; box-shadow: 0 12px 28px -24px rgba(0, 0, 0, 0.42); }
.sr-charthead { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid var(--card-border); }
.sr-charttitle { display: inline-flex; align-items: center; gap: 8px; font-size: 14.5px; font-weight: 700; color: var(--ink); }
.sr-charttitle > span { width: 29px; height: 29px; border-radius: 9px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.sr-chartseg { display: inline-flex; padding: 2.5px; border-radius: 10px; background: var(--card-soft); border: 1px solid var(--card-border); }
.sr-chartseg button { all: unset; cursor: pointer; height: 27px; padding: 0 11px; border-radius: 7.5px; font-size: 12px; font-weight: 700; color: var(--muted); transition: background .15s, color .15s; }
.sr-chartseg button.active { background: var(--card); color: var(--teal-d); box-shadow: 0 1px 3px rgba(15,55,51,.08); }

/* trend area chart + animations */
@keyframes sr-line-draw {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}
@keyframes sr-area-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes sr-dot-pulse {
  0%, 100% { transform: scale(1); opacity: 0.24; }
  50% { transform: scale(1.4); opacity: 0.08; }
}

.sr-trend-wrap { position: relative; width: 100%; }
.sr-trend-svg { display: block; width: 100%; height: auto; overflow: visible; }
.sr-trend-grid { stroke: var(--grid-line); }
.sr-trend-axis { font-size: 11px; fill: var(--muted); font-family: inherit; font-variant-numeric: tabular-nums; }
.sr-trend-axis.active { fill: var(--ink); font-weight: 700; }
.sr-trend-line {
  fill: none;
  stroke: #d96459;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: sr-line-draw 1.05s cubic-bezier(.22, 1, .36, 1) forwards;
}
.sr-trend-area { transform-box: fill-box; transform-origin: bottom; animation: sr-area-in .75s ease-out .15s both; }
.sr-trend-pulse { transform-box: fill-box; transform-origin: center; animation: sr-dot-pulse 2s ease-in-out infinite; }
.sr-trend-drop { stroke: #d96459; stroke-width: 1.3; stroke-dasharray: 4 4; opacity: 0.75; }
.sr-trend-hit { fill: transparent; cursor: pointer; }
.sr-trend-tip {
  position: absolute; top: 2px; left: 52px; pointer-events: none;
  background: var(--tip-bg); color: var(--tip-text); border-radius: 9px; padding: 5.5px 12px;
  text-align: center; min-width: 76px;
  box-shadow: 0 8px 18px -6px rgba(15, 55, 51, 0.32);
}
.sr-trend-tip small { display: block; font-size: 10.5px; font-weight: 500; color: var(--tip-text); opacity: 0.74; line-height: 1.3; }
.sr-trend-tip b { display: block; font-size: 13.5px; font-weight: 800; line-height: 1.25; font-variant-numeric: tabular-nums; }

/* pie/donut chart + spin-in animation */
@keyframes sr-pie-in {
  from { opacity: 0; transform: rotate(-140deg) scale(0.86); }
  to { opacity: 1; transform: rotate(0deg) scale(1); }
}
.sr-pie-wrap { display: flex; align-items: center; justify-content: center; gap: 18px; flex-wrap: wrap; flex: 1; padding: 4px 0; }
.sr-pie-box { position: relative; width: 164px; height: 164px; flex-shrink: 0; }
.sr-pie-box svg { width: 100%; height: 100%; overflow: visible; }
.sr-pie-wheel { transform-origin: 89px 89px; animation: sr-pie-in .75s cubic-bezier(.22, 1, .36, 1) both; }
.sr-pie-slice-g { cursor: pointer; transform-origin: 89px 89px; transition: transform .22s cubic-bezier(.34,1.35,.64,1), opacity .18s ease; }
.sr-pie-slice-g:hover, .sr-pie-slice-g.active { transform: scale(1.035); }
.sr-pie-slice { stroke: var(--card); stroke-width: 2.3; stroke-linejoin: round; }
.sr-pie-pct { fill: #ffffff; font-size: 11px; font-weight: 800; font-variant-numeric: tabular-nums; pointer-events: none; text-shadow: 0 1px 2px rgba(0,0,0,.35); }
.sr-pie-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 38px; pointer-events: none; }
.sr-pie-center b { font-size: 14px; font-weight: 800; line-height: 1.15; color: var(--ink); font-variant-numeric: tabular-nums; }
.sr-pie-center span { margin-top: 2px; font-size: 10.5px; font-weight: 600; color: var(--muted); max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sr-pie-legend { flex: 1; min-width: 155px; display: grid; gap: 5px; }
.sr-leg-row { display: grid; grid-template-columns: 9px minmax(0, 1fr) auto; align-items: center; gap: 8px; padding: 5px 8px; border-radius: 8.5px; font-size: 12.5px; cursor: pointer; transition: background .15s, opacity .18s; }
.sr-leg-row:hover, .sr-leg-row.on { background: var(--card-soft); }
.sr-leg-row.dim { opacity: .45; }
.sr-dot { width: 9px; height: 9px; border-radius: 2.5px; }
.sr-leg-name { font-weight: 600; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-transform: capitalize; }
.sr-leg-val { font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; white-space: nowrap; }
.sr-leg-val small { font-weight: 600; font-size: 11px; color: var(--muted); margin-left: 4px; }

/* ---------- panel: toolbar + table + pager ---------- */
.sr-panel { background: var(--card); border: 1px solid var(--card-border); border-radius: 17px; overflow: hidden; box-shadow: 0 12px 28px -24px rgba(14,90,81,.52); }
.sr-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 13px 17px; border-bottom: 1px solid var(--card-border); }
.sr-search { position: relative; flex: 1 1 260px; max-width: 420px; display: flex; align-items: center; }
.sr-search > svg { position: absolute; left: 12px; color: #5f8a82; pointer-events: none; transition: color .2s; }
.sr-search:focus-within > svg { color: var(--teal); }
.sr-search input { width: 100%; height: 39px; padding: 0 36px 0 38px; font-size: 13px; font-family: inherit; color: var(--ink); background: var(--card-soft);
  border: 1.35px solid var(--card-border); border-radius: 11px; outline: none; transition: border-color .2s, box-shadow .2s, background .2s; }
.sr-search input::placeholder { color: #86a39d; }
.sr-search input:hover { border-color: var(--teal); }
.sr-search input:focus { background: var(--card); border-color: var(--teal); box-shadow: 0 0 0 3.5px rgba(31,138,125,.12); }
.sr-clear { all: unset; cursor: pointer; position: absolute; right: 7px; width: 26px; height: 26px; display: grid; place-items: center; border-radius: 7.5px; color: #5f8a82; }
.sr-clear:hover { background: var(--mint); color: var(--teal-d); }

.sr-filtertabs { display: inline-flex; padding: 3px; border-radius: 11px; background: var(--card-soft); border: 1px solid var(--card-border); gap: 2px; }
.sr-filtertabs button { all: unset; cursor: pointer; height: 31px; padding: 0 12px; border-radius: 8px; font-size: 12.5px; font-weight: 700; color: var(--muted); transition: background .15s, color .15s; }
.sr-filtertabs button.active { background: var(--card); color: var(--teal-d); box-shadow: 0 1px 3px rgba(15,55,51,.08); }
.sr-filtertabs button.active.cancel { color: #b9382d; }

.sr-tablewrap { overflow-x: auto; }
.sr-table { width: 100%; min-width: 1020px; table-layout: fixed; border-collapse: collapse; text-align: left; }
.sr-table th { padding: 10px 14px; background: var(--card-soft); color: var(--muted); font-size: 12px; font-weight: 700; letter-spacing: .25px; white-space: nowrap; border-bottom: 1px solid var(--card-border); }
.sr-table td { padding: 9px 14px; font-size: 13px; border-bottom: 1px solid var(--card-border); vertical-align: middle; }
.sr-table tbody tr:last-child td { border-bottom: 0; }
.sr-row { animation: sr-fadein .38s ease both; animation-delay: calc(min(var(--i), 12) * 24ms); transition: background .15s; }
.sr-row:hover { background: var(--card-soft); }
@keyframes sr-fadein { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }

.sr-no { all: unset; cursor: pointer; display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: middle;
  padding: 2px 9px; border-radius: 99px; background: var(--mint); color: var(--teal-d); font-weight: 700; font-size: 12px; transition: background .2s; }
.sr-no:hover { background: #cfeadf; }
.sr-cust { min-width: 0; }
.sr-custname { font-weight: 700; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sr-custname.walk { color: var(--muted); font-weight: 500; }
.sr-custphone { font-size: 11.5px; color: var(--muted); }
.sr-type { display: inline-block; padding: 2px 9px; border-radius: 99px; background: #e0f0f7; color: #0f6d8f; font-size: 11px; font-weight: 700; letter-spacing: .03em; text-transform: uppercase; white-space: nowrap; }
.sr-num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.sr-num.sub { color: var(--text); }
.sr-num.tot { font-weight: 800; color: var(--teal-d); }
.sr-num.cancel { font-weight: 700; color: #b9382d; }
.sr-status { display: inline-flex; align-items: center; gap: 5.5px; padding: 2px 10px; border-radius: 99px; font-size: 11.5px; font-weight: 700; text-transform: capitalize; white-space: nowrap; }
.sr-status::before { content: ''; width: 5.5px; height: 5.5px; border-radius: 50%; background: currentColor; }
.sr-status.ok { background: #e8f5d6; color: #4d7c0f; }
.sr-status.wait { background: #fdf1d6; color: #9a6a0a; }
.sr-status.bad { background: #fdeceb; color: #b9382d; }
.sr-status.neutral { background: #eef1f1; color: #5b6f6b; }
.sr-date { color: var(--muted); font-size: 12px; white-space: nowrap; }

.sr-acts { display: inline-flex; gap: 3px; }
.sr-act { all: unset; cursor: pointer; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 9px; color: var(--muted); transition: background .16s, color .16s; }
.sr-act:hover { background: var(--mint); color: var(--teal-d); }

/* ---------- pager ---------- */
.sr-pager { display: flex; align-items: center; justify-content: space-between; gap: 11px; flex-wrap: wrap; padding: 10.5px 17px; border-top: 1px solid var(--card-border); background: var(--card-soft); }
.sr-pinfo { font-size: 12.5px; color: var(--muted); font-variant-numeric: tabular-nums; }
.sr-pinfo b { color: var(--ink); font-weight: 700; }
.sr-pnav { display: flex; align-items: center; gap: 10px; }
.sr-pbtn { all: unset; cursor: pointer; width: 33px; height: 33px; display: grid; place-items: center; border-radius: 10px; color: var(--text); background: var(--card);
  box-shadow: inset 0 0 0 1.35px var(--card-border); transition: background .16s, color .16s; }
.sr-pbtn:hover:not(:disabled) { background: var(--mint); color: var(--teal-d); }
.sr-pbtn:disabled { opacity: .4; cursor: not-allowed; }
.sr-ppage { min-width: 48px; text-align: center; font-size: 13px; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }

/* ---------- states ---------- */
.sr-error { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; padding: 11px 14px; border-radius: 13px;
  background: #fff4f2; color: #b42318; border: 1px solid #fcd5cf; font-size: 13px; }
.sr-error button { all: unset; cursor: pointer; font-weight: 700; padding: 4px 11px; border-radius: 8px; background: #fff; box-shadow: inset 0 0 0 1px #fcd5cf; }
.sr-skel-row { display: flex; align-items: center; gap: 20px; padding: 13px 17px; border-bottom: 1px solid var(--card-border); }
.sr-skel { height: 13px; border-radius: 7.5px; background: linear-gradient(90deg, var(--card-soft) 25%, var(--card) 37%, var(--card-soft) 63%); background-size: 400% 100%; animation: sr-shim 1.4s ease infinite; }
@keyframes sr-shim { from { background-position: 100% 0; } to { background-position: 0 0; } }
.sr-empty { padding: 52px 18px; text-align: center; }
.sr-emptyico { width: 64px; height: 64px; margin: 0 auto 14px; border-radius: 21px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.sr .sr-emptytitle { margin: 0 0 3px; font-size: 16px; font-weight: 700; color: var(--ink); }
.sr-emptytext { margin: 0 0 16px; color: var(--muted); font-size: 13px; }

@media (max-width: 1280px) { .sr-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 1120px) { .sr-charts { grid-template-columns: 1fr; } }
@media (max-width: 720px) {
  .sr-body { padding: 16px 14px 30px; }
  .sr-stats { grid-template-columns: 1fr; }
  .sr .sr-title small { display: block; margin: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .sr *, .sr *::before, .sr *::after { animation-duration: .01ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
@media print {
  .sr-noprint { display: none !important; }
  .sr { position: static !important; overflow: visible !important; inset: auto !important; background: #fff !important; }
}
`;

const money = (val) =>
  Number(val || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtK = (val) => {
  const n = Number(val || 0);
  if (n >= 1000) return `$${(n / 1000).toFixed(1)}k`;
  if (n === 0) return "0";
  return `$${Math.round(n)}`;
};

function isCancelledStatus(status) {
  const s = String(status || "").toLowerCase();
  return ["cancelled", "canceled", "void", "voided", "refunded", "failed"].includes(s);
}

function statusTone(status) {
  const s = String(status || "").toLowerCase();
  if (["completed", "paid", "done", "success"].includes(s)) return "ok";
  if (["pending", "processing", "preparing", "unpaid", "draft"].includes(s)) return "wait";
  if (isCancelledStatus(s)) return "bad";
  return "neutral";
}

function smoothPath(pts) {
  if (!pts.length) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const t = 0.25;
    const cp1x = p1.x + (p2.x - p0.x) * t;
    const cp1y = p1.y + (p2.y - p0.y) * t;
    const cp2x = p2.x - (p3.x - p1.x) * t;
    const cp2y = p2.y - (p3.y - p1.y) * t;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function SalesTrendChart({ data = [] }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const W = 760;
  const L = 56;
  const R = 22;
  const T = 32;
  const PLOT_H = 144;
  const B = 30;
  const H = T + PLOT_H + B;
  const baseY = T + PLOT_H;

  if (!data.length) return null;

  const maxVal = Math.max(1, ...data.map((d) => d.total));
  const ticks = [0, maxVal / 2, maxVal];
  const stepX = data.length > 1 ? (W - L - R) / (data.length - 1) : 0;

  const pts = data.map((d, i) => ({
    ...d,
    x: data.length > 1 ? L + i * stepX : (L + W - R) / 2,
    y: baseY - (d.total / maxVal) * PLOT_H,
  }));

  const lineD = smoothPath(pts);
  const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;

  const activeIdx = hoverIdx !== null && pts[hoverIdx] ? hoverIdx : pts.length - 1;
  const act = pts[activeIdx];
  const animKey = data.map((d) => `${d.key}:${d.total}`).join("|");

  return (
    <div className="sr-trend-wrap" onMouseLeave={() => setHoverIdx(null)}>
      <div className="sr-trend-tip">
        <small>{act.label}</small>
        <b>{fmtK(act.total)}</b>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="sr-trend-svg" role="img" aria-label="Sales trend chart">
        <defs>
          <linearGradient id="sr-area-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d96459" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#d96459" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {ticks.map((t, i) => {
          const y = baseY - (t / maxVal) * PLOT_H;
          return (
            <g key={i}>
              <line
                x1={L}
                x2={W - R}
                y1={y}
                y2={y}
                className="sr-trend-grid"
                strokeDasharray={i === 0 ? undefined : "4 4"}
              />
              <text x={L - 11} y={y + 4} textAnchor="end" className="sr-trend-axis">
                {fmtK(t)}
              </text>
            </g>
          );
        })}

        <g key={animKey}>
          <path d={areaD} fill="url(#sr-area-grad)" className="sr-trend-area" />
          <path d={lineD} pathLength="1" className="sr-trend-line" />
        </g>

        <line x1={act.x} x2={act.x} y1={act.y} y2={baseY} className="sr-trend-drop" />
        <circle cx={act.x} cy={act.y} r="9" fill="rgba(217, 100, 89, 0.22)" className="sr-trend-pulse" />
        <circle cx={act.x} cy={act.y} r="5" fill="var(--card)" stroke="#d96459" strokeWidth="2.6" />

        {pts.map((p, i) => (
          <g key={p.key}>
            <text
              x={p.x}
              y={baseY + 20}
              textAnchor="middle"
              className={`sr-trend-axis${i === activeIdx ? " active" : ""}`}
            >
              {p.label}
            </text>
            <rect
              x={p.x - Math.max(18, stepX / 2)}
              y={T - 10}
              width={Math.max(36, stepX || 60)}
              height={PLOT_H + B}
              className="sr-trend-hit"
              onMouseEnter={() => setHoverIdx(i)}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

function SalesPieChart({ segments = [], totalLabel = "Total" }) {
  const [active, setActive] = useState(null);
  const cx = 89;
  const cy = 89;
  const outerR = 82;
  const innerR = 36;
  const midR = (outerR + innerR) / 2;

  const total = segments.reduce((s, x) => s + Math.max(Number(x.value || 0), 0), 0);
  const norm = total > 0 ? total : 1;

  const polar = (deg, r) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const makeSlice = (startDeg, endDeg) => {
    const sweep = Math.min(endDeg - startDeg, 359.999);
    const large = sweep > 180 ? 1 : 0;
    const p1 = polar(startDeg, outerR);
    const p2 = polar(startDeg + sweep, outerR);
    const p3 = polar(startDeg + sweep, innerR);
    const p4 = polar(startDeg, innerR);
    return [
      `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      `A ${outerR} ${outerR} 0 ${large} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
      `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
      `A ${innerR} ${innerR} 0 ${large} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
      "Z",
    ].join(" ");
  };

  let cur = 0;
  const slices = segments.map((seg, idx) => {
    const val = Math.max(Number(seg.value || 0), 0);
    const span = (val / norm) * 360;
    const start = cur;
    const end = start + span;
    const mid = start + span / 2;
    const pct = total > 0 ? (val / total) * 100 : 0;
    cur = end;
    return {
      ...seg,
      idx,
      val,
      pct,
      span,
      path: makeSlice(start, end),
      labelPos: polar(mid, midR),
    };
  });

  const act = active !== null ? slices[active] : null;
  const wheelKey = segments.map((s) => `${s.label}:${s.value}`).join("|");

  return (
    <div className="sr-pie-wrap">
      <div className="sr-pie-box">
        <svg viewBox="0 0 178 178" role="img" aria-label="Sales share pie chart" onMouseLeave={() => setActive(null)}>
          <circle cx={cx} cy={cy} r={outerR} fill="var(--card-soft)" />
          <g key={wheelKey} className="sr-pie-wheel">
            {slices.map((s) => {
              if (s.span <= 0.2) return null;
              const isAct = active === s.idx;
              return (
                <g
                  key={s.label}
                  className={`sr-pie-slice-g${isAct ? " active" : ""}`}
                  onMouseEnter={() => setActive(s.idx)}
                  onClick={() => setActive((prev) => (prev === s.idx ? null : s.idx))}
                  style={{ opacity: active !== null && !isAct ? 0.6 : 1 }}
                >
                  <path d={s.path} fill={s.color} className="sr-pie-slice" />
                  {s.span >= 24 && (
                    <text
                      x={s.labelPos.x.toFixed(2)}
                      y={(s.labelPos.y + 4).toFixed(2)}
                      textAnchor="middle"
                      className="sr-pie-pct"
                    >
                      {Math.round(s.pct)}%
                    </text>
                  )}
                </g>
              );
            })}
          </g>
          <circle cx={cx} cy={cy} r={innerR} fill="var(--card)" stroke="var(--card-border)" strokeWidth="1.5" />
        </svg>
        <div className="sr-pie-center">
          <b>{act ? `${Math.round(act.pct)}%` : fmtK(total)}</b>
          <span title={act ? act.label : totalLabel}>{act ? act.label : totalLabel}</span>
        </div>
      </div>

      <div className="sr-pie-legend">
        {slices.map((s) => (
          <div
            key={s.label}
            className={`sr-leg-row${active === s.idx ? " on" : ""}${active !== null && active !== s.idx ? " dim" : ""}`}
            onMouseEnter={() => setActive(s.idx)}
            onMouseLeave={() => setActive(null)}
            onClick={() => setActive((prev) => (prev === s.idx ? null : s.idx))}
          >
            <i className="sr-dot" style={{ background: s.color }} />
            <span className="sr-leg-name" title={s.label}>{s.label}</span>
            <span className="sr-leg-val">
              ${money(s.val)}
              <small>{Math.round(s.pct)}%</small>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SaleReportPage() {
  const { lang, t } = useTranslation();
  const tsr = t.saleReports;

  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'cancelled'
  const [chartMode, setChartMode] = useState("monthly"); // 'daily' | 'monthly'
  const [page, setPage] = useState(1);
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_WIDTH);

  const [selectedSale, setSelectedSale] = useState(null);
  const [printPending, setPrintPending] = useState(false);

  const fmtDateTime = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return Number.isNaN(d.getTime())
      ? ""
      : d.toLocaleString(lang === "km" ? "km-KH" : "en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
  };

  useEffect(() => {
    fetchSales();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await getSalesReports();
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setSales(list);
    } catch (err) {
      console.error("Error fetching sale reports:", err);
      const msg = err?.message || tsr.fetchError;
      setErrorMsg(msg);
      toastr.error(tsr.toastErrorTitle, msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, selectedYear]);

  const availableYears = useMemo(() => {
    const years = new Set([currentYear]);
    for (const item of sales) {
      if (!item.created_at) continue;
      const d = new Date(item.created_at);
      if (!Number.isNaN(d.getTime())) years.add(d.getFullYear());
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [sales, currentYear]);

  const yearSales = useMemo(() => {
    return sales.filter((item) => {
      if (!item.created_at) return false;
      const d = new Date(item.created_at);
      return !Number.isNaN(d.getTime()) && d.getFullYear() === selectedYear;
    });
  }, [sales, selectedYear]);

  const closeSheet = () => {
    setPrintPending(false);
    setSelectedSale(null);
  };
  const openView = (s) => {
    setPrintPending(false);
    setSelectedSale(s);
  };
  const openPrint = (s) => {
    setSelectedSale(s);
    setPrintPending(true);
  };

  const filteredSales = useMemo(() => {
    const q = search.trim().toLowerCase();
    return yearSales.filter((item) => {
      if (statusFilter === "cancelled" && !isCancelledStatus(item.status)) return false;
      const customerName = item.customer?.name?.toLowerCase() || "";
      const customerPhone = item.customer?.phone?.toLowerCase() || "";
      const orderNumber = String(item.order_number || "").toLowerCase();
      return !q || customerName.includes(q) || customerPhone.includes(q) || orderNumber.includes(q);
    });
  }, [yearSales, search, statusFilter]);

  const chartData = useMemo(() => {
    if (chartMode === "monthly") {
      const months = Array.from({ length: 12 }, (_, m) => {
        const d = new Date(selectedYear, m, 1);
        return {
          key: `${selectedYear}-${String(m + 1).padStart(2, "0")}`,
          label: d.toLocaleDateString(lang === "km" ? "km-KH" : "en-US", { month: "short" }),
          total: 0,
          count: 0,
        };
      });
      for (const s of filteredSales) {
        if (!s.created_at || isCancelledStatus(s.status)) continue;
        const d = new Date(s.created_at);
        if (Number.isNaN(d.getTime()) || d.getFullYear() !== selectedYear) continue;
        const m = d.getMonth();
        months[m].total += Number(s.total_amount || 0);
        months[m].count += 1;
      }
      return months;
    }

    const map = new Map();
    for (const s of filteredSales) {
      if (!s.created_at || isCancelledStatus(s.status)) continue;
      const d = new Date(s.created_at);
      if (Number.isNaN(d.getTime())) continue;
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(lang === "km" ? "km-KH" : "en-GB", { day: "2-digit", month: "short" });
      const prev = map.get(key) || { key, label, total: 0, count: 0 };
      prev.total += Number(s.total_amount || 0);
      prev.count += 1;
      map.set(key, prev);
    }
    return Array.from(map.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-12);
  }, [filteredSales, chartMode, lang, selectedYear]);

  const pieSegments = useMemo(() => {
    const map = new Map();
    for (const s of filteredSales) {
      if (isCancelledStatus(s.status)) continue;
      const key = String(s.order_type || "Dine-in").trim() || "Dine-in";
      map.set(key, (map.get(key) || 0) + Number(s.total_amount || 0));
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([label, value], i) => ({
        label,
        value,
        color: PIE_COLORS[i % PIE_COLORS.length],
      }));
  }, [filteredSales]);

  const stats = useMemo(() => {
    const activeSales = yearSales.filter((s) => !isCancelledStatus(s.status));
    const cancelledSales = yearSales.filter((s) => isCancelledStatus(s.status));
    const totalOrders = activeSales.length;
    const totalRevenue = activeSales.reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
    const average = totalOrders ? totalRevenue / totalOrders : 0;
    const cancelCount = cancelledSales.length;
    const cancelAmount = cancelledSales.reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
    return { totalOrders, totalRevenue, average, cancelCount, cancelAmount };
  }, [yearSales]);

  const totalPages = Math.max(1, Math.ceil(filteredSales.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageItems = filteredSales.slice(start, start + PAGE_SIZE);

  const statCards = [
    { label: tsr.statTotalRevenue, value: `$${money(stats.totalRevenue)}`, icon: DollarSign, tone: "t1", cls: "money" },
    { label: tsr.statTotalOrders, value: stats.totalOrders, unit: tsr.timesSuffix, icon: ShoppingBag, tone: "t2" },
    { label: tsr.statAverage, value: `$${money(stats.average)}`, icon: TrendingUp, tone: "t3" },
    {
      label: lang === "km" ? "វិក្កយបត្រលុបចោល" : "Cancelled",
      value: stats.cancelCount,
      unit: `$${money(stats.cancelAmount)}`,
      icon: XCircle,
      tone: "t4",
      cls: "cancel",
    },
  ];

  const hasSearch = search.trim() !== "";

  return (
    <>
      <style>{css}</style>
      <ToastrContainer />
      <div className="sr">
        <div className="sr-noprint">
          <Sidebar onCollapseChange={(_, width) => setSidebarWidth(width)} />
        </div>

        <div className="sr-main sr-noprint" style={{ marginLeft: `${sidebarWidth}px` }}>
          <Appbar />

          <div className="sr-body">
            <div className="sr-head sr-in" style={{ "--d": 0 }}>
              <div className="sr-titlewrap">
                <div className="sr-titleico">
                  <ShoppingBag size={23} strokeWidth={1.95} />
                </div>
                <div>
                  <h2 className="sr-title">
                    {tsr.heading}
                    {lang === "km" && <small>Sale Reports</small>}
                  </h2>
                  <p className="sr-sub">{tsr.subHeading}</p>
                </div>
              </div>

              <div className="sr-head-actions">
                <select
                  className="sr-year-select"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  aria-label={lang === "km" ? "ជ្រើសរើសឆ្នាំ" : "Select year"}
                >
                  {availableYears.map((y) => (
                    <option key={y} value={y}>
                      {lang === "km" ? `ឆ្នាំ ${y}` : y}
                    </option>
                  ))}
                </select>

                <button className="sr-btn ghost" onClick={fetchSales} disabled={loading}>
                  <RefreshCw size={15} className={loading ? "sr-spin" : ""} />
                  <span>{tsr.refresh}</span>
                </button>
              </div>
            </div>

            <div className="sr-stats">
              {statCards.map((c, i) => {
                const Icon = c.icon;
                return (
                  <div className="sr-stat sr-in" style={{ "--d": i + 1 }} key={c.label}>
                    <div className={`sr-statico ${c.tone}`}>
                      <Icon size={20} strokeWidth={1.95} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="sr-statlabel">{c.label}</div>
                      <div className={`sr-statnum${c.cls ? ` ${c.cls}` : ""}`}>
                        {c.value}
                        {c.unit && <small>{c.unit}</small>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {!loading && filteredSales.length > 0 && (
              <div className="sr-charts sr-in" style={{ "--d": 3.5 }}>
                <div className="sr-chartcard">
                  <div className="sr-charthead">
                    <span className="sr-charttitle">
                      <span>
                        <TrendingUp size={15} />
                      </span>
                      {lang === "km" ? "និន្នាការលក់ (Sales Trend)" : "Sales Trend"}
                    </span>
                    <div className="sr-chartseg" role="group" aria-label="Chart interval">
                      <button
                        type="button"
                        className={chartMode === "daily" ? "active" : ""}
                        onClick={() => setChartMode("daily")}
                      >
                        {lang === "km" ? "ប្រចាំថ្ងៃ" : "Daily"}
                      </button>
                      <button
                        type="button"
                        className={chartMode === "monthly" ? "active" : ""}
                        onClick={() => setChartMode("monthly")}
                      >
                        {lang === "km" ? "12 ខែ" : "12M"}
                      </button>
                    </div>
                  </div>
                  <SalesTrendChart data={chartData} />
                </div>

                <div className="sr-chartcard">
                  <div className="sr-charthead">
                    <span className="sr-charttitle">
                      <span>
                        <PieChart size={15} />
                      </span>
                      {lang === "km" ? "សមាមាត្រតាមប្រភេទ" : "Sales by Type"}
                    </span>
                  </div>
                  <SalesPieChart
                    segments={pieSegments}
                    totalLabel={lang === "km" ? "សរុបលក់" : "Total Sales"}
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="sr-error" role="alert">
                <span>{errorMsg}</span>
                <button type="button" onClick={fetchSales}>
                  {tsr.tryAgain}
                </button>
              </div>
            )}

            <div className="sr-panel sr-in" style={{ "--d": 4 }}>
              <div className="sr-toolbar">
                <div className="sr-search">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder={tsr.searchPlaceholder}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label={tsr.searchPlaceholder}
                  />
                  {hasSearch && (
                    <button type="button" className="sr-clear" onClick={() => setSearch("")} aria-label={tsr.clearSearch}>
                      <X size={15} />
                    </button>
                  )}
                </div>

                <div className="sr-filtertabs" role="tablist" aria-label="Status filter">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === "all"}
                    className={statusFilter === "all" ? "active" : ""}
                    onClick={() => setStatusFilter("all")}
                  >
                    {lang === "km" ? "ទាំងអស់" : "All"} ({yearSales.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === "cancelled"}
                    className={statusFilter === "cancelled" ? "active cancel" : ""}
                    onClick={() => setStatusFilter("cancelled")}
                  >
                    {lang === "km" ? "លុបចោល" : "Cancelled"} ({stats.cancelCount})
                  </button>
                </div>
              </div>

              {loading ? (
                <div aria-busy="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div className="sr-skel-row" key={i}>
                      <div className="sr-skel" style={{ width: 108 }} />
                      <div className="sr-skel" style={{ width: "18%" }} />
                      <div className="sr-skel" style={{ width: "8%" }} />
                      <div className="sr-skel" style={{ width: "10%" }} />
                      <div className="sr-skel" style={{ width: "14%", marginLeft: "auto" }} />
                    </div>
                  ))}
                </div>
              ) : filteredSales.length === 0 ? (
                <div className="sr-empty">
                  <div className="sr-emptyico">
                    <ShoppingBag size={29} strokeWidth={1.75} />
                  </div>
                  <h3 className="sr-emptytitle">{hasSearch ? tsr.emptySearch : tsr.emptyNoData}</h3>
                  <p className="sr-emptytext">
                    {hasSearch ? tsr.emptySubSearch : tsr.emptySubNoData}
                  </p>
                  {hasSearch && (
                    <button className="sr-btn ghost" onClick={() => setSearch("")}>
                      <X size={15} />
                      <span>{tsr.clearSearch}</span>
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="sr-tablewrap">
                    <table className="sr-table">
                      <colgroup>
                        <col style={{ width: 150 }} />
                        <col />
                        <col style={{ width: 100 }} />
                        <col style={{ width: 96 }} />
                        <col style={{ width: 104 }} />
                        <col style={{ width: 104 }} />
                        <col style={{ width: 114 }} />
                        <col style={{ width: 165 }} />
                        <col style={{ width: 84 }} />
                      </colgroup>
                      <thead>
                        <tr>
                          <th>{tsr.colInvoiceNo}</th>
                          <th>{tsr.colCustomer}</th>
                          <th>{tsr.colType}</th>
                          <th style={{ textAlign: "right" }}>{tsr.colSubtotal}</th>
                          <th style={{ textAlign: "right" }}>{tsr.colTotal}</th>
                          <th style={{ textAlign: "right" }}>{lang === "km" ? "លុបចោល" : "Cancel"}</th>
                          <th style={{ textAlign: "center" }}>{tsr.colStatus}</th>
                          <th>{tsr.colDate}</th>
                          <th style={{ textAlign: "center" }}>{tsr.colActions}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageItems.map((s, idx) => {
                          const name = s.customer?.name;
                          const label = s.order_number || `#${s.id}`;
                          const isCancel = isCancelledStatus(s.status);
                          return (
                            <tr className="sr-row" style={{ "--i": idx }} key={s.id || start + idx}>
                              <td>
                                <button type="button" className="sr-no" onClick={() => openView(s)} title={label}>
                                  {label}
                                </button>
                              </td>
                              <td>
                                <div className="sr-cust">
                                  <div className={`sr-custname${name ? "" : " walk"}`}>{name || tsr.walkInCustomer}</div>
                                  {s.customer?.phone && <div className="sr-custphone">{s.customer.phone}</div>}
                                </div>
                              </td>
                              <td>
                                <span className="sr-type">{s.order_type || "Dine-in"}</span>
                              </td>
                              <td className="sr-num sub">${money(s.subtotal)}</td>
                              <td className="sr-num tot">{isCancel ? "$0.00" : `$${money(s.total_amount)}`}</td>
                              <td className="sr-num cancel">{isCancel ? `$${money(s.total_amount)}` : "-"}</td>
                              <td style={{ textAlign: "center" }}>
                                <span className={`sr-status ${statusTone(s.status)}`}>{s.status || "-"}</span>
                              </td>
                              <td className="sr-date">{fmtDateTime(s.created_at)}</td>
                              <td style={{ textAlign: "center" }}>
                                <div className="sr-acts">
                                  <button
                                    type="button"
                                    className="sr-act"
                                    onClick={() => openView(s)}
                                    title={tsr.viewTitle}
                                    aria-label={`${tsr.viewTitle} ${label}`}
                                  >
                                    <Eye size={16} />
                                  </button>
                                  <button
                                    type="button"
                                    className="sr-act"
                                    onClick={() => openPrint(s)}
                                    title={tsr.printTitle}
                                    aria-label={`${tsr.printTitle} ${label}`}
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

                  <div className="sr-pager">
                    <div className="sr-pinfo">
                      {tsr.showing} <b>{start + 1}–{start + pageItems.length}</b> {tsr.of} <b>{filteredSales.length}</b>
                    </div>
                    <div className="sr-pnav">
                      <button
                        type="button"
                        className="sr-pbtn"
                        onClick={() => setPage(safePage - 1)}
                        disabled={safePage <= 1}
                        aria-label="Previous page"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <span className="sr-ppage" aria-live="polite">
                        {safePage} / {totalPages}
                      </span>
                      <button
                        type="button"
                        className="sr-pbtn"
                        onClick={() => setPage(safePage + 1)}
                        disabled={safePage >= totalPages}
                        aria-label="Next page"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <SaleInvoiceModal
          sale={selectedSale}
          autoPrint={printPending}
          onAfterPrint={() => setPrintPending(false)}
          onClose={closeSheet}
        />
      </div>
    </>
  );
}