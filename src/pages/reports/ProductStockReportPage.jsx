// src/pages/reports/ProductStockReportPage.jsx
import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Award,
  RefreshCw,
  Package,
  Search,
  Download,
  X,
  ShoppingBag,
  Layers,
  TrendingUp,
  BarChart3,
  PieChart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Layout from "../../components/Layout";
import ToastrContainer, { toastr } from "../../components/Toastr";
import {
  getLowStockReports,
  getTopSellingReports,
} from "../../services/reportService";
import { listproduct } from "../../services/productService";
import { resolveProductImage } from "../../services/api";
import { useTranslation } from "../../utils/translations";

const PAGE_SIZE = 10;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.psr {
  --bg-page: linear-gradient(180deg, #f4fbf9 0%, #f8fcfa 240px, transparent 100%);
  --surface: #ffffff;
  --surface-2: #f4f9f7;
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
  --shadow: 0 1px 0 rgba(15,55,51,.04), 0 8px 18px -16px rgba(14,90,81,.45);
  --shadow-lg: 0 2px 0 rgba(15,55,51,.05), 0 14px 26px -18px rgba(14,90,81,.55);
  --out: #d9564a;
  --out-bg: #fdeceb;
  --out-fg: #b9382d;
  --low: #d9961b;
  --low-bg: #fdf1d6;
  --low-fg: #9a6a0a;
  --ok-bg: #e8f5d6;
  --ok-fg: #4d7c0f;
  --ease: cubic-bezier(.22, 1, .36, 1);
  --spring: cubic-bezier(.34, 1.35, .64, 1);
  --r-lg: 16px;
  --r-md: 12px;
  --r-sm: 8px;
  position: relative;
  min-height: calc(100vh - 72px);
  padding: 24px 28px 42px;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  color: var(--ink);
  background: var(--bg-page);
  text-align: left;
  font-size: 13.5px;
  line-height: 1.55;
  color-scheme: light;
}
html.dark .psr, body.dark .psr, [data-theme="dark"] .psr, .dark .psr {
  --bg-page: linear-gradient(180deg, #0d1c1a 0%, #0b1514 240px, #0b1514 100%);
  --surface: #11211f;
  --surface-2: #162926;
  --surface-3: #1c3330;
  --ink: #ecfdf5;
  --text: #bfe0d8;
  --muted: #8ca8a3;
  --line: #1f3834;
  --line-2: #2a4944;
  --track: #1f3834;
  --grid: #1e3632;
  --axis: #84a39e;
  --teal: #2dd4bf;
  --teal-d: #5eead4;
  --mint: rgba(45,212,191,.14);
  --shadow: 0 2px 6px rgba(0,0,0,.28), 0 16px 30px -22px rgba(0,0,0,.72);
  --shadow-lg: 0 8px 18px rgba(0,0,0,.36), 0 22px 38px -22px rgba(0,0,0,.82);
  --out: #f87171;
  --out-bg: rgba(239,68,68,.18);
  --out-fg: #fca5a5;
  --low: #fbbf24;
  --low-bg: rgba(245,158,11,.18);
  --low-fg: #fbbf24;
  --ok-bg: rgba(132,204,22,.16);
  --ok-fg: #bef264;
  color-scheme: dark;
}
.psr *, .psr *::before, .psr *::after { box-sizing: border-box; }
.psr h2, .psr h3, .psr p { margin: 0; font-family: inherit; }
.psr button:focus-visible, .psr input:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

/* ---------- header ---------- */
.psr-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
  animation: psr-up .55s var(--ease) both;
}
.psr-head-l { display: flex; align-items: center; gap: 12px; }
.psr-head-ico {
  width: 44px;
  height: 44px;
  border-radius: var(--r-md);
  flex-shrink: 0;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65);
  box-shadow: 0 10px 18px -10px rgba(23,111,101,.6), inset 0 1px 0 rgba(255,255,255,.3);
}
.psr .psr-title { font-size: 20px; line-height: 1.4; font-weight: 800; letter-spacing: -0.25px; color: var(--ink); }
.psr .psr-sub { margin-top: 1px; color: var(--muted); font-size: 13px; line-height: 1.55; }
.psr-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

.psr-seg {
  position: relative;
  display: inline-grid;
  grid-template-columns: 1fr 1fr;
  padding: 3px;
  border-radius: var(--r-md);
  background: var(--surface-3);
  border: 1px solid var(--line);
}
.psr-thumb-seg {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 3px;
  width: calc(50% - 3px);
  border-radius: var(--r-sm);
  transition: transform .3s var(--spring), background .25s, box-shadow .25s;
  background: linear-gradient(135deg, #e0645a, #b9382d);
  box-shadow: 0 6px 12px -6px rgba(185,56,45,.65);
}
.psr-seg[data-tab="top-selling"] .psr-thumb-seg {
  transform: translateX(100%);
  background: linear-gradient(135deg, #25998b, #176f65);
  box-shadow: 0 6px 12px -6px rgba(23,111,101,.65);
}
.psr-tab {
  all: unset;
  position: relative;
  z-index: 1;
  cursor: pointer;
  height: 34px;
  padding: 0 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: var(--r-sm);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: .15px;
  color: var(--muted);
  white-space: nowrap;
  transition: color .2s ease;
}
.psr-tab:hover { color: var(--ink); }
.psr-tab.on, .psr-tab.on:hover { color: #fff; }

.psr-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  height: 38px;
  padding: 0 14px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: var(--r-md);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
  background: var(--surface);
  border: 1px solid var(--line-2);
  box-shadow: var(--shadow);
  transition: transform .2s var(--ease), background-color .2s, color .2s, border-color .2s;
}
.psr-btn:hover:not(:disabled) {
  background: var(--mint);
  border-color: var(--teal);
  color: var(--teal-d);
  transform: translateY(-1px);
}
.psr-btn:active:not(:disabled) { transform: scale(.97); }
.psr-btn:disabled { opacity: .55; cursor: not-allowed; }
.psr-spin { animation: psr-rot .8s linear infinite; }

/* ---------- tiles ---------- */
.psr-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-bottom: 18px; }
.psr-tile {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  border-radius: var(--r-lg);
  background: var(--surface);
  border: 1px solid var(--line-2);
  box-shadow: var(--shadow);
  transition: transform .24s var(--ease), box-shadow .24s var(--ease), border-color .2s;
  animation: psr-up .55s var(--ease) var(--d, 0ms) backwards;
}
.psr-tile:hover { transform: translateY(-2px); border-color: rgba(31,138,125,.38); box-shadow: var(--shadow-lg); }
.psr-tile.hero {
  border-color: transparent;
  color: #fff;
  box-shadow: 0 14px 26px -16px rgba(11,70,63,.7);
  background:
    radial-gradient(220px 110px at 100% 0%, rgba(200,241,105,.2), transparent 65%),
    linear-gradient(150deg, #19917f 0%, #0e5a51 60%, #0b463f 100%);
}
.psr-tile.hero span { color: rgba(255,255,255,.82); }
.psr-tile.hero b { color: #fff; }
.psr-t-ico {
  width: 46px;
  height: 46px;
  border-radius: var(--r-md);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.psr-t-ico.teal { background: rgba(255,255,255,.18); color: #fff; }
.psr-t-ico.red { background: var(--out-bg); color: var(--out-fg); }
.psr-t-ico.amber { background: var(--low-bg); color: var(--low-fg); }
.psr-t-ico.green { background: var(--ok-bg); color: var(--ok-fg); }
.psr-tile span { display: block; font-size: 12.5px; font-weight: 600; color: var(--muted); }
.psr-tile b { display: block; margin-top: 2px; font-size: 22px; font-weight: 800; line-height: 1.25; letter-spacing: -0.25px; font-variant-numeric: tabular-nums; }

/* ---------- charts ---------- */
.psr-charts { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 14px; margin-bottom: 18px; }
.psr-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
  min-width: 0;
  padding: 18px 20px;
  border-radius: var(--r-lg);
  background: var(--surface);
  border: 1px solid var(--line);
  border-top: 3px solid var(--teal);
  box-shadow: var(--shadow);
  transition: transform .25s var(--ease), box-shadow .25s var(--ease), border-color .2s;
  animation: psr-up .55s var(--ease) var(--d, 100ms) backwards;
}
.psr-card:hover { transform: translateY(-2px); border-color: rgba(31,138,125,.26); border-top-color: var(--teal); box-shadow: var(--shadow-lg); }
.psr-chead { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.psr-ctitle { display: inline-flex; align-items: center; gap: 9px; font-size: 14.5px; font-weight: 700; color: var(--ink); }
.psr-ctitle > span { width: 30px; height: 30px; border-radius: var(--r-sm); display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.psr-csub { font-size: 10.5px; font-weight: 700; padding: 3px 10px; border-radius: var(--r-sm); background: var(--surface-3); color: var(--muted); border: 1px solid var(--line); text-transform: uppercase; letter-spacing: .3px; }

/* vertical column bar chart */
@keyframes psr-growy { from { transform: scaleY(0); } to { transform: scaleY(1); } }
.psr-vbar-svg { display: block; width: 100%; height: auto; overflow: visible; }
.psr-vbar-grid { stroke: var(--grid); }
.psr-vbar-axis { font-size: 10.5px; fill: var(--axis); font-family: inherit; font-variant-numeric: tabular-nums; }
.psr-vbar-val { font-size: 10.5px; font-weight: 800; fill: var(--ink); font-family: inherit; font-variant-numeric: tabular-nums; }
.psr-vbar-col {
  transform-box: fill-box;
  transform-origin: bottom;
  animation: psr-growy .75s var(--ease) backwards;
  transition: filter .18s ease, opacity .18s ease;
}
.psr-vbar-g { cursor: pointer; transition: opacity .18s ease; }
.psr-vbar-g:hover .psr-vbar-col { filter: brightness(1.08); }
.psr-legend { display: flex; gap: 14px; flex-wrap: wrap; font-size: 12px; color: var(--muted); font-weight: 600; padding-top: 6px; border-top: 1px dashed var(--line-2); }
.psr-legend span { display: inline-flex; align-items: center; gap: 6px; }
.psr-legend i { width: 9px; height: 9px; border-radius: 2px; display: inline-block; }

/* Pie Chart */
@keyframes psr-pie-spin-in {
  from { opacity: 0; transform: rotate(-160deg) scale(0.86); }
  to { opacity: 1; transform: rotate(0deg) scale(1); }
}
.psr-donut {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 16px;
  flex-wrap: nowrap;
  min-width: 0;
  margin: auto 0;
}
.psr-donut-svg { position: relative; width: 156px; height: 156px; flex-shrink: 0; }
.psr-donut-svg svg { width: 100%; height: 100%; overflow: visible; }
.psr-pie-wheel { transform-origin: 78px 78px; animation: psr-pie-spin-in .78s var(--ease) both; }
.psr-pie-empty { fill: var(--track); }
.psr-pie-hole { fill: var(--surface); stroke: var(--line); stroke-width: 1; }
.psr-pie-slice-g { cursor: pointer; transform-origin: 78px 78px; transition: transform .25s var(--spring), opacity .2s ease; }
.psr-pie-slice-g:hover, .psr-pie-slice-g.active { transform: scale(1.03); }
.psr-pie-slice { stroke: var(--surface); stroke-width: 2; stroke-linejoin: round; transition: opacity .16s ease; }
.psr-pie-pct { fill: #ffffff; font-size: 11px; font-weight: 800; font-variant-numeric: tabular-nums; pointer-events: none; text-shadow: 0 1px 2px rgba(0,0,0,.35); }
.psr-d-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0 40px;
  pointer-events: none;
}
.psr-d-center b { font-size: 19px; font-weight: 800; line-height: 1.15; font-variant-numeric: tabular-nums; color: var(--ink); }
.psr-d-center span { font-size: 10.5px; font-weight: 600; color: var(--muted); max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.psr-d-legend { flex: 1; min-width: 0; display: grid; gap: 3px; }
.psr-leg-row {
  display: grid;
  grid-template-columns: 9px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  padding: 4px 7px;
  border-radius: var(--r-sm);
  font-size: 12.5px;
  cursor: pointer;
  transition: background .15s, opacity .18s;
}
.psr-leg-row:hover, .psr-leg-row.on { background: var(--surface-2); }
.psr-leg-row.dim { opacity: .45; }
.psr-dot { width: 9px; height: 9px; border-radius: 2px; }
.psr-leg-name { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.psr-leg-val { font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; }
.psr-leg-val small { font-weight: 600; font-size: 11px; color: var(--muted); margin-left: 4px; }

/* ---------- panel & table ---------- */
.psr-panel {
  border-radius: var(--r-lg);
  background: var(--surface);
  border: 1px solid var(--line);
  border-top: 3px solid var(--teal);
  overflow: hidden;
  box-shadow: var(--shadow);
  animation: psr-up .55s var(--ease) 140ms backwards;
}
.psr-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 18px;
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
}
.psr-tools-l { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; flex: 1; }
.psr-search { position: relative; display: flex; align-items: center; width: 290px; max-width: 100%; }
.psr-search > svg { position: absolute; left: 12px; color: var(--muted); pointer-events: none; transition: color .2s; }
.psr-search:focus-within > svg { color: var(--teal); }
.psr-search input {
  width: 100%;
  height: 38px;
  padding: 0 34px 0 36px;
  font: inherit;
  font-size: 13px;
  color: var(--ink);
  background: var(--surface);
  border: 1.5px solid var(--line-2);
  border-radius: var(--r-md);
  outline: none;
  transition: border-color .2s, box-shadow .2s;
}
.psr-search input::placeholder { color: var(--muted); opacity: .85; }
.psr-search input:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.14); }
.psr-x { all: unset; cursor: pointer; position: absolute; right: 7px; width: 24px; height: 24px; display: grid; place-items: center; border-radius: var(--r-sm); color: var(--muted); transition: background .2s, color .2s; }
.psr-x:hover { background: var(--mint); color: var(--teal-d); }
.psr-subchips { display: flex; gap: 2px; padding: 3px; border-radius: var(--r-md); background: var(--surface-3); border: 1px solid var(--line); }
.psr-subchip {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 30px;
  padding: 0 11px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: var(--r-sm);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--muted);
  white-space: nowrap;
  transition: background .2s, color .2s, box-shadow .2s;
}
.psr-subchip:hover { color: var(--ink); }
.psr-subchip.on { background: var(--surface); color: var(--teal-d); box-shadow: 0 2px 6px -3px rgba(14,90,81,.45), 0 0 0 1px var(--line); }
.psr-count-pill { font-size: 12px; font-weight: 700; padding: 3px 11px; border-radius: var(--r-sm); background: var(--mint); color: var(--teal-d); font-variant-numeric: tabular-nums; }

.psr-tablewrap { overflow-x: auto; }
.psr-table { width: 100%; min-width: 740px; border-collapse: collapse; text-align: left; }
.psr-table thead th {
  padding: 8px 14px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .6px;
  text-transform: uppercase;
  color: var(--muted);
  background: var(--surface-2);
  border-bottom: 2px solid var(--line-2);
  white-space: nowrap;
}
.psr-table tbody tr {
  border-bottom: 1px solid var(--line);
  transition: background-color .16s ease, box-shadow .16s ease;
  animation: psr-slide .32s var(--ease) calc(var(--i) * 20ms) backwards;
}
.psr-table tbody tr:last-child { border-bottom: 0; }
.psr-table tbody tr:hover { background: var(--surface-2); box-shadow: inset 3px 0 0 var(--teal); }
.psr-table tbody td { padding: 8px 14px; font-size: 13px; vertical-align: middle; }
.psr-rank { display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: var(--r-sm); font-size: 11px; font-weight: 800; background: var(--surface-3); color: var(--muted); font-variant-numeric: tabular-nums; }
.psr-rank.top1 { background: #fde68a; color: #854d0e; }
.psr-rank.top2 { background: #e2e8f0; color: #334155; }
.psr-rank.top3 { background: #fed7aa; color: #9a3412; }
.psr-prod { display: flex; align-items: center; gap: 11px; min-width: 0; }
.psr-thumb {
  position: relative;
  width: 32px;
  height: 32px;
  border-radius: 7px;
  flex-shrink: 0;
  overflow: hidden;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 13px;
  font-weight: 800;
  background: linear-gradient(145deg, var(--c1), var(--c2));
}
.psr-thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background: var(--surface-2); }
.psr-prod b { display: block; font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 300px; }
.psr-prod small { display: block; font-size: 11px; color: var(--muted); }
.psr-prog { display: flex; flex-direction: column; gap: 3px; min-width: 130px; }
.psr-bar { width: 100%; height: 4px; border-radius: 999px; background: var(--track); overflow: hidden; }
.psr-bar > i { display: block; height: 100%; border-radius: 999px; transition: width .5s var(--ease); }
.psr-bar.out > i { background: linear-gradient(90deg, #ee8a80, var(--out)); }
.psr-bar.low > i { background: linear-gradient(90deg, #efbf5a, var(--low)); }
.psr-bar.top > i { background: linear-gradient(90deg, #3bb5a4, #8cc63f); }
.psr-metric { display: inline-flex; align-items: center; gap: 5px; padding: 1px 7px; border-radius: var(--r-sm); font-size: 11px; font-weight: 700; font-variant-numeric: tabular-nums; width: fit-content; }
.psr-metric.out { background: var(--out-bg); color: var(--out-fg); }
.psr-metric.low { background: var(--low-bg); color: var(--low-fg); }
.psr-metric.top { background: var(--mint); color: var(--teal-d); }
.psr-need { font-size: 11px; color: var(--muted); font-variant-numeric: tabular-nums; }
.psr-act-btn {
  all: unset;
  cursor: pointer;
  height: 27px;
  padding: 0 10px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border-radius: var(--r-sm);
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .3px;
  color: var(--teal-d);
  background: var(--mint);
  border: 1px solid rgba(31,138,125,.2);
  transition: background-color .18s, color .18s, transform .15s;
}
.psr-act-btn:hover { background: var(--teal); color: #fff; transform: translateY(-1px); }
.psr-empty { padding: 48px 20px; text-align: center; color: var(--muted); }
.psr-empty b { display: block; color: var(--ink); font-size: 15px; margin-bottom: 4px; }
.psr-emptyico { width: 58px; height: 58px; margin: 0 auto 12px; border-radius: var(--r-md); display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.psr-skel { display: flex; align-items: center; gap: 20px; height: 56px; margin: 0 18px; border-bottom: 1px solid var(--line); }
.psr-skel i { display: block; height: 13px; border-radius: 5px; background: linear-gradient(90deg, var(--track) 25%, var(--surface-2) 37%, var(--track) 63%); background-size: 400% 100%; animation: psr-shine 1.4s ease infinite; }
.psr-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 11px 18px; border-top: 1px solid var(--line); background: var(--surface-2); color: var(--muted); font-size: 12.5px; font-variant-numeric: tabular-nums; }
.psr-foot b { color: var(--ink); }
.psr-pager { display: flex; align-items: center; gap: 10px; }
.psr-pg {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: var(--r-sm);
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--line-2);
  transition: background .18s, color .18s, border-color .18s;
}
.psr-pg:hover:not(:disabled) { background: var(--mint); color: var(--teal-d); border-color: var(--teal); }
.psr-pg:disabled { opacity: .4; cursor: not-allowed; }
.psr-pager span { min-width: 46px; text-align: center; font-size: 13px; font-weight: 700; color: var(--ink); }

@keyframes psr-up { from { opacity: 0; transform: translateY(10px); } }
@keyframes psr-slide { from { opacity: 0; transform: translateY(5px); } }
@keyframes psr-shine { from { background-position: 100% 0; } to { background-position: 0 0; } }
@keyframes psr-rot { to { transform: rotate(360deg); } }

@media (max-width: 1180px) { .psr-charts { grid-template-columns: 1fr; } }
@media (max-width: 900px) { .psr-tiles { grid-template-columns: 1fr; } }
@media (max-width: 720px) {
  .psr { padding: 18px 14px 34px; }
  .psr-search { width: 100%; }
}
@media (max-width: 600px) {
  .psr-donut { flex-direction: column; align-items: stretch; }
  .psr-donut-svg { margin: 0 auto; }
}
@media (prefers-reduced-motion: reduce) {
  .psr *, .psr *::before, .psr *::after { animation-duration: .01ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
`;

const DONUT_COLORS = [
  "#1f8a7d",
  "#8cc63f",
  "#4d9fc2",
  "#d9961b",
  "#d9564a",
  "#8b7fe0",
];
const OTHERS_COLOR = "#9fb5b0";
const PALETTE = [
  ["#2aa595", "#176f65"],
  ["#4d9fc2", "#0f6d8f"],
  ["#8cc63f", "#4d7c0f"],
  ["#e8b04a", "#c27a0e"],
  ["#ee8a80", "#b9382d"],
  ["#8b7fe0", "#5b4bc4"],
];
const colorFor = (name = "") => {
  let h = 0;
  for (let i = 0; i < name.length; i += 1)
    h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
};

const toNum = (raw) => {
  const n = Number(raw);
  return Number.isNaN(n) ? 0 : n;
};
const getQty = (item) => toNum(item?.stock_quantity ?? 0);
const getAlert = (item) => toNum(item?.alert_quantity ?? 0);
const isOutOfStock = (item) => getQty(item) <= getAlert(item);
const getSold = (item) =>
  toNum(item?.total_sold ?? item?.sold_quantity ?? item?.sold ?? 0);
const qtyText = (q) => String(Number(Number(q || 0).toFixed(3)));
const shortQty = (q) => {
  const n = Number(q || 0);
  if (n >= 1000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}K`;
  return String(Math.round(n));
};
const csvCell = (x) => {
  let v = String(x ?? "");
  if (/^[=+\-@\t\r]/.test(v) && Number.isNaN(Number(v))) v = `'${v}`;
  return `"${v.replace(/"/g, '""')}"`;
};

function resolveItemMeta(item, productMap) {
  const pid = item?.product_id ?? item?.id;
  const matched =
    pid !== undefined && pid !== null ? productMap[String(pid)] : null;
  const merged = { ...(matched || {}), ...(item || {}) };
  const name =
    merged?.name ||
    merged?.product_name ||
    merged?.product?.name ||
    merged?.title ||
    (pid ? `Product #${pid}` : "Product");
  const sku = merged?.sku || merged?.product?.sku || "";
  const imgSrc =
    merged?.image_url ||
    merged?.product?.image_url ||
    (merged?.image ? resolveProductImage(merged) : "");
  const stock_quantity = getQty(merged);
  const alert_quantity = getAlert(merged);
  return { name, sku, imgSrc, pid, matched, stock_quantity, alert_quantity };
}

function niceCeiling(maxVal) {
  const v = Number(maxVal || 0);
  if (v <= 0) return 10;
  if (v <= 10) return Math.ceil(v / 2) * 2;
  if (v <= 50) return Math.ceil(v / 10) * 10;
  if (v <= 200) return Math.ceil(v / 25) * 25;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const step = pow / 2;
  return Math.ceil((v * 1.1) / step) * step;
}

function useCountUp(target, duration = 700) {
  const [v, setV] = useState(0);
  const fromRef = useRef(0);
  useEffect(() => {
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      fromRef.current = target;
      setV(target);
      return undefined;
    }
    const from = fromRef.current;
    let raf;
    let start;
    const tick = (t) => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / duration, 1);
      const val = from + (target - from) * (1 - Math.pow(1 - p, 3));
      fromRef.current = val;
      setV(val);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

function Tile({ label, value, icon: Icon, tone, hero, delay, isText }) {
  const n = useCountUp(isText ? 0 : toNum(value));
  return (
    <div
      className={`psr-tile${hero ? " hero" : ""}`}
      style={{ "--d": `${delay}ms` }}
    >
      <div className={`psr-t-ico ${tone}`}>
        <Icon size={20} strokeWidth={1.9} />
      </div>
      <div style={{ minWidth: 0 }}>
        <span>{label}</span>
        {isText ? (
          <b
            title={String(value)}
            style={{
              fontSize: 16.5,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {value}
          </b>
        ) : (
          <b>{Math.round(n).toLocaleString("en-US")}</b>
        )}
      </div>
    </div>
  );
}

function Thumb({ src, name }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  const [c1, c2] = colorFor(name);
  return (
    <div className="psr-thumb" style={{ "--c1": c1, "--c2": c2 }}>
      {(name || "?").trim().charAt(0).toUpperCase()}
      {src && !bad && (
        <img src={src} alt="" loading="lazy" onError={() => setBad(true)} />
      )}
    </div>
  );
}

function ColumnBarChart({ bars = [], mode = "top-selling" }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  useEffect(() => {
    setHoverIdx(null);
  }, [mode, bars]);

  const W = 540;
  const L = 40;
  const R = 12;
  const T = 22;
  const PLOT_H = 140;
  const MAX_CHARS = 16;
  const ANGLE = -35;

  const n = Math.max(bars.length, 1);
  const plotW = W - L - R;
  const slot = plotW / n;
  const longest = Math.max(
    1,
    ...bars.map((b) => Math.min(String(b.name).length, MAX_CHARS)),
  );
  const labelW = longest * 6.4;
  const rotate = labelW > slot - 8;
  const B = rotate
    ? Math.min(72, Math.round(labelW * Math.sin((35 * Math.PI) / 180)) + 24)
    : 30;
  const plotH = PLOT_H;
  const H = T + plotH + B;
  const baseY = T + plotH;

  const getBarValue = (b) =>
    mode === "low-stock" ? Number(b.qty || 0) : Number(b.sold || 0);
  const rawMax = Math.max(
    1,
    ...bars.map((b) =>
      mode === "low-stock"
        ? Math.max(Number(b.qty || 0), Number(b.alertQty || 0))
        : Number(b.sold || 0),
    ),
  );
  const yMax = niceCeiling(rawMax);
  const ticks = [0, yMax / 3, (yMax * 2) / 3, yMax];
  const yOf = (v) => T + plotH * (1 - v / (yMax || 1));

  const barW = Math.min(46, Math.max(18, slot * 0.52));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="psr-vbar-svg"
      role="img"
      aria-label={
        mode === "low-stock"
          ? "Stock level bar chart"
          : "Top selling products bar chart"
      }
      onMouseLeave={() => setHoverIdx(null)}
    >
      <defs>
        <linearGradient id="psr-vbar-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7ac142" />
          <stop offset="100%" stopColor="#1f8a7d" />
        </linearGradient>
        <linearGradient id="psr-vbar-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9ad65c" />
          <stop offset="100%" stopColor="#26a696" />
        </linearGradient>
        <linearGradient id="psr-vbar-out" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ee8a80" />
          <stop offset="100%" stopColor="#d9564a" />
        </linearGradient>
        <linearGradient id="psr-vbar-low" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#efbf5a" />
          <stop offset="100%" stopColor="#d9961b" />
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
              className="psr-vbar-grid"
              strokeDasharray={i === 0 ? undefined : "3 4"}
            />
            <text
              x={L - 8}
              y={gy + 3.5}
              textAnchor="end"
              className="psr-vbar-axis"
            >
              {t === 0 ? "0" : shortQty(t)}
            </text>
          </g>
        );
      })}

      {bars.map((b, i) => {
        const val = getBarValue(b);
        const bh = val > 0 ? Math.max(4, (val / (yMax || 1)) * plotH) : 0;
        const bx = L + slot * i + (slot - barW) / 2;
        const by = baseY - bh;
        const isHover = hoverIdx === i;
        const shortName =
          b.name.length > MAX_CHARS
            ? `${b.name.slice(0, MAX_CHARS - 1)}…`
            : b.name;
        const centerX = bx + barW / 2;
        const labelY = baseY + (rotate ? 14 : 18);

        const fillUrl =
          mode === "low-stock"
            ? b.isOut
              ? "url(#psr-vbar-out)"
              : "url(#psr-vbar-low)"
            : i === 0 || isHover
              ? "url(#psr-vbar-top)"
              : "url(#psr-vbar-grad)";

        const topText =
          mode === "low-stock"
            ? `${qtyText(val)}${b.alertQty > 0 ? `/${qtyText(b.alertQty)}` : ""}`
            : Number(val).toLocaleString("en-US");

        return (
          <g
            key={b.key}
            className="psr-vbar-g"
            onMouseEnter={() => setHoverIdx(i)}
            style={{ opacity: hoverIdx !== null && !isHover ? 0.65 : 1 }}
          >
            <title>
              {mode === "low-stock"
                ? `${b.name}: Stock ${qtyText(val)} / Alert ${qtyText(b.alertQty)}`
                : `${b.name}: ${qtyText(val)} (${b.share}%)`}
            </title>
            {bh > 0 && (
              <rect
                x={bx}
                y={by}
                width={barW}
                height={bh}
                rx="0"
                fill={fillUrl}
                className="psr-vbar-col"
                style={{ animationDelay: `${i * 45}ms` }}
              />
            )}
            <text
              x={centerX}
              y={Math.max(12, by - 5)}
              textAnchor="middle"
              className="psr-vbar-val"
            >
              {topText}
            </text>
            <text
              x={rotate ? centerX + 4 : centerX}
              y={labelY}
              textAnchor={rotate ? "end" : "middle"}
              transform={
                rotate ? `rotate(${ANGLE} ${centerX + 4} ${labelY})` : undefined
              }
              className="psr-vbar-axis"
              style={{
                fontWeight: isHover ? 800 : 600,
                fill: isHover ? "var(--ink)" : "var(--axis)",
                fontSize: 11.5,
              }}
            >
              {shortName}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function DonutChart({
  segments = [],
  centerTop = "",
  centerBottom = "",
  spinKey = 0,
}) {
  const [active, setActive] = useState(null);
  const [clickSpin, setClickSpin] = useState(0);

  const cx = 78;
  const cy = 78;
  const outerR = 72;
  const innerR = 31;
  const midR = (outerR + innerR) / 2;

  const total = segments.reduce(
    (s, x) => s + Math.max(Number(x.value || 0), 0),
    0,
  );
  const normBase = total > 0 ? total : 100;

  const polar = (angleDeg, radius) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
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
    const val = Math.max(Number(seg.value || 0), 0);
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
  const triggerSpin = (idx = null) => {
    setActive((prev) => (idx !== null && prev === idx ? null : idx));
    setClickSpin((k) => k + 1);
  };

  return (
    <div className="psr-donut">
      <div className="psr-donut-svg">
        <svg
          viewBox="0 0 156 156"
          role="img"
          aria-label={`${centerTop} ${centerBottom}`}
          onMouseLeave={() => setActive(null)}
        >
          <circle cx={cx} cy={cy} r={outerR} className="psr-pie-empty" />
          <g key={`${spinKey}-${clickSpin}`} className="psr-pie-wheel">
            {slices.map((s) => {
              if (s.spanDeg <= 0.2) return null;
              const isHovered = active === s.idx;
              const isFull = total > 0 && s.pct >= 99.9;
              const showSlicePct = !isFull && s.spanDeg >= 24;
              return (
                <g
                  key={s.label}
                  className={`psr-pie-slice-g${isHovered ? " active" : ""}`}
                  onMouseEnter={() => setActive(s.idx)}
                  onClick={() => triggerSpin(s.idx)}
                  style={{ opacity: active !== null && !isHovered ? 0.65 : 1 }}
                >
                  {isFull ? (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={outerR}
                      fill={s.color}
                      className="psr-pie-slice"
                    />
                  ) : (
                    <path d={s.path} fill={s.color} className="psr-pie-slice" />
                  )}
                  {showSlicePct && (
                    <text
                      x={s.labelPos.x.toFixed(2)}
                      y={(s.labelPos.y + 4).toFixed(2)}
                      textAnchor="middle"
                      className="psr-pie-pct"
                    >
                      {Math.round(s.pct)}%
                    </text>
                  )}
                </g>
              );
            })}
          </g>
          <circle cx={cx} cy={cy} r={innerR} className="psr-pie-hole" />
        </svg>
        <div className="psr-d-center">
          <b>{act ? `${Math.round(act.pct)}%` : centerTop}</b>
          <span title={act ? act.label : centerBottom}>
            {act ? act.label : centerBottom}
          </span>
        </div>
      </div>

      <div className="psr-d-legend">
        {slices.map((s) => (
          <div
            key={s.label}
            className={`psr-leg-row${active === s.idx ? " on" : ""}${active !== null && active !== s.idx ? " dim" : ""}`}
            onMouseEnter={() => setActive(s.idx)}
            onMouseLeave={() => setActive(null)}
            onClick={() => triggerSpin(s.idx)}
          >
            <i className="psr-dot" style={{ background: s.color }} />
            <span className="psr-leg-name" title={s.label}>
              {s.label}
            </span>
            <span className="psr-leg-val">
              {qtyText(s.val)}
              <small>{Math.round(s.pct)}%</small>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProductStockReportPage() {
  const navigate = useNavigate();
  const { lang } = useTranslation();
  const isKm = lang === "km" || lang === "kh";
  const tr = useCallback((km, en) => (isKm ? km : en), [isKm]);

  const [tab, setTab] = useState("low-stock");
  const [stockFilter, setStockFilter] = useState("all"); // 'all' | 'out' | 'low'
  const [dataList, setDataList] = useState([]);
  const [productMap, setProductMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [spinKey, setSpinKey] = useState(0);
  const reqId = useRef(0);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const pRes = await listproduct();
        if (!active) return;
        const rawList = Array.isArray(pRes)
          ? pRes
          : pRes?.data?.data || pRes?.data || pRes?.products || [];
        const map = {};
        rawList.forEach((p) => {
          if (p?.id !== undefined && p?.id !== null) map[String(p.id)] = p;
        });
        setProductMap(map);
      } catch {
        // Ignore if products endpoint fails
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const fetchData = useCallback(
    async (activeTab) => {
      const id = ++reqId.current;
      try {
        setLoading(true);
        const res =
          activeTab === "low-stock"
            ? await getLowStockReports()
            : await getTopSellingReports();
        if (id !== reqId.current) return;
        const list = Array.isArray(res)
          ? res
          : res?.data?.data || res?.data || [];
        setDataList(Array.isArray(list) ? list : []);
        setSpinKey((k) => k + 1);
      } catch (err) {
        if (id !== reqId.current) return;
        console.error("Error fetching product report:", err);
        toastr.error(
          tr("បរាជ័យ", "Error"),
          err?.message ||
            tr("មិនអាចទាញយករបាយការណ៍បានទេ", "Failed to load product report"),
        );
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    },
    [tr],
  );

  useEffect(() => {
    setStockFilter("all");
    setPage(1);
    setDataList([]);
    fetchData(tab);
  }, [tab, fetchData]);

  const normalizedLowStockList = useMemo(
    () =>
      dataList.map((item) => {
        const resolved = resolveItemMeta(item, productMap);
        return {
          ...item,
          stock_quantity: resolved.stock_quantity,
          alert_quantity: resolved.alert_quantity,
        };
      }),
    [dataList, productMap],
  );

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    const source = tab === "low-stock" ? normalizedLowStockList : dataList;
    return source.filter((item) => {
      if (tab === "low-stock") {
        const out = isOutOfStock(item);
        if (stockFilter === "out" && !out) return false;
        if (stockFilter === "low" && out) return false;
      }
      if (!q) return true;
      const { name, sku, pid } = resolveItemMeta(item, productMap);
      return (
        String(name).toLowerCase().includes(q) ||
        String(sku).toLowerCase().includes(q) ||
        String(pid ?? "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [dataList, normalizedLowStockList, search, tab, stockFilter, productMap]);

  useEffect(() => setPage(1), [search, stockFilter]);

  const counts = useMemo(() => {
    const out = normalizedLowStockList.filter((i) => isOutOfStock(i)).length;
    return {
      all: normalizedLowStockList.length,
      out,
      low: normalizedLowStockList.length - out,
    };
  }, [normalizedLowStockList]);

  const summary = useMemo(() => {
    if (tab === "low-stock") {
      return {
        total: normalizedLowStockList.length,
        primaryLabel: tr("អស់ស្តុក (Out of Stock)", "Out of Stock"),
        primaryVal: counts.out,
        secondaryLabel: tr("ជិតអស់ស្តុក (Low Stock)", "Low Stock"),
        secondaryVal: counts.low,
      };
    }
    const first = dataList[0];
    return {
      total: dataList.length,
      primaryLabel: tr("ចំនួនលក់សរុប", "Total Sold Units"),
      primaryVal: dataList.reduce((acc, i) => acc + getSold(i), 0),
      secondaryLabel: tr("លក់ដាច់លេខ ១", "Top #1 Product"),
      secondaryVal: first ? resolveItemMeta(first, productMap).name : "-",
    };
  }, [dataList, normalizedLowStockList, counts, tab, tr, productMap]);

  const chart = useMemo(() => {
    if (tab === "low-stock") {
      const out = filteredList.filter((i) => isOutOfStock(i)).length;
      const low = filteredList.length - out;
      const bars = [...filteredList]
        .map((item, idx) => {
          const qty = getQty(item);
          const alertQty = getAlert(item);
          const ratio =
            alertQty > 0 ? Math.min(qty / alertQty, 1) : qty > 0 ? 0.5 : 0;
          return {
            key: item.id ?? item.product_id ?? idx,
            name: resolveItemMeta(item, productMap).name,
            qty,
            alertQty,
            ratio,
            isOut: isOutOfStock(item),
          };
        })
        .sort((a, b) => a.ratio - b.ratio)
        .slice(0, 8);
      return {
        bars,
        donut: [
          {
            label: tr("អស់ស្តុក (≤ Alert)", "Out of stock"),
            value: out,
            color: "#d9564a",
          },
          {
            label: tr("ជិតអស់ស្តុក", "Low stock"),
            value: low,
            color: "#d9961b",
          },
        ],
        centerTop: String(filteredList.length),
        centerBottom: tr("មុខទំនិញ", "Items"),
      };
    }

    const sorted = [...filteredList].sort((a, b) => getSold(b) - getSold(a));
    const topCols = sorted.slice(0, 10);
    const topDonut = sorted.slice(0, 5);
    const totalSold = filteredList.reduce((acc, i) => acc + getSold(i), 0);
    const bars = topCols.map((item, idx) => ({
      key: item.id ?? item.product_id ?? idx,
      name: resolveItemMeta(item, productMap).name,
      sold: getSold(item),
      share: totalSold > 0 ? Math.round((getSold(item) / totalSold) * 100) : 0,
    }));
    const donut = topDonut.map((item, idx) => ({
      label: resolveItemMeta(item, productMap).name,
      value: getSold(item),
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
    }));
    const rest = totalSold - topDonut.reduce((s, i) => s + getSold(i), 0);
    if (rest > 0)
      donut.push({
        label: tr("ផ្សេងៗ", "Others"),
        value: rest,
        color: OTHERS_COLOR,
      });
    return {
      bars,
      donut,
      centerTop: Math.round(totalSold).toLocaleString("en-US"),
      centerBottom: tr("លក់សរុប", "Total Sold"),
    };
  }, [filteredList, tab, tr, productMap]);

  const maxSold = useMemo(
    () => Math.max(1, ...filteredList.map((i) => getSold(i))),
    [filteredList],
  );
  const totalSoldAll = useMemo(
    () => filteredList.reduce((s, i) => s + getSold(i), 0),
    [filteredList],
  );

  const pages = Math.max(1, Math.ceil(filteredList.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = filteredList.slice(start, start + PAGE_SIZE);

  const handleGoPurchase = (item) => {
    const { name, pid, matched } = resolveItemMeta(item, productMap);
    const normalizedProd = { ...(matched || {}), ...item, id: pid, name };
    navigate(`/purchase?product_id=${encodeURIComponent(pid ?? "")}`, {
      state: { preselectedProduct: normalizedProd, fromStockAlert: true },
    });
  };

  const exportCsv = () => {
    const headers =
      tab === "low-stock"
        ? ["#", "Product Name", "SKU", "Stock Quantity", "Alert Quantity"]
        : ["#", "Product Name", "SKU", "Total Sold"];
    const rowsCsv = filteredList.map((item, idx) => {
      const { name, sku } = resolveItemMeta(item, productMap);
      return tab === "low-stock"
        ? [idx + 1, name, sku || "-", getQty(item), getAlert(item)]
        : [idx + 1, name, sku || "-", getSold(item)];
    });
    const csv =
      "\uFEFF" +
      [headers, ...rowsCsv].map((r) => r.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tab}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const showCharts = !loading && filteredList.length > 0;

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="psr">
        <div className="psr-top">
          <div className="psr-head-l">
            <div className="psr-head-ico">
              <Package size={22} strokeWidth={1.9} />
            </div>
            <div>
              <h2 className="psr-title">
                {tr("របាយការណ៍ស្តុក និងទំនិញ", "Product & Stock Reports")}
              </h2>
              <p className="psr-sub">
                {tr(
                  "តាមដានទំនិញជិតអស់/អស់ស្តុក និងទំនិញលក់ដាច់ជាងគេ",
                  "Track low/out-of-stock inventory and top-selling products",
                )}
              </p>
            </div>
          </div>

          <div className="psr-actions">
            <div className="psr-seg" data-tab={tab} role="tablist">
              <span className="psr-thumb-seg" />
              <button
                type="button"
                role="tab"
                aria-selected={tab === "low-stock"}
                className={`psr-tab${tab === "low-stock" ? " on" : ""}`}
                onClick={() => setTab("low-stock")}
              >
                <AlertTriangle size={14} />
                {tr("ជិតអស់ស្តុក", "Low Stock")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "top-selling"}
                className={`psr-tab${tab === "top-selling" ? " on" : ""}`}
                onClick={() => setTab("top-selling")}
              >
                <Award size={14} />
                {tr("លក់ដាច់ជាងគេ", "Top Selling")}
              </button>
            </div>

            <button
              type="button"
              className="psr-btn"
              onClick={exportCsv}
              disabled={filteredList.length === 0}
            >
              <Download size={14} />
              {tr("ទាញយក CSV", "Export CSV")}
            </button>
            <button
              type="button"
              className="psr-btn"
              onClick={() => fetchData(tab)}
              disabled={loading}
            >
              <RefreshCw size={14} className={loading ? "psr-spin" : ""} />
              {tr("ផ្ទុកឡើងវិញ", "Refresh")}
            </button>
          </div>
        </div>

        <div className="psr-tiles">
          <Tile
            hero
            delay={0}
            tone="teal"
            icon={Layers}
            label={
              tab === "low-stock"
                ? tr("ទំនិញត្រូវតាមដានស្តុក", "Tracked Stock Items")
                : tr("មុខទំនិញក្នុងរបាយការណ៍", "Reported Products")
            }
            value={summary.total}
          />
          <Tile
            delay={60}
            tone={tab === "low-stock" ? "red" : "green"}
            icon={tab === "low-stock" ? AlertTriangle : TrendingUp}
            label={summary.primaryLabel}
            value={summary.primaryVal}
          />
          <Tile
            delay={120}
            tone={tab === "low-stock" ? "amber" : "green"}
            icon={tab === "low-stock" ? Package : Award}
            label={summary.secondaryLabel}
            value={summary.secondaryVal}
            isText={tab === "top-selling"}
          />
        </div>

        {showCharts && (
          <div className="psr-charts" key={tab}>
            <section className="psr-card">
              <div className="psr-chead">
                <span className="psr-ctitle">
                  <span>
                    <BarChart3 size={16} />
                  </span>
                  {tab === "low-stock"
                    ? tr(
                        "កម្រិតស្តុក ធៀបនឹងកម្រិតព្រមាន",
                        "Stock Level vs Alert Level",
                      )
                    : tr(
                        "ទំនិញលក់ដាច់ជាងគេ (Top Selling)",
                        "Top Best-Selling Products",
                      )}
                </span>
                <span className="psr-csub">
                  {tab === "low-stock"
                    ? tr("៨ មុខបន្ទាន់បំផុត", "8 most urgent")
                    : tr("គិតជាឯកតា (Units)", "In units")}
                </span>
              </div>

              <ColumnBarChart bars={chart.bars} mode={tab} />

              {tab === "low-stock" && (
                <div className="psr-legend">
                  <span>
                    <i style={{ background: "var(--out)" }} />{" "}
                    {tr("អស់ស្តុក (≤ Alert)", "Out of stock")}
                  </span>
                  <span>
                    <i style={{ background: "var(--low)" }} />{" "}
                    {tr("ជិតអស់ស្តុក", "Low stock")}
                  </span>
                </div>
              )}
            </section>

            <section className="psr-card" style={{ "--d": "140ms" }}>
              <div className="psr-chead">
                <span className="psr-ctitle">
                  <span>
                    <PieChart size={16} />
                  </span>
                  {tab === "low-stock"
                    ? tr("សមាមាត្រអស់ស្តុក vs ជិតអស់", "Out vs Low Stock Ratio")
                    : tr("ចំណែកលក់តាមទំនិញ", "Sales Share by Product")}
                </span>
                <span className="psr-csub">
                  {tab === "low-stock"
                    ? tr("តាមស្ថានភាព", "By status")
                    : tr("កំពូល ៥ មុខ", "Top 5 share")}
                </span>
              </div>
              <DonutChart
                segments={chart.donut}
                centerTop={chart.centerTop}
                centerBottom={chart.centerBottom}
                spinKey={spinKey}
              />
            </section>
          </div>
        )}

        <section className="psr-panel">
          <div className="psr-tools">
            <div className="psr-tools-l">
              <div className="psr-search">
                <Search size={15} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={tr(
                    "ស្វែងរកឈ្មោះទំនិញ ឬ SKU...",
                    "Search product name or SKU...",
                  )}
                  aria-label="Search report products"
                />
                {search && (
                  <button
                    type="button"
                    className="psr-x"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {tab === "low-stock" && (
                <div
                  className="psr-subchips"
                  role="group"
                  aria-label="Stock status filter"
                >
                  {[
                    ["all", tr("ទាំងអស់", "All"), counts.all],
                    ["out", tr("អស់ស្តុក", "Out"), counts.out],
                    ["low", tr("ជិតអស់", "Low"), counts.low],
                  ].map(([k, label, n]) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={stockFilter === k}
                      className={`psr-subchip${stockFilter === k ? " on" : ""}`}
                      onClick={() => setStockFilter(k)}
                    >
                      {label}
                      <span
                        className="psr-count-pill"
                        style={{ padding: "0 7px" }}
                      >
                        {n}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className="psr-count-pill">
              {filteredList.length} {tr("មុខទំនិញ", "items")}
            </span>
          </div>

          <div className="psr-tablewrap">
            {loading ? (
              <div aria-busy="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div className="psr-skel" key={i}>
                    <i style={{ width: 26, height: 26, borderRadius: 6 }} />
                    <i style={{ width: 38, height: 38, borderRadius: 8 }} />
                    <i style={{ width: "24%" }} />
                    <i style={{ width: "14%", marginLeft: "auto" }} />
                  </div>
                ))}
              </div>
            ) : filteredList.length === 0 ? (
              <div className="psr-empty">
                <div className="psr-emptyico">
                  <Package size={26} strokeWidth={1.7} />
                </div>
                <b>{tr("មិនមានទិន្នន័យទេ", "No report data found")}</b>
                <div>
                  {tr(
                    "សាកល្បងផ្លាស់ប្តូរ Tab, Filter ឬពាក្យស្វែងរក",
                    "Try switching tabs, filters, or search keywords",
                  )}
                </div>
              </div>
            ) : (
              <table className="psr-table">
                <thead>
                  <tr>
                    <th style={{ width: 58 }}>#</th>
                    <th>{tr("ឈ្មោះទំនិញ", "Product")}</th>
                    <th style={{ width: 220 }}>
                      {tab === "low-stock"
                        ? tr("ស្ថានភាពស្តុក", "Stock Status")
                        : tr("ចំនួនលក់សរុប", "Total Sold")}
                    </th>
                    {tab === "low-stock" && (
                      <th style={{ textAlign: "right", width: 145 }}>
                        {tr("សកម្មភាព", "Action")}
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((item, i) => {
                    const idx = start + i;
                    const { name, sku, imgSrc, pid } = resolveItemMeta(
                      item,
                      productMap,
                    );
                    const qty = getQty(item);
                    const alertQty = getAlert(item);
                    const sold = getSold(item);
                    const isOut = isOutOfStock(item);
                    const rankCls =
                      tab === "top-selling" && idx < 3 ? `top${idx + 1}` : "";
                    const lowRatio =
                      alertQty > 0
                        ? Math.max(
                            4,
                            Math.min(100, Math.round((qty / alertQty) * 100)),
                          )
                        : isOut
                          ? 4
                          : 40;
                    const soldRatio = Math.max(
                      4,
                      Math.min(100, Math.round((sold / maxSold) * 100)),
                    );
                    const need = alertQty > 0 ? Math.max(alertQty - qty, 0) : 0;
                    const share =
                      totalSoldAll > 0
                        ? Math.round((sold / totalSoldAll) * 100)
                        : 0;

                    return (
                      <tr
                        key={item.id ?? item.product_id ?? idx}
                        style={{ "--i": i }}
                      >
                        <td>
                          <span className={`psr-rank ${rankCls}`}>
                            {idx + 1}
                          </span>
                        </td>
                        <td>
                          <div className="psr-prod">
                            <Thumb src={imgSrc} name={name} />
                            <div style={{ minWidth: 0 }}>
                              <b title={name}>{name}</b>
                              <small>
                                {sku || `ID #${pid ?? "-"}`}
                                {tab === "low-stock" && alertQty > 0
                                  ? ` · Alert ≤ ${qtyText(alertQty)}`
                                  : ""}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>
                          {tab === "low-stock" ? (
                            <div className="psr-prog">
                              <span
                                className={`psr-metric ${isOut ? "out" : "low"}`}
                              >
                                <AlertTriangle size={12} />
                                {isOut
                                  ? tr(
                                      `អស់ស្តុក (${qtyText(qty)})`,
                                      `Out (${qtyText(qty)})`,
                                    )
                                  : `${qtyText(qty)} ${tr("ឯកតា", "units")}`}
                              </span>
                              <div
                                className={`psr-bar ${isOut ? "out" : "low"}`}
                              >
                                <i style={{ width: `${lowRatio}%` }} />
                              </div>
                              {need > 0 && (
                                <span className="psr-need">
                                  {tr(
                                    `ខ្វះពីកម្រិតព្រមាន ${qtyText(need)}`,
                                    `${qtyText(need)} below alert level`,
                                  )}
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="psr-prog">
                              <span className="psr-metric top">
                                <Award size={12} />
                                {qtyText(sold)} {tr("ឯកតា", "units")} · {share}%
                              </span>
                              <div className="psr-bar top">
                                <i style={{ width: `${soldRatio}%` }} />
                              </div>
                            </div>
                          )}
                        </td>
                        {tab === "low-stock" && (
                          <td style={{ textAlign: "right" }}>
                            <button
                              type="button"
                              className="psr-act-btn"
                              onClick={() => handleGoPurchase(item)}
                            >
                              <ShoppingBag size={13} />
                              {tr("បញ្ចូលស្តុក", "Purchase")}
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {!loading && filteredList.length > PAGE_SIZE && (
            <div className="psr-foot">
              <span>
                {tr("បង្ហាញ", "Showing")}{" "}
                <b>
                  {start + 1}–{Math.min(start + PAGE_SIZE, filteredList.length)}
                </b>{" "}
                {tr("ក្នុងចំណោម", "of")} <b>{filteredList.length}</b>
              </span>
              <div className="psr-pager">
                <button
                  type="button"
                  className="psr-pg"
                  onClick={() => setPage(current - 1)}
                  disabled={current === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>
                <span aria-live="polite">
                  {current} / {pages}
                </span>
                <button
                  type="button"
                  className="psr-pg"
                  onClick={() => setPage(current + 1)}
                  disabled={current === pages}
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}
