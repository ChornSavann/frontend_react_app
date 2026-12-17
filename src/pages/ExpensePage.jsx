// src/pages/ExpensePage.jsx
import React, { useEffect, useState, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wallet,
  DollarSign,
  CalendarDays,
  FolderKanban,
  FolderPlus,
  Search,
  Download,
  RefreshCw,
  Plus,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  X,
  LayoutGrid,
  List,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Calendar,
} from "lucide-react";
import {
  listExpenses,
  listExpenseTypes,
  deleteExpense,
} from "../services/expenseService";
import Layout from "../components/Layout";
import CreateExpenseModal from "./expenses/CreateExpenseModal";
import EditExpenseModal from "./expenses/EditExpenseModal";
import ViewExpenseModal from "./expenses/ViewExpenseModal";
import CreateExpenseTypeModal from "./expenses/CreateExpenseTypeModal";
import ConfirmDeleteModal from "./brands/ConfirmDeleteModal";
import ToastrContainer, { toastr } from "../components/Toastr";
import { useTranslation } from "../utils/translations";

const PAGE_SIZE = 10;

const css = `
.ex {
  --ink: #0f1f1d;
  --text: #264945;
  --muted: #6a8280;
  --line: #e3ece9;
  --line-hover: #c9ddd7;
  --surface: #ffffff;
  --surface-2: #f6faf9;
  --surface-3: #eef5f3;
  --teal: #0f766e;
  --teal-d: #0b5e58;
  --mint: #e0f4f1;

  max-width: 100%;
  min-width: 0;
  padding: 16px 20px 32px;
  overflow-x: hidden;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: var(--ink);
  text-align: left;
  font-size: 12.5px;
}
.ex-head-act {
  text-align: right;
  white-space: nowrap;
}
html.dark .ex, body.dark .ex, [data-theme="dark"] .ex, .dark .ex {
  --surface: #11211f;
  --surface-2: #162926;
  --surface-3: #1c3330;
  --ink: #ecfdf5;
  --text: #c4e3db;
  --muted: #8ca8a3;
  --line: #1f3834;
  --line-hover: #2b4d47;
  --teal: #2dd4bf;
  --teal-d: #34d399;
  --mint: rgba(45, 212, 191, 0.14);
  color-scheme: dark;
}

.ex *, .ex *::before, .ex *::after { box-sizing: border-box; }
.ex h2 { margin: 0; color: var(--ink); font-family: inherit; }

/* ---------- header ---------- */
.ex-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.ex-top h2 { font-size: 20px; font-weight: 800; letter-spacing: -0.4px; line-height: 1.3; }
.ex-top h2 small { font-size: 13px; font-weight: 600; color: var(--muted); margin-left: 8px; }
.ex-top p { margin: 2px 0 0; color: var(--muted); font-size: 12.5px; }
.ex-actions { display: flex; gap: 8px; flex-wrap: wrap; }

.ex-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 36px;
  padding: 0 13px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: 10px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink);
  background: var(--surface);
  border: 1px solid var(--line);
  transition: transform .15s, box-shadow .15s, border-color .15s, background .15s;
}
.ex-btn:not(.primary):hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 14px rgba(12,37,38,.08);
  border-color: var(--line-hover);
  background: var(--surface-2);
}
.ex-btn.primary {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15,118,110,.25);
}
.ex-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15,118,110,.34);
}
.ex-btn.icon { width: 36px; padding: 0; justify-content: center; }
.ex-btn:active { transform: scale(.98); }
.ex-btn:disabled { opacity: .55; cursor: not-allowed; }
.ex button:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.ex-spin { animation: ex-rot .8s linear infinite; }

/* ---------- error ---------- */
.ex-err {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: #fff1f0;
  color: #b42318;
  border: 1px solid #fecdca;
  padding: 10px 14px;
  border-radius: 11px;
  margin-bottom: 12px;
  font-size: 12.5px;
}
.ex-err button { all: unset; cursor: pointer; font-weight: 700; text-decoration: underline; }

/* ---------- tiles ---------- */
.ex-tiles {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
  min-width: 0;
}
.ex-tile {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 16px;
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: 0 1px 2px rgba(12,37,38,.03);
  transition: transform .2s, box-shadow .2s, border-color .2s;
  animation: ex-up .45s cubic-bezier(.2,.7,.2,1) var(--d, 0ms) backwards;
}
.ex-tile:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(12,37,38,.08); border-color: var(--line-hover); }
.ex-chip-i { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; flex-shrink: 0; }
.t-dark { background: #c8f169; color: #0c2526; }
.t-green { background: #e7f8ee; color: #15803d; }
.t-amber { background: #fff1d6; color: #d97706; }
.t-blue { background: #e3eeff; color: #2563eb; }
.ex-tile span { display: block; font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ex-tile b { display: block; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; margin-top: 1px; font-variant-numeric: tabular-nums; line-height: 1.15; }
.ex-tile.hero {
  border-color: transparent;
  color: #f4faf8;
  background: radial-gradient(240px 120px at 100% 0%, rgba(200,241,105,.22), transparent 65%), linear-gradient(145deg,#0f2d2e,#0a1f20);
}
.ex-tile.hero span { color: #9db8b4; }
.ex-tile.hero:hover { border-color: transparent; box-shadow: 0 14px 28px rgba(12,37,38,.25); }

/* ---------- breakdown ---------- */
.ex-break {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 14px 16px;
  margin-bottom: 12px;
  box-shadow: 0 1px 2px rgba(12,37,38,.03);
  animation: ex-up .45s cubic-bezier(.2,.7,.2,1) 120ms backwards;
}
.ex-break-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 12.5px;
}
.ex-break-top b { color: var(--ink); font-weight: 800; }
.ex-break-top span { color: var(--muted); font-variant-numeric: tabular-nums; font-weight: 600; }
.ex-bar {
  display: flex;
  gap: 3px;
  height: 10px;
  border-radius: 99px;
  overflow: hidden;
  background: var(--surface-3);
}
.ex-part {
  display: block;
  height: 100%;
  min-width: 4px;
  border-radius: 99px;
  transform-origin: left;
  animation: ex-fill .85s cubic-bezier(.2,.7,.2,1) backwards;
}
.ex-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin-top: 10px;
  font-size: 12px;
  color: var(--text);
}
.ex-legend span { display: inline-flex; align-items: center; gap: 6px; }
.ex-legend i { width: 8px; height: 8px; border-radius: 3px; flex-shrink: 0; }
.ex-legend b { color: var(--ink); font-variant-numeric: tabular-nums; }
.ex-legend em { font-style: normal; color: var(--muted); font-variant-numeric: tabular-nums; }

/* ---------- panel ---------- */
.ex-panel {
  width: 100%;
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: visible;
  box-shadow: 0 1px 2px rgba(12,37,38,.03);
  animation: ex-up .45s cubic-bezier(.2,.7,.2,1) 180ms backwards;
}
.ex-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 11px 14px;
  border-bottom: 1px solid var(--line);
}
.ex-left, .ex-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ex-search { position: relative; display: flex; align-items: center; width: 250px; max-width: 100%; }
.ex-search > svg { position: absolute; left: 11px; color: #8aa3a0; pointer-events: none; }
.ex-search input {
  all: unset;
  box-sizing: border-box;
  width: 100%;
  height: 35px;
  padding: 0 32px 0 34px;
  font-size: 12.5px;
  color: var(--ink);
  background: var(--surface-2);
  border: 1.5px solid transparent;
  border-radius: 10px;
  transition: background .15s, border-color .15s, box-shadow .15s;
}
.ex-search input::placeholder { color: #8aa3a0; }
.ex-search input:focus {
  background: var(--surface);
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(15,118,110,.12);
}
.ex-x {
  all: unset;
  cursor: pointer;
  position: absolute;
  right: 5px;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  color: #8aa3a0;
}
.ex-x:hover { background: var(--surface-3); color: var(--ink); }

.ex-seg { display: flex; gap: 2px; padding: 3px; background: var(--surface-3); border-radius: 10px; flex-wrap: wrap; }
.ex-seg.view { flex-wrap: nowrap; }
.ex-sb {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 29px;
  padding: 0 10px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  white-space: nowrap;
  transition: background .15s, color .15s;
}
.ex-sb.icon { width: 30px; padding: 0; }
.ex-sb:hover { color: var(--ink); }
.ex-sb.on { background: var(--surface); color: var(--ink); box-shadow: 0 1px 3px rgba(12,37,38,.12); }

/* custom dropdown */
.ex-dd { position: relative; }
.ex-dd-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 35px;
  min-width: 158px;
  max-width: 220px;
  padding: 0 10px 0 12px;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-radius: 10px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink);
  background: var(--surface-2);
  border: 1px solid var(--line);
  transition: background .15s, border-color .15s, box-shadow .15s;
}
.ex-dd-btn span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ex-dd-btn:hover { background: var(--surface-3); border-color: var(--line-hover); }
.ex-dd-btn.open {
  background: var(--surface);
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(15,118,110,.12);
}
.ex-dd-chev { color: var(--muted); flex-shrink: 0; transition: transform .18s ease; }
.ex-dd-btn.open .ex-dd-chev { transform: rotate(180deg); color: var(--teal); }

.ex-dd-menu {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  width: 235px;
  z-index: 40;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 14px 34px rgba(10,31,32,.16);
  animation: ex-menu .14s ease-out;
}
.ex-dd-search {
  position: relative;
  display: flex;
  align-items: center;
  padding: 8px 8px 6px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}
.ex-dd-search > svg {
  position: absolute;
  left: 17px;
  color: var(--muted);
  pointer-events: none;
}
.ex-dd-search input {
  all: unset;
  box-sizing: border-box;
  width: 100%;
  height: 31px;
  padding: 0 26px 0 28px;
  font-size: 12px;
  color: var(--ink);
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
  transition: border-color .15s, box-shadow .15s;
}
.ex-dd-search input::placeholder { color: #8aa3a0; }
.ex-dd-search input:focus {
  border-color: var(--teal);
  box-shadow: 0 0 0 2px rgba(15,118,110,.12);
}
.ex-dd-search-x {
  all: unset;
  cursor: pointer;
  position: absolute;
  right: 13px;
  width: 20px;
  height: 20px;
  display: grid;
  place-items: center;
  border-radius: 5px;
  color: var(--muted);
}
.ex-dd-search-x:hover { background: var(--surface-3); color: var(--ink); }

.ex-dd-list {
  max-height: 224px;
  overflow-y: auto;
  padding: 5px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  scrollbar-width: thin;
  scrollbar-color: #c2d4cf transparent;
}
.ex-dd-list::-webkit-scrollbar { width: 5px; }
.ex-dd-list::-webkit-scrollbar-track { background: transparent; margin: 4px 0; }
.ex-dd-list::-webkit-scrollbar-thumb { background: #c2d4cf; border-radius: 99px; }
.ex-dd-list::-webkit-scrollbar-thumb:hover { background: #9db7b1; }
html.dark .ex-dd-list, body.dark .ex-dd-list, .dark .ex-dd-list { scrollbar-color: #2f514b transparent; }
html.dark .ex-dd-list::-webkit-scrollbar-thumb, .dark .ex-dd-list::-webkit-scrollbar-thumb { background: #2f514b; }

.ex-dd-sep {
  height: 1px;
  margin: 4px 6px;
  background: var(--line);
  flex-shrink: 0;
}
.ex-dd-opt {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  width: 100%;
  min-height: 33px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.3;
  color: var(--ink);
  flex-shrink: 0;
  transition: background .12s, color .12s;
}
.ex-dd-opt span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ex-dd-opt:hover { background: var(--surface-2); }
.ex-dd-opt.selected { background: var(--mint); color: var(--teal-d); font-weight: 700; }
.ex-dd-empty {
  padding: 16px 10px;
  text-align: center;
  font-size: 12px;
  color: var(--muted);
}

/* ---------- list view (8 columns) ---------- */
.ex-head, .ex-row {
  display: grid;
  grid-template-columns:
    minmax(125px, 1.05fr)
    minmax(140px, 1.35fr)
    minmax(110px, 1.1fr)
    minmax(95px, 0.9fr)
    minmax(76px, 0.65fr)
    minmax(100px, 0.85fr)
    minmax(82px, 0.75fr)
    96px;
  gap: 12px;
  align-items: center;
  padding: 0 16px;
}
.ex-ref {
  font-size: 12px;
  font-weight: 700;
  color: var(--teal);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
}
.ex-user {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
}
.ex-head {
  height: 40px;
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
}
.ex-sort-th {
  all: unset;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  width: fit-content;
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
  user-select: none;
  transition: color .15s;
}
.ex-sort-th.right { margin-left: auto; }
.ex-sort-th:hover { color: var(--ink); }
.ex-sort-th.active { color: var(--teal); }
.ex-sort-th svg { opacity: .65; flex-shrink: 0; }
.ex-sort-th.active svg { opacity: 1; }

.ex-row {
  min-height: 62px;
  padding-top: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--line);
  transition: background .12s;
  animation: ex-slide .35s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 22ms) backwards;
}
.ex-row:last-child { border-bottom: 0; }
.ex-row:hover { background: var(--surface-2); }

.ex-ico {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  background: #fdecea;
  color: #c0392b;
  transition: transform .2s;
}
.ex-row:hover .ex-ico, .ex-card:hover .ex-ico { transform: scale(1.06) rotate(-4deg); }

.ex-who { display: flex; align-items: center; gap: 10px; min-width: 0; cursor: pointer; }
.ex-who b {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ex-who:hover b { color: var(--teal); text-decoration: underline; text-underline-offset: 2px; }
.ex-sub { display: block; font-size: 11px; color: var(--muted); margin-top: 2px; font-variant-numeric: tabular-nums; }

.ex-note-col {
  font-size: 12px;
  line-height: 1.45;
  color: var(--text);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}
.ex-note-col.empty { color: var(--muted); opacity: .6; }

.ex-tag {
  display: inline-block;
  max-width: 100%;
  padding: 3px 9px;
  border-radius: 8px;
  background: #e3eeff;
  color: #1d4ed8;
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ex-pay {
  display: inline-block;
  padding: 1px 7px;
  border-radius: 6px;
  background: var(--surface-3);
  color: var(--text);
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .3px;
}
.ex-amt {
  text-align: right;
  font-weight: 800;
  font-size: 14px;
  color: #c0392b;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.ex-date { display: inline-flex; align-items: center; gap: 5px; color: var(--muted); font-size: 12px; white-space: nowrap; }

/* ---------- grid cards ---------- */
.ex-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
  padding: 14px;
}
.ex-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border: 1px solid var(--line);
  border-radius: 13px;
  background: var(--surface);
  overflow: hidden;
  transition: transform .2s, box-shadow .2s, border-color .2s;
  animation: ex-up .4s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 26ms) backwards;
}
.ex-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(12,37,38,.08);
  border-color: var(--line-hover);
}
.ex-chead {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 13px 14px;
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
  cursor: pointer;
  min-width: 0;
}
.ex-chead-info { min-width: 0; flex: 1; }
.ex-chead-info b {
  display: block;
  font-size: 13.5px;
  font-weight: 800;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ex-cbody {
  padding: 12px 14px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.ex-cmeta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.ex-cnote {
  margin: 0;
  padding: 7px 9px;
  border-radius: 8px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  font-size: 12px;
  line-height: 1.45;
  color: var(--text);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}
.ex-cfoot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 12px 9px 14px;
  border-top: 1px solid var(--surface-3);
}

/* ---------- actions ---------- */
.ex-acts { display: flex; gap: 4px; justify-content: flex-end; }
.ex-ib {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--muted);
  transition: background .15s, color .15s, border-color .15s, transform .15s;
}
.ex-ib:hover { transform: translateY(-1px); }
.ex-ib.v:hover { background: #e3eeff; color: #2563eb; border-color: #c7dcff; }
.ex-ib.e:hover { background: var(--mint); color: var(--teal-d); border-color: #b9e4de; }
.ex-ib.d:hover { background: #fdecea; color: #c0392b; border-color: #f6cfca; }
.ex-ib:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

/* ---------- empty & skeleton ---------- */
.ex-empty { padding: 48px 20px; text-align: center; color: var(--muted); }
.ex-empty-ico {
  width: 54px;
  height: 54px;
  margin: 0 auto 12px;
  border-radius: 15px;
  display: grid;
  place-items: center;
  background: var(--surface-3);
  color: var(--teal);
}
.ex-empty b { display: block; color: var(--ink); font-size: 14px; margin-bottom: 3px; }
.ex-empty p { margin: 0 0 14px; font-size: 12.5px; }
.ex-skel {
  height: 60px;
  margin: 0 14px;
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  gap: 12px;
}
.ex-skel i {
  display: block;
  height: 12px;
  border-radius: 6px;
  background: linear-gradient(90deg, var(--surface-2), var(--surface-3), var(--surface-2));
  background-size: 200% 100%;
  animation: ex-shine 1.3s linear infinite;
}

/* ---------- footer ---------- */
.ex-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 14px;
  border-top: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--muted);
  font-size: 12px;
  border-radius: 0 0 14px 14px;
}
.ex-pager { display: flex; align-items: center; gap: 6px; }
.ex-pg {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  transition: background .15s;
}
.ex-pg:hover:not(:disabled) { background: var(--surface-3); }
.ex-pg:disabled { opacity: .4; cursor: not-allowed; }
.ex-pager span { min-width: 56px; text-align: center; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }

@keyframes ex-up { from { opacity: 0; transform: translateY(10px); } }
@keyframes ex-slide { from { opacity: 0; transform: translateX(-6px); } }
@keyframes ex-shine { to { background-position: -200% 0; } }
@keyframes ex-fill { from { transform: scaleX(0); } }
@keyframes ex-rot { to { transform: rotate(360deg); } }
@keyframes ex-menu { from { opacity: 0; transform: translateY(-4px); } }

@media (max-width: 1280px) {
  .ex-head, .ex-row {
    grid-template-columns:
      minmax(120px, 1fr)
      minmax(140px, 1.4fr)
      minmax(100px, 1fr)
      minmax(90px, 0.9fr)
      minmax(82px, 0.75fr)
      96px;
  }
  .ex-hide-lg { display: none; }
}
@media (max-width: 1000px) {
  .ex-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ex-head, .ex-row {
    grid-template-columns:
      minmax(140px, 1.6fr)
      minmax(90px, 0.9fr)
      minmax(82px, 0.8fr)
      96px;
  }
  .ex-hide-md { display: none; }
}
@media (max-width: 720px) {
  .ex { padding: 14px 12px 32px; }
  .ex-tiles { grid-template-columns: 1fr; }
  .ex-head { display: none; }
  .ex-row { grid-template-columns: minmax(0, 1fr) auto; padding: 10px 12px; gap: 6px 10px; }
  .ex-hide-m { display: none; }
  .ex-search, .ex-left { width: 100%; }
  .ex-cards { grid-template-columns: 1fr; gap: 10px; padding: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .ex *, .ex *::before, .ex *::after { animation: none !important; transition: none !important; }
}
`;

const COLORS = [
  "#0f766e",
  "#3b82f6",
  "#f59e0b",
  "#8b5cf6",
  "#ef4444",
  "#a3b5b2",
];
const num = (v) => parseFloat(v || 0) || 0;
const money = (n) =>
  `$${num(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const typeOf = (e) => e.expense_type || e.expenseType || {};
const dateOf = (e) => e.expense_date || e.date || e.created_at;
const titleOf = (e) => e.title || e.name || typeOf(e).name || "-";
const noteOf = (e) =>
  (e.note ?? e.description ?? e.notes ?? "").toString().trim();
const refOf = (e) => e.reference_no || e.expense_number || `EXP-#${e.id}`;
const fmtDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
const inPeriod = (e, p) => {
  if (p === "all") return true;
  const d = new Date(dateOf(e));
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  if (p === "month")
    return (
      d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    );
  return now - d <= 30 * 86400000;
};

function useCountUp(target, decimals = 0, duration = 700) {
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
  icon: Icon,
  tone,
  hero,
  delay,
}) {
  const shown = useCountUp(target, decimals);
  return (
    <div
      className={`ex-tile${hero ? " hero" : ""}`}
      style={{ "--d": `${delay}ms` }}
    >
      <div className={`ex-chip-i ${tone}`}>
        <Icon size={18} strokeWidth={2} />
      </div>
      <div>
        <span>{label}</span>
        <b>
          {prefix}
          {shown}
        </b>
      </div>
    </div>
  );
}

function SortIcon({ field, sortField, sortDir }) {
  if (sortField !== field) return <ArrowUpDown size={12} />;
  return sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
}

function Actions({ onView, onEdit, onDelete, te }) {
  return (
    <div className="ex-acts">
      <button
        type="button"
        className="ex-ib v"
        onClick={onView}
        aria-label={te.viewTitle}
        title={te.viewTitle}
      >
        <Eye size={13} />
      </button>
      <button
        type="button"
        className="ex-ib e"
        onClick={onEdit}
        aria-label={te.editTitle}
        title={te.editTitle}
      >
        <Pencil size={13} />
      </button>
      <button
        type="button"
        className="ex-ib d"
        onClick={onDelete}
        aria-label={te.deleteTitle}
        title={te.deleteTitle}
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}

export default function ExpensePage() {
  const navigate = useNavigate();
  const { lang, t } = useTranslation();
  const te = t.expenses;

  const typeDropRef = useRef(null);
  const sortDropRef = useRef(null);

  const [expenses, setExpenses] = useState([]);
  const [expenseTypes, setExpenseTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [period, setPeriod] = useState("all");
  const [sort, setSort] = useState("newest");
  const [typeOpen, setTypeOpen] = useState(false);
  const [typeQuery, setTypeQuery] = useState("");
  const [sortOpen, setSortOpen] = useState(false);
  const [view, setView] = useState("list");
  const [page, setPage] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreateTypeOpen, setIsCreateTypeOpen] = useState(false);
  const [viewingExpense, setViewingExpense] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deletingExpense, setDeletingExpense] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onOutside = (e) => {
      if (typeDropRef.current && !typeDropRef.current.contains(e.target)) {
        setTypeOpen(false);
        setTypeQuery("");
      }
      if (sortDropRef.current && !sortDropRef.current.contains(e.target)) {
        setSortOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setTypeOpen(false);
        setSortOpen(false);
        setTypeQuery("");
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const [expRes, typeRes] = await Promise.all([
        listExpenses(),
        listExpenseTypes().catch(() => []),
      ]);
      const expList =
        expRes?.data ||
        expRes?.expenses ||
        (Array.isArray(expRes) ? expRes : []);
      const typeList =
        typeRes?.data ||
        typeRes?.expense_types ||
        typeRes?.expenseTypes ||
        (Array.isArray(typeRes) ? typeRes : []);
      setExpenses(Array.isArray(expList) ? expList : []);
      setExpenseTypes(Array.isArray(typeList) ? typeList : []);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      const msg = error.message || te.fetchError;
      setErrorMsg(msg);
      toastr.error(te.toastErrorTitle, msg);
    } finally {
      setLoading(false);
    }
  };

  const allTypes = useMemo(() => {
    const map = new Map();
    expenseTypes.forEach((tp) => {
      if (tp?.id) map.set(tp.id, tp);
    });
    expenses.forEach((e) => {
      const tp = typeOf(e);
      if (tp?.id) map.set(tp.id, tp);
    });
    return Array.from(map.values());
  }, [expenseTypes, expenses]);

  const filteredTypes = useMemo(() => {
    const q = typeQuery.trim().toLowerCase();
    if (!q) return allTypes;
    return allTypes.filter((tp) => tp.name?.toLowerCase().includes(q));
  }, [allTypes, typeQuery]);

  const askDelete = (e) => {
    setDeleteError("");
    setDeletingExpense(e);
  };

  const handleConfirmDelete = async () => {
    if (!deletingExpense?.id) return;
    try {
      setIsDeleting(true);
      setDeleteError("");
      await deleteExpense(deletingExpense.id);
      setDeletingExpense(null);
      toastr.success(te.toastDeleteSuccessTitle, te.toastDeleteSuccessMsg);
      fetchData();
    } catch (err) {
      const msg = err?.message || te.deleteError;
      setDeleteError(msg);
      toastr.error(te.toastErrorTitle, msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const stats = useMemo(() => {
    const total = expenses.reduce((s, e) => s + num(e.amount), 0);
    const month = expenses
      .filter((e) => inPeriod(e, "month"))
      .reduce((s, e) => s + num(e.amount), 0);
    return { total, month, count: expenses.length, types: allTypes.length };
  }, [expenses, allTypes]);

  const sortOptions = [
    { key: "newest", label: te.sortNewest },
    { key: "oldest", label: te.sortOldest },
    { key: "amount", label: te.sortAmount },
  ];

  const sortField = useMemo(() => {
    if (sort === "amount" || sort === "amount_asc") return "amount";
    return "date";
  }, [sort]);

  const sortDir = useMemo(
    () => (sort === "oldest" || sort === "amount_asc" ? "asc" : "desc"),
    [sort],
  );

  const toggleHeaderSort = (field) => {
    setPage(1);
    setSort((prev) => {
      if (field === "amount")
        return prev === "amount" ? "amount_asc" : "amount";
      return prev === "newest" ? "oldest" : "newest";
    });
  };

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = expenses.filter((item) => {
      const tp = typeOf(item);
      const typeId = item.expense_type_id ?? tp.id;
      const matchSearch =
        !q ||
        [
          item.title,
          item.name,
          item.reference_no,
          item.expense_number,
          item.note,
          item.notes,
          item.description,
          item.user?.name,
          tp.name,
        ].some((x) => x?.toLowerCase?.().includes(q));
      return (
        matchSearch &&
        (selectedType === "all" || String(typeId) === String(selectedType)) &&
        inPeriod(item, period)
      );
    });
    const by =
      {
        newest: (a, b) => new Date(dateOf(b)) - new Date(dateOf(a)),
        oldest: (a, b) => new Date(dateOf(a)) - new Date(dateOf(b)),
        amount: (a, b) => num(b.amount) - num(a.amount),
        amount_asc: (a, b) => num(a.amount) - num(b.amount),
      }[sort] || ((a, b) => new Date(dateOf(b)) - new Date(dateOf(a)));
    return [...list].sort(by);
  }, [expenses, search, selectedType, period, sort]);

  const breakdown = useMemo(() => {
    const map = new Map();
    visible.forEach((e) => {
      const n = typeOf(e).name || te.noType;
      map.set(n, (map.get(n) || 0) + num(e.amount));
    });
    const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, 5);
    const rest = sorted.slice(5).reduce((s, x) => s + x[1], 0);
    if (rest > 0) top.push([te.others, rest]);
    const total = top.reduce((s, x) => s + x[1], 0);
    return {
      items: top.map(([name, amount], i) => ({
        name,
        amount,
        pct: total ? (amount / total) * 100 : 0,
        color: COLORS[i % COLORS.length],
      })),
      total,
    };
  }, [visible, te]);

  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = visible.slice(start, start + PAGE_SIZE);
  const reset = (fn) => (v) => {
    fn(v);
    setPage(1);
  };

  const currentTypeLabel =
    selectedType === "all"
      ? te.allTypes
      : allTypes.find((tp) => String(tp.id) === String(selectedType))?.name ||
        te.allTypes;
  const currentSortLabel =
    sortOptions.find((o) => o.key === sort)?.label || sortOptions[0].label;
  const hasFilter =
    search.trim() !== "" || selectedType !== "all" || period !== "all";

  const exportCsv = () => {
    const lines = [
      [
        "Reference",
        "Title",
        "Note",
        "Type",
        "Date",
        "Payment",
        "Recorded by",
        "Amount",
      ],
      ...visible.map((e) => [
        refOf(e),
        titleOf(e),
        noteOf(e),
        typeOf(e).name || "",
        dateOf(e) || "",
        e.payment_method || "",
        e.user?.name || "",
        num(e.amount),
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
    a.download = "expenses.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const PERIODS = [
    { key: "all", label: te.periodAll },
    { key: "month", label: te.periodMonth },
    { key: "30d", label: te.period30d },
  ];

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="ex">
        {/* Header */}
        <div className="ex-top">
          <div>
            <h2>
              {te.heading}
              {lang === "km" && <small>Expenses</small>}
            </h2>
            <p>{te.subHeading}</p>
          </div>
          <div className="ex-actions">
            <button
              type="button"
              className="ex-btn icon"
              onClick={fetchData}
              disabled={loading}
              aria-label={te.refresh}
              title={te.refresh}
            >
              <RefreshCw size={15} className={loading ? "ex-spin" : ""} />
            </button>
            <button
              type="button"
              className="ex-btn icon"
              onClick={exportCsv}
              disabled={visible.length === 0}
              aria-label={te.exportCsv}
              title={te.exportCsv}
            >
              <Download size={15} />
            </button>
            <button
              type="button"
              className="ex-btn"
              onClick={() => navigate("/expense-types")}
            >
              <FolderKanban size={15} />
              <span>{te.manageTypes}</span>
            </button>
            <button
              type="button"
              className="ex-btn"
              onClick={() => setIsCreateTypeOpen(true)}
            >
              <FolderPlus size={15} />
              <span>{te.addType}</span>
            </button>
            <button
              type="button"
              className="ex-btn primary"
              onClick={() => setIsCreateOpen(true)}
            >
              <Plus size={16} strokeWidth={2.4} />
              <span>{te.addExpense}</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="ex-err" role="alert">
            <span>{errorMsg}</span>
            <button type="button" onClick={fetchData}>
              {te.tryAgain}
            </button>
          </div>
        )}

        {/* Tiles */}
        <div className="ex-tiles">
          <Tile
            label={te.tileTotal}
            target={stats.total}
            prefix="$"
            decimals={2}
            icon={DollarSign}
            tone="t-dark"
            hero
            delay={0}
          />
          <Tile
            label={te.tileMonth}
            target={stats.month}
            prefix="$"
            decimals={2}
            icon={CalendarDays}
            tone="t-amber"
            delay={60}
          />
          <Tile
            label={te.tileCount}
            target={stats.count}
            icon={Wallet}
            tone="t-blue"
            delay={120}
          />
          <Tile
            label={te.tileTypes}
            target={stats.types}
            icon={FolderKanban}
            tone="t-green"
            delay={180}
          />
        </div>

        {/* Breakdown */}
        {!loading && breakdown.total > 0 && (
          <section className="ex-break">
            <div className="ex-break-top">
              <b>{te.breakdownTitle}</b>
              <span>
                {money(breakdown.total)} {te.breakdownTotal}
              </span>
            </div>
            <div className="ex-bar" role="img" aria-label={te.breakdownTitle}>
              {breakdown.items.map((it, i) => (
                <i
                  key={it.name}
                  className="ex-part"
                  style={{
                    width: `${it.pct}%`,
                    background: it.color,
                    animationDelay: `${160 + i * 70}ms`,
                  }}
                  title={`${it.name}: ${money(it.amount)}`}
                />
              ))}
            </div>
            <div className="ex-legend">
              {breakdown.items.map((it) => (
                <span key={it.name}>
                  <i style={{ background: it.color }} />
                  {it.name}
                  <b>{money(it.amount)}</b>
                  <em>{it.pct.toFixed(0)}%</em>
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Panel */}
        <section className="ex-panel">
          <div className="ex-tools">
            <div className="ex-left">
              <div className="ex-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(e) => reset(setSearch)(e.target.value)}
                  placeholder={te.searchPlaceholder}
                  aria-label={te.searchPlaceholder}
                />
                {search && (
                  <button
                    type="button"
                    className="ex-x"
                    onClick={() => reset(setSearch)("")}
                    aria-label={te.clearSearch}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="ex-seg" role="group" aria-label="Period">
                {PERIODS.map((p) => (
                  <button
                    type="button"
                    key={p.key}
                    className={`ex-sb${period === p.key ? " on" : ""}`}
                    aria-pressed={period === p.key}
                    onClick={() => reset(setPeriod)(p.key)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="ex-right">
              {/* Type Dropdown */}
              <div className="ex-dd" ref={typeDropRef}>
                <button
                  type="button"
                  className={`ex-dd-btn${typeOpen ? " open" : ""}`}
                  onClick={() => {
                    setTypeOpen((v) => {
                      if (v) setTypeQuery("");
                      return !v;
                    });
                    setSortOpen(false);
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={typeOpen}
                >
                  <span>{currentTypeLabel}</span>
                  <ChevronDown size={14} className="ex-dd-chev" />
                </button>

                {typeOpen && (
                  <div className="ex-dd-menu" role="listbox">
                    <div className="ex-dd-search">
                      <Search size={13} />
                      <input
                        type="text"
                        value={typeQuery}
                        onChange={(e) => setTypeQuery(e.target.value)}
                        placeholder={
                          lang === "km" ? "ស្វែងរកប្រភេទ..." : "Search type..."
                        }
                        autoFocus
                      />
                      {typeQuery && (
                        <button
                          type="button"
                          className="ex-dd-search-x"
                          onClick={() => setTypeQuery("")}
                          aria-label="Clear"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </div>

                    <div className="ex-dd-list">
                      {!typeQuery.trim() && (
                        <>
                          <button
                            type="button"
                            role="option"
                            aria-selected={selectedType === "all"}
                            className={`ex-dd-opt${selectedType === "all" ? " selected" : ""}`}
                            onClick={() => {
                              reset(setSelectedType)("all");
                              setTypeOpen(false);
                              setTypeQuery("");
                            }}
                          >
                            <span>{te.allTypes}</span>
                            {selectedType === "all" && (
                              <Check size={14} strokeWidth={2.5} />
                            )}
                          </button>
                          <div className="ex-dd-sep" />
                        </>
                      )}

                      {filteredTypes.length === 0 ? (
                        <div className="ex-dd-empty">
                          {lang === "km"
                            ? "រកមិនឃើញប្រភេទទេ"
                            : "No types found"}
                        </div>
                      ) : (
                        filteredTypes.map((tp) => {
                          const active = String(selectedType) === String(tp.id);
                          return (
                            <button
                              key={tp.id}
                              type="button"
                              role="option"
                              aria-selected={active}
                              className={`ex-dd-opt${active ? " selected" : ""}`}
                              onClick={() => {
                                reset(setSelectedType)(tp.id);
                                setTypeOpen(false);
                                setTypeQuery("");
                              }}
                            >
                              <span>{tp.name}</span>
                              {active && <Check size={14} strokeWidth={2.5} />}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Sort Dropdown */}
              <div className="ex-dd" ref={sortDropRef}>
                <button
                  type="button"
                  className={`ex-dd-btn${sortOpen ? " open" : ""}`}
                  onClick={() => {
                    setSortOpen((v) => !v);
                    setTypeOpen(false);
                    setTypeQuery("");
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={sortOpen}
                >
                  <span>{currentSortLabel}</span>
                  <ChevronDown size={14} className="ex-dd-chev" />
                </button>
                {sortOpen && (
                  <div className="ex-dd-menu" role="listbox">
                    <div className="ex-dd-list">
                      {sortOptions.map((opt) => {
                        const active = sort === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            role="option"
                            aria-selected={active}
                            className={`ex-dd-opt${active ? " selected" : ""}`}
                            onClick={() => {
                              reset(setSort)(opt.key);
                              setSortOpen(false);
                            }}
                          >
                            <span>{opt.label}</span>
                            {active && <Check size={14} strokeWidth={2.5} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* View toggle */}
              <div className="ex-seg view" role="group" aria-label="View">
                <button
                  type="button"
                  className={`ex-sb icon${view === "grid" ? " on" : ""}`}
                  onClick={() => setView("grid")}
                  aria-label="Grid view"
                  aria-pressed={view === "grid"}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  className={`ex-sb icon${view === "list" ? " on" : ""}`}
                  onClick={() => setView("list")}
                  aria-label="List view"
                  aria-pressed={view === "list"}
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>

          {view === "list" && (
            <div className="ex-head">
              <span className="ex-hide-m ex-hide-md">
                {lang === "km" ? "លេខយោង" : "Ref #"}
              </span>
              <button
                type="button"
                className={`ex-sort-th${sortField === "date" ? " active" : ""}`}
                onClick={() => toggleHeaderSort("date")}
              >
                <span>{lang === "km" ? "ចំណងជើង" : "Title"}</span>
                <SortIcon
                  field="date"
                  sortField={sortField}
                  sortDir={sortDir}
                />
              </button>
              <span className="ex-hide-m ex-hide-md">
                {lang === "km" ? "កំណត់ចំណាំ" : "Note"}
              </span>
              <span className="ex-hide-m">{te.colType}</span>
              <span className="ex-hide-m ex-hide-md ex-hide-lg">
                {te.colPaidBy}
              </span>
              <span className="ex-hide-m ex-hide-md ex-hide-lg">
                {lang === "km" ? "អ្នកកត់ត្រា" : "User"}
              </span>
              <button
                type="button"
                className={`ex-sort-th right${sortField === "amount" ? " active" : ""}`}
                onClick={() => toggleHeaderSort("amount")}
              >
                <span>{te.colAmount}</span>
                <SortIcon
                  field="amount"
                  sortField={sortField}
                  sortDir={sortDir}
                />
              </button>
              <span className="ex-head-act">
                {lang === "km" ? "សកម្មភាព" : "Action"}
              </span>
            </div>
          )}

          {loading ? (
            [0, 1, 2, 3, 4].map((i) => (
              <div className="ex-skel" key={i}>
                <i style={{ width: 36, height: 36, borderRadius: 10 }} />
                <i style={{ width: "30%" }} />
              </div>
            ))
          ) : rows.length === 0 ? (
            <div className="ex-empty">
              <div className="ex-empty-ico">
                <Wallet size={24} strokeWidth={1.8} />
              </div>
              <b>{expenses.length === 0 ? te.emptyNoData : te.emptyNoResult}</b>
              <p>{expenses.length > 0 && te.emptyHint}</p>
              {hasFilter ? (
                <button
                  type="button"
                  className="ex-btn"
                  onClick={() => {
                    setSearch("");
                    setSelectedType("all");
                    setPeriod("all");
                    setPage(1);
                  }}
                >
                  <X size={14} />
                  <span>{te.clearSearch}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="ex-btn primary"
                  onClick={() => setIsCreateOpen(true)}
                >
                  <Plus size={15} strokeWidth={2.4} />
                  <span>{te.addExpense}</span>
                </button>
              )}
            </div>
          ) : view === "grid" ? (
            <div
              className="ex-cards"
              key={`g-${selectedType}-${period}-${sort}-${current}`}
            >
              {rows.map((e, i) => {
                const note = noteOf(e);
                return (
                  <div className="ex-card" key={e.id ?? i} style={{ "--i": i }}>
                    <div
                      className="ex-chead"
                      onClick={() => setViewingExpense(e)}
                    >
                      <span className="ex-ico">
                        <Wallet size={17} />
                      </span>
                      <div className="ex-chead-info">
                        <b title={titleOf(e)}>{titleOf(e)}</b>
                        <span className="ex-sub">{refOf(e)}</span>
                      </div>
                    </div>

                    <div className="ex-cbody">
                      <div className="ex-cmeta">
                        <span className="ex-tag">
                          {typeOf(e).name || te.noType}
                        </span>
                        <span className="ex-pay">
                          {e.payment_method || "cash"}
                        </span>
                      </div>
                      {note && (
                        <p className="ex-cnote" title={note}>
                          {note}
                        </p>
                      )}
                      <div className="ex-cmeta">
                        <span className="ex-date">
                          <Calendar size={12} />
                          <span>{fmtDate(dateOf(e))}</span>
                        </span>
                        <span className="ex-sub" style={{ marginTop: 0 }}>
                          {e.user?.name || "Admin"}
                        </span>
                      </div>
                    </div>

                    <div className="ex-cfoot">
                      <span className="ex-amt">-{money(e.amount)}</span>
                      <Actions
                        onView={() => setViewingExpense(e)}
                        onEdit={() => setEditingExpense(e)}
                        onDelete={() => askDelete(e)}
                        te={te}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div key={`l-${selectedType}-${period}-${sort}-${current}`}>
              {rows.map((e, i) => {
                const note = noteOf(e);
                return (
                  <div className="ex-row" key={e.id ?? i} style={{ "--i": i }}>
                    <div
                      className="ex-hide-m ex-hide-md"
                      style={{ minWidth: 0 }}
                    >
                      <span className="ex-ref" title={refOf(e)}>
                        {refOf(e)}
                      </span>
                    </div>

                    <div
                      className="ex-who"
                      onClick={() => setViewingExpense(e)}
                    >
                      <span className="ex-ico">
                        <Wallet size={17} />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <b title={titleOf(e)}>{titleOf(e)}</b>
                        <span className="ex-sub">{fmtDate(dateOf(e))}</span>
                      </div>
                    </div>

                    <div
                      className="ex-hide-m ex-hide-md"
                      style={{ minWidth: 0 }}
                    >
                      <span
                        className={`ex-note-col${note ? "" : " empty"}`}
                        title={note || undefined}
                      >
                        {note || "—"}
                      </span>
                    </div>

                    <div className="ex-hide-m">
                      <span className="ex-tag">
                        {typeOf(e).name || te.noType}
                      </span>
                    </div>

                    <div className="ex-hide-m ex-hide-md ex-hide-lg">
                      <span className="ex-pay">
                        {e.payment_method || "cash"}
                      </span>
                    </div>

                    <div
                      className="ex-hide-m ex-hide-md ex-hide-lg"
                      style={{ minWidth: 0 }}
                    >
                      <span className="ex-user" title={e.user?.name || "Admin"}>
                        {e.user?.name || "Admin"}
                      </span>
                    </div>

                    <span className="ex-amt">-{money(e.amount)}</span>

                    <Actions
                      onView={() => setViewingExpense(e)}
                      onEdit={() => setEditingExpense(e)}
                      onDelete={() => askDelete(e)}
                      te={te}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {!loading && visible.length > 0 && (
            <div className="ex-foot">
              <span>
                {te.showing} {start + 1}–
                {Math.min(start + PAGE_SIZE, visible.length)} {te.of}{" "}
                {visible.length}
              </span>
              <div className="ex-pager">
                <button
                  type="button"
                  className="ex-pg"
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
                  type="button"
                  className="ex-pg"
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

      <CreateExpenseModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => {
          fetchData();
          toastr.success(te.toastCreateSuccessTitle, te.toastCreateSuccessMsg);
        }}
        existingTypes={allTypes}
      />
      <CreateExpenseTypeModal
        isOpen={isCreateTypeOpen}
        onClose={() => setIsCreateTypeOpen(false)}
        onSuccess={() => {
          fetchData();
          toastr.success(te.toastTypeCreatedTitle, te.toastTypeCreatedMsg);
        }}
      />
      <ViewExpenseModal
        isOpen={Boolean(viewingExpense)}
        expense={viewingExpense}
        onClose={() => setViewingExpense(null)}
        onEdit={(x) => setEditingExpense(x)}
        onDelete={askDelete}
      />
      <EditExpenseModal
        isOpen={Boolean(editingExpense)}
        expense={editingExpense}
        onClose={() => setEditingExpense(null)}
        onSuccess={() => {
          fetchData();
          toastr.success(te.toastUpdateSuccessTitle, te.toastUpdateSuccessMsg);
        }}
        existingTypes={allTypes}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deletingExpense)}
        title={te.deleteModalTitle}
        message={
          <>
            {te.deleteModalPrefix}{" "}
            <b>“{deletingExpense ? titleOf(deletingExpense) : ""}”</b>{" "}
            {te.deleteModalSuffix}
          </>
        }
        confirmLabel={te.deleteModalConfirm}
        busy={isDeleting}
        error={deleteError}
        onCancel={() => setDeletingExpense(null)}
        onConfirm={handleConfirmDelete}
      />
    </Layout>
  );
}
