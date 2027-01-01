// src/pages/reports/FinancialReportPage.jsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  PieChart,
  Percent,
  Wallet,
  BarChart3,
  Package,
  Layers,
  Activity,
  Download,
} from "lucide-react";
import Layout from "../../components/Layout";
import * as reportService from "../../services/reportService";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";

/* ==========================================================================
   Calm / standard POS back-office theme with smooth motion
- flat surfaces, 1px borders, square bars (0px radius), gentle motion
- one teal accent + semantic colours (income / cogs / expense / profit)
   ========================================================================== */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.fr {
  --bg-page:#f5f7f7;
  --surface:#ffffff; --surface-2:#f7f9f9; --surface-3:#ebf1ef; --ink:#1b2e2b; --text:#3b514d; --muted:#6b807c;
  --line:#e3eae8; --line-2:#d3dedb; --grid:#e9efed; --track:#edf2f1; --axis:#7d9490;
  --teal:#1f8a7d; --teal-d:#176f65; --mint:#e8f3f0;
  --shadow:0 1px 2px rgba(20,40,36,.04);
  --ok-bg:#e9f4dd; --ok-fg:#4a7a14; --wait-bg:#fbf1da; --wait-fg:#97690a; --bad-bg:#fbeceb; --bad-fg:#b3382d;
  --c-inc:#1f8a7d; --c-cogs:#d19a2a; --c-exp:#d4605a; --c-profit:#6ba03a; --tip-bg:#1b2e2b; --tip-bd:transparent;
  --r-lg:10px; --r-md:8px; --r-sm:5px;
  --ease:cubic-bezier(.22,1,.36,1);
  min-height:calc(100vh - 72px); padding:20px 24px 36px;
  font-family:'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  color:var(--ink); background:var(--bg-page); text-align:left; font-size:13.5px; line-height:1.55; color-scheme:light;
}
html.dark .fr, body.dark .fr, [data-theme="dark"] .fr, .dark .fr {
  --bg-page:#0c1615;
  --surface:#111f1d; --surface-2:#152623; --surface-3:#1b302c; --ink:#ecf5f2; --text:#c0d8d2; --muted:#8ea8a3;
  --line:#1f3834; --line-2:#2a4944; --grid:#1f3834; --track:#1f3834; --axis:#84a39e;
  --teal:#2dd4bf; --teal-d:#5eead4; --mint:rgba(45,212,191,.12);
  --shadow:0 1px 2px rgba(0,0,0,.3);
  --ok-bg:rgba(132,204,22,.15); --ok-fg:#bef264; --wait-bg:rgba(245,158,11,.16); --wait-fg:#fbbf24; --bad-bg:rgba(239,68,68,.16); --bad-fg:#fca5a5;
  --c-inc:#2dd4bf; --c-cogs:#fbbf24; --c-exp:#f87171; --c-profit:#a3e635; --tip-bg:#071211; --tip-bd:#2a4944; color-scheme:dark;
}
.fr *, .fr *::before, .fr *::after { box-sizing:border-box; }
.fr h2, .fr h3, .fr p { margin:0; font-family:inherit; }
.fr b { position:static; min-height:0; padding:0; margin:0; }

/* ---------- header ---------- */
.fr-top { display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap; margin-bottom:16px; padding-bottom:14px; border-bottom:1px solid var(--line); animation:fr-fade .4s var(--ease) both; }
.fr-brand { display:flex; align-items:center; gap:11px; }
.fr-brand-ico { width:38px; height:38px; border-radius:var(--r-md); flex-shrink:0; display:grid; place-items:center; color:var(--teal-d); background:var(--mint); border:1px solid var(--line); transition:transform .25s var(--ease), background-color .2s; }
.fr-brand:hover .fr-brand-ico { transform:scale(1.04); }
.fr .fr-title { font-size:18.5px; line-height:1.4; font-weight:700; letter-spacing:-.15px; color:var(--ink); }
.fr .fr-title small { font-weight:500; font-size:12.5px; color:var(--muted); margin-left:7px; letter-spacing:0; }
.fr .fr-sub { margin-top:1px; color:var(--muted); font-size:12.5px; line-height:1.55; max-width:620px; }

.fr-actions { display:flex; align-items:flex-end; gap:8px; flex-wrap:wrap; }
.fr-field label { display:block; margin-bottom:3px; font-size:11px; font-weight:600; color:var(--muted); }
.fr-input {
  height:36px; min-width:104px; padding:0 30px 0 11px; font:inherit; font-size:12.5px; font-weight:600;
  color:var(--ink); background-color:var(--surface); border:1px solid var(--line-2); border-radius:var(--r-md);
  outline:none; cursor:pointer; transition:border-color .18s, box-shadow .18s;
  appearance:none; -webkit-appearance:none; background-repeat:no-repeat; background-position:right 9px center;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='%236b807c' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
}
.fr-input:hover, .fr-input:focus { border-color:var(--teal); }
.fr-input option { color:#1b2e2b; background:#fff; }

.fr-btn {
  all:unset; box-sizing:border-box; cursor:pointer;
  height:36px; padding:0 13px; display:inline-flex; align-items:center; gap:6px;
  border-radius:var(--r-md); font-family:inherit; font-size:12.5px; font-weight:600;
  color:var(--text); background:var(--surface); border:1px solid var(--line-2); box-shadow:var(--shadow);
  transition:background-color .18s, color .18s, border-color .18s, transform .15s var(--ease);
}
.fr-btn:hover:not(:disabled) { background:var(--mint); border-color:var(--teal); color:var(--teal-d); transform:translateY(-1px); }
.fr-btn:active:not(:disabled) { transform:scale(.98); }
.fr-btn.primary { color:#fff; border-color:var(--teal-d); background:var(--teal-d); }
.fr-btn.primary:hover:not(:disabled) { color:#fff; background:var(--teal); border-color:var(--teal); }
.fr-btn:disabled { opacity:.55; cursor:not-allowed; }
.fr button:focus-visible, .fr select:focus-visible { outline:2px solid var(--teal); outline-offset:2px; }
.fr-spin { animation:fr-rot .8s linear infinite; }
.fr-stamp { align-self:center; font-size:11.5px; color:var(--muted); font-weight:500; }

.fr-err { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:14px; padding:10px 14px; border-radius:var(--r-md); background:var(--bad-bg); color:var(--bad-fg); border:1px solid rgba(179,56,45,.22); font-size:13px; animation:fr-fade .3s var(--ease) both; }
.fr-err button { all:unset; cursor:pointer; font-weight:600; padding:4px 10px; border-radius:var(--r-sm); background:var(--surface); box-shadow:inset 0 0 0 1px rgba(179,56,45,.3); }

/* ---------- KPI tiles ---------- */
.fr-tiles { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:14px; margin-bottom:14px; }
.fr-tile {
  position:relative; overflow:hidden; display:flex; align-items:center; gap:13px; padding:15px 16px;
  background:var(--surface); border:1px solid var(--line); border-radius:var(--r-md);
  box-shadow:var(--shadow); transition:transform .2s var(--ease), border-color .2s var(--ease);
  animation:fr-fade .38s var(--ease) var(--d,0ms) backwards;
}
.fr-tile:hover { transform:translateY(-2px); border-color:var(--line-2); }
.fr-chip-i { width:38px; height:38px; border-radius:var(--r-sm); display:grid; place-items:center; flex-shrink:0; transition:transform .22s var(--ease); }
.fr-tile:hover .fr-chip-i { transform:scale(1.05); }
.t-dark { background:var(--mint); color:var(--teal-d); }
.t-green { background:var(--ok-bg); color:var(--ok-fg); } .t-amber { background:var(--wait-bg); color:var(--wait-fg); } .t-red { background:var(--bad-bg); color:var(--bad-fg); }
.fr-tile-meta { min-width:0; display:flex; flex-direction:column; gap:2px; }
.fr-tile span { display:block; font-size:12px; font-weight:600; color:var(--muted); line-height:1.35; }
.fr-tile b { display:block; font-size:19px; font-weight:700; font-variant-numeric:tabular-nums; line-height:1.25; letter-spacing:-.15px; color:var(--ink); }
.fr-tile b.v-ok { color:var(--ok-fg); } .fr-tile b.v-wait { color:var(--wait-fg); } .fr-tile b.v-bad { color:var(--bad-fg); }
.fr-tile em { display:inline-block; align-self:flex-start; margin-top:2px; font-style:normal; font-size:10.5px; font-weight:600; padding:1px 7px; border-radius:4px; background:var(--mint); color:var(--teal-d); }
.fr-tile.hero { background:linear-gradient(180deg, rgba(31,138,125,.05) 0%, var(--surface) 46%); border-color:rgba(31,138,125,.35); }
.fr-tile.hero::before { content:""; position:absolute; left:0; right:0; top:0; height:3px; background:var(--teal); }
.fr-tile.hero b { color:var(--teal-d); }
.fr-tile.hero.loss { background:linear-gradient(180deg, rgba(212,96,90,.06) 0%, var(--surface) 46%); border-color:rgba(212,96,90,.38); }
.fr-tile.hero.loss::before { background:var(--c-exp); }
.fr-tile.hero.loss b { color:var(--bad-fg); }
.fr-tile.hero.loss .t-dark { background:var(--bad-bg); color:var(--bad-fg); }
.fr-tile.hero.loss em { background:var(--bad-bg); color:var(--bad-fg); }

/* ---------- layout ---------- */
.fr-grid-main { display:grid; grid-template-columns:minmax(0,1.65fr) minmax(0,1fr); gap:12px; margin-bottom:12px; align-items:start; }
.fr-grid-two { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; margin-bottom:12px; align-items:start; }
.fr-grid-three { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; margin-bottom:12px; align-items:start; }
.fr-card {
  display:flex; flex-direction:column; min-width:0; background:var(--surface); border:1px solid var(--line); border-radius:var(--r-lg); padding:15px 17px;
  box-shadow:var(--shadow); transition:border-color .2s;
  animation:fr-fade .42s var(--ease) var(--d,80ms) backwards;
}
.fr-card:hover { border-color:var(--line-2); }
.fr-ctitle { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:12px; padding-bottom:10px; border-bottom:1px solid var(--line); font-size:13.5px; font-weight:700; color:var(--ink); }
.fr-ctitle-left { display:flex; align-items:center; gap:8px; min-width:0; }
.fr-ctitle-ico { width:25px; height:25px; border-radius:var(--r-sm); display:grid; place-items:center; flex-shrink:0; background:var(--mint); color:var(--teal-d); }
.fr-badge { font-size:11px; font-weight:600; padding:2px 8px; border-radius:var(--r-sm); background:var(--surface-2); color:var(--muted); border:1px solid var(--line); white-space:nowrap; }

/* ---------- range pill switch (6M / 12M) ---------- */
.fr-range-seg {
  display:inline-grid; grid-template-columns:1fr 1fr; padding:2px; border-radius:6px;
  background:var(--surface-3); border:1px solid var(--line);
}
.fr-range-btn {
  all:unset; cursor:pointer; height:22px; padding:0 8px; border-radius:4px;
  font-size:11px; font-weight:700; color:var(--muted);
  transition:background-color .16s var(--ease), color .16s var(--ease), transform .14s var(--ease);
}
.fr-range-btn:hover { color:var(--ink); }
.fr-range-btn:active { transform:scale(.95); }
.fr-range-btn.on { background:var(--surface); color:var(--teal-d); box-shadow:0 1px 2px rgba(0,0,0,.06); }

/* ---------- trend area chart + running motion ---------- */
.fr-area-svg { display:block; width:100%; height:142px; max-height:142px; overflow:visible; flex-shrink:0; }
.fr-area-grid { stroke:var(--grid); }
.fr-area-axis { font-size:9.5px; fill:var(--axis); font-family:inherit; font-variant-numeric:tabular-nums; }
.fr-area-fill {
  opacity:0;
  animation:fr-area-fade .8s var(--ease) .1s forwards;
}
.fr-area-path {
  fill:none; stroke-width:2.1; stroke-linecap:round; stroke-linejoin:round;
  stroke-dasharray:100;
  stroke-dashoffset:100;
  animation:fr-path-run .9s var(--ease) forwards;
}
.fr-area-guide {
  stroke-width:1.1; stroke-dasharray:3 3; opacity:.6;
  animation:fr-fade .35s var(--ease) both;
}
.fr-area-pt-outer {
  animation:fr-tracer-pop .35s var(--ease) both, fr-pulse-ring 2.1s var(--ease) .35s infinite;
  transform-box:fill-box;
  transform-origin:center;
}
.fr-area-pt-inner {
  fill:var(--surface); stroke-width:2.2;
  animation:fr-tracer-pop .3s var(--ease) both;
  transform-box:fill-box;
  transform-origin:center;
}
.fr-area-hit { cursor:pointer; }
.fr-area-tip-g {
  animation:fr-tip-run .32s var(--ease) both;
}
.fr-area-tip-box { fill:var(--tip-bg); }
.fr-area-tip-m { fill:rgba(255,255,255,.72); font-size:9px; font-weight:600; font-family:inherit; }
.fr-area-tip-v { fill:#ffffff; font-size:10.5px; font-weight:800; font-family:inherit; font-variant-numeric:tabular-nums; }

.fr-area-metrics {
  display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:6px;
  margin-top:8px; padding-top:8px; border-top:1px solid var(--line);
  align-items:start; flex-shrink:0;
}
.fr-area-stat {
  padding:5px 7px; border-radius:var(--r-sm); background:var(--surface-2); border:1px solid var(--line);
  min-width:0; height:auto; align-self:start;
  transition:transform .2s var(--ease), border-color .2s var(--ease);
  animation:fr-stat-run .35s var(--ease) backwards;
}
.fr-area-stat:hover { transform:translateY(-1px); border-color:var(--line-2); }
.fr-area-stat small { display:block; font-size:10px; font-weight:600; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.fr-area-stat b { display:block; font-size:11.5px; font-weight:700; font-variant-numeric:tabular-nums; white-space:nowrap; }
.fr-area-stat.inc b { color:var(--c-inc); }
.fr-area-stat.cogs b { color:var(--c-cogs); }
.fr-area-stat.exp b { color:var(--c-exp); }
.fr-area-stat.net b.is-pos { color:var(--ok-fg); }
.fr-area-stat.net b.is-neg { color:var(--bad-fg); }

/* ---------- monthly chart (square bars + motion) ---------- */
.fr-chart { display:flex; flex-direction:column; flex:1; min-height:230px; }
.fr-plotwrap { position:relative; margin:4px 0 0 46px; }
.fr-plot { position:relative; height:175px; border-bottom:1px solid var(--line-2); }
.fr-gl { position:absolute; left:0; right:0; height:0; border-top:1px solid var(--grid); pointer-events:none; }
.fr-gl span { position:absolute; right:calc(100% + 7px); top:-8px; font-size:10.5px; font-weight:500; color:var(--muted); font-variant-numeric:tabular-nums; white-space:nowrap; }
.fr-bars { position:absolute; inset:0; display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); gap:6px; padding:0 3px; }
.fr-m-col { position:relative; display:flex; align-items:flex-end; justify-content:center; height:100%; border-radius:0; cursor:pointer; transition:background-color .18s ease; }
.fr-m-col:hover, .fr-m-col:focus-visible { z-index:25; background:rgba(31,138,125,.06); }
.fr-m-col:focus-visible { outline:2px solid var(--teal); outline-offset:2px; }
.fr-m-bars { display:flex; align-items:flex-end; justify-content:center; gap:2px; width:100%; height:100%; }
.fr-bar { width:28%; max-width:11px; min-height:2px; border-radius:0; transform-origin:bottom; animation:fr-grow-y .65s var(--ease) backwards; transition:height .35s var(--ease), opacity .2s ease; }
.fr-bar.inc { background:var(--c-inc); }
.fr-bar.cogs { background:var(--c-cogs); }
.fr-bar.exp { background:var(--c-exp); }
.fr-m-col:hover .fr-bar { opacity:.88; }
.fr-m-tooltip { position:fixed; z-index:40; padding:7px 10px; border-radius:var(--r-sm); border:1px solid var(--tip-bd); background:var(--tip-bg); color:#fff; font-size:11px; line-height:1.6; white-space:nowrap; pointer-events:none; box-shadow:0 6px 18px rgba(0,0,0,.22); animation:fr-fade .14s var(--ease) both; }
.fr-xlabels { display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); gap:6px; padding:5px 3px 0; margin-left:46px; }
.fr-xlabels span { text-align:center; font-size:11px; font-weight:600; color:var(--muted); }
.fr-note { margin-top:10px; padding:7px 10px; border-radius:var(--r-sm); background:var(--wait-bg); color:var(--wait-fg); font-size:12px; }

.fr-legend { display:flex; gap:6px; flex-wrap:wrap; margin-top:12px; font-size:12px; }
.fr-leg { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; gap:6px; height:28px; padding:0 10px; border-radius:var(--r-sm); background:var(--surface-2); border:1px solid var(--line); color:var(--muted); font-weight:500; transition:background-color .15s, color .15s, opacity .18s, border-color .15s; }
.fr-leg:hover { border-color:var(--line-2); color:var(--ink); }
.fr-leg i { width:9px; height:9px; border-radius:0; display:inline-block; transition:opacity .2s; }
.fr-leg b { color:var(--ink); font-weight:700; font-variant-numeric:tabular-nums; }
.fr-leg.off { opacity:.55; } .fr-leg.off i { opacity:.35; } .fr-leg.off b { text-decoration:line-through; }
.fr-leg:focus-visible { outline:2px solid var(--teal); outline-offset:2px; }

/* ---------- category bar cards (square bars + motion) ---------- */
.fr-combo-svg { display:block; width:100%; height:auto; overflow:visible; }
.fr-combo-axis { font-size:9.5px; fill:var(--axis); font-family:inherit; font-variant-numeric:tabular-nums; }
.fr-combo-val { font-size:9.5px; font-weight:700; fill:var(--ink); font-family:inherit; font-variant-numeric:tabular-nums; transition:fill .15s ease; }
.fr-combo-grid { stroke:var(--grid); }
.fr-combo-bar { transform-box:fill-box; transform-origin:bottom; animation:fr-grow-y .6s var(--ease) backwards; transition:opacity .18s ease; }
.fr-combo-g { cursor:pointer; transition:opacity .18s ease; }
.fr-combo-g:hover .fr-combo-bar { opacity:.86; }
.fr-combo-leg { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-top:8px; padding-top:8px; border-top:1px solid var(--line); font-size:11px; font-weight:500; color:var(--muted); }
.fr-combo-leg span { display:inline-flex; align-items:center; gap:5px; }
.fr-combo-leg i { width:8px; height:8px; border-radius:0; display:inline-block; }

/* ---------- gauge ---------- */
.fr-gwrap { display:flex; align-items:center; gap:16px; flex-wrap:wrap; justify-content:center; margin-bottom:14px; flex-shrink:0; }
.fr-gauge { position:relative; width:124px; height:124px; flex-shrink:0; }
.fr-gauge svg { display:block; width:124px; height:124px; }
.fr-g-track { fill:none; stroke:var(--track); }
.fr-ring { transition:stroke-dashoffset .95s var(--ease); }
.fr-gauge-t { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; }
.fr-gauge-t b { font-size:17px; font-weight:700; font-variant-numeric:tabular-nums; line-height:1.2; }
.fr-gauge-t span { font-size:10.5px; color:var(--muted); font-weight:500; margin-top:2px; }
.fr-notes { list-style:none; margin:0; padding:0; display:grid; gap:10px; flex:1; min-width:140px; align-content:start; }
.fr-notes li { display:flex; flex-direction:column; padding:0 0 0 10px; border-left:2.5px solid var(--line-2); height:auto; min-height:0; position:static; }
.fr-notes b { font-size:13.5px; font-weight:700; font-variant-numeric:tabular-nums; }
.fr-notes b.is-pos { color:var(--ok-fg); } .fr-notes b.is-neg { color:var(--bad-fg); }
.fr-notes span { font-size:11.5px; color:var(--muted); }

/* square stacked bar + motion */
.fr-split-box { margin-top:auto; padding-top:12px; border-top:1px solid var(--line); }
.fr-split-title { margin-bottom:7px; font-size:12px; font-weight:600; color:var(--muted); }
.fr-stack { display:flex; gap:2px; height:10px; border-radius:0; overflow:hidden; background:var(--track); }
.fr-seg-bar { display:block; height:100%; min-width:4px; border-radius:0; transform-origin:left; animation:fr-fill .75s var(--ease) 200ms backwards; transition:width .45s var(--ease); }
.fr-miniLeg { display:flex; gap:12px; flex-wrap:wrap; margin-top:8px; font-size:12px; }
.fr-miniLeg span { display:inline-flex; align-items:center; gap:5px; color:var(--muted); font-weight:500; }
.fr-miniLeg i { width:9px; height:9px; border-radius:0; }
.fr-miniLeg b { color:var(--ink); font-weight:700; font-variant-numeric:tabular-nums; }

/* ---------- donut + square category bars + motion ---------- */
.fr-donut-box { display:flex; align-items:center; justify-content:center; padding:10px; margin-bottom:10px; border-radius:var(--r-md); background:var(--surface-2); border:1px solid var(--line); }
.fr-donut-svg { position:relative; width:114px; height:114px; flex-shrink:0; }
.fr-donut-svg svg { animation:fr-pie-in .65s var(--ease) both; }
.fr-d-track { fill:none; stroke:var(--track); }
.fr-d-slice { stroke:var(--surface); stroke-width:1.6; stroke-linejoin:round; transition:opacity .2s var(--ease); cursor:pointer; }
.fr-d-slice:hover { opacity:.85; }
.fr-donut-center { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:0 20px; pointer-events:none; }
.fr-donut-center b { font-size:13px; font-weight:700; color:var(--ink); font-variant-numeric:tabular-nums; }
.fr-donut-center span { font-size:10px; color:var(--muted); font-weight:500; }
.fr-cat-list { display:flex; flex-direction:column; gap:6px; height:220px; max-height:220px; overflow-y:auto; padding-right:3px; scrollbar-width:thin; scrollbar-color:var(--line-2) transparent; }
// .fr-cat-list { display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto; padding-right:3px; scrollbar-width:thin; scrollbar-color:var(--line-2) transparent; }
.fr-cat-item { display:flex; flex-direction:column; gap:4px; padding:4px 6px; border-radius:var(--r-sm); transition:background-color .15s ease; animation:fr-fade .35s var(--ease) backwards; }
.fr-cat-item:hover { background:var(--surface-2); }
.fr-cat-head { display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:12.5px; }
.fr-cat-name { display:flex; align-items:center; gap:7px; font-weight:600; color:var(--text); min-width:0; }
.fr-cat-name span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.fr-cat-dot { width:8px; height:8px; border-radius:0; flex-shrink:0; }
.fr-cat-val { font-weight:700; color:var(--ink); font-variant-numeric:tabular-nums; white-space:nowrap; }
.fr-cat-val small { font-weight:500; color:var(--muted); margin-left:4px; font-size:11px; }
.fr-track { height:6px; border-radius:0; background:var(--track); overflow:hidden; }
.fr-fill { display:block; height:100%; border-radius:0; transform-origin:left; animation:fr-fill .7s var(--ease) 150ms backwards; transition:width .4s var(--ease); }

.fr-empty { text-align:center; padding:44px 16px; color:var(--muted); align-items:center; }
.fr-empty b { display:block; color:var(--ink); font-size:15px; margin-bottom:4px; }
.fr-emptyico { width:56px; height:56px; margin:0 auto 12px; border-radius:var(--r-md); display:grid; place-items:center; background:var(--mint); color:var(--teal-d); }

.fr-ghost { gap:10px; flex-direction:column; align-items:stretch; justify-content:center; min-height:90px; }
.fr-ghost i { display:block; height:12px; border-radius:var(--r-sm); width:65%; background:linear-gradient(90deg,var(--track) 25%,var(--surface-2) 37%,var(--track) 63%); background-size:400% 100%; animation:fr-shine 1.4s ease infinite; }

@keyframes fr-fade { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:none; } }
@keyframes fr-area-fade { from { opacity:0; } to { opacity:1; } }
@keyframes fr-path-run { from { stroke-dashoffset:100; } to { stroke-dashoffset:0; } }
@keyframes fr-tracer-pop { from { opacity:0; transform:scale(.6); } to { opacity:1; transform:scale(1); } }
@keyframes fr-tip-run { from { opacity:0; transform:translateY(4px) scale(.96); } to { opacity:1; transform:none; } }
@keyframes fr-stat-run { from { opacity:0; transform:translateY(4px); } to { opacity:1; transform:none; } }
@keyframes fr-pulse-ring { 0%, 100% { transform:scale(1); opacity:.85; } 50% { transform:scale(1.32); opacity:.3; } }
@keyframes fr-pie-in { from { opacity:0; transform:scale(.94) rotate(-25deg); } to { opacity:1; transform:none; } }
@keyframes fr-fill { from { transform:scaleX(0); } to { transform:scaleX(1); } }
@keyframes fr-grow-y { from { transform:scaleY(0); } to { transform:scaleY(1); } }
@keyframes fr-shine { from { background-position:100% 0; } to { background-position:0 0; } }
@keyframes fr-rot { to { transform:rotate(360deg); } }

@media (max-width:1150px) { .fr-tiles { grid-template-columns:repeat(2,minmax(0,1fr)); } .fr-grid-main, .fr-grid-two, .fr-grid-three { grid-template-columns:1fr; } }
@media (max-width:680px) {
  .fr { padding:16px 12px 32px; } .fr-tiles { grid-template-columns:1fr; } .fr .fr-title small { display:block; margin:0; }
  .fr-plotwrap, .fr-xlabels { margin-left:38px; } .fr-bars, .fr-xlabels { gap:3px; } .fr-xlabels span { font-size:9.5px; }
  .fr-area-metrics { grid-template-columns:repeat(2,minmax(0,1fr)); }
}
@media (prefers-reduced-motion: reduce) {
  .fr *, .fr *::before, .fr *::after { animation-duration:.01ms !important; animation-delay:0s !important; animation-iteration-count:1 !important; transition-duration:.01ms !important; }
}
`;

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sept",
  "Oct",
  "Nov",
  "Dec",
];
const KM_MONTHS = [
  "មករា",
  "កុម្ភៈ",
  "មីនា",
  "មេសា",
  "ឧសភា",
  "មិថុនា",
  "កក្កដា",
  "សីហា",
  "កញ្ញា",
  "តុលា",
  "វិច្ឆិកា",
  "ធ្នូ",
];
const PALETTE_INC = [
  "#1f8a7d",
  "#3bb5a4",
  "#0f6d8f",
  "#7fd1c2",
  "#4d9fc2",
  "#7fb82a",
  "#a6d94a",
];
const PALETTE_COGS = [
  "#d19a2a",
  "#e8b04a",
  "#c27a0e",
  "#f0c674",
  "#a86a0d",
  "#f6d99b",
];
const PALETTE_EXP = [
  "#d4605a",
  "#e8837a",
  "#b9382d",
  "#f0a8a0",
  "#9a2b22",
  "#f5c6c1",
];

const num = (v) => Number(v) || 0;
const money = (n) =>
  `$${Math.abs(num(n)).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const shortMoney = (n) => {
  const v = Math.abs(num(n));
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1000) return `$${(v / 1000).toFixed(1)}k`;
  return `$${Math.round(v)}`;
};
const csvCell = (x) => {
  let v = String(x ?? "");
  if (/^[=+\-@\t\r]/.test(v) && Number.isNaN(Number(v))) v = `'${v}`;
  return `"${v.replace(/"/g, '""')}"`;
};

function useCountUp(target, decimals = 0, duration = 700) {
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
  return v.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function useDrawn() {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return drawn;
}

function Tile({
  label,
  target,
  icon: Icon,
  tone,
  hero,
  delay,
  hint,
  valueTone,
}) {
  const shown = useCountUp(Math.abs(target), 2);
  return (
    <div
      className={`fr-tile${hero ? " hero" : ""}${hero && target < 0 ? " loss" : ""}`}
      style={{ "--d": `${delay}ms` }}
    >
      <div className={`fr-chip-i ${tone}`}>
        <Icon size={18} strokeWidth={2} />
      </div>
      <div className="fr-tile-meta">
        <span>{label}</span>
        <b className={!hero && valueTone ? valueTone : ""}>
          {target < 0 ? "-" : ""}${shown}
        </b>
        {hint && <em>{hint}</em>}
      </div>
    </div>
  );
}

function TrendAreaCard({
  title,
  icon: Icon = TrendingUp,
  monthlySeries = [],
  valueSelector = (m) => m.income,
  strokeColor = "var(--teal)",
  gradId = "fr-area-inc",
  defaultRange = "12M",
  refreshSeq = 0,
}) {
  const [range, setRange] = useState(defaultRange); // "6M" | "12M"
  const [hoverIdx, setHoverIdx] = useState(null);
  const [clickSeq, setClickSeq] = useState(0);

  const visibleSeries = useMemo(() => {
    return range === "6M" ? monthlySeries.slice(-6) : monthlySeries;
  }, [monthlySeries, range]);

  const W = 460;
  const H = 140;
  const L = 40;
  const R = 14;
  const T = 14;
  const B = 22;
  const plotW = W - L - R;
  const plotH = H - T - B;
  const baseY = T + plotH;

  const maxVal = Math.max(
    10,
    ...visibleSeries.map((m) => Math.max(num(valueSelector(m)), 0)),
  );
  const ticks = [0, 1 / 3, 2 / 3, 1].map((r) => ({
    y: T + plotH * (1 - r),
    val: maxVal * r,
  }));

  const n = Math.max(visibleSeries.length, 1);
  const xFor = (i) => (n === 1 ? L + plotW / 2 : L + (plotW * i) / (n - 1));
  const yFor = (v) => T + plotH * (1 - Math.max(num(v), 0) / (maxVal || 1));

  const pts = visibleSeries.map((m, i) => ({
    x: xFor(i),
    y: yFor(valueSelector(m)),
    month: m.month,
    val: num(valueSelector(m)),
    raw: m,
  }));

  const smoothLine = useMemo(() => {
    if (pts.length === 0) return "";
    if (pts.length === 1)
      return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p0 = pts[i === 0 ? i : i - 1];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = Math.min(baseY, Math.max(T, p1.y + (p2.y - p0.y) / 6));
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = Math.min(baseY, Math.max(T, p2.y - (p3.y - p1.y) / 6));
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }, [pts, baseY, T]);

  const areaPath = useMemo(() => {
    if (!smoothLine || pts.length === 0) return "";
    const last = pts[pts.length - 1];
    const first = pts[0];
    return `${smoothLine} L ${last.x.toFixed(1)} ${baseY.toFixed(1)} L ${first.x.toFixed(1)} ${baseY.toFixed(1)} Z`;
  }, [smoothLine, pts, baseY]);

  const activeIdx =
    hoverIdx !== null && hoverIdx < pts.length
      ? hoverIdx
      : Math.max(pts.length - 1, 0);
  const act = pts[activeIdx];
  const actRow = act?.raw || {
    month: "",
    income: 0,
    cogs: 0,
    expense: 0,
    net: 0,
  };
  const tipW = 64;
  const tipH = 31;
  const tipX = act ? Math.min(Math.max(act.x - tipW / 2, L), W - R - tipW) : L;
  const tipY = act
    ? Math.max(T, Math.min(baseY - tipH - 6, act.y - tipH - 9))
    : T;

  const handleSelectMonth = (idx) => {
    setHoverIdx(idx);
    setClickSeq((c) => c + 1);
  };

  const handleRangeChange = (nextRange) => {
    setRange(nextRange);
    setHoverIdx(null);
    setClickSeq((c) => c + 1);
  };

  const replayKey = `${range}-${refreshSeq}`;

  return (
    <section className="fr-card" style={{ "--d": "140ms" }}>
      <div className="fr-ctitle">
        <span className="fr-ctitle-left">
          <span className="fr-ctitle-ico">
            <Icon size={14} />
          </span>
          <span>{title}</span>
        </span>
        <div
          className="fr-range-seg"
          role="group"
          aria-label={`${title} period`}
        >
          <button
            type="button"
            className={`fr-range-btn${range === "6M" ? " on" : ""}`}
            onClick={() => handleRangeChange("6M")}
          >
            6M
          </button>
          <button
            type="button"
            className={`fr-range-btn${range === "12M" ? " on" : ""}`}
            onClick={() => handleRangeChange("12M")}
          >
            12M
          </button>
        </div>
      </div>

      <svg
        key={replayKey}
        viewBox={`0 0 ${W} ${H}`}
        className="fr-area-svg"
        role="img"
        aria-label={title}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {ticks.map((tk, idx) => (
          <g key={idx}>
            <line
              x1={L}
              x2={W - R}
              y1={tk.y}
              y2={tk.y}
              className="fr-area-grid"
              strokeDasharray={idx === 0 ? undefined : "3 3"}
            />
            <text
              x={L - 6}
              y={tk.y + 3}
              textAnchor="end"
              className="fr-area-axis"
            >
              {tk.val === 0 ? "0" : shortMoney(tk.val)}
            </text>
          </g>
        ))}

        {areaPath && (
          <path d={areaPath} fill={`url(#${gradId})`} className="fr-area-fill" />
        )}
        {smoothLine && (
          <path
            d={smoothLine}
            stroke={strokeColor}
            pathLength="100"
            className="fr-area-path"
          />
        )}

        {act && (
          <g key={`tracer-${activeIdx}-${clickSeq}`}>
            <line
              x1={act.x}
              x2={act.x}
              y1={act.y}
              y2={baseY}
              stroke={strokeColor}
              className="fr-area-guide"
            />
            <circle
              cx={act.x}
              cy={act.y}
              r="7"
              fill={strokeColor}
              fillOpacity="0.18"
              className="fr-area-pt-outer"
            />
            <circle
              cx={act.x}
              cy={act.y}
              r="3.8"
              stroke={strokeColor}
              className="fr-area-pt-inner"
            />

            <g
              className="fr-area-tip-g"
              transform={`translate(${tipX.toFixed(1)}, ${tipY.toFixed(1)})`}
            >
              <rect
                x="0"
                y="0"
                width={tipW}
                height={tipH}
                rx="5"
                className="fr-area-tip-box"
              />
              <text
                x={tipW / 2}
                y="12"
                textAnchor="middle"
                className="fr-area-tip-m"
              >
                {act.month}
              </text>
              <text
                x={tipW / 2}
                y="24"
                textAnchor="middle"
                className="fr-area-tip-v"
              >
                {shortMoney(act.val)}
              </text>
            </g>
          </g>
        )}

        {pts.map((p, i) => {
          const segW = plotW / Math.max(n, 1);
          return (
            <g
              key={p.month + i}
              className="fr-area-hit"
              onMouseEnter={() => setHoverIdx(i)}
              onClick={() => handleSelectMonth(i)}
            >
              <rect
                x={p.x - segW / 2}
                y={T}
                width={Math.max(segW, 16)}
                height={plotH + B}
                fill="transparent"
              />
              <text
                x={p.x}
                y={H - 5}
                textAnchor="middle"
                className="fr-area-axis"
                style={{
                  fontWeight: activeIdx === i ? 700 : 500,
                  fill: activeIdx === i ? "var(--ink)" : "var(--axis)",
                }}
              >
                {p.month}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="fr-area-metrics" key={`${range}-${refreshSeq}-${activeIdx}-${clickSeq}`}>
        <div className="fr-area-stat inc" style={{ animationDelay: "0ms" }}>
          <small>Revenue ({actRow.month})</small>
          <b>{money(actRow.income)}</b>
        </div>
        <div className="fr-area-stat cogs" style={{ animationDelay: "35ms" }}>
          <small>COGS</small>
          <b>{money(actRow.cogs)}</b>
        </div>
        <div className="fr-area-stat exp" style={{ animationDelay: "70ms" }}>
          <small>Operating Exp</small>
          <b>{money(actRow.expense)}</b>
        </div>
        <div className="fr-area-stat net" style={{ animationDelay: "105ms" }}>
          <small>Net</small>
          <b className={num(actRow.net) >= 0 ? "is-pos" : "is-neg"}>
            {num(actRow.net) >= 0 ? "+" : "-"}
            {money(actRow.net)}
          </b>
        </div>
      </div>
    </section>
  );
}

function ComboBarLineCard({
  title,
  badge,
  items = [],
  barColor = "#1f8a7d",
  barLabel = "Amount",
}) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const W = 360;
  const H = 148;
  const L = 38;
  const R = 10;
  const T = 18;
  const B = 22;
  const plotW = W - L - R;
  const plotH = H - T - B;
  const baseY = T + plotH;

  const safeItems = items.length > 0 ? items.slice(0, 7) : [];
  const n = Math.max(safeItems.length, 1);
  const maxVal = Math.max(
    1,
    ...safeItems.map((it) => Math.max(num(it.amount), 0)),
  );
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((r) => ({
    y: T + plotH * (1 - r),
    val: maxVal * r,
  }));

  const slot = plotW / n;
  const barW = Math.min(24, Math.max(11, slot * 0.46));
  const cx = (i) => L + slot * i + slot / 2;

  return (
    <section className="fr-card" style={{ "--d": "160ms" }}>
      <div className="fr-ctitle">
        <span className="fr-ctitle-left">
          <span className="fr-ctitle-ico">
            <BarChart3 size={14} />
          </span>
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </span>
        </span>
        {badge && <span className="fr-badge">{badge}</span>}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="fr-combo-svg"
        role="img"
        aria-label={title}
        onMouseLeave={() => setHoverIdx(null)}
      >
        {ticks.map((tk, idx) => (
          <g key={idx}>
            <line
              x1={L}
              x2={W - R}
              y1={tk.y}
              y2={tk.y}
              className="fr-combo-grid"
              strokeDasharray={idx === 0 ? undefined : "2 3"}
            />
            <text
              x={L - 6}
              y={tk.y + 3}
              textAnchor="end"
              className="fr-combo-axis"
            >
              {tk.val === 0 ? "0" : shortMoney(tk.val)}
            </text>
          </g>
        ))}

        {safeItems.map((it, i) => {
          const val = Math.max(num(it.amount), 0);
          const bh = val > 0 ? Math.max(3, (val / (maxVal || 1)) * plotH) : 0;
          const bx = cx(i) - barW / 2;
          const by = baseY - bh;
          const isHover = hoverIdx === i;
          const clean = String(it.name || `#${i + 1}`);
          const shortLbl = clean.length > 6 ? `${clean.slice(0, 5)}…` : clean;

          return (
            <g
              key={clean + i}
              className="fr-combo-g"
              onMouseEnter={() => setHoverIdx(i)}
              style={{ opacity: hoverIdx !== null && !isHover ? 0.65 : 1 }}
            >
              <title>{`${clean}: ${money(val)}`}</title>
              {bh > 0 && (
                <rect
                  x={bx}
                  y={by}
                  width={barW}
                  height={bh}
                  rx="0"
                  fill={barColor}
                  className="fr-combo-bar"
                  style={{ animationDelay: `${i * 35}ms` }}
                />
              )}
              <text
                x={cx(i)}
                y={Math.max(10, by - 4)}
                textAnchor="middle"
                className="fr-combo-val"
                style={{ fill: isHover ? "var(--teal-d)" : "var(--ink)" }}
              >
                {shortMoney(val)}
              </text>
              <text
                x={cx(i)}
                y={H - 5}
                textAnchor="middle"
                className="fr-combo-axis"
                style={{
                  fontWeight: isHover ? 700 : 500,
                  fill: isHover ? "var(--ink)" : "var(--axis)",
                }}
              >
                {shortLbl}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="fr-combo-leg">
        <span>
          <i style={{ background: barColor }} /> {barLabel}
        </span>
        <span>{safeItems.length}</span>
      </div>
    </section>
  );
}

function Gauge({ value, positive, label }) {
  const r = 46;
  const clamped = Math.min(Math.abs(num(value)), 100);
  const shown = useCountUp(Math.abs(num(value)), 1);
  const drawn = useDrawn();
  const color = positive ? "var(--c-inc)" : "var(--c-exp)";
  return (
    <div className="fr-gauge">
      <svg
        viewBox="0 0 124 124"
        width="124"
        height="124"
        role="img"
        aria-label={`${label}: ${num(value).toFixed(1)}%`}
      >
        <circle className="fr-g-track" cx="62" cy="62" r={r} strokeWidth="12" />
        <circle
          className="fr-ring"
          cx="62"
          cy="62"
          r={r}
          fill="none"
          style={{ stroke: color }}
          strokeWidth="12"
          strokeLinecap="butt"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={drawn ? 100 - clamped : 100}
          transform="rotate(-90 62 62)"
        />
      </svg>
      <div className="fr-gauge-t">
        <b style={{ color }}>
          {num(value) < 0 ? "-" : ""}
          {shown}%
        </b>
        <span>{label}</span>
      </div>
    </div>
  );
}

function DonutChart({ items, total, sum, colors, centerLabel }) {
  const cx = 57;
  const cy = 57;
  const outerR = 52;
  const innerR = 34;

  const polar = (angleDeg, radius) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  const makeSlice = (startDeg, endDeg) => {
    const sweep = Math.min(Math.max(endDeg - startDeg, 0), 359.999);
    if (sweep <= 0.1) return "";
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

  return (
    <div className="fr-donut-svg">
      <svg
        viewBox="0 0 114 114"
        width="114"
        height="114"
        role="img"
        aria-label={centerLabel}
      >
        <circle cx={cx} cy={cy} r={outerR} className="fr-d-track" />
        {sum > 0 &&
          items.map((item, idx) => {
            const amt = Math.max(num(item.amount), 0);
            const spanDeg = (amt / sum) * 360;
            const d = makeSlice(curDeg, curDeg + spanDeg);
            curDeg += spanDeg;
            if (!d) return null;

            return (
              <path
                key={item.name || idx}
                d={d}
                fill={colors[idx % colors.length]}
                className="fr-d-slice"
              />
            );
          })}
        <circle cx={cx} cy={cy} r={innerR} fill="var(--surface-2)" />
      </svg>
      <div className="fr-donut-center">
        <b>{money(total)}</b>
        <span>{centerLabel}</span>
      </div>
    </div>
  );
}

function CategoryBreakdownSection({
  items,
  total,
  colors,
  emptyText,
  centerLabel,
}) {
  if (!items || items.length === 0 || total <= 0) {
    return (
      <div className="fr-empty" style={{ padding: "24px 10px" }}>
        <span>{emptyText}</span>
      </div>
    );
  }

  const sum = items.reduce((s, it) => s + it.amount, 0);

  return (
    <>
      <div className="fr-donut-box">
        <DonutChart
          items={items}
          total={total}
          sum={sum}
          colors={colors}
          centerLabel={centerLabel}
        />
      </div>
      <div className="fr-cat-list">
        {items.map((item, idx) => {
          const pct = sum > 0 ? (item.amount / sum) * 100 : 0;
          const color = colors[idx % colors.length];
          return (
            <div
              className="fr-cat-item"
              key={idx}
              style={{ animationDelay: `${idx * 35}ms` }}
            >
              <div className="fr-cat-head">
                <span className="fr-cat-name">
                  <i className="fr-cat-dot" style={{ background: color }} />
                  <span title={item.name}>{item.name}</span>
                </span>
                <span className="fr-cat-val">
                  {money(item.amount)}
                  <small>({pct.toFixed(1)}%)</small>
                </span>
              </div>
              <div className="fr-track">
                <i
                  className="fr-fill"
                  style={{ width: `${Math.max(pct, 2)}%`, background: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function FinancialReportPage() {
  const { lang, t } = useTranslation();
  const tfr = t.financialReports;
  const L = (key, fallback) => tfr?.[key] ?? fallback;
  const isKm = lang === "km" || lang === "kh";
  const months = isKm ? KM_MONTHS : MONTH_NAMES;

  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [hidden, setHidden] = useState({ inc: false, cogs: false, exp: false });
  const [hoverTip, setHoverTip] = useState(null);
  const [refreshSeq, setRefreshSeq] = useState(0);
  const reqId = useRef(0);

  useEffect(() => {
    fetchFinancial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year]);

  const fetchFinancial = async () => {
    const id = ++reqId.current;
    try {
      setLoading(true);
      setErrorMsg("");
      const apiFn =
        reportService.getFinancialReport || reportService.getFinancialReports;
      const res = await apiFn({ year });
      if (id !== reqId.current) return;
      setReportData(res?.data || res);
      setUpdatedAt(new Date());
      setRefreshSeq((s) => s + 1);
    } catch (err) {
      if (id !== reqId.current) return;
      console.error("Error fetching financial report:", err);
      const msg = err?.message || tfr.fetchError;
      setErrorMsg(msg);
      toastr.error(tfr.toastErrorTitle, msg);
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  };

  const years = Array.from({ length: 6 }, (_, i) => thisYear - i);
  if (!years.includes(Number(year))) years.push(Number(year));

  const incomeList = reportData?.income_breakdown || [];
  const cogsList = reportData?.expense_by_category || [];
  const expList = reportData?.expense_breakdown || [];

  const groupByName = (arr, nameGetter) => {
    const map = {};
    arr.forEach((item) => {
      const name = nameGetter(item) || "Other";
      map[name] = (map[name] || 0) + num(item.total_amount);
    });
    return Object.entries(map)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount);
  };

  const incomeCategories = groupByName(incomeList, (d) => d.category_name);
  const cogsCategories = groupByName(cogsList, (d) => d.category_name);
  const operatingCategories = groupByName(
    expList,
    (d) => d.expense_type?.name || d.expense_type_name,
  );

  const hasMonthlyTag =
    incomeList.some((d) => d.month) ||
    cogsList.some((d) => d.month) ||
    expList.some((d) => d.month);

  const revenue =
    num(reportData?.total_income ?? reportData?.revenue) ||
    incomeCategories.reduce((s, d) => s + d.amount, 0);
  const cogs =
    num(reportData?.purchase_expenses) ||
    cogsCategories.reduce((s, d) => s + d.amount, 0);
  const generalExp =
    num(reportData?.general_expenses) ||
    operatingCategories.reduce((s, d) => s + d.amount, 0);
  const totalExpense =
    num(reportData?.total_expense ?? reportData?.expense) || cogs + generalExp;
  const netProfit =
    reportData?.net_profit !== undefined
      ? num(reportData.net_profit)
      : revenue - totalExpense;
  const grossProfit = revenue - cogs;
  const monthFallback = !hasMonthlyTag && (revenue > 0 || totalExpense > 0);

  const monthlySeries = useMemo(() => {
    const series = months.map((mName, idx) => {
      const mNum = idx + 1;
      const sumFor = (list) =>
        list
          .filter((d) => num(d.month) === mNum)
          .reduce((s, d) => s + num(d.total_amount), 0);
      const inc = sumFor(incomeList);
      const cg = sumFor(cogsList);
      const ex = sumFor(expList);
      return {
        month: mName,
        income: inc,
        cogs: cg,
        expense: ex,
        net: inc - cg - ex,
      };
    });
    if (monthFallback)
      series[0] = {
        month: months[0],
        income: revenue,
        cogs,
        expense: generalExp,
        net: netProfit,
      };
    return series;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportData, months, monthFallback, revenue, cogs, generalExp, netProfit]);

  const maxMonthlyVal = Math.max(
    ...monthlySeries.map((m) =>
      Math.max(
        hidden.inc ? 0 : m.income,
        hidden.cogs ? 0 : m.cogs,
        hidden.exp ? 0 : m.expense,
      ),
    ),
    1,
  );
  const ticks = [0, 1, 2, 3, 4].map((i) => ({
    top: i * 25,
    value: (maxMonthlyVal * (4 - i)) / 4,
  }));

  const hasData = revenue > 0 || totalExpense > 0 || netProfit !== 0;
  const profitable = netProfit >= 0;
  const netMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
  const grossMargin = revenue > 0 ? (grossProfit / revenue) * 100 : 0;

  const totalOutflowAndProfit = Math.max(revenue, totalExpense, 1);
  const cogsPct = Math.min((cogs / totalOutflowAndProfit) * 100, 100);
  const genExpPct = Math.min((generalExp / totalOutflowAndProfit) * 100, 100);
  const profitPct =
    netProfit > 0
      ? Math.min((netProfit / totalOutflowAndProfit) * 100, 100)
      : 0;

  const toggleSeries = (k) => setHidden((h) => ({ ...h, [k]: !h[k] }));

  const openMonthTip = (el, m) => {
    const rect = el.getBoundingClientRect();
    setHoverTip({
      m,
      x: Math.min(
        Math.max(rect.left + rect.width / 2, 110),
        window.innerWidth - 110,
      ),
      y: Math.max(rect.top - 8, 86),
    });
  };

  const exportCsv = () => {
    const lines = [
      ["Month", "Income", "COGS", "Operating Expense", "Net"],
      ...monthlySeries.map((m, i) => [
        `${year}-${String(i + 1).padStart(2, "0")}`,
        m.income.toFixed(2),
        m.cogs.toFixed(2),
        m.expense.toFixed(2),
        m.net.toFixed(2),
      ]),
      [
        "Total",
        revenue.toFixed(2),
        cogs.toFixed(2),
        generalExp.toFixed(2),
        netProfit.toFixed(2),
      ],
    ];
    const csv =
      "\uFEFF" + lines.map((r) => r.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `financial-${year}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const legendItems = [
    {
      key: "inc",
      label: tfr.legendRevenue,
      value: revenue,
      color: "var(--c-inc)",
    },
    { key: "cogs", label: tfr.legendCogs, value: cogs, color: "var(--c-cogs)" },
    {
      key: "exp",
      label: tfr.legendExpense,
      value: generalExp,
      color: "var(--c-exp)",
    },
  ];

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="fr">
        {/* Top Header & Year Filter */}
        <div className="fr-top">
          <div className="fr-brand">
            <div className="fr-brand-ico">
              <BarChart3 size={20} strokeWidth={1.9} />
            </div>
            <div>
              <h2 className="fr-title">
                {tfr.heading}
                {lang === "km" && <small>Financial Analytics</small>}
              </h2>
              <p className="fr-sub">{tfr.subHeading}</p>
            </div>
          </div>

          <div className="fr-actions">
            {updatedAt && !loading && (
              <span className="fr-stamp">
                {tfr.updatedPrefix}{" "}
                {updatedAt.toLocaleTimeString("en-GB", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
            <div className="fr-field">
              <label htmlFor="fr-year">{tfr.yearLabel}</label>
              <select
                id="fr-year"
                className="fr-input"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <button
              className="fr-btn"
              onClick={exportCsv}
              disabled={loading || !hasData}
            >
              <Download size={14} />
              <span>{L("exportCsv", "Export CSV")}</span>
            </button>
            <button
              className="fr-btn primary"
              onClick={fetchFinancial}
              disabled={loading}
            >
              <RefreshCw size={14} className={loading ? "fr-spin" : ""} />
              <span>{tfr.refresh}</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="fr-err" role="alert">
            <span>{errorMsg}</span>
            <button onClick={fetchFinancial}>{tfr.tryAgain}</button>
          </div>
        )}

        {loading ? (
          <>
            <div className="fr-tiles">
              {[0, 1, 2, 3].map((i) => (
                <div className="fr-tile fr-ghost" key={i}>
                  <i />
                  <i />
                </div>
              ))}
            </div>
            <div className="fr-grid-main">
              <div className="fr-card fr-ghost" style={{ height: 260 }}>
                <i />
                <i />
                <i />
              </div>
              <div className="fr-card fr-ghost" style={{ height: 260 }}>
                <i />
                <i />
              </div>
            </div>
          </>
        ) : (
          <>
            {/* 1. 4 Executive KPI Cards */}
            <div className="fr-tiles">
              <Tile
                label={tfr.tileRevenue}
                target={revenue}
                icon={TrendingUp}
                tone="t-green"
                valueTone="v-ok"
                delay={0}
              />
              <Tile
                label={tfr.tileCogs}
                target={cogs}
                icon={Package}
                tone="t-amber"
                valueTone="v-wait"
                delay={40}
              />
              <Tile
                label={tfr.tileExp}
                target={generalExp}
                icon={TrendingDown}
                tone="t-red"
                valueTone="v-bad"
                delay={80}
              />
              <Tile
                label={tfr.tileNetProfit}
                target={netProfit}
                icon={DollarSign}
                tone="t-dark"
                hero
                delay={120}
                hint={
                  hasData
                    ? profitable
                      ? tfr.badgeProfitable
                      : tfr.badgeLoss
                    : undefined
                }
              />
            </div>

            {!hasData ? (
              <div className="fr-card fr-empty">
                <div className="fr-emptyico">
                  <Wallet size={26} strokeWidth={1.7} />
                </div>
                <b>{tfr.emptyTitle(year)}</b>
                {tfr.emptySub}
              </div>
            ) : (
              <>
                {/* 2. Main Charts Row: 12-Month Bar Chart + Profit Margin Gauge */}
                <div className="fr-grid-main">
                  <section className="fr-card" style={{ "--d": "120ms" }}>
                    <div className="fr-ctitle">
                      <span className="fr-ctitle-left">
                        <span className="fr-ctitle-ico">
                          <Activity size={14} />
                        </span>
                        {tfr.chartTitle(year)}
                      </span>
                      <span className="fr-badge">{tfr.chartBadge}</span>
                    </div>

                    <div className="fr-chart">
                      <div className="fr-plotwrap">
                        <div className="fr-plot">
                          {ticks.map((tk) => (
                            <div
                              className="fr-gl"
                              style={{ top: `${tk.top}%` }}
                              key={tk.top}
                            >
                              <span>
                                {tk.value === 0 ? "$0" : shortMoney(tk.value)}
                              </span>
                            </div>
                          ))}

                          <div
                            className="fr-bars"
                            onMouseLeave={() => setHoverTip(null)}
                          >
                            {monthlySeries.map((m, i) => {
                              const h = (v) =>
                                v > 0
                                  ? Math.max((v / maxMonthlyVal) * 100, 2)
                                  : 0;
                              return (
                                <div
                                  className="fr-m-col"
                                  key={m.month}
                                  tabIndex={0}
                                  aria-label={`${m.month} ${year}: ${money(m.income)} / ${money(m.cogs)} / ${money(m.expense)}`}
                                  onMouseEnter={(e) =>
                                    openMonthTip(e.currentTarget, m)
                                  }
                                  onFocus={(e) =>
                                    openMonthTip(e.currentTarget, m)
                                  }
                                  onBlur={() => setHoverTip(null)}
                                >
                                  <div className="fr-m-bars">
                                    {!hidden.inc && (
                                      <span
                                        className="fr-bar inc"
                                        style={{
                                          height: `${h(m.income)}%`,
                                          animationDelay: `${i * 25}ms`,
                                        }}
                                      />
                                    )}
                                    {!hidden.cogs && (
                                      <span
                                        className="fr-bar cogs"
                                        style={{
                                          height: `${h(m.cogs)}%`,
                                          animationDelay: `${i * 25 + 40}ms`,
                                        }}
                                      />
                                    )}
                                    {!hidden.exp && (
                                      <span
                                        className="fr-bar exp"
                                        style={{
                                          height: `${h(m.expense)}%`,
                                          animationDelay: `${i * 25 + 80}ms`,
                                        }}
                                      />
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                      <div className="fr-xlabels" aria-hidden="true">
                        {monthlySeries.map((m) => (
                          <span key={m.month}>{m.month}</span>
                        ))}
                      </div>

                      {monthFallback && (
                        <div className="fr-note">{tfr.monthFallbackNote}</div>
                      )}

                      <div
                        className="fr-legend"
                        role="group"
                        aria-label={L("legendHint", "ចុចដើម្បីបង្ហាញ/លាក់")}
                      >
                        {legendItems.map((it) => (
                          <button
                            key={it.key}
                            type="button"
                            className={`fr-leg${hidden[it.key] ? " off" : ""}`}
                            aria-pressed={!hidden[it.key]}
                            onClick={() => toggleSeries(it.key)}
                            title={L("legendHint", "ចុចដើម្បីបង្ហាញ/លាក់")}
                          >
                            <i style={{ background: it.color }} /> {it.label}:{" "}
                            <b>{money(it.value)}</b>
                          </button>
                        ))}
                      </div>
                    </div>
                  </section>

                  {/* Profit Margin Gauge & Revenue Split */}
                  <section className="fr-card" style={{ "--d": "160ms" }}>
                    <div className="fr-ctitle">
                      <span className="fr-ctitle-left">
                        <span className="fr-ctitle-ico">
                          <Percent size={14} />
                        </span>
                        {tfr.gaugeTitle}
                      </span>
                    </div>

                    <div className="fr-gwrap">
                      <Gauge
                        value={netMargin}
                        positive={profitable}
                        label={L("netMargin", "Net Margin")}
                      />
                      <ul className="fr-notes">
                        <li>
                          <b className={grossProfit >= 0 ? "is-pos" : "is-neg"}>
                            {grossProfit >= 0 ? "+" : "-"}
                            {money(grossProfit)} ({grossMargin.toFixed(1)}%)
                          </b>
                          <span>{tfr.grossProfitLabel}</span>
                        </li>
                        <li>
                          <b className={profitable ? "is-pos" : "is-neg"}>
                            {profitable ? "+" : "-"}
                            {money(netProfit)}
                          </b>
                          <span>
                            {profitable ? tfr.netProfitLabel : tfr.netLossLabel}
                          </span>
                        </li>
                        <li>
                          <b>{money(totalExpense)}</b>
                          <span>{tfr.totalExpenseLabel}</span>
                        </li>
                      </ul>
                    </div>

                    <div className="fr-split-box">
                      <div className="fr-split-title">{tfr.splitTitle}</div>
                      <div
                        className="fr-stack"
                        role="img"
                        aria-label="P&L Split"
                      >
                        {cogsPct > 0 && (
                          <i
                            className="fr-seg-bar"
                            style={{
                              width: `${cogsPct}%`,
                              background: "var(--c-cogs)",
                            }}
                            title={`COGS: ${cogsPct.toFixed(1)}%`}
                          />
                        )}
                        {genExpPct > 0 && (
                          <i
                            className="fr-seg-bar"
                            style={{
                              width: `${genExpPct}%`,
                              background: "var(--c-exp)",
                            }}
                            title={`Operating Expense: ${genExpPct.toFixed(1)}%`}
                          />
                        )}
                        {profitPct > 0 && (
                          <i
                            className="fr-seg-bar"
                            style={{
                              width: `${profitPct}%`,
                              background: "var(--c-profit)",
                            }}
                            title={`Net Profit: ${profitPct.toFixed(1)}%`}
                          />
                        )}
                      </div>
                      <div className="fr-miniLeg">
                        <span>
                          <i style={{ background: "var(--c-cogs)" }} />{" "}
                          {tfr.splitCogs} <b>{cogsPct.toFixed(0)}%</b>
                        </span>
                        <span>
                          <i style={{ background: "var(--c-exp)" }} />{" "}
                          {tfr.splitExp} <b>{genExpPct.toFixed(0)}%</b>
                        </span>
                        <span>
                          <i style={{ background: "var(--c-profit)" }} />{" "}
                          {tfr.splitProfit} <b>{profitPct.toFixed(0)}%</b>
                        </span>
                      </div>
                    </div>
                  </section>
                </div>

                {/* 2B. Revenue Trend & Expense Trend Area Cards (from Monthly Bar Series) */}
                <div className="fr-grid-two">
                  <TrendAreaCard
                    title={
                      isKm ? "និន្នាការចំណូល (Revenue Trend)" : "Revenue Trend"
                    }
                    icon={TrendingUp}
                    monthlySeries={monthlySeries}
                    valueSelector={(m) => m.income}
                    strokeColor="var(--c-inc)"
                    gradId="fr-area-inc"
                    defaultRange="12M"
                    refreshSeq={refreshSeq}
                  />
                  <TrendAreaCard
                    title={
                      isKm ? "និន្នាការចំណាយ (Expense Trend)" : "Expense Trend"
                    }
                    icon={TrendingDown}
                    monthlySeries={monthlySeries}
                    valueSelector={(m) => num(m.cogs) + num(m.expense)}
                    strokeColor="var(--c-exp)"
                    gradId="fr-area-exp"
                    defaultRange="12M"
                    refreshSeq={refreshSeq}
                  />
                </div>

                {/* 3A. Three Clean Category Bar Cards */}
                <div className="fr-grid-three">
                  <ComboBarLineCard
                    title={tfr.catIncomeTitle}
                    badge={`${incomeCategories.length} ${tfr.categoriesSuffix}`}
                    items={incomeCategories}
                    barColor="var(--c-inc)"
                    barLabel={tfr.catIncomeTitle}
                  />
                  <ComboBarLineCard
                    title={tfr.catCogsTitle}
                    badge={`${cogsCategories.length} ${tfr.categoriesSuffix}`}
                    items={cogsCategories}
                    barColor="var(--c-cogs)"
                    barLabel={tfr.catCogsTitle}
                  />
                  <ComboBarLineCard
                    title={tfr.catExpTitle}
                    badge={`${operatingCategories.length} ${tfr.categoriesSuffix}`}
                    items={operatingCategories}
                    barColor="var(--c-exp)"
                    barLabel={tfr.catExpTitle}
                  />
                </div>

                {/* 3B. Three Category Breakdown Cards (Donut + Bars) */}
                <div className="fr-grid-three">
                  <section className="fr-card" style={{ "--d": "200ms" }}>
                    <div className="fr-ctitle">
                      <span className="fr-ctitle-left">
                        <span className="fr-ctitle-ico">
                          <PieChart size={14} />
                        </span>
                        {tfr.catIncomeTitle}
                      </span>
                      <span className="fr-badge">
                        {incomeCategories.length} {tfr.categoriesSuffix}
                      </span>
                    </div>
                    <CategoryBreakdownSection
                      items={incomeCategories}
                      total={revenue}
                      colors={PALETTE_INC}
                      centerLabel={tfr.centerSales}
                      emptyText={tfr.emptyIncome}
                    />
                  </section>

                  <section className="fr-card" style={{ "--d": "240ms" }}>
                    <div className="fr-ctitle">
                      <span className="fr-ctitle-left">
                        <span className="fr-ctitle-ico">
                          <Layers size={14} />
                        </span>
                        {tfr.catCogsTitle}
                      </span>
                      <span className="fr-badge">
                        {cogsCategories.length} {tfr.categoriesSuffix}
                      </span>
                    </div>
                    <CategoryBreakdownSection
                      items={cogsCategories}
                      total={cogs}
                      colors={PALETTE_COGS}
                      centerLabel={tfr.centerCogs}
                      emptyText={tfr.emptyCogs}
                    />
                  </section>

                  <section className="fr-card" style={{ "--d": "280ms" }}>
                    <div className="fr-ctitle">
                      <span className="fr-ctitle-left">
                        <span className="fr-ctitle-ico">
                          <Wallet size={14} />
                        </span>
                        {tfr.catExpTitle}
                      </span>
                      <span className="fr-badge">
                        {operatingCategories.length} {tfr.categoriesSuffix}
                      </span>
                    </div>
                    <CategoryBreakdownSection
                      items={operatingCategories}
                      total={generalExp}
                      colors={PALETTE_EXP}
                      centerLabel={tfr.centerExp}
                      emptyText={tfr.emptyExp}
                    />
                  </section>
                </div>
              </>
            )}
          </>
        )}

        {hoverTip && (
          <div
            className="fr-m-tooltip"
            role="tooltip"
            style={{
              left: `${hoverTip.x}px`,
              top: `${hoverTip.y}px`,
              transform: "translate(-50%, -100%)",
            }}
          >
            <strong>
              {hoverTip.m.month} {year}
            </strong>
            <div style={{ color: "#7fd1c2" }}>
              {tfr.tooltipIncome} {money(hoverTip.m.income)}
            </div>
            <div style={{ color: "#f0c674" }}>
              {tfr.tooltipCogs} {money(hoverTip.m.cogs)}
            </div>
            <div style={{ color: "#f0a8a0" }}>
              {tfr.tooltipExpense} {money(hoverTip.m.expense)}
            </div>
            <div
              style={{
                borderTop: "1px solid rgba(255,255,255,.2)",
                marginTop: 4,
                paddingTop: 3,
                color: hoverTip.m.net >= 0 ? "#bfe86a" : "#ffb4a6",
                fontWeight: 700,
              }}
            >
              {tfr.tooltipNet} {hoverTip.m.net >= 0 ? "+" : "-"}
              {money(hoverTip.m.net)}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}