import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Calendar,
  RefreshCw,
  Search,
  Download,
  X,
  Wallet,
  Layers,
  Tag,
  BarChart3,
  PieChart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Layout from "../../components/Layout";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";
import { categorySpendingReport } from "../../services/reportService";

const PIE_COLORS = [
  "#1f8a7d",
  "#2f7cf6",
  "#84cc16",
  "#f59e0b",
  "#8b5cf6",
  "#64748b",
];
const OTHERS_COLOR = "#9fb5b0";
const PAGE_SIZE = 10;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.csp {
  --bg-page: radial-gradient(760px 380px at 92% -6%, rgba(127,209,194,.26), transparent 70%), #f4f9f7;
  --surface: #ffffff;
  --surface-2: #f3f9f7;
  --surface-3: #e7f1ed;
  --ink: #0f3733;
  --text: #26514b;
  --muted: #5b7873;
  --line: #e1ece8;
  --line-2: #cfe0db;
  --track: #e8f0ed;
  --grid: #e5efec;
  --axis: #7a9692;
  --teal: #1f8a7d;
  --teal-d: #176f65;
  --mint: #e4f3ee;
  --shadow: 0 10px 24px -20px rgba(14,90,81,.48);
  --shadow-lg: 0 18px 34px -20px rgba(14,90,81,.58);
  --ease: cubic-bezier(.22, 1, .36, 1);
  --spring: cubic-bezier(.34, 1.35, .64, 1);
  --r-xl: 20px;
  --r-lg: 17px;
  --r-md: 12px;
  --r-sm: 8px;
  position: relative;
  min-height: calc(100vh - 72px);
  padding: 20px 20px 40px;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  color: var(--ink);
  background: var(--bg-page);
  text-align: left;
  font-size: 13.5px;
  line-height: 1.55;
  color-scheme: light;
}
html.dark .csp, body.dark .csp, [data-theme="dark"] .csp, .dark .csp {
  --bg-page: radial-gradient(760px 380px at 92% -6%, rgba(31,138,125,.16), transparent 70%), #0a1615;
  --surface: #10211f;
  --surface-2: #17302d;
  --surface-3: #1c3330;
  --ink: #ecf5f3;
  --text: #c7dcd7;
  --muted: #8ea8a3;
  --line: #203d39;
  --line-2: #2a4944;
  --track: #1f3834;
  --grid: #1e3632;
  --axis: #84a39e;
  --teal: #2aa595;
  --teal-d: #5ed0c0;
  --mint: #163632;
  --shadow: 0 12px 26px -22px rgba(0,0,0,.72);
  --shadow-lg: 0 18px 34px -22px rgba(0,0,0,.82);
  color-scheme: dark;
}
.csp *, .csp *::before, .csp *::after { box-sizing: border-box; }
.csp h2, .csp h3, .csp p { margin: 0; font-family: inherit; }
.csp button:focus-visible, .csp input:focus-visible, .csp select:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

@keyframes csp-fade-up {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes csp-bar-grow {
  from { transform: scaleY(0); opacity: .45; }
  to { transform: scaleY(1); opacity: 1; }
}
@keyframes csp-label-in {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes csp-pie-in {
  from { opacity: 0; transform: rotate(-140deg) scale(0.88); }
  to { opacity: 1; transform: rotate(0deg) scale(1); }
}
@keyframes csp-rot { to { transform: rotate(360deg); } }

.csp-enter { animation: csp-fade-up .48s var(--ease) both; }

.csp-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.csp-head-l { display: flex; align-items: center; gap: 12px; }
.csp-head-ico {
  width: 46px;
  height: 46px;
  border-radius: 15px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65);
  box-shadow: 0 11px 20px -10px rgba(23,111,101,.62), inset 0 1px 0 rgba(255,255,255,.35);
  transition: transform .25s var(--spring);
}
.csp-head-l:hover .csp-head-ico { transform: translateY(-1px) scale(1.03); }
.csp-title { font-size: 21px; line-height: 1.35; font-weight: 800; letter-spacing: -.01em; color: var(--ink); }
.csp-sub { margin-top: 2px; color: var(--muted); font-size: 12.5px; }
.csp-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

.csp-year-select {
  height: 40px;
  padding: 0 13px;
  border-radius: var(--r-md);
  border: 1.35px solid var(--line-2);
  background: var(--surface);
  color: var(--text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  outline: none;
  box-shadow: var(--shadow);
  transition: border-color .18s var(--ease), color .18s var(--ease);
}
.csp-year-select:hover { border-color: var(--teal); color: var(--teal-d); }

.csp-seg {
  display: inline-flex;
  align-items: center;
  padding: 3.5px;
  border-radius: 12px;
  background: var(--surface-2);
  border: 1px solid var(--line);
}
.csp-seg button {
  all: unset;
  cursor: pointer;
  height: 32px;
  padding: 0 13px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--muted);
  transition: background-color .2s var(--ease), color .2s var(--ease), box-shadow .2s var(--ease), transform .15s var(--ease);
}
.csp-seg button:active { transform: scale(.97); }
.csp-seg button.active {
  background: var(--surface);
  color: var(--teal-d);
  box-shadow: 0 1px 3px rgba(15,55,51,.08);
}

.csp-date {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 40px;
  padding: 0 13px;
  border-radius: var(--r-md);
  background: var(--surface);
  border: 1.35px solid var(--line-2);
  color: var(--ink);
  box-shadow: var(--shadow);
  transition: border-color .18s var(--ease);
}
.csp-date:focus-within { border-color: var(--teal); }
.csp-date > svg { color: var(--teal); flex-shrink: 0; }
.csp-date input[type="date"] {
  border: 0;
  background: transparent;
  color: var(--ink);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  outline: none;
  cursor: pointer;
}

.csp-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 40px;
  padding: 0 15px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: var(--r-md);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
  background: var(--surface);
  border: 1.35px solid var(--line-2);
  box-shadow: var(--shadow);
  transition: transform .2s var(--spring), background-color .18s, color .18s, border-color .18s;
}
.csp-btn:hover:not(:disabled) {
  background: var(--mint);
  border-color: var(--teal);
  color: var(--teal-d);
  transform: translateY(-1.5px);
}
.csp-btn:active:not(:disabled) { transform: scale(.97); }
.csp-btn:disabled { opacity: .55; cursor: not-allowed; }
.csp-spin { animation: csp-rot .8s linear infinite; }

.csp-tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 18px; }
.csp-tile {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 17px 18px;
  border-radius: var(--r-lg);
  background: var(--surface);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  cursor: pointer;
  transition: transform .24s var(--spring), border-color .2s, box-shadow .22s, background .25s;
  min-width: 0;
}
.csp-tile:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); border-color: var(--line-2); }
.csp-tile:active { transform: translateY(-1px) scale(.99); }
.csp-tile.hero {
  border-color: transparent;
  color: #fff;
  background:
    radial-gradient(220px 110px at 100% 0%, rgba(255,255,255,.24), transparent 65%),
    linear-gradient(150deg, #19917f 0%, #0e5a51 60%, #0b463f 100%);
  box-shadow: 0 16px 28px -16px rgba(11,70,63,.68);
}
.csp-tile.hero span { color: rgba(255,255,255,.84); }
.csp-tile.hero b { color: #fff; }
.csp-t-ico {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  transition: transform .24s var(--spring);
}
.csp-tile:hover .csp-t-ico { transform: scale(1.06); }
.csp-t-ico.teal { background: rgba(255,255,255,.18); color: #fff; }
.csp-t-ico.mint { background: var(--mint); color: var(--teal-d); }
.csp-t-ico.blue { background: #e0f0f7; color: #0f6d8f; }
.csp-t-ico.leaf { background: #e8f5d6; color: #4d7c0f; }
.csp-tile span { display: block; font-size: 12px; font-weight: 600; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.csp-tile b { display: block; margin-top: 2px; font-size: 21px; font-weight: 800; line-height: 1.25; font-variant-numeric: tabular-nums; }

.csp-charts {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  gap: 14px;
  margin-bottom: 18px;
}
.csp-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  padding: 18px 20px;
  border-radius: var(--r-xl);
  background: var(--surface);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  transition: box-shadow .22s var(--ease), border-color .22s var(--ease);
}
.csp-card:hover { box-shadow: var(--shadow-lg); border-color: var(--line-2); }
.csp-chead { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding-bottom: 10px; border-bottom: 1px solid var(--line); }
.csp-ctitle { display: inline-flex; align-items: center; gap: 9px; font-size: 14.5px; font-weight: 700; color: var(--ink); }
.csp-ctitle > span { width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.csp-csub { font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 99px; background: var(--surface-2); color: var(--muted); border: 1px solid var(--line); letter-spacing: .2px; }

.csp-vbar-svg { display: block; width: 100%; height: auto; overflow: visible; }
.csp-vbar-grid { stroke: var(--grid); }
.csp-vbar-axis { font-size: 10.5px; fill: var(--axis); font-family: inherit; font-variant-numeric: tabular-nums; }
.csp-vbar-val {
  font-size: 10px;
  font-weight: 800;
  fill: var(--ink);
  font-family: inherit;
  font-variant-numeric: tabular-nums;
  animation: csp-label-in .45s var(--ease) both;
}
.csp-vbar-group { cursor: pointer; }
.csp-vbar-rect {
  transform-box: fill-box;
  transform-origin: bottom;
  animation: csp-bar-grow .68s var(--spring) both;
  transition: filter .2s var(--ease), opacity .2s var(--ease);
}
.csp-vbar-group:hover .csp-vbar-rect,
.csp-vbar-group.active .csp-vbar-rect {
  filter: brightness(1.07) drop-shadow(0 6px 12px rgba(20,108,97,.28));
}
.csp-vbar-group.dim { opacity: .45; }
.csp-vbar-group.active .csp-vbar-val { fill: var(--teal-d); }
.csp-vbar-group.active .csp-vbar-axis { fill: var(--ink); }
.csp-vbar-zero { fill: var(--line-2); transition: fill .2s var(--ease); }
.csp-vbar-group:hover .csp-vbar-zero,
.csp-vbar-group.active .csp-vbar-zero { fill: var(--teal); }

.csp-pie-wrap { display: flex; align-items: center; justify-content: center; gap: 22px; flex-wrap: wrap; flex: 1; }
.csp-pie-box { position: relative; width: 174px; height: 174px; flex-shrink: 0; }
.csp-pie-box svg { width: 100%; height: 100%; overflow: visible; }
.csp-pie-wheel { transform-origin: 87px 87px; animation: csp-pie-in .78s var(--ease) both; }
.csp-pie-empty { fill: var(--track); }
.csp-pie-hole { fill: var(--surface); stroke: var(--line); stroke-width: 1.5; }
.csp-pie-slice-g { cursor: pointer; transform-origin: 87px 87px; transition: transform .24s var(--spring), opacity .2s ease; }
.csp-pie-slice-g:hover, .csp-pie-slice-g.active { transform: scale(1.045); }
.csp-pie-slice { stroke: var(--surface); stroke-width: 2.2; stroke-linejoin: round; }
.csp-pie-pct {
  fill: #ffffff;
  font-size: 10.5px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
  text-shadow: 0 1px 2px rgba(0,0,0,.42);
}
.csp-pie-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0 42px;
  pointer-events: none;
}
.csp-pie-center b { font-size: 15px; font-weight: 800; line-height: 1.15; font-variant-numeric: tabular-nums; color: var(--ink); }
.csp-pie-center span { margin-top: 2px; font-size: 10.5px; font-weight: 600; color: var(--muted); max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.csp-pie-legend { flex: 1; min-width: 185px; display: grid; gap: 5px; }
.csp-leg-row {
  display: grid;
  grid-template-columns: 9px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 9px;
  font-size: 12.5px;
  cursor: pointer;
  transition: background .18s var(--ease), opacity .18s ease, transform .18s var(--spring);
}
.csp-leg-row:hover, .csp-leg-row.on { background: var(--surface-2); transform: translateX(2px); }
.csp-leg-row.dim { opacity: .45; }
.csp-dot { width: 9px; height: 9px; border-radius: 2.5px; }
.csp-leg-name { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.csp-leg-val { font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; }
.csp-leg-val small { font-weight: 600; font-size: 11px; color: var(--muted); margin-left: 5px; }

.csp-panel {
  border-radius: var(--r-xl);
  background: var(--surface);
  border: 1px solid var(--line);
  overflow: hidden;
  box-shadow: var(--shadow);
}
.csp-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 18px;
  background: var(--surface);
  border-bottom: 1px solid var(--line);
}
.csp-search { position: relative; display: flex; align-items: center; width: 310px; max-width: 100%; }
.csp-search > svg { position: absolute; left: 12px; color: var(--muted); pointer-events: none; }
.csp-search input {
  width: 100%;
  height: 40px;
  padding: 0 36px 0 38px;
  font: inherit;
  font-size: 13px;
  color: var(--ink);
  background: var(--surface-2);
  border: 1.35px solid var(--line);
  border-radius: var(--r-md);
  outline: none;
  transition: border-color .18s var(--ease), background-color .18s var(--ease);
}
.csp-search input:focus { border-color: var(--teal); background: var(--surface); }
.csp-x { all: unset; cursor: pointer; position: absolute; right: 7px; width: 26px; height: 26px; display: grid; place-items: center; border-radius: 8px; color: var(--muted); transition: background .15s, color .15s; }
.csp-x:hover { background: var(--mint); color: var(--teal-d); }
.csp-pill { font-size: 12px; font-weight: 700; padding: 5px 13px; border-radius: 99px; background: var(--mint); color: var(--teal-d); font-variant-numeric: tabular-nums; }

.csp-tablewrap { overflow-x: auto; }
.csp-table { width: 100%; min-width: 640px; border-collapse: collapse; text-align: left; }
.csp-table thead th {
  padding: 12px 16px;
  font-size: 12px;
  font-weight: 700;
  color: var(--muted);
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
  white-space: nowrap;
}
.csp-table tbody tr {
  border-bottom: 1px solid var(--line);
  transition: background-color .18s var(--ease), transform .18s var(--ease);
  animation: csp-fade-up .38s var(--ease) both;
}
.csp-table tbody tr:last-child { border-bottom: 0; }
.csp-table tbody tr:hover { background: var(--surface-2); }
.csp-table tbody td { padding: 12px 16px; font-size: 13.5px; vertical-align: middle; }

.csp-cat { display: flex; align-items: center; gap: 11px; }
.csp-av {
  position: relative;
  width: 36px;
  height: 36px;
  border-radius: 11px;
  flex-shrink: 0;
  overflow: hidden;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 13.5px;
  font-weight: 800;
  background: linear-gradient(145deg, #2aa595, #176f65);
}
.csp-av img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }

.csp-prog { display: flex; flex-direction: column; gap: 5px; min-width: 140px; }
.csp-bar { width: 100%; height: 6px; border-radius: 999px; background: var(--track); overflow: hidden; }
.csp-bar > i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #1f8a7d, #7ac142);
  transition: width .55s var(--ease);
}
.csp-amt { font-weight: 800; color: var(--teal-d); font-variant-numeric: tabular-nums; }
.csp-qty { font-variant-numeric: tabular-nums; color: var(--text); font-weight: 600; }
.csp-empty { padding: 48px 20px; text-align: center; color: var(--muted); }
.csp-empty b { display: block; color: var(--ink); font-size: 15px; margin-bottom: 4px; }

.csp-pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  padding: 12px 18px;
  background: var(--surface-2);
  border-top: 1px solid var(--line);
}
.csp-pager-info { font-size: 13px; font-weight: 500; color: var(--muted); font-variant-numeric: tabular-nums; }
.csp-pager-nav { display: flex; align-items: center; gap: 10px; }
.csp-page-btn {
  all: unset;
  cursor: pointer;
  width: 35px;
  height: 35px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--ink);
  background: var(--surface);
  border: 1.35px solid var(--line-2);
  transition: background-color .15s, color .15s, border-color .15s, transform .15s var(--spring);
}
.csp-page-btn:hover:not(:disabled) { background: var(--mint); border-color: var(--teal); color: var(--teal-d); transform: translateY(-1px); }
.csp-page-btn:disabled { opacity: .38; cursor: not-allowed; color: var(--muted); }
.csp-pager-ctr { min-width: 52px; text-align: center; font-size: 13.5px; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }

@media (prefers-reduced-motion: reduce) {
  .csp *, .csp *::before, .csp *::after {
    animation: none !important;
    transition: none !important;
  }
}
@media (max-width: 1200px) { .csp-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 1100px) { .csp-charts { grid-template-columns: 1fr; } }
@media (max-width: 720px) {
  .csp { padding: 18px 14px 34px; }
  .csp-tiles { grid-template-columns: 1fr; }
  .csp-search { width: 100%; }
  .csp-pager { justify-content: center; }
}
`;

const toNum = (v) => (Number.isNaN(Number(v)) ? 0 : Number(v));
const fmtMoney = (n) =>
  toNum(n).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const fmtCompactMoney = (n) => {
  const v = toNum(n);
  if (v >= 1000000) return `$${(v / 1000000).toFixed(1)}M`;
  if (v >= 10000) return `$${(v / 1000).toFixed(1)}K`;
  return `$${fmtMoney(v)}`;
};
const fmtQty = (n) => String(Number(toNum(n).toFixed(3)));
const csvCell = (x) => {
  let v = String(x ?? "");
  if (/^[=+\-@\t\r]/.test(v) && Number.isNaN(Number(v))) v = `'${v}`;
  return `"${v.replace(/"/g, '""')}"`;
};

function CategoryThumb({ name, src }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  return (
    <span className="csp-av">
      {(name || "?").trim().charAt(0).toUpperCase()}
      {src && !bad && (
        <img src={src} alt="" loading="lazy" onError={() => setBad(true)} />
      )}
    </span>
  );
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

function SpendingBarChart({ items = [], unitLabel = "units", animKey = 0 }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const W = 580;
  const L = 54;
  const R = 14;
  const T = 26;
  const PLOT_H = 148;
  const MAX_CHARS = 14;
  const ANGLE = -32;

  const n = Math.max(items.length, 1);
  const plotW = W - L - R;
  const slot = plotW / n;
  const longest = Math.max(
    1,
    ...items.map((x) =>
      Math.min(String(x.category_name || "").length, MAX_CHARS),
    ),
  );
  const rotate = n > 6 || longest * 6.2 > slot - 8;
  const B = rotate ? 66 : 30;
  const H = T + PLOT_H + B;
  const baseY = T + PLOT_H;

  const maxVal = Math.max(1, ...items.map((x) => toNum(x.display_spent)));
  const ticks = [0, maxVal / 2, maxVal];
  const yOf = (v) => T + PLOT_H * (1 - v / maxVal);
  const barW = Math.min(44, Math.max(14, slot * 0.54));
  const staggerVals = n >= 8;

  return (
    <svg
      key={animKey}
      viewBox={`0 0 ${W} ${H}`}
      className="csp-vbar-svg"
      role="img"
      aria-label="Spending by category"
      onMouseLeave={() => setHoveredIdx(null)}
    >
      <defs>
        <linearGradient id="csp-bar-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#34c0ad" />
          <stop offset="100%" stopColor="#12685d" />
        </linearGradient>
      </defs>

      {ticks.map((t, i) => {
        const gy = yOf(t);
        return (
          <g key={i}>
            <line
              x1={L}
              x2={W - R}
              y1={gy}
              y2={gy}
              className="csp-vbar-grid"
              strokeDasharray={i === 0 ? undefined : "3 4"}
            />
            <text
              x={L - 8}
              y={gy + 3.5}
              textAnchor="end"
              className="csp-vbar-axis"
            >
              {t === 0 ? "0" : Math.round(t).toLocaleString("en-US")}
            </text>
          </g>
        );
      })}

      {items.map((item, i) => {
        const name = String(item.category_name || "-");
        const val = toNum(item.display_spent);
        const bh = val > 0 ? Math.max(4, (val / maxVal) * PLOT_H) : 0;
        const bx = L + slot * i + (slot - barW) / 2;
        const by = baseY - bh;
        const shortName =
          name.length > MAX_CHARS ? `${name.slice(0, MAX_CHARS - 1)}…` : name;
        const centerX = bx + barW / 2;
        const labelY = baseY + (rotate ? 14 : 18);
        const valOffset = staggerVals && i % 2 === 1 ? 12 : 5;
        const delayMs = Math.min(i * 45, 420);
        const isActive = hoveredIdx === i;
        const isDim = hoveredIdx !== null && hoveredIdx !== i;

        return (
          <g
            key={item.category_id ?? i}
            className={`csp-vbar-group${isActive ? " active" : ""}${isDim ? " dim" : ""}`}
            onMouseEnter={() => setHoveredIdx(i)}
          >
            <title>{`${name}: $${fmtMoney(val)} (${fmtQty(item.display_qty)} ${unitLabel})`}</title>
            <rect
              x={bx - 3}
              y={T}
              width={barW + 6}
              height={PLOT_H + B - 4}
              fill="transparent"
            />
            {bh > 0 ? (
              <path
                d={makeTopRoundedBarPath(bx, by, barW, bh, 7)}
                fill="url(#csp-bar-grad)"
                className="csp-vbar-rect"
                style={{ animationDelay: `${delayMs}ms` }}
              />
            ) : (
              <rect
                x={centerX - 6}
                y={baseY - 2}
                width={12}
                height={2}
                rx={1}
                className="csp-vbar-zero"
              />
            )}
            <text
              x={centerX}
              y={Math.max(11, by - valOffset)}
              textAnchor="middle"
              className="csp-vbar-val"
              style={{ animationDelay: `${delayMs + 140}ms` }}
            >
              {val > 0 ? fmtCompactMoney(val) : "$0"}
            </text>
            <text
              x={rotate ? centerX + 4 : centerX}
              y={labelY}
              textAnchor={rotate ? "end" : "middle"}
              transform={
                rotate ? `rotate(${ANGLE} ${centerX + 4} ${labelY})` : undefined
              }
              className="csp-vbar-axis"
              style={{ fontSize: 11, fontWeight: 600 }}
            >
              {shortName}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function SpendingPieChart({
  segments = [],
  centerTop = "",
  centerBottom = "",
  spinKey = 0,
}) {
  const [active, setActive] = useState(null);
  const [clickSpin, setClickSpin] = useState(0);

  const cx = 87;
  const cy = 87;
  const outerR = 79;
  const innerR = 39;
  const midR = (outerR + innerR) / 2;

  const total = segments.reduce((s, x) => s + Math.max(toNum(x.value), 0), 0);
  const normBase = total > 0 ? total : 100;

  const polar = (angleDeg, radius) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  const makeSlice = (startDeg, endDeg) => {
    const sweep = Math.min(endDeg - startDeg, 359.999);
    const largeArc = sweep > 180 ? 1 : 0;
    const p1 = polar(startDeg, outerR);
    const p2 = polar(startDeg + sweep, outerR);
    const p3 = polar(startDeg + sweep, innerR);
    const p4 = polar(startDeg, innerR);

    return [
      `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
      `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
      `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
      "Z",
    ].join(" ");
  };

  let curDeg = 0;
  const slices = segments.map((seg, idx) => {
    const val = Math.max(toNum(seg.value), 0);
    const spanDeg = (val / normBase) * 360;
    const startDeg = curDeg;
    const endDeg = startDeg + spanDeg;
    const midDeg = startDeg + spanDeg / 2;
    const pct = total > 0 ? (val / total) * 100 : 0;
    const labelPos = polar(midDeg, midR);
    curDeg = endDeg;

    return {
      ...seg,
      idx,
      val,
      pct,
      spanDeg,
      path: makeSlice(startDeg, endDeg),
      labelPos,
    };
  });

  const act = active !== null ? slices[active] : null;
  const toggleSlice = (idx) => {
    setActive((prev) => (prev === idx ? null : idx));
    setClickSpin((k) => k + 1);
  };

  return (
    <div className="csp-pie-wrap">
      <div className="csp-pie-box">
        <svg
          viewBox="0 0 174 174"
          role="img"
          aria-label={`${centerTop} ${centerBottom}`}
          onMouseLeave={() => setActive(null)}
        >
          <circle cx={cx} cy={cy} r={outerR} className="csp-pie-empty" />
          <g key={`${spinKey}-${clickSpin}`} className="csp-pie-wheel">
            {slices.map((s) => {
              if (s.spanDeg <= 0.2) return null;
              const isHovered = active === s.idx;
              const showPct = s.spanDeg >= 26;
              return (
                <g
                  key={s.label}
                  className={`csp-pie-slice-g${isHovered ? " active" : ""}`}
                  onMouseEnter={() => setActive(s.idx)}
                  onClick={() => toggleSlice(s.idx)}
                  style={{ opacity: active !== null && !isHovered ? 0.65 : 1 }}
                >
                  <path d={s.path} fill={s.color} className="csp-pie-slice" />
                  {showPct && (
                    <text
                      x={s.labelPos.x.toFixed(2)}
                      y={(s.labelPos.y + 3.5).toFixed(2)}
                      textAnchor="middle"
                      className="csp-pie-pct"
                    >
                      {Math.round(s.pct)}%
                    </text>
                  )}
                </g>
              );
            })}
          </g>
          <circle cx={cx} cy={cy} r={innerR} className="csp-pie-hole" />
        </svg>
        <div className="csp-pie-center">
          <b>{act ? `${Math.round(act.pct)}%` : centerTop}</b>
          <span title={act ? act.label : centerBottom}>
            {act ? act.label : centerBottom}
          </span>
        </div>
      </div>

      <div className="csp-pie-legend">
        {slices.map((s) => (
          <div
            key={s.label}
            className={`csp-leg-row${active === s.idx ? " on" : ""}${active !== null && active !== s.idx ? " dim" : ""}`}
            onMouseEnter={() => setActive(s.idx)}
            onMouseLeave={() => setActive(null)}
            onClick={() => toggleSlice(s.idx)}
          >
            <i className="csp-dot" style={{ background: s.color }} />
            <span className="csp-leg-name" title={s.label}>
              {s.label}
            </span>
            <span className="csp-leg-val">
              ${fmtMoney(s.val)}
              <small>{Math.round(s.pct)}%</small>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CategorySpendingPage() {
  const { t, lang } = useTranslation();
  const isKm = lang === "km" || lang === "kh";
  const tr = (km, en) => (isKm ? km : en);
  const tc = t.categorySpending || {};

  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [availableYears, setAvailableYears] = useState([currentYear]);

  const [mode, setMode] = useState("daily");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [rows, setRows] = useState([]);
  const [dailyTotal, setDailyTotal] = useState(0);
  const [overallTotal, setOverallTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [spinKey, setSpinKey] = useState(0);
  const reqId = useRef(0);

  const fetchSpending = async (
    targetDate = date,
    targetYear = selectedYear,
  ) => {
    const id = ++reqId.current;
    try {
      setLoading(true);
      const raw = await categorySpendingReport({
        date: targetDate,
        year: targetYear,
      });
      if (id !== reqId.current) return;

      const payload =
        raw?.data && !Array.isArray(raw.data) ? raw.data : raw || {};
      const list = Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(raw)
          ? raw
          : [];
      const computedDaily = list.reduce(
        (sum, item) => sum + toNum(item.total_spent),
        0,
      );
      const computedOverall = list.reduce(
        (sum, item) => sum + toNum(item.overall_spent ?? item.total_spent),
        0,
      );

      if (
        Array.isArray(payload.available_years) &&
        payload.available_years.length > 0
      ) {
        setAvailableYears(payload.available_years);
      }

      setRows(list);
      setDailyTotal(
        payload.daily_total !== undefined
          ? toNum(payload.daily_total)
          : payload.grand_total !== undefined
            ? toNum(payload.grand_total)
            : computedDaily,
      );
      setOverallTotal(
        payload.overall_total !== undefined
          ? toNum(payload.overall_total)
          : computedOverall,
      );
      setPage(1);
      setSpinKey((k) => k + 1);
    } catch (err) {
      if (id !== reqId.current) return;
      console.error("Error loading category spending:", err);
      toastr.error(
        tc.toastErrorTitle || "Error",
        err?.message || tc.toastErrorMsg || "Failed to load category spending",
      );
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpending(date, selectedYear);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, selectedYear]);

  useEffect(() => {
    setPage(1);
  }, [search, mode]);

  const activeTotal = mode === "all" ? overallTotal : dailyTotal;

  const displayRows = useMemo(() => {
    return rows.map((r) => ({
      ...r,
      display_spent:
        mode === "all"
          ? r.overall_spent !== undefined
            ? toNum(r.overall_spent)
            : toNum(r.total_spent)
          : toNum(r.total_spent),
      display_qty:
        mode === "all"
          ? r.overall_qty !== undefined
            ? toNum(r.overall_qty)
            : toNum(r.total_qty)
          : toNum(r.total_qty),
    }));
  }, [rows, mode]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...displayRows].sort(
      (a, b) => toNum(b.display_spent) - toNum(a.display_spent),
    );
    if (!q) return sorted;
    return sorted.filter((r) =>
      String(r.category_name || "")
        .toLowerCase()
        .includes(q),
    );
  }, [displayRows, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const endIdx = Math.min(startIdx + PAGE_SIZE, filtered.length);
  const paginatedRows = useMemo(
    () => filtered.slice(startIdx, endIdx),
    [filtered, startIdx, endIdx],
  );

  const topCategory = useMemo(() => {
    if (!displayRows.length) return "-";
    const sorted = [...displayRows].sort(
      (a, b) => toNum(b.display_spent) - toNum(a.display_spent),
    );
    return toNum(sorted[0].display_spent) > 0 ? sorted[0].category_name : "-";
  }, [displayRows]);

  const pieSegments = useMemo(() => {
    const positive = [...filtered]
      .filter((x) => toNum(x.display_spent) > 0)
      .sort((a, b) => toNum(b.display_spent) - toNum(a.display_spent));
    const topFive = positive.slice(0, 5);
    const segs = topFive.map((item, idx) => ({
      label: item.category_name || "-",
      value: toNum(item.display_spent),
      color: PIE_COLORS[idx % PIE_COLORS.length],
    }));
    const rest = positive
      .slice(5)
      .reduce((s, x) => s + toNum(x.display_spent), 0);
    if (rest > 0) {
      segs.push({
        label: tr("ផ្សេងៗ", "Others"),
        value: rest,
        color: OTHERS_COLOR,
      });
    }
    return segs;
  }, [filtered, isKm]);

  const pieTotal = useMemo(
    () => pieSegments.reduce((s, x) => s + toNum(x.value), 0),
    [pieSegments],
  );

  const exportCsv = () => {
    const headers = [
      tc.colIndex || "#",
      mode === "all" ? "Year" : "Date",
      tc.colCategory || "Category",
      tc.colQuantity || "Total Quantity",
      tc.colTotalSpent || "Total Spent",
    ];
    const body = filtered.map((r, i) => [
      i + 1,
      mode === "all" ? selectedYear : date,
      r.category_name || "",
      fmtQty(r.display_qty),
      toNum(r.display_spent).toFixed(2),
    ]);
    const csv =
      "\uFEFF" +
      [headers, ...body].map((r) => r.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tc.filePrefix || "category-spending"}-${mode === "all" ? selectedYear : date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="csp">
        <div className="csp-top csp-enter">
          <div className="csp-head-l">
            <div className="csp-head-ico">
              <Wallet size={22} strokeWidth={1.9} />
            </div>
            <div>
              <h2 className="csp-title">
                {mode === "all"
                  ? tr(
                      "ចំណាយទិញស្តុកទាំងអស់តាម Category",
                      "All-Time Spending by Category",
                    )
                  : tc.heading || "Daily Spending by Category"}
              </h2>
              <p className="csp-sub">
                {mode === "all"
                  ? tr(
                      "ពិនិត្យចំណាយទិញចូលសរុបទាំងអស់តាមប្រភេទទំនិញ",
                      "View total purchase spending across all time by category",
                    )
                  : tc.subHeading ||
                    "View daily purchase spending broken down by category"}
              </p>
            </div>
          </div>

          <div className="csp-actions">
            <select
              className="csp-year-select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              aria-label={tr("ជ្រើសរើសឆ្នាំ", "Select year")}
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {isKm ? `ឆ្នាំ ${y}` : y}
                </option>
              ))}
            </select>

            <div className="csp-seg" role="group" aria-label="View mode">
              <button
                type="button"
                className={mode === "daily" ? "active" : ""}
                onClick={() => {
                  setMode("daily");
                  setSpinKey((k) => k + 1);
                }}
              >
                {tr("ប្រចាំថ្ងៃ", "Daily")}
              </button>
              <button
                type="button"
                className={mode === "all" ? "active" : ""}
                onClick={() => {
                  setMode("all");
                  setSpinKey((k) => k + 1);
                }}
              >
                {tr("ទាំងអស់", "All Time")}
              </button>
            </div>

            {mode === "daily" && (
              <label className="csp-date">
                <Calendar size={15} />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  aria-label={tc.selectDate || "Select report date"}
                />
              </label>
            )}

            <button
              type="button"
              className="csp-btn"
              onClick={exportCsv}
              disabled={filtered.length === 0}
            >
              <Download size={14} />
              {tc.exportCsv || "Export CSV"}
            </button>
            <button
              type="button"
              className="csp-btn"
              onClick={() => fetchSpending(date, selectedYear)}
              disabled={loading}
            >
              <RefreshCw size={14} className={loading ? "csp-spin" : ""} />
              {tc.refresh || "Refresh"}
            </button>
          </div>
        </div>

        <div className="csp-tiles csp-enter" style={{ animationDelay: "60ms" }}>
          <div
            className={`csp-tile${mode === "daily" ? " hero" : ""}`}
            onClick={() => {
              setMode("daily");
              setSpinKey((k) => k + 1);
            }}
          >
            <div className={`csp-t-ico ${mode === "daily" ? "teal" : "mint"}`}>
              <Wallet size={20} strokeWidth={1.9} />
            </div>
            <div style={{ minWidth: 0 }}>
              <span>{tr("ចំណាយប្រចាំថ្ងៃ", "Daily Spending")}</span>
              <b>${fmtMoney(dailyTotal)}</b>
            </div>
          </div>

          <div
            className={`csp-tile${mode === "all" ? " hero" : ""}`}
            onClick={() => {
              setMode("all");
              setSpinKey((k) => k + 1);
            }}
          >
            <div className={`csp-t-ico ${mode === "all" ? "teal" : "mint"}`}>
              <Wallet size={20} strokeWidth={1.9} />
            </div>
            <div style={{ minWidth: 0 }}>
              <span>{tr("ចំណាយសរុបទាំងអស់", "Overall Total Spending")}</span>
              <b>${fmtMoney(overallTotal)}</b>
            </div>
          </div>

          <div className="csp-tile">
            <div className="csp-t-ico blue">
              <Layers size={20} strokeWidth={1.9} />
            </div>
            <div style={{ minWidth: 0 }}>
              <span>{tc.tileCategories || "Categories"}</span>
              <b>{rows.length.toLocaleString("en-US")}</b>
            </div>
          </div>

          <div className="csp-tile">
            <div className="csp-t-ico leaf">
              <Tag size={20} strokeWidth={1.9} />
            </div>
            <div style={{ minWidth: 0 }}>
              <span>{tc.tileTopCategory || "Highest Spending Category"}</span>
              <b
                title={topCategory}
                style={{
                  fontSize: 16.5,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {topCategory}
              </b>
            </div>
          </div>
        </div>

        {!loading && filtered.length > 0 && (
          <div className="csp-charts csp-enter" style={{ animationDelay: "120ms" }}>
            <section className="csp-card">
              <div className="csp-chead">
                <span className="csp-ctitle">
                  <span>
                    <BarChart3 size={16} />
                  </span>
                  {tc.chartTitle || "Spending Chart by Category"}
                </span>
                <span className="csp-csub">
                  {mode === "all"
                    ? isKm
                      ? `ឆ្នាំ ${selectedYear}`
                      : selectedYear
                    : date}
                </span>
              </div>
              <SpendingBarChart
                items={filtered}
                unitLabel={tc.unitLabel || "units"}
                animKey={`${spinKey}-${mode}-${selectedYear}`}
              />
            </section>

            <section className="csp-card">
              <div className="csp-chead">
                <span className="csp-ctitle">
                  <span>
                    <PieChart size={16} />
                  </span>
                  {tr(
                    "សមាមាត្រចំណាយតាម Category",
                    "Spending Share by Category",
                  )}
                </span>
                <span className="csp-csub">
                  {tr("កំពូល ៥ មុខ", "Top 5 share")}
                </span>
              </div>
              <SpendingPieChart
                segments={pieSegments}
                centerTop={fmtCompactMoney(pieTotal)}
                centerBottom={tr("សរុបចំណាយ", "Total Spent")}
                spinKey={spinKey}
              />
            </section>
          </div>
        )}

        <section className="csp-panel csp-enter" style={{ animationDelay: "180ms" }}>
          <div className="csp-tools">
            <div className="csp-search">
              <Search size={15} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tc.searchPlaceholder || "Search category name..."}
                aria-label={tc.searchPlaceholder || "Search category"}
              />
              {search && (
                <button
                  type="button"
                  className="csp-x"
                  onClick={() => setSearch("")}
                  aria-label={tc.clearSearch || "Clear search"}
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <span className="csp-pill">
              {filtered.length} {tc.categoriesCount || "categories"}
            </span>
          </div>

          <div className="csp-tablewrap">
            {loading ? (
              <div className="csp-empty">
                {tc.loading || "Loading spending data..."}
              </div>
            ) : filtered.length === 0 ? (
              <div className="csp-empty">
                <b>{tc.emptyTitle || "No spending records found"}</b>
                <div>
                  {tc.emptyHint || "Try another date or search keyword"}
                </div>
              </div>
            ) : (
              <table className="csp-table">
                <thead>
                  <tr>
                    <th style={{ width: 56 }}>{tc.colIndex || "#"}</th>
                    <th>{tc.colCategory || "Category"}</th>
                    <th style={{ width: 150 }}>
                      {tc.colQuantity || "Quantity"}
                    </th>
                    <th style={{ width: 180 }}>{tc.colShare || "Share"}</th>
                    <th style={{ textAlign: "right", width: 160 }}>
                      {tc.colTotalSpent || "Total Spent"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRows.map((item, idx) => {
                    const spent = toNum(item.display_spent);
                    const pct =
                      activeTotal > 0
                        ? Math.min(100, Math.round((spent / activeTotal) * 100))
                        : 0;
                    return (
                      <tr
                        key={item.category_id ?? startIdx + idx}
                        style={{ animationDelay: `${Math.min(idx * 30, 240)}ms` }}
                      >
                        <td style={{ color: "var(--muted)", fontWeight: 700 }}>
                          {startIdx + idx + 1}
                        </td>
                        <td>
                          <div className="csp-cat">
                            <CategoryThumb
                              name={item.category_name}
                              src={item.category_image}
                            />
                            <b>{item.category_name || "-"}</b>
                          </div>
                        </td>
                        <td className="csp-qty">
                          {fmtQty(item.display_qty)} {tc.unitLabel || "units"}
                        </td>
                        <td>
                          <div className="csp-prog">
                            <span
                              style={{
                                fontSize: 12,
                                fontWeight: 700,
                                color: "var(--muted)",
                              }}
                            >
                              {pct}%
                            </span>
                            <div className="csp-bar">
                              <i style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </td>
                        <td style={{ textAlign: "right" }} className="csp-amt">
                          ${fmtMoney(spent)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {!loading && filtered.length > 0 && (
            <div
              className="csp-pager"
              role="navigation"
              aria-label="Pagination"
            >
              <div className="csp-pager-info">
                {tr(
                  `បង្ហាញ ${startIdx + 1}–${endIdx} នៃ ${filtered.length}`,
                  `Showing ${startIdx + 1}–${endIdx} of ${filtered.length}`,
                )}
              </div>

              <div className="csp-pager-nav">
                <button
                  type="button"
                  className="csp-page-btn"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} strokeWidth={1.8} />
                </button>

                <span className="csp-pager-ctr">
                  {safePage} / {totalPages}
                </span>

                <button
                  type="button"
                  className="csp-page-btn"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                >
                  <ChevronRight size={18} strokeWidth={1.8} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}