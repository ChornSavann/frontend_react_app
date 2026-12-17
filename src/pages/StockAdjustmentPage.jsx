// src/pages/StockAdjustmentPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import {
  Package,
  RefreshCw,
  Search,
  Sliders,
  Boxes,
  AlertTriangle,
  TrendingUp,
  Download,
  ChevronLeft,
  ChevronRight,
  X,
  Copy,
  Check,
} from "lucide-react";
import Layout from "../components/Layout";
import { getInventoryStatus } from "../services/stockAdjustmentService";
import AdjustStockModal from "./stock/AdjustStockModal";
import ToastrContainer, { toastr } from "../components/Toastr";
import { useTranslation } from "../utils/translations";

const PAGE_SIZE = 10;

// ជំនួស `const css = \`...\`` ទាំងមូលក្នុង StockAdjustmentPage.jsx ដោយ block នេះ (JSX / logic មិនបាច់កែ)
// ចំណាំ: CSS ដើមមាន rule `.sa` និង `.sa-head, .sa-row` ស្ទួនគ្នា ខ្ញុំបានបង្រួមឲ្យនៅសល់តែមួយ
const css = `
.sa {
  --ink: #0b2f2b; --text: #2a4f49; --muted: #5f7f79; --line: #e2ece9; --teal: #0f766e; --teal-d: #0b5e58;
  --surface: #ffffff; --surface-2: #f5faf8; --surface-3: #eaf3f0; --mint: #e0f4f1; --mint-b: #b9e4de;
  --shadow-sm: 0 1px 2px rgba(11,47,43,.05), 0 12px 26px -18px rgba(11,47,43,.3);
  --shadow-lg: 0 2px 4px rgba(11,47,43,.06), 0 26px 44px -22px rgba(11,47,43,.5);
  --ease: cubic-bezier(.22,1,.36,1); --spring: cubic-bezier(.34,1.45,.64,1);
  position: relative;  max-width: 100%; min-width: 0; overflow-x: hidden;
  padding: 24px 28px 40px;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif; color: var(--ink); text-align: left; font-size: 13px; line-height: 1.55;
  background:
    radial-gradient(520px 260px at 100% 0%, rgba(45,212,191,.14), transparent 70%),
    radial-gradient(420px 260px at 0% 100%, rgba(56,189,248,.07), transparent 70%);
}
html.dark .sa, body.dark .sa, .dark .sa, [data-theme="dark"] .sa {
  --ink: #e6f4f1; --text: #c3dbd6; --muted: #84a69f; --line: #1f3a36; --teal: #2dd4bf; --teal-d: #5eead4;
  --surface: #0f1f1d; --surface-2: #132724; --surface-3: #1a332f; --mint: rgba(45,212,191,.14); --mint-b: rgba(45,212,191,.3);
  --shadow-sm: 0 4px 22px -6px rgba(0,0,0,.55);
  --shadow-lg: 0 10px 26px rgba(0,0,0,.45), 0 26px 44px -22px rgba(0,0,0,.85);
  color-scheme: dark;
}
.sa *, .sa *::before, .sa *::after { box-sizing: border-box; }
.sa h2 { margin: 0; color: var(--ink); font-family: inherit; }
.sa button:focus-visible, .sa select:focus-visible, .sa input:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
@keyframes sa-up { from { opacity: 0; transform: translate3d(0,16px,0) scale(.985); } to { opacity: 1; transform: none; } }

/* ---------- header ---------- */
.sa-top { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 20px; animation: sa-up .6s var(--ease) both; }
.sa-top h2 { font-size: 23px; font-weight: 800; letter-spacing: -.4px; line-height: 1.35; }
.sa-top p { margin: 3px 0 0; color: var(--muted); font-size: 13.5px; }
.sa-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.sa-btn {
  all: unset; box-sizing: border-box; cursor: pointer; position: relative; overflow: hidden; height: 42px; padding: 0 16px;
  display: inline-flex; align-items: center; gap: 8px; border-radius: 13px; font-size: 13.5px; font-weight: 700; color: var(--ink);
  background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow-sm);
  transition: transform .25s var(--ease), border-color .2s, background-color .2s, color .2s, box-shadow .3s;
}
.sa-btn:hover:not(:disabled) { transform: translateY(-2px); border-color: var(--teal); background: var(--mint); color: var(--teal-d); }
.sa-btn:active:not(:disabled) { transform: scale(.97); }
.sa-btn.primary { color: #fff; border-color: transparent; background: linear-gradient(135deg, #25a898, #0b5e58); box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 12px 22px -12px rgba(15,118,110,.9); }
.sa-btn.primary::after { content: ""; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; transform: skewX(-20deg); background: linear-gradient(90deg, transparent, rgba(255,255,255,.3), transparent); transition: left .8s var(--ease); }
.sa-btn.primary:hover:not(:disabled) { color: #fff; background: linear-gradient(135deg, #25a898, #0b5e58); filter: brightness(1.06); }
.sa-btn.primary:hover:not(:disabled)::after { left: 130%; }
.sa-btn:disabled { opacity: .6; cursor: not-allowed; }
.sa-spin { animation: sa-rot .8s linear infinite; }

.sa-err { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #fff1f0; color: #b42318; border: 1px solid #fecdca; padding: 12px 16px; border-radius: 14px; margin-bottom: 14px; font-size: 13px; animation: sa-shake .5s var(--ease) both; }
html.dark .sa-err, .dark .sa-err { background: rgba(239,68,68,.14); color: #fca5a5; border-color: rgba(239,68,68,.3); }
@keyframes sa-shake { 0% { opacity: 0; transform: translateY(-8px); } 30% { opacity: 1; transform: translateX(-6px); } 50% { transform: translateX(5px); } 70% { transform: translateX(-3px); } 100% { transform: none; } }
.sa-err button { all: unset; cursor: pointer; font-weight: 700; text-decoration: underline; }

/* ---------- tiles ---------- */
.sa-tiles { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 16px; margin-bottom: 20px; min-width: 0; }
.sa-tile {
  position: relative; overflow: hidden; display: flex; align-items: center; gap: 14px; padding: 17px 20px; min-width: 0;
  background: linear-gradient(160deg, var(--surface), var(--surface-2)); border: 1px solid var(--line); border-radius: 22px; box-shadow: var(--shadow-sm);
  transition: transform .35s var(--ease), box-shadow .35s var(--ease), border-color .35s; animation: sa-up .65s var(--ease) var(--d, 0ms) backwards;
}
.sa-tile::after { content: ""; position: absolute; inset: 0; pointer-events: none; transform: translateX(-120%); transition: transform .9s var(--ease); background: linear-gradient(110deg, transparent 35%, rgba(255,255,255,.3) 50%, transparent 65%); }
.sa-tile:hover { transform: translateY(-5px); box-shadow: var(--shadow-lg); border-color: rgba(31,138,125,.38); }
.sa-tile:hover::after { transform: translateX(120%); }
.sa-chip-i { width: 46px; height: 46px; border-radius: 15px; display: grid; place-items: center; flex-shrink: 0; transition: transform .5s var(--spring); }
.sa-tile:hover .sa-chip-i { transform: rotate(-9deg) scale(1.12); }
.t-dark { background: #c8f169; color: #0c2526; } .t-green { background: #e7f8ee; color: #15803d; } .t-amber { background: #fff1d6; color: #d97706; } .t-blue { background: #e3eeff; color: #2563eb; }
html.dark .t-green, .dark .t-green { background: rgba(34,197,94,.18); color: #4ade80; }
html.dark .t-amber, .dark .t-amber { background: rgba(245,158,11,.18); color: #fbbf24; }
html.dark .t-blue, .dark .t-blue { background: rgba(96,165,250,.18); color: #93c5fd; }
.sa-tile span { display: block; font-size: 12.5px; font-weight: 600; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sa-tile b { display: block; font-size: 25px; font-weight: 800; letter-spacing: -.5px; margin-top: 1px; font-variant-numeric: tabular-nums; line-height: 1.2; }
.sa-tile.hero { border-color: transparent; color: #f4faf8; background: radial-gradient(240px 120px at 100% 0%, rgba(200,241,105,.26), transparent 65%), linear-gradient(145deg, #146a60, #0a2f2d); box-shadow: 0 20px 34px -18px rgba(10,47,45,.85); }
.sa-tile.hero span { color: #a9cdc6; }
.sa-tile.hero:hover { border-color: transparent; }

/* ---------- panel / toolbar ---------- */
.sa-panel { width: 100%; min-width: 0; background: var(--surface); border: 1px solid var(--line); border-radius: 24px; overflow: hidden; box-shadow: var(--shadow-sm); animation: sa-up .7s var(--ease) .3s backwards; }
.sa-tools { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 16px 20px; border-bottom: 1px solid var(--line); }
.sa-left, .sa-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; }
.sa-search { position: relative; display: flex; align-items: center; width: 300px; max-width: 100%; }
.sa-search > svg { position: absolute; left: 13px; color: var(--muted); pointer-events: none; transition: color .25s, transform .35s var(--spring); }
.sa-search:focus-within > svg { color: var(--teal); transform: scale(1.15); }
.sa-search input {
  all: unset; box-sizing: border-box; width: 100%; height: 42px; padding: 0 36px 0 38px; font-size: 13.5px; color: var(--ink); background: var(--surface-2);
  border: 1.5px solid var(--line); border-radius: 13px; transition: border-color .25s var(--ease), background-color .25s, box-shadow .3s var(--ease);
}
.sa-search input::placeholder { color: var(--muted); }
.sa-search input:hover { border-color: var(--teal); }
.sa-search input:focus { background: var(--surface); border-color: var(--teal); box-shadow: 0 0 0 4px rgba(15,118,110,.15); }
.sa-x { all: unset; cursor: pointer; position: absolute; right: 7px; width: 28px; height: 28px; display: grid; place-items: center; border-radius: 9px; color: var(--muted); animation: sa-pop .25s var(--spring); }
.sa-x:hover { background: var(--mint); color: var(--teal-d); }
@keyframes sa-pop { from { opacity: 0; transform: scale(.5); } }

.sa-seg { display: flex; gap: 3px; padding: 4px; background: var(--surface-3); border-radius: 13px; flex-wrap: wrap; }
.sa-sb { all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; padding: 7px 12px; border-radius: 10px; font-size: 12.5px; font-weight: 700; color: var(--muted); transition: background-color .25s, color .25s, box-shadow .25s; }
.sa-sb:hover { color: var(--ink); }
.sa-sb.on { background: var(--surface); color: var(--teal-d); box-shadow: 0 4px 10px -4px rgba(11,47,43,.3), inset 0 0 0 1px var(--mint-b); }
.sa-sb span { font-size: 11px; font-weight: 800; padding: 1px 7px; border-radius: 99px; background: rgba(95,127,121,.16); font-variant-numeric: tabular-nums; }
.sa-sb.on span { background: var(--mint); color: var(--teal-d); }
.sa-select {
  height: 42px; max-width: 180px; padding: 0 30px 0 13px; font: inherit; font-size: 13px; font-weight: 700; color: var(--ink);
  background: var(--surface-2) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236a8280' stroke-width='3' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 11px center;
  border: 1.5px solid var(--line); border-radius: 13px; appearance: none; cursor: pointer; transition: border-color .25s, box-shadow .3s var(--ease);
}
.sa-select:hover { border-color: var(--teal); }
html.dark .sa-select option, .dark .sa-select option { background: #0f1f1d; color: #e6f4f1; }

/* ---------- table ---------- */
.sa-table-wrap { width: 100%; max-width: 100%; overflow-x: auto; }
.sa-head, .sa-row {
  display: grid;
  grid-template-columns:
    minmax(170px, 1.9fr)   /* Product */
    minmax(100px, 0.95fr)  /* Barcode */
    minmax(85px, 0.85fr)   /* Brand */
    minmax(85px, 0.85fr)   /* Category */
    minmax(125px, 1.15fr)  /* Stock */
    minmax(50px, 0.45fr)   /* Sold */
    minmax(60px, 0.55fr)   /* Total qty */
    minmax(125px, 1fr)     /* Age */
    96px;                  /* Adjust */
  gap: 12px; align-items: center; padding: 0 20px; width: 100%; min-width: 0;
}
.sa-head { height: 42px; font-size: 11.5px; font-weight: 700; letter-spacing: .2px; color: var(--muted); background: var(--surface-2); border-bottom: 1px solid var(--line); }
.sa-row { position: relative; min-height: 50px; padding-top: 6px; padding-bottom: 5px; border-bottom: 1px solid var(--line); transition: background-color .25s; animation: sa-slide .55s var(--ease) calc(var(--i) * 40ms + 350ms) backwards; }
@keyframes sa-slide { from { opacity: 0; transform: translate3d(-12px,0,0); } }
.sa-row:last-child { border-bottom: 0; }
.sa-row:hover { background: var(--surface-2); }
.sa-row::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 0; background: var(--teal); transition: width .25s var(--ease); }
.sa-row:hover::before { width: 3px; }

.sa-sub { display: block; font-size: 11.5px; color: var(--muted); margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sa-plain { display: block; max-width: 100%; font-size: 13px; font-weight: 600; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.sa-barcode-btn {
  all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; max-width: 100%; padding: 3px 8px; margin-left: -8px; border-radius: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 12px; font-weight: 600; color: var(--text);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color .2s, background-color .2s;
}
.sa-barcode-btn span { overflow: hidden; text-overflow: ellipsis; }
.sa-barcode-btn:hover { color: var(--teal-d); background: var(--mint); }
.sa-barcode-btn .sa-copy-ico { color: var(--muted); flex-shrink: 0; opacity: .7; transition: opacity .2s, color .2s, transform .3s var(--spring); }
.sa-barcode-btn:hover .sa-copy-ico { opacity: 1; color: var(--teal-d); transform: scale(1.15); }
.sa-barcode-btn.copied { color: #15803d; background: rgba(34,197,94,.14); }
.sa-barcode-btn.copied .sa-copy-ico { opacity: 1; color: #15803d; animation: sa-pop .35s var(--spring); }
html.dark .sa-barcode-btn.copied, .dark .sa-barcode-btn.copied, html.dark .sa-barcode-btn.copied .sa-copy-ico, .dark .sa-barcode-btn.copied .sa-copy-ico { color: #4ade80; }

.sa-acts { display: flex; gap: 6px; justify-content: flex-end; }

.sa-prod { display: flex; align-items: center; gap: 12px; min-width: 0; }
.sa-prod b { display: block; font-size: 13.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.35; color: var(--ink); }
.sa-av { position: relative; width: 42px; height: 42px; border-radius: 13px; flex-shrink: 0; display: grid; place-items: center; font-weight: 800; font-size: 15px; overflow: hidden; transition: transform .4s var(--spring); }
.sa-av img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background: var(--surface-3); }
.sa-row:hover .sa-av { transform: scale(1.1) rotate(-4deg); }

.sa-stock { display: flex; align-items: center; gap: 8px; min-width: 0; }
.sa-stock b { min-width: 26px; font-size: 14px; font-weight: 800; font-variant-numeric: tabular-nums; }
.sa-stock b.in { color: var(--teal); } .sa-stock b.low { color: #b45309; } .sa-stock b.out { color: #c0392b; }
html.dark .sa-stock b.low, .dark .sa-stock b.low { color: #fbbf24; } html.dark .sa-stock b.out, .dark .sa-stock b.out { color: #fb7185; }
.sa-bar { flex: 1; height: 6px; border-radius: 99px; background: var(--surface-3); overflow: hidden; min-width: 30px; }
.sa-bar i { display: block; height: 100%; width: 100%; border-radius: 99px; transform-origin: left; animation: sa-fill 1s var(--ease) backwards; background: linear-gradient(90deg, #0f766e, #34c3b0); }
.sa-bar i.low { background: linear-gradient(90deg, #f59e0b, #fbbf24); } .sa-bar i.out { background: #ef4444; }
@keyframes sa-fill { from { transform: scaleX(0); } }
.sa-flag { padding: 2px 8px; border-radius: 99px; font-size: 10.5px; font-weight: 800; white-space: nowrap; }
.sa-flag.low { background: #fff4e0; color: #b45309; box-shadow: inset 0 0 0 1px rgba(180,83,9,.2); }
.sa-flag.out { background: #fdecea; color: #c0392b; box-shadow: inset 0 0 0 1px rgba(192,57,43,.22); animation: sa-blink 1.8s ease-in-out infinite; }
html.dark .sa-flag.low, .dark .sa-flag.low { background: rgba(245,158,11,.18); color: #fbbf24; }
html.dark .sa-flag.out, .dark .sa-flag.out { background: rgba(244,63,94,.18); color: #fb7185; }
@keyframes sa-blink { 50% { opacity: .55; } }
.sa-sold { font-weight: 800; color: #1d4ed8; font-variant-numeric: tabular-nums; font-size: 13.5px; }
html.dark .sa-sold, .dark .sa-sold { color: #93c5fd; }
.sa-total { font-weight: 700; font-variant-numeric: tabular-nums; font-size: 13.5px; }
.sa-age { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 99px; font-size: 11px; font-weight: 700; white-space: nowrap; width: fit-content; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.sa-age.new { background: #e7f8ee; color: #15803d; box-shadow: inset 0 0 0 1px rgba(21,128,61,.2); }
.sa-age.old { background: var(--surface-3); color: var(--muted); }
html.dark .sa-age.new, .dark .sa-age.new { background: rgba(34,197,94,.18); color: #4ade80; }

.sa-adj {
  all: unset; box-sizing: border-box; cursor: pointer; height: 36px; padding: 0 12px; display: inline-flex; align-items: center; gap: 6px; border-radius: 11px;
  font-size: 12px; font-weight: 700; color: var(--teal-d); background: var(--mint); box-shadow: inset 0 0 0 1px var(--mint-b); white-space: nowrap;
  transition: background-color .2s, color .2s, transform .3s var(--spring), box-shadow .3s;
}
.sa-adj svg { transition: transform .4s var(--spring); }
.sa-adj:hover { background: linear-gradient(135deg, #25a898, #0b5e58); color: #fff; transform: translateY(-2px); box-shadow: 0 12px 18px -10px rgba(15,118,110,.9); }
.sa-adj:hover svg { transform: rotate(90deg); }
.sa-adj:active { transform: scale(.94); }

/* ---------- states ---------- */
.sa-empty { padding: 60px 20px; text-align: center; color: var(--muted); animation: sa-up .5s var(--ease) both; }
.sa-empty b { display: block; color: var(--ink); font-size: 16px; margin-bottom: 4px; }
.sa-skel { height: 62px; margin: 0 20px; border-bottom: 1px solid var(--line); display: flex; align-items: center; gap: 14px; }
.sa-skel i { display: block; height: 12px; border-radius: 6px; background: linear-gradient(90deg, var(--surface-3) 25%, var(--surface-2) 50%, var(--surface-3) 75%); background-size: 200% 100%; animation: sa-shine 1.3s linear infinite; }
@keyframes sa-shine { to { background-position: -200% 0; } }
@keyframes sa-rot { to { transform: rotate(360deg); } }

.sa-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 14px 20px; border-top: 1px solid var(--line); background: var(--surface-2); color: var(--muted); font-size: 12.5px; }
.sa-pager { display: flex; align-items: center; gap: 8px; }
.sa-pg { all: unset; box-sizing: border-box; cursor: pointer; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 11px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); transition: background-color .2s, color .2s, border-color .2s, transform .3s var(--spring); }
.sa-pg:hover:not(:disabled) { background: var(--mint); color: var(--teal-d); border-color: var(--teal); transform: translateY(-2px); }
.sa-pg:active:not(:disabled) { transform: scale(.92); }
.sa-pg:disabled { opacity: .4; cursor: not-allowed; }
.sa-pager span { min-width: 60px; text-align: center; font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; }

/* ---------- responsive ---------- */
@media (max-width: 1100px) { .sa-tiles { grid-template-columns: repeat(2, minmax(0,1fr)); } }
@media (max-width: 1024px) { .sa-head, .sa-row { min-width: 920px; } }
@media (max-width: 720px) {
  .sa { padding: 16px 12px 32px; }
  .sa-tiles { grid-template-columns: 1fr; gap: 12px; }
  .sa-search, .sa-left { width: 100%; }
  .sa-right, .sa-select { width: 100%; max-width: none; }
  .sa-actions { width: 100%; } .sa-actions .sa-btn { flex: 1; justify-content: center; }
}
@media (prefers-reduced-motion: reduce) {
  .sa *, .sa *::before, .sa *::after { animation: none !important; transition-duration: .01ms !important; }
}
`;

const TONES = [
  ["#e0f4f1", "#0f766e"],
  ["#e3eeff", "#2563eb"],
  ["#eee8ff", "#7c3aed"],
  ["#fff1d6", "#d97706"],
  ["#fdecea", "#c0392b"],
  ["#ecf6d8", "#4d7c0f"],
];
const toneFor = (s = "") =>
  TONES[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];
const num = (v) => Number(v) || 0;
const stockOf = (p) =>
  num(p.stock_quantity !== undefined ? p.stock_quantity : p.stock);
const soldOf = (p) => num(p.total_sold);
const totalOf = (p) =>
  p.total_quantity !== undefined
    ? num(p.total_quantity)
    : stockOf(p) + soldOf(p);
const alertOf = (p) => num(p.alert_quantity);
const barcodeOf = (p) => String(p.barcode || "").trim();
const brandOf = (p) => {
  const b = p.brand;
  if (typeof b === "object" && b !== null) return String(b.name || "").trim();
  return String(b || p.brand_name || "").trim();
};
const levelOf = (p) => {
  const s = stockOf(p);
  const alert = alertOf(p);
  if (s <= 0) return "out";
  if (alert > 0 && s <= alert) return "low";
  return "in";
};
const isNew = (p) => String(p.status_age || "").startsWith("New");
const fmt = (n) => num(n).toLocaleString("en-US");

function useCountUp(target, duration = 1000) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setV(target);
      return undefined;
    }
    let raf, start;
    const tick = (t) => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / duration, 1);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return Math.round(v).toLocaleString("en-US");
}

function Tile({ label, target, icon: Icon, tone, hero, delay }) {
  const shown = useCountUp(target);
  return (
    <div
      className={`sa-tile${hero ? " hero" : ""}`}
      style={{ "--d": `${delay}ms` }}
    >
      <div className={`sa-chip-i ${tone}`}>
        <Icon size={18} strokeWidth={2} />
      </div>
      <div style={{ minWidth: 0 }}>
        <span>{label}</span>
        <b>{shown}</b>
      </div>
    </div>
  );
}

function Thumb({ p }) {
  const [bg, fg] = toneFor(p.name);
  const img = p.image || p.image_url;
  return (
    <span className="sa-av" style={{ background: bg, color: fg }}>
      {String(p.name || "?")
        .trim()
        .charAt(0)
        .toUpperCase()}
      {img && (
        <img
          src={img}
          alt=""
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      )}
    </span>
  );
}

export default function StockAdjustmentPage() {
  const { t } = useTranslation();
  const ts = t.stockAdjustment;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("name");
  const [page, setPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await getInventoryStatus();
      const list = res?.data || res || [];
      setProducts(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Error fetching inventory:", err);
      const msg = err?.message || ts.fetchError;
      setErrorMsg(msg);
      toastr.error(ts.toastErrorTitle, msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyBarcode = async (code, rowKey) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      } else {
        const ta = document.createElement("textarea");
        ta.value = code;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedKey(rowKey);
      toastr.success("Copied", code);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === rowKey ? null : prev));
      }, 1500);
    } catch {
      toastr.error("Error", "Cannot copy barcode");
    }
  };

  const stats = useMemo(() => {
    const counts = { all: products.length, low: 0, out: 0, new: 0 };
    let units = 0,
      sold = 0;
    products.forEach((p) => {
      const lv = levelOf(p);
      if (lv === "low") counts.low += 1;
      if (lv === "out") counts.out += 1;
      if (isNew(p)) counts.new += 1;
      units += stockOf(p);
      sold += soldOf(p);
    });
    return { counts, units, sold };
  }, [products]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter(
      (p) =>
        (!q ||
          p.name?.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q) ||
          barcodeOf(p).toLowerCase().includes(q) ||
          brandOf(p).toLowerCase().includes(q)) &&
        (filter === "all" ||
          (filter === "new" ? isNew(p) : levelOf(p) === filter)),
    );
    const by = {
      name: (a, b) => String(a.name).localeCompare(String(b.name)),
      stock: (a, b) => stockOf(a) - stockOf(b),
      sold: (a, b) => soldOf(b) - soldOf(a),
    }[sort];
    return [...list].sort(by);
  }, [products, search, filter, sort]);

  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = visible.slice(start, start + PAGE_SIZE);
  const reset = (fn) => (v) => {
    fn(v);
    setPage(1);
  };

  const exportCsv = () => {
    const lines = [
      [
        "Product",
        "SKU",
        "Barcode",
        "Brand",
        "Category",
        "Stock",
        "Alert qty",
        "Total sold",
        "Total qty",
        "Age",
      ],
      ...visible.map((p) => [
        p.name,
        p.sku || "",
        barcodeOf(p),
        brandOf(p),
        p.category || "",
        stockOf(p),
        alertOf(p),
        soldOf(p),
        totalOf(p),
        p.status_age || "",
      ]),
    ];
    const csv =
      "\uFEFF" +
      lines
        .map((r) =>
          r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(","),
        )
        .join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "stock-status.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const FILTERS = [
    { key: "all", label: ts.filterAll },
    { key: "low", label: ts.filterLow },
    { key: "out", label: ts.filterOut },
    { key: "new", label: ts.filterNew },
  ];

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="sa">
        <div className="sa-top">
          <div>
            <h2>{ts.heading}</h2>
            <p>{ts.subHeading}</p>
          </div>
          <div className="sa-actions">
            <button
              className="sa-btn"
              onClick={exportCsv}
              disabled={visible.length === 0}
            >
              <Download size={15} /> {ts.exportCsv}
            </button>
            <button
              className="sa-btn primary"
              onClick={fetchInventory}
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? "sa-spin" : ""} />{" "}
              {ts.refresh}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="sa-err" role="alert">
            <span>{errorMsg}</span>
            <button onClick={fetchInventory}>{ts.tryAgain}</button>
          </div>
        )}

        <div className="sa-tiles">
          <Tile
            label={ts.tileProducts}
            target={stats.counts.all}
            icon={Package}
            tone="t-dark"
            hero
            delay={0}
          />
          <Tile
            label={ts.tileUnits}
            target={stats.units}
            icon={Boxes}
            tone="t-blue"
            delay={70}
          />
          <Tile
            label={ts.tileLowOut}
            target={stats.counts.low + stats.counts.out}
            icon={AlertTriangle}
            tone="t-amber"
            delay={140}
          />
          <Tile
            label={ts.tileSold}
            target={stats.sold}
            icon={TrendingUp}
            tone="t-green"
            delay={210}
          />
        </div>

        <section className="sa-panel">
          <div className="sa-tools">
            <div className="sa-left">
              <div className="sa-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(e) => reset(setSearch)(e.target.value)}
                  placeholder={
                    ts.searchPlaceholder ||
                    "Search name, SKU, barcode, brand..."
                  }
                  aria-label="Search products"
                />
                {search && (
                  <button
                    className="sa-x"
                    onClick={() => reset(setSearch)("")}
                    aria-label={ts.clearSearch}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <div className="sa-seg" role="group" aria-label="Filter">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    className={`sa-sb${filter === f.key ? " on" : ""}`}
                    aria-pressed={filter === f.key}
                    onClick={() => reset(setFilter)(f.key)}
                  >
                    {f.label}{" "}
                    <span style={{ opacity: 0.6 }}>{stats.counts[f.key]}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="sa-right">
              <select
                className="sa-select"
                value={sort}
                onChange={(e) => reset(setSort)(e.target.value)}
                aria-label="Sort products"
              >
                <option value="name">{ts.sortName}</option>
                <option value="stock">{ts.sortStock}</option>
                <option value="sold">{ts.sortSold}</option>
              </select>
            </div>
          </div>

          <div className="sa-table-wrap">
            <div className="sa-head">
              <span>{ts.colProduct}</span>
              <span>{ts.colBarcode || "Barcode"}</span>
              <span>{ts.colBrand || "Brand"}</span>
              <span>{ts.colCategory}</span>
              <span>{ts.colStock}</span>
              <span>{ts.colSold}</span>
              <span>{ts.colTotalQty}</span>
              <span>{ts.colAge}</span>
              <span />
            </div>

            {loading ? (
              [0, 1, 2, 3, 4].map((i) => (
                <div className="sa-skel" key={i}>
                  <i style={{ width: 34, height: 34, borderRadius: 9 }} />
                  <i style={{ width: "30%" }} />
                </div>
              ))
            ) : rows.length === 0 ? (
              <div className="sa-empty">
                <b>
                  {products.length === 0 ? ts.emptyNoData : ts.emptyNoResult}
                </b>
                {products.length > 0 && ts.emptyHint}
              </div>
            ) : (
              <div key={`${filter}-${sort}-${current}`}>
                {rows.map((p, i) => {
                  const rowKey = p.id ?? i;
                  const lv = levelOf(p);
                  const s = stockOf(p);
                  const tot = totalOf(p);
                  const bc = barcodeOf(p);
                  const br = brandOf(p);
                  const isCopied = copiedKey === rowKey;
                  const pct =
                    tot > 0
                      ? Math.max(s > 0 ? 6 : 0, Math.min((s / tot) * 100, 100))
                      : 0;
                  return (
                    <div className="sa-row" key={rowKey} style={{ "--i": i }}>
                      <div className="sa-prod">
                        <Thumb p={p} />
                        <div style={{ minWidth: 0 }}>
                          <b>{p.name}</b>
                          <span className="sa-sub">
                            {p.sku || "-"}
                            {alertOf(p) > 0
                              ? ` • Alert: ${fmt(alertOf(p))}`
                              : ""}
                          </span>
                        </div>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        {bc ? (
                          <button
                            type="button"
                            className={`sa-barcode-btn${isCopied ? " copied" : ""}`}
                            onClick={() => handleCopyBarcode(bc, rowKey)}
                            title={isCopied ? "Copied!" : `Click to copy ${bc}`}
                          >
                            <span>{bc}</span>
                            {isCopied ? (
                              <Check size={12} className="sa-copy-ico" />
                            ) : (
                              <Copy size={12} className="sa-copy-ico" />
                            )}
                          </button>
                        ) : (
                          <span className="sa-sub">-</span>
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        {br ? (
                          <span className="sa-plain" title={br}>
                            {br}
                          </span>
                        ) : (
                          <span className="sa-sub">-</span>
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        {p.category ? (
                          <span className="sa-plain" title={p.category}>
                            {p.category}
                          </span>
                        ) : (
                          <span className="sa-sub">-</span>
                        )}
                      </div>
                      <div className="sa-stock">
                        <b className={lv}>{fmt(s)}</b>
                        <div className="sa-bar">
                          <i
                            className={lv}
                            style={{
                              transform: `scaleX(${pct / 100})`,
                              animationDelay: `${i * 28 + 150}ms`,
                            }}
                          />
                        </div>
                        {lv !== "in" && (
                          <span className={`sa-flag ${lv}`}>
                            {lv === "out" ? ts.flagOut : ts.flagLow}
                          </span>
                        )}
                      </div>
                      <span className="sa-sold">{fmt(soldOf(p))}</span>
                      <span className="sa-total">{fmt(tot)}</span>
                      <span style={{ minWidth: 0 }}>
                        <span
                          className={`sa-age ${isNew(p) ? "new" : "old"}`}
                          title={p.status_age || ""}
                        >
                          {p.status_age || "-"}
                        </span>
                      </span>
                      <div className="sa-acts">
                        <button
                          className="sa-adj"
                          onClick={() => setSelectedProduct(p)}
                        >
                          <Sliders size={12} /> {ts.adjustBtn}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {!loading && visible.length > 0 && (
            <div className="sa-foot">
              <span>
                {ts.showing} {start + 1}–
                {Math.min(start + PAGE_SIZE, visible.length)} {ts.of}{" "}
                {visible.length}
              </span>
              <div className="sa-pager">
                <button
                  className="sa-pg"
                  onClick={() => setPage(current - 1)}
                  disabled={current === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={15} />
                </button>
                <span>
                  {current} / {pages}
                </span>
                <button
                  className="sa-pg"
                  onClick={() => setPage(current + 1)}
                  disabled={current === pages}
                  aria-label="Next page"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <AdjustStockModal
        isOpen={Boolean(selectedProduct)}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onSuccess={() => {
          fetchInventory();
          toastr.success(ts.toastAdjustSuccessTitle, ts.toastAdjustSuccessMsg);
        }}
      />
    </Layout>
  );
}