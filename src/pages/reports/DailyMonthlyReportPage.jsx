// src/pages/reports/DailyMonthlyReportPage.jsx
import React, { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Flame,
  BarChart3,
  Calendar,
  RefreshCw,
  FileText,
  Download,
  Search,
  X,
  Eye,
  ChevronLeft,
  ChevronRight,
  Truck,
  Store,
  Printer,
} from "lucide-react";
import Layout from "../../components/Layout";
import DailyReportInvoiceModal from "../../components/DailyReportInvoiceModal";
import {
  getDailyReport,
  getMonthlyReport,
  getWeeklyReport,
} from "../../services/reportService";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";

const PAGE_SIZE = 10;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.rt { --ink:#0f3733; --text:#26514b; --muted:#5b7873; --teal:#1f8a7d; --teal-d:#176f65; --mint:#e4f3ee; --line:#e1ece8;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif; color: var(--ink); text-align: left; line-height: 1.55; color-scheme: light;
  padding: 20px 15px 36px; font-size: 13.5px; }
.rt *, .rt *::before, .rt *::after { box-sizing: border-box; }

.rt-in { animation: rt-rise .5s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--d, 0) * 60ms); }
@keyframes rt-rise { from { opacity: 0; transform: translateY(11px); } to { opacity: 1; transform: none; } }

/* ---------- header ---------- */
.rt-top { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 18px; }
.rt-titlewrap { display: flex; align-items: center; gap: 12px; }
.rt-titleico { width: 46px; height: 46px; border-radius: 15px; flex-shrink: 0; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65); box-shadow: 0 11px 20px -10px rgba(23,111,101,.62), inset 0 1px 0 rgba(255,255,255,.35); }
.rt .rt-title { margin: 0; font-size: 21px; line-height: 1.35; font-weight: 800; letter-spacing: -.01em; color: var(--ink); }
.rt .rt-title small { font-weight: 600; font-size: 13px; color: var(--muted); margin-left: 7px; }
.rt .rt-sub { margin: 1px 0 0; color: var(--muted); font-size: 12.5px; line-height: 1.5; }

/* sliding Daily / Weekly / Monthly switch */
.rt-switch { position: relative; display: inline-grid; grid-template-columns: repeat(3, 1fr); padding: 3.5px; background: #e4efeb; border-radius: 13px; }
.rt-thumb { position: absolute; top: 3.5px; bottom: 3.5px; left: 3.5px; width: calc((100% - 7px) / 3); border-radius: 10px;
  background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 7px 14px -7px rgba(23,111,101,.68); transition: transform .3s cubic-bezier(.3,1.2,.5,1); }
.rt-switch[data-i="1"] .rt-thumb { transform: translateX(100%); }
.rt-switch[data-i="2"] .rt-thumb { transform: translateX(200%); }
.rt-switch button { all: unset; position: relative; z-index: 1; cursor: pointer; height: 35px; padding: 0 16px; display: flex; align-items: center; justify-content: center;
  font-family: inherit; font-size: 13px; font-weight: 700; color: var(--muted); white-space: nowrap; border-radius: 10px; transition: color .22s; }
.rt-switch button:hover { color: var(--ink); }
.rt-switch button.on, .rt-switch button.on:hover { color: #fff; }
.rt-switch button:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

/* ---------- buttons ---------- */
.rt-btn { all: unset; box-sizing: border-box; cursor: pointer; position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 7px; height: 40px; padding: 0 15px;
  border-radius: 11.5px; font-family: inherit; font-weight: 700; font-size: 13px; transition: transform .15s, box-shadow .22s, background .2s; }
.rt-btn:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.rt-btn.primary { color: #fff; background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 9px 18px -8px rgba(23,111,101,.55); }
.rt-btn.primary:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 13px 22px -9px rgba(23,111,101,.6); }
.rt-btn.ghost { color: var(--text); background: #fff; box-shadow: inset 0 0 0 1.35px #cfe0db; }
.rt-btn.ghost:hover:not(:disabled) { background: var(--mint); box-shadow: inset 0 0 0 1.35px #a9cfc5; color: var(--teal-d); }
.rt-btn:active:not(:disabled) { transform: scale(.98); }
.rt-btn:disabled { opacity: .6; cursor: not-allowed; }
.rt-spin { animation: rt-rot .8s linear infinite; }
@keyframes rt-rot { to { transform: rotate(360deg); } }

/* ---------- filter bar ---------- */
.rt-filters { display: flex; align-items: flex-end; gap: 13px; flex-wrap: wrap; padding: 13px 17px; margin-bottom: 16px; background: #fff;
  border: 1px solid var(--line); border-radius: 17px; box-shadow: 0 12px 28px -24px rgba(14,90,81,.55); }
.rt-fico { width: 40px; height: 40px; border-radius: 12px; flex-shrink: 0; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.rt-fields { display: flex; gap: 10px; flex-wrap: wrap; }
.rt-field label { display: block; margin-bottom: 3px; font-size: 11.5px; font-weight: 600; color: var(--muted); }
.rt-input { height: 40px; min-width: 154px; padding: 0 12px; font: inherit; font-size: 13px; font-weight: 600; color: var(--ink); background-color: #f6faf8;
  border: 1.35px solid #d3e4df; border-radius: 11px; outline: none; transition: border-color .2s, box-shadow .2s, background-color .2s; color-scheme: light; }
.rt-input:hover:not(:disabled) { border-color: #b9d3cc; }
.rt-input:focus { background-color: #fff; border-color: var(--teal); box-shadow: 0 0 0 3.5px rgba(31,138,125,.12); }
.rt-input:disabled { opacity: .75; cursor: not-allowed; }
select.rt-input { appearance: none; -webkit-appearance: none; padding-right: 34px; cursor: pointer; background-repeat: no-repeat; background-position: right 11px center;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='%235f8a82' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E"); }
.rt-quick { display: flex; gap: 6px; align-items: center; }
.rt-q { all: unset; box-sizing: border-box; cursor: pointer; height: 31px; padding: 0 11px; display: inline-flex; align-items: center; border-radius: 99px; font-family: inherit; font-size: 12px; font-weight: 600;
  color: var(--muted); background: #eef5f2; transition: background .2s, color .2s; }
.rt-q:hover { background: #dcece6; color: var(--ink); }
.rt-q.on { background: var(--mint); color: var(--teal-d); box-shadow: inset 0 0 0 1.35px rgba(31,138,125,.3); }
.rt-q:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.rt-fright { margin-left: auto; display: flex; gap: 8px; flex-wrap: wrap; }

.rt-err { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; padding: 11px 14px; border-radius: 13px;
  background: #fff4f2; color: #b42318; border: 1px solid #fcd5cf; font-size: 13px; }
.rt-err button { all: unset; cursor: pointer; font-weight: 700; padding: 4px 11px; border-radius: 8px; background: #fff; box-shadow: inset 0 0 0 1px #fcd5cf; }

/* ---------- stat tiles ---------- */
.rt-tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 13px; margin-bottom: 16px; }
.rt-tile { display: flex; align-items: center; gap: 12px; padding: 15px 17px; background: #fff; border: 1px solid var(--line); border-radius: 16px;
  box-shadow: 0 10px 22px -18px rgba(14,90,81,.52); transition: transform .2s, box-shadow .2s; animation: rt-rise .55s cubic-bezier(.2,.8,.2,1) var(--d, 0ms) backwards; }
.rt-tile:hover { transform: translateY(-1.5px); box-shadow: 0 14px 26px -16px rgba(14,90,81,.58); }
.rt-chip-i { width: 42px; height: 42px; border-radius: 12.5px; display: grid; place-items: center; flex-shrink: 0; }
.t-dark { background: rgba(255,255,255,.18); color: #fff; }
.t-green { background: #dff1ea; color: #176f65; }
.t-blue { background: #e0f0f7; color: #0f6d8f; }
.t-leaf { background: #e8f5d6; color: #4d7c0f; }
.t-amber { background: #fdf1d6; color: #9a6a0a; }
.rt-tile span { display: block; font-size: 12px; color: var(--muted); font-weight: 500; line-height: 1.35; }
.rt-tile b { display: block; font-size: 21px; font-weight: 800; margin-top: 1px; font-variant-numeric: tabular-nums; line-height: 1.25; }
.rt-tile.hero { border-color: transparent; color: #fff; background: radial-gradient(220px 110px at 100% 0%, rgba(255,255,255,.2), transparent 65%), linear-gradient(150deg, #19917f 0%, #0e5a51 60%, #0b463f 100%);
  box-shadow: 0 16px 28px -16px rgba(11,70,63,.68); }
.rt-tile.hero span { color: rgba(255,255,255,.82); }

/* ---------- chart ---------- */
.rt-chart { background: #fff; border: 1px solid var(--line); border-radius: 17px;
padding: 30px 19px 30px; 
margin-bottom: 16px; box-shadow: 0 12px 28px -24px rgba(14,90,81,.52); }
.rt-chart-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
.rt-chart-titlewrap { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.rt-chart-titlewrap b { font-size: 15px; font-weight: 800; color: var(--ink); }
.rt-legend { display: inline-flex; align-items: center; gap: 11px; font-size: 11.5px; font-weight: 600; color: var(--muted); }
.rt-legend i { display: inline-block; width: 8.5px; height: 8.5px; border-radius: 2.5px; margin-right: 4.5px; vertical-align: -1px; }
.rt-legend .lg-peak { background: linear-gradient(180deg, #9ad63d, #68a318); }
.rt-legend .lg-norm { background: linear-gradient(180deg, #2fb3a1, #146c61); }
.rt-period { display: inline-flex; align-items: center; gap: 5.5px; padding: 3.5px 11px; border-radius: 99px; background: var(--mint); color: var(--teal-d); font-size: 12px; font-weight: 700; }
.rt-chart-body { display: grid; grid-template-columns: 56px minmax(0, 1fr); gap: 9px; align-items: stretch; }
.rt-yaxis { display: flex; flex-direction: column; justify-content: space-between; align-items: flex-end; height: 176px; padding-bottom: 2px; font-size: 10.5px; font-weight: 700; color: #7c9792; font-variant-numeric: tabular-nums; }
.rt-bars-wrap { position: relative; }
.rt-bars { position: relative; display: flex; align-items: flex-end; gap: 5px; height: 176px; padding: 20px 4px 0; border-bottom: 1.5px solid #d7e6e1;
  background: linear-gradient(to bottom, #edf4f1 1px, transparent 1px) 0 0 / 100% 25%; }
.rt-col { position: relative; flex: 1; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; border-radius: 8px 8px 0 0; transition: background .16s; cursor: pointer; }
.rt-col:hover { background: rgba(31,138,125,.06); }
.rt-val { position: absolute; bottom: calc(var(--h) + 5px); font-size: 10px; font-weight: 800; color: var(--teal-d); white-space: nowrap; font-variant-numeric: tabular-nums; pointer-events: none; }
.rt-col.is-peak .rt-val { color: #4d7c0f; background: #eff9dc; border: 1px solid #d2eba4; padding: 0.5px 5.5px; border-radius: 99px; }
.rt-bar { display: block; width: 100%; max-width: 26px; height: var(--h); min-height: 4px; border-radius: 7px 7px 2.5px 2.5px; background: linear-gradient(180deg, #32b8a6 0%, #146c61 100%);
  box-shadow: 0 5px 12px -7px rgba(20,108,97,.52); transform-origin: bottom; transition: filter .16s, transform .16s; animation: rt-grow .6s cubic-bezier(.2,.8,.2,1) calc(var(--bi) * 15ms) backwards; }
.rt-col:hover .rt-bar:not(.zero) { filter: brightness(1.06); transform: scaleX(1.05); }
.rt-bar.peak { background: linear-gradient(180deg, #a7e04d 0%, #68a318 100%); box-shadow: 0 8px 15px -6px rgba(104,163,24,.52); }
.rt-bar.zero { height: 0; min-height: 0; background: transparent; box-shadow: none; animation: none; }
.rt-tip { position: absolute; bottom: calc(var(--h) + 25px); left: 50%; transform: translateX(-50%) translateY(3px); background: #0f3733; color: #fff; padding: 5.5px 9px; border-radius: 9px;
  font-size: 11px; line-height: 1.32; white-space: nowrap; pointer-events: none; opacity: 0; z-index: 10; box-shadow: 0 9px 20px -7px rgba(9,30,27,.45); transition: opacity .15s, transform .15s; }
.rt-tip b { display: block; font-weight: 800; font-size: 11.5px; }
.rt-tip span { color: #b7ded7; font-size: 10px; font-weight: 600; }
.rt-col:hover .rt-tip { opacity: 1; transform: translateX(-50%) translateY(0); }
.rt-labels { display: flex; gap: 5px; padding: 7px 4px 0; }
.rt-labels span { flex: 1; text-align: center; font-size: 11px; font-weight: 600; color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
.rt-labels span.peak-lbl { color: #4d7c0f; font-weight: 800; }
@keyframes rt-grow { from { transform: scaleY(0); } }
.rt-chart-empty { padding: 42px 0; text-align: center; color: var(--muted); font-size: 13.5px; }

/* ---------- invoices panel ---------- */
.rt-panel { background: #fff; border: 1px solid var(--line); border-radius: 17px; overflow: hidden; box-shadow: 0 12px 28px -24px rgba(14,90,81,.52); }
.rt-tools { display: flex; align-items: center; justify-content: space-between; gap: 11px; flex-wrap: wrap; padding: 14px 17px; border-bottom: 1px solid var(--line); }
.rt-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.rt .rt-ptitle { margin: 0; font-size: 15.5px; font-weight: 800; color: var(--ink); }
.rt-count { font-size: 12.5px; color: var(--muted); } .rt-count b { color: var(--ink); font-weight: 700; }
.rt-search { position: relative; display: flex; align-items: center; width: 290px; max-width: 100%; }
.rt-search > svg { position: absolute; left: 12px; color: #5f8a82; pointer-events: none; transition: color .2s; }
.rt-search:focus-within > svg { color: var(--teal); }
.rt-search input { width: 100%; height: 39px; padding: 0 36px 0 38px; font: inherit; font-size: 13px; color: var(--ink); background: #f6faf8; border: 1.35px solid #d3e4df; border-radius: 11px; outline: none;
  transition: border-color .2s, box-shadow .2s, background .2s; color-scheme: light; }
.rt-search input::placeholder { color: #86a39d; }
.rt-search input:focus { background: #fff; border-color: var(--teal); box-shadow: 0 0 0 3.5px rgba(31,138,125,.12); }
.rt-x { all: unset; cursor: pointer; position: absolute; right: 7px; width: 26px; height: 26px; display: grid; place-items: center; border-radius: 7.5px; color: #5f8a82; }
.rt-x:hover { background: var(--mint); color: var(--teal-d); }

.rt-tablewrap { overflow-x: auto; }
.rt-gridwrap { min-width: 1060px; }
.rt-head, .rt-row { display: grid; grid-template-columns: 134px minmax(0, 1.3fr) 126px 110px 104px 94px 102px 154px 80px; gap: 10px; align-items: center; padding: 0 17px; }
.rt-head { height: 39px; font-size: 12px; font-weight: 700; color: var(--muted); background: #f3f9f7; border-bottom: 1px solid var(--line); }
.rt-row { min-height: 51px; border-bottom: 1px solid #eef4f2; cursor: pointer; transition: background .15s; animation: rt-slide .38s cubic-bezier(.2,.8,.2,1) calc(var(--i) * 24ms) backwards; }
.rt-row:last-child { border-bottom: 0; }
.rt-row:hover { background: #f6fbf9; }
@keyframes rt-slide { from { opacity: 0; transform: translateY(5px); } }
.rt-inv { display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: middle; padding: 2px 9px; border-radius: 99px; background: var(--mint); color: var(--teal-d); font-weight: 700; font-size: 12px; }
.rt-cust { display: flex; align-items: center; gap: 9px; min-width: 0; font-weight: 600; font-size: 13px; }
.rt-cname { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rt-cname.walk { color: var(--muted); font-weight: 500; }
.rt-cav { width: 31px; height: 31px; border-radius: 50%; flex-shrink: 0; display: grid; place-items: center; font-size: 12px; font-weight: 800; color: #fff; background: linear-gradient(145deg, #3bb5a4, #1a7d70); }
.rt-cav.walk { background: #dcebe6; color: #4f726b; }
.rt-phone { color: var(--text); font-size: 12.5px; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rt-phone.empty { color: var(--muted); }
.rt-type { display: inline-flex; align-items: center; gap: 5.5px; padding: 2px 9px; border-radius: 99px; font-size: 11.5px; font-weight: 700; white-space: nowrap; }
.rt-type.dine { background: #eef4f2; color: #35504c; } .rt-type.delivery { background: #e0f0f7; color: #0f6d8f; }
.rt-badge { display: inline-flex; align-items: center; gap: 5.5px; padding: 2px 10px; border-radius: 99px; font-size: 11.5px; font-weight: 700; background: #eef1f1; color: #5b6f6b; white-space: nowrap; text-transform: capitalize; }
.rt-badge::before { content: ''; width: 5.5px; height: 5.5px; border-radius: 50%; background: currentColor; }
.rt-badge.completed { background: #e8f5d6; color: #4d7c0f; } .rt-badge.pending { background: #fdf1d6; color: #9a6a0a; } .rt-badge.cancelled { background: #fdeceb; color: #b9382d; }
.rt-sub { text-align: right; color: var(--text); font-variant-numeric: tabular-nums; font-size: 13px; }
.rt-amt { text-align: right; font-weight: 800; color: var(--teal-d); font-variant-numeric: tabular-nums; white-space: nowrap; font-size: 13px; }
.rt-date { color: var(--muted); font-size: 12px; white-space: nowrap; }
.rt-acts { display: flex; justify-content: center; gap: 2px; }
.rt-act { all: unset; cursor: pointer; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 9px; color: var(--muted); transition: background .16s, color .16s; }
.rt-act:hover { background: var(--mint); color: var(--teal-d); }

.rt-empty { padding: 52px 18px; text-align: center; color: var(--muted); font-size: 13px; }
.rt-emptyico { width: 64px; height: 64px; margin: 0 auto 14px; border-radius: 21px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.rt-empty b { display: block; color: var(--ink); font-size: 16px; margin-bottom: 3px; }
.rt-skelrow { display: flex; align-items: center; gap: 20px; height: 51px; padding: 0 17px; border-bottom: 1px solid #eef4f2; }
.rt-skel { display: block; height: 13px; border-radius: 7.5px; background: linear-gradient(90deg, #eaf3f0 25%, #f7fbfa 37%, #eaf3f0 63%); background-size: 400% 100%; animation: rt-shine 1.4s ease infinite; }
@keyframes rt-shine { from { background-position: 100% 0; } to { background-position: 0 0; } }

.rt-foot { display: flex; align-items: center; justify-content: space-between; gap: 11px; flex-wrap: wrap; padding: 10.5px 17px; border-top: 1px solid var(--line); background: #fcfefd; color: var(--muted); font-size: 12.5px; font-variant-numeric: tabular-nums; }
.rt-foot b { color: var(--ink); font-weight: 700; }
.rt-pager { display: flex; align-items: center; gap: 10px; }
.rt-pg { all: unset; box-sizing: border-box; cursor: pointer; width: 33px; height: 33px; display: grid; place-items: center; border-radius: 10px; background: #fff; color: var(--text);
  box-shadow: inset 0 0 0 1.35px #d3e4df; transition: background .16s, color .16s; }
.rt-pg:hover:not(:disabled) { background: var(--mint); color: var(--teal-d); }
.rt-pg:disabled { opacity: .4; cursor: not-allowed; }
.rt-pager span { min-width: 48px; text-align: center; font-size: 13px; font-weight: 700; color: var(--ink); }

@media (max-width: 1100px) { .rt-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 720px) {
  .rt { padding: 16px 14px 30px; } .rt-tiles { grid-template-columns: 1fr; } .rt .rt-title small { display: block; margin: 0; }
  .rt-fright { margin-left: 0; } .rt-search { width: 100%; } .rt-input { min-width: 130px; }
  .rt-chart-body { grid-template-columns: 46px minmax(0, 1fr); gap: 6px; }
}
@media (prefers-reduced-motion: reduce) {
  .rt *, .rt *::before, .rt *::after { animation-duration: .01ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
`;

const MONTHS_BY_LANG = {
  km: [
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
  ],
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
};

const WEEKDAYS_BY_LANG = {
  km: ["ច័ន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍", "អាទិត្យ"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};

const pad = (n) => String(n).padStart(2, "0");
const toLocalISO = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const money = (n) =>
  Number(n || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const fmtDateTime = (s) => {
  const d = new Date(s);
  return Number.isNaN(d.getTime())
    ? "-"
    : d.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
};

const csvCell = (x) => {
  let v = String(x ?? "");
  if (/^[=+\-@\t\r]/.test(v) && Number.isNaN(Number(v))) v = `'${v}`;
  return `"${v.replace(/"/g, '""')}"`;
};

const EMPTY_SUMMARY = { total_sales: 0, total_orders: 0 };

function useCountUp(target, decimals = 0, duration = 780) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setV(target);
      return undefined;
    }
    let raf;
    let start;
    const tick = (t) => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / duration, 1);
      setV(target * (1 - Math.pow(1 - p, 3)));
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

function Tile({
  label,
  target,
  prefix = "",
  decimals = 0,
  text,
  icon: Icon,
  tone,
  hero,
  delay,
}) {
  const shown = useCountUp(text !== undefined ? 0 : target, decimals);
  return (
    <div
      className={`rt-tile${hero ? " hero" : ""}`}
      style={{ "--d": `${delay}ms` }}
    >
      <div className={`rt-chip-i ${tone}`}>
        <Icon size={20} strokeWidth={1.95} />
      </div>
      <div>
        <span>{label}</span>
        <b>{text !== undefined ? text : `${prefix}${shown}`}</b>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const s = String(status || "").toLowerCase();
  const tone = s === "canceled" ? "cancelled" : s;
  return (
    <span
      className={`rt-badge ${["completed", "pending", "cancelled"].includes(tone) ? tone : ""}`}
    >
      {s || "-"}
    </span>
  );
}

function typeInfo(o) {
  const t = String(o.order_type || "")
    .toLowerCase()
    .replace(/[_\s]+/g, "-");
  if (t === "delivery")
    return { cls: "delivery", label: "Delivery", Icon: Truck };
  if (!t || t === "dine-in")
    return { cls: "dine", label: "Dine-in", Icon: Store };
  return {
    cls: "dine",
    label: t.charAt(0).toUpperCase() + t.slice(1),
    Icon: Store,
  };
}

export default function DailyMonthlyReportPage() {
  const { lang, t } = useTranslation();
  const tr = t.dailyReports;

  const monthsList = MONTHS_BY_LANG[lang] || MONTHS_BY_LANG.en;
  const weekdaysList = WEEKDAYS_BY_LANG[lang] || WEEKDAYS_BY_LANG.en;

  const [reportType, setReportType] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(toLocalISO(new Date()));
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [reportData, setReportData] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [printPending, setPrintPending] = useState(false);

  const reqId = useRef(0);

  useEffect(() => {
    fetchReportData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportType, selectedDate, selectedMonth, selectedYear]);

  const fetchReportData = async () => {
    const id = ++reqId.current;
    setPage(1);

    if (reportType === "daily" && !selectedDate) {
      setReportData([]);
      setSummary(EMPTY_SUMMARY);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorMsg("");
      let res;
      if (reportType === "daily") {
        res = await getDailyReport({ date: selectedDate });
      } else if (reportType === "weekly") {
        res = await getWeeklyReport();
      } else {
        res = await getMonthlyReport({
          month: selectedMonth,
          year: selectedYear,
        });
      }

      if (id !== reqId.current) return;

      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : [];
      const sum = list.reduce((s, o) => s + Number(o.total_amount || 0), 0);
      setReportData(list);
      setSummary({
        total_sales: Number(res?.total_sales ?? res?.total_revenue ?? sum) || 0,
        total_orders: Number(res?.total_orders ?? list.length) || 0,
      });
    } catch (err) {
      if (id !== reqId.current) return;
      console.error("Error loading report:", err);
      const msg = err?.message || tr.fetchError;
      setReportData([]);
      setSummary(EMPTY_SUMMARY);
      setErrorMsg(msg);
      toastr.error(tr.toastErrorTitle, msg);
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  };

  const closeSheet = () => {
    setPrintPending(false);
    setSelectedOrder(null);
  };
  const openView = (o) => {
    setPrintPending(false);
    setSelectedOrder(o);
  };
  const openPrint = (o) => {
    setSelectedOrder(o);
    setPrintPending(true);
  };

  const today = new Date();
  const todayISO = toLocalISO(today);
  const yesterdayISO = toLocalISO(
    new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1),
  );
  const thisMonth = { m: today.getMonth() + 1, y: today.getFullYear() };
  const prevDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const prevMonth = { m: prevDate.getMonth() + 1, y: prevDate.getFullYear() };
  const isMonth = (p) =>
    Number(selectedMonth) === p.m && Number(selectedYear) === p.y;
  const setMonthYear = (p) => {
    setSelectedMonth(p.m);
    setSelectedYear(p.y);
  };

  const years = Array.from({ length: 5 }, (_, i) => today.getFullYear() - i);
  if (!years.includes(Number(selectedYear))) years.push(Number(selectedYear));

  let periodLabel;
  if (reportType === "daily") {
    const [y, m, d] = (selectedDate || "").split("-").map(Number);
    periodLabel = y && m && d ? `${d} ${monthsList[m - 1]} ${y}` : "-";
  } else if (reportType === "weekly") {
    periodLabel = tr.tabWeekly;
  } else {
    periodLabel = `${monthsList[Number(selectedMonth) - 1] || selectedMonth} ${selectedYear}`;
  }

  const avg =
    summary.total_orders > 0 ? summary.total_sales / summary.total_orders : 0;

  const chart = useMemo(() => {
    let n = 24;
    if (reportType === "weekly") n = 7;
    else if (reportType === "monthly")
      n = new Date(Number(selectedYear), Number(selectedMonth), 0).getDate();

    const buckets = Array.from({ length: n }, (_, i) => ({
      label:
        reportType === "daily"
          ? i
          : reportType === "weekly"
            ? weekdaysList[i]
            : i + 1,
      sales: 0,
      orders: 0,
    }));

    reportData.forEach((o) => {
      const d = new Date(o.created_at);
      if (Number.isNaN(d.getTime())) return;
      let idx;
      if (reportType === "daily") idx = d.getHours();
      else if (reportType === "weekly") idx = (d.getDay() + 6) % 7;
      else idx = d.getDate() - 1;
      if (buckets[idx]) {
        buckets[idx].sales += Number(o.total_amount || 0);
        buckets[idx].orders += 1;
      }
    });

    const max = Math.max(...buckets.map((b) => b.sales), 0);
    let peak = -1;
    buckets.forEach((b, i) => {
      if (b.sales > 0 && (peak < 0 || b.sales > buckets[peak].sales)) peak = i;
    });
    return { buckets, max, peak };
  }, [reportData, reportType, selectedMonth, selectedYear, weekdaysList]);

  const peakText =
    chart.peak < 0
      ? "-"
      : reportType === "daily"
        ? `${pad(chart.buckets[chart.peak].label)}:00`
        : reportType === "weekly"
          ? chart.buckets[chart.peak].label
          : `${chart.buckets[chart.peak].label} ${monthsList[Number(selectedMonth) - 1]}`;
  const step = reportType === "daily" ? 3 : reportType === "weekly" ? 1 : 5;

  const nameOf = (o) =>
    o.customer?.name || o.customer_name || tr.walkInCustomer;
  const phoneOf = (o) => o.customer?.phone || o.customer_phone || o.phone || "";
  const isWalkIn = (o) => !o.customer?.name && !o.customer_name;

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q
      ? reportData.filter(
          (o) =>
            String(o.order_number || o.id)
              .toLowerCase()
              .includes(q) ||
            nameOf(o).toLowerCase().includes(q) ||
            phoneOf(o).toLowerCase().includes(q),
        )
      : reportData;
  }, [reportData, search, tr.walkInCustomer]);

  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = visible.slice(start, start + PAGE_SIZE);

  const exportCsv = () => {
    const lines = [
      [
        "Order",
        "Customer",
        "Phone",
        "Type",
        "Status",
        "Subtotal",
        "Total",
        "Date",
      ],
      ...visible.map((o) => [
        o.order_number || `#${o.id}`,
        nameOf(o),
        phoneOf(o),
        o.order_type || "",
        o.status || "",
        Number(o.subtotal || 0),
        Number(o.total_amount || 0),
        o.created_at || "",
      ]),
    ];
    const csv =
      "\uFEFF" + lines.map((r) => r.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `sales-report-${reportType}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="rt">
        <div className="rt-top rt-in" style={{ "--d": 0 }}>
          <div className="rt-titlewrap">
            <div className="rt-titleico">
              <BarChart3 size={23} strokeWidth={1.95} />
            </div>
            <div>
              <h2 className="rt-title">
                {tr.heading}
                {lang === "km" && <small>Reports</small>}
              </h2>
              <p className="rt-sub">{tr.subHeading}</p>
            </div>
          </div>
          <div
            className="rt-switch"
            data-i={
              reportType === "daily" ? 0 : reportType === "weekly" ? 1 : 2
            }
            role="tablist"
            aria-label="Report Type"
          >
            <span className="rt-thumb" />
            <button
              type="button"
              role="tab"
              aria-selected={reportType === "daily"}
              className={reportType === "daily" ? "on" : ""}
              onClick={() => setReportType("daily")}
            >
              {tr.tabDaily}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={reportType === "weekly"}
              className={reportType === "weekly" ? "on" : ""}
              onClick={() => setReportType("weekly")}
            >
              {tr.tabWeekly}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={reportType === "monthly"}
              className={reportType === "monthly" ? "on" : ""}
              onClick={() => setReportType("monthly")}
            >
              {tr.tabMonthly}
            </button>
          </div>
        </div>

        <section className="rt-filters rt-in" style={{ "--d": 1 }}>
          <div className="rt-fico">
            <Calendar size={19} strokeWidth={1.95} />
          </div>
          <div className="rt-fields">
            {reportType === "daily" && (
              <div className="rt-field">
                <label htmlFor="rt-date">{tr.selectDate}</label>
                <input
                  id="rt-date"
                  className="rt-input"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
            )}
            {reportType === "weekly" && (
              <div className="rt-field">
                <label htmlFor="rt-week">{tr.periodLabel}</label>
                <input
                  id="rt-week"
                  className="rt-input"
                  type="text"
                  value={tr.currentWeek}
                  disabled
                />
              </div>
            )}
            {reportType === "monthly" && (
              <>
                <div className="rt-field">
                  <label htmlFor="rt-month">{tr.monthLabel}</label>
                  <select
                    id="rt-month"
                    className="rt-input"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  >
                    {monthsList.map((name, i) => (
                      <option key={i + 1} value={i + 1}>
                        {name} ({i + 1})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="rt-field">
                  <label htmlFor="rt-year">{tr.yearLabel}</label>
                  <select
                    id="rt-year"
                    className="rt-input"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                  >
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>

          <div className="rt-quick" aria-label="Quick filters">
            {reportType === "daily" && (
              <>
                <button
                  type="button"
                  className={`rt-q${selectedDate === todayISO ? " on" : ""}`}
                  onClick={() => setSelectedDate(todayISO)}
                >
                  {tr.todayBtn}
                </button>
                <button
                  type="button"
                  className={`rt-q${selectedDate === yesterdayISO ? " on" : ""}`}
                  onClick={() => setSelectedDate(yesterdayISO)}
                >
                  {tr.yesterdayBtn}
                </button>
              </>
            )}
            {reportType === "monthly" && (
              <>
                <button
                  type="button"
                  className={`rt-q${isMonth(thisMonth) ? " on" : ""}`}
                  onClick={() => setMonthYear(thisMonth)}
                >
                  {tr.thisMonthBtn}
                </button>
                <button
                  type="button"
                  className={`rt-q${isMonth(prevMonth) ? " on" : ""}`}
                  onClick={() => setMonthYear(prevMonth)}
                >
                  {tr.lastMonthBtn}
                </button>
              </>
            )}
          </div>

          <div className="rt-fright">
            <button
              type="button"
              className="rt-btn ghost"
              onClick={exportCsv}
              disabled={visible.length === 0}
            >
              <Download size={15} />
              <span>{tr.exportCsv}</span>
            </button>
            <button
              type="button"
              className="rt-btn primary"
              onClick={fetchReportData}
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? "rt-spin" : ""} />
              <span>{tr.loadData}</span>
            </button>
          </div>
        </section>

        {errorMsg && (
          <div className="rt-err" role="alert">
            <span>{errorMsg}</span>
            <button type="button" onClick={fetchReportData}>
              {tr.tryAgain}
            </button>
          </div>
        )}

        <div className="rt-tiles">
          <Tile
            label={tr.tileTotalSales}
            target={summary.total_sales}
            prefix="$"
            decimals={2}
            icon={DollarSign}
            tone="t-dark"
            hero
            delay={0}
          />
          <Tile
            label={tr.tileTotalOrders}
            target={summary.total_orders}
            icon={ShoppingCart}
            tone="t-blue"
            delay={60}
          />
          <Tile
            label={tr.tileAvgOrder}
            target={avg}
            prefix="$"
            decimals={2}
            icon={TrendingUp}
            tone="t-leaf"
            delay={120}
          />
          <Tile
            label={
              reportType === "daily"
                ? tr.tilePeakHour
                : reportType === "weekly"
                  ? tr.tilePeakWeekDay
                  : tr.tilePeakDay
            }
            text={peakText}
            icon={Flame}
            tone="t-amber"
            delay={180}
          />
        </div>

        <section className="rt-chart rt-in" style={{ "--d": 3 }}>
          <div className="rt-chart-top">
            <div className="rt-chart-titlewrap">
              <b>
                {reportType === "daily"
                  ? tr.chartHourly
                  : reportType === "weekly"
                    ? tr.chartWeekly
                    : tr.chartDaily}
              </b>
              <div className="rt-legend">
                <span>
                  <i className="lg-peak" />
                  Peak
                </span>
                <span>
                  <i className="lg-norm" />
                  Sales
                </span>
              </div>
            </div>
            <span className="rt-period">
              <Calendar size={12.5} />
              {periodLabel}
            </span>
          </div>

          {loading ? (
            <div className="rt-bars">
              <div
                className="rt-skel"
                style={{ width: "100%", height: "100%", borderRadius: 11 }}
              />
            </div>
          ) : chart.max === 0 ? (
            <div className="rt-chart-empty">{tr.chartEmpty}</div>
          ) : (
            <div
              className="rt-chart-body"
              key={`${reportType}-${selectedDate}-${selectedMonth}-${selectedYear}`}
            >
              <div className="rt-yaxis" aria-hidden="true">
                <span>${money(chart.max)}</span>
                <span>${money(chart.max * 0.75)}</span>
                <span>${money(chart.max * 0.5)}</span>
                <span>${money(chart.max * 0.25)}</span>
                <span>$0</span>
              </div>

              <div className="rt-bars-wrap">
                <div className="rt-bars" aria-label="Sales chart">
                  {chart.buckets.map((b, i) => {
                    const isPeak = i === chart.peak;
                    const pct =
                      b.sales > 0
                        ? Math.max((b.sales / chart.max) * 100, 6)
                        : 0;
                    const timeLabel =
                      reportType === "daily" ? `${pad(b.label)}:00` : b.label;
                    const showVal =
                      b.sales > 0 &&
                      (reportType !== "monthly" ||
                        isPeak ||
                        b.sales / chart.max >= 0.35);
                    return (
                      <div
                        className={`rt-col${isPeak ? " is-peak" : ""}`}
                        key={b.label}
                        style={{ "--h": `${pct}%`, "--bi": i }}
                      >
                        {b.sales > 0 && (
                          <>
                            {showVal && (
                              <span className="rt-val">
                                $
                                {Number.isInteger(b.sales)
                                  ? b.sales.toFixed(0)
                                  : b.sales.toFixed(2)}
                              </span>
                            )}
                            <div className="rt-tip">
                              <b>${money(b.sales)}</b>
                              <span>
                                {timeLabel} · {b.orders} {tr.invoicesUnit}
                              </span>
                            </div>
                          </>
                        )}
                        <i
                          className={`rt-bar${isPeak ? " peak" : ""}${b.sales === 0 ? " zero" : ""}`}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="rt-labels">
                  {chart.buckets.map((b, i) => {
                    const show =
                      reportType === "weekly" ||
                      i % step === 0 ||
                      i === chart.peak;
                    return (
                      <span
                        key={b.label}
                        className={i === chart.peak ? "peak-lbl" : ""}
                      >
                        {show
                          ? reportType === "daily"
                            ? pad(b.label)
                            : b.label
                          : ""}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="rt-panel rt-in" style={{ "--d": 4 }}>
          <div className="rt-tools">
            <div className="rt-left">
              <h3 className="rt-ptitle">{tr.tableTitle}</h3>
              {!loading && (
                <span className="rt-count">
                  {tr.totalPrefix} <b>{visible.length}</b> {tr.invoicesUnit}
                </span>
              )}
            </div>
            <div className="rt-search">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={tr.searchPlaceholder}
                aria-label={tr.searchPlaceholder}
              />
              {search && (
                <button
                  type="button"
                  className="rt-x"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  aria-label={tr.clearSearch}
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div aria-busy="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <div className="rt-skelrow" key={i}>
                  <i className="rt-skel" style={{ width: 104 }} />
                  <i className="rt-skel" style={{ width: "22%" }} />
                  <i
                    className="rt-skel"
                    style={{ width: "10%", marginLeft: "auto" }}
                  />
                </div>
              ))}
            </div>
          ) : rows.length === 0 ? (
            <div className="rt-empty">
              <div className="rt-emptyico">
                <FileText size={29} strokeWidth={1.75} />
              </div>
              <b>
                {reportData.length === 0 ? tr.emptyNoData : tr.emptyNoResult}
              </b>
              {reportData.length === 0
                ? tr.emptyNoDataSub(periodLabel)
                : tr.emptyNoResultSub}
            </div>
          ) : (
            <div className="rt-tablewrap">
              <div className="rt-gridwrap">
                <div className="rt-head">
                  <span>{tr.colOrder}</span>
                  <span>{tr.colCustomer}</span>
                  <span>
                    {tr.colPhone || (lang === "km" ? "ទូរស័ព្ទ" : "Phone")}
                  </span>
                  <span>{tr.colType}</span>
                  <span>{tr.colStatus}</span>
                  <span style={{ textAlign: "right" }}>{tr.colSubtotal}</span>
                  <span style={{ textAlign: "right" }}>{tr.colTotal}</span>
                  <span>{tr.colDate}</span>
                  <span style={{ textAlign: "center" }}>{tr.colActions}</span>
                </div>
                <div key={`${current}-${reportType}`}>
                  {rows.map((o, i) => {
                    const walk = isWalkIn(o);
                    const name = nameOf(o);
                    const phone = phoneOf(o);
                    const label = o.order_number || `#${o.id}`;
                    const ty = typeInfo(o);
                    const TypeIcon = ty.Icon;
                    return (
                      <div
                        className="rt-row"
                        key={o.id ?? i}
                        style={{ "--i": i }}
                        role="button"
                        tabIndex={0}
                        onClick={() => openView(o)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            openView(o);
                          }
                        }}
                        title={tr.rowClickTitle}
                      >
                        <span>
                          <span className="rt-inv" title={label}>
                            {label}
                          </span>
                        </span>
                        <div className="rt-cust">
                          <span className={`rt-cav${walk ? " walk" : ""}`}>
                            {walk ? (
                              <Store size={14} />
                            ) : (
                              name.trim().charAt(0).toUpperCase()
                            )}
                          </span>
                          <span className={`rt-cname${walk ? " walk" : ""}`}>
                            {name}
                          </span>
                        </div>
                        <span
                          className={`rt-phone${phone ? "" : " empty"}`}
                          title={phone || "-"}
                        >
                          {phone || "-"}
                        </span>
                        <span>
                          <span className={`rt-type ${ty.cls}`}>
                            <TypeIcon size={12.5} />
                            {ty.label}
                          </span>
                        </span>
                        <span>
                          <StatusBadge status={o.status} />
                        </span>
                        <span className="rt-sub">${money(o.subtotal)}</span>
                        <span className="rt-amt">${money(o.total_amount)}</span>
                        <span className="rt-date">
                          {fmtDateTime(o.created_at)}
                        </span>
                        <span className="rt-acts">
                          <button
                            type="button"
                            className="rt-act"
                            onClick={(e) => {
                              e.stopPropagation();
                              openView(o);
                            }}
                            title={tr.viewTitle}
                            aria-label={`${tr.viewTitle} ${label}`}
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            type="button"
                            className="rt-act"
                            onClick={(e) => {
                              e.stopPropagation();
                              openPrint(o);
                            }}
                            title={tr.printTitle}
                            aria-label={`${tr.printTitle} ${label}`}
                          >
                            <Printer size={16} />
                          </button>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {!loading && visible.length > 0 && (
            <div className="rt-foot">
              <span>
                {tr.showing}{" "}
                <b>
                  {start + 1}–{Math.min(start + PAGE_SIZE, visible.length)}
                </b>{" "}
                {tr.of} <b>{visible.length}</b>
              </span>
              <div className="rt-pager">
                <button
                  className="rt-pg"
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
                  className="rt-pg"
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

        {selectedOrder &&
          createPortal(
            <DailyReportInvoiceModal
              sale={selectedOrder}
              autoPrint={printPending}
              onAfterPrint={() => setPrintPending(false)}
              onClose={closeSheet}
            />,
            document.body,
          )}
      </div>
    </Layout>
  );
}
