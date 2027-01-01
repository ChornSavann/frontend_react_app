// src/pages/reports/PurchaseReportPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import {
  ShoppingBag,
  DollarSign,
  Gauge,
  BadgePercent,
  Search,
  Download,
  RefreshCw,
  Printer,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
} from "lucide-react";
import Layout from "../../components/Layout";
import PurchaseReportInvoiceModal from "../../components/PurchaseReportInvoiceModal";
import { getPurchaseReports } from "../../services/reportService";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";

const PAGE_SIZE = 10;

const css = `
.pr {
  --bg-page: transparent;
  --surface: #ffffff;
  --surface-2: #f7fbfa;
  --surface-3: #f1f6f5;
  --ink: #0f1f1d;
  --muted: #6a8280;
  --line: #e6eeec;
  --line-hover: #d3e2df;
  --teal: #0f766e;
  --teal-d: #0b5e58;
  --teal-soft: #e0f4f1;
}

/* --- GLOBAL DARK MODE SUPPORT --- */
html.dark, html.dark body,
body.dark,
[data-theme="dark"], [data-theme="dark"] body,
.dark, .dark body {
  background-color: #0b1514 !important;
}

html.dark .pr, body.dark .pr, [data-theme="dark"] .pr, .dark .pr {
  --bg-page: #0b1514;
  --surface: #11211f;
  --surface-2: #162926;
  --surface-3: #1c3330;
  --ink: #ecfdf5;
  --muted: #8ca8a3;
  --line: #1f3834;
  --line-hover: #2a4944;
  --teal: #2dd4bf;
  --teal-d: #34d399;
  --teal-soft: rgba(45, 212, 191, 0.16);
  color-scheme: dark;
}

.pr {
  min-height: calc(100vh - 64px);
  padding: 24px;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  color: var(--ink);
  background: var(--bg-page);
  text-align: left;
  font-size: 13px;
  transition: background .25s ease, color .25s ease;
}
.pr *, .pr *::before, .pr *::after { box-sizing: border-box; }
.pr h2 { margin: 0; color: var(--ink); font-family: inherit; }

.pr-top { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 18px; }
.pr-top h2 { font-size: 22px; font-weight: 800; letter-spacing: -.5px; }
.pr-top p { margin: 3px 0 0; color: var(--muted); font-size: 13px; }
.pr-actions { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
.pr-btn { all: unset; box-sizing: border-box; cursor: pointer; height: 40px; padding: 0 15px; display: inline-flex; align-items: center; gap: 8px; border-radius: 11px;
  font-size: 13px; font-weight: 700; color: var(--ink); background: var(--surface); border: 1px solid var(--line); transition: transform .15s, box-shadow .15s, border-color .15s, background .15s; }
.pr-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 18px rgba(12,37,38,.08); border-color: var(--line-hover); background: var(--surface-2); }
.pr-btn.primary { color: #fff; border-color: transparent; background: linear-gradient(135deg,#0f766e,#0b5e58); box-shadow: 0 6px 16px rgba(15,118,110,.26); }
.pr-btn.primary:hover:not(:disabled) { box-shadow: 0 9px 22px rgba(15,118,110,.36); border-color: transparent; }
.pr-btn:disabled { opacity: .6; cursor: not-allowed; }
.pr button:focus-visible, .pr select:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.pr-spin { animation: pr-rot .8s linear infinite; }

.pr-err { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #fff1f0; color: #b42318; border: 1px solid #fecdca; padding: 11px 14px; border-radius: 12px; margin-bottom: 14px; font-size: 13px; }
html.dark .pr-err, body.dark .pr-err, [data-theme="dark"] .pr-err, .dark .pr-err { background: rgba(239,68,68,.15); color: #fca5a5; border-color: rgba(239,68,68,.35); }
.pr-err button { all: unset; cursor: pointer; font-weight: 700; text-decoration: underline; }

.pr-tiles { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 14px; margin-bottom: 14px; }
.pr-tile { display: flex; align-items: center; gap: 14px; padding: 16px 18px; background: var(--surface); border: 1px solid var(--line); border-radius: 16px;
  box-shadow: 0 1px 2px rgba(12,37,38,.03); transition: transform .22s, box-shadow .22s, border-color .22s; animation: pr-up .5s cubic-bezier(.2,.7,.2,1) var(--d,0ms) backwards; }
.pr-tile:hover { transform: translateY(-3px); box-shadow: 0 14px 30px rgba(12,37,38,.09); border-color: var(--line-hover); }
.pr-chip-i { width: 42px; height: 42px; border-radius: 13px; display: grid; place-items: center; flex-shrink: 0; }
.t-dark { background: #c8f169; color: #0c2526; } .t-green { background: #e7f8ee; color: #15803d; } .t-amber { background: #fff1d6; color: #d97706; } .t-blue { background: #e3eeff; color: #2563eb; }
html.dark .t-green, body.dark .t-green, [data-theme="dark"] .t-green, .dark .t-green { background: rgba(34,197,94,.18); color: #4ade80; }
html.dark .t-amber, body.dark .t-amber, [data-theme="dark"] .t-amber, .dark .t-amber { background: rgba(245,158,11,.18); color: #fbbf24; }
html.dark .t-blue, body.dark .t-blue, [data-theme="dark"] .t-blue, .dark .t-blue { background: rgba(59,130,246,.18); color: #60a5fa; }

.pr-tile span { display: block; font-size: 12.5px; color: var(--muted); }
.pr-tile b { display: block; font-size: 23px; font-weight: 800; letter-spacing: -.6px; margin-top: 1px; font-variant-numeric: tabular-nums; line-height: 1.15; color: var(--ink); }
.pr-tile.hero { border-color: transparent; color: #f4faf8; background: radial-gradient(240px 120px at 100% 0%, rgba(200,241,105,.22), transparent 65%), linear-gradient(145deg,#0f2d2e,#0a1f20); }
.pr-tile.hero span { color: #9db8b4; }
.pr-tile.hero b { color: #f4faf8; }
.pr-tile.hero:hover { border-color: transparent; box-shadow: 0 16px 34px rgba(12,37,38,.28); }

.pr-panel { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; overflow: hidden; box-shadow: 0 1px 2px rgba(12,37,38,.03); animation: pr-up .5s cubic-bezier(.2,.7,.2,1) 250ms backwards; }
.pr-tools { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.pr-left, .pr-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.pr-search { position: relative; display: flex; align-items: center; width: 290px; max-width: 100%; }
.pr-search > svg { position: absolute; left: 12px; color: var(--muted); pointer-events: none; }
.pr-search input { all: unset; box-sizing: border-box; width: 100%; height: 38px; padding: 0 34px 0 36px; font-size: 13px; color: var(--ink); background: var(--surface-3); border: 1.5px solid transparent; border-radius: 11px; transition: background .15s, border-color .15s, box-shadow .15s; }
.pr-search input::placeholder { color: var(--muted); }
.pr-search input:focus { background: var(--surface); border-color: var(--teal); box-shadow: 0 0 0 4px rgba(15,118,110,.15); }
.pr-x { all: unset; cursor: pointer; position: absolute; right: 6px; width: 26px; height: 26px; display: grid; place-items: center; border-radius: 8px; color: var(--muted); }
.pr-x:hover { background: var(--line); color: var(--ink); }
.pr-seg { display: flex; gap: 2px; padding: 3px; background: var(--surface-3); border-radius: 11px; }
.pr-sb { all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; padding: 6px 10px; border-radius: 8px; font-size: 12.5px; font-weight: 600; color: var(--muted); transition: background .15s, color .15s; }
.pr-sb:hover { color: var(--ink); } .pr-sb.on { background: var(--surface); color: var(--ink); box-shadow: 0 1px 3px rgba(12,37,38,.12); }

.pr-select {
  height: 40px;
  max-width: 190px;
  padding: 0 32px 0 14px;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  background: var(--surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236a8280' stroke-width='3' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 11px center;
  border: 1px solid var(--line);
  border-radius: 11px;
  appearance: none;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(12,37,38,.04);
  transition: border-color .15s, box-shadow .15s, background-color .15s;
}
.pr-select:hover { border-color: var(--line-hover); background-color: var(--surface-2); }
.pr-select option { background: var(--surface); color: var(--ink); }

/* ---------- Compact Scrollable Table with separate columns ---------- */
.pr-table-wrap {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: var(--line-hover) transparent;
}
.pr-table-wrap::-webkit-scrollbar { height: 7px; }
.pr-table-wrap::-webkit-scrollbar-track { background: transparent; }
.pr-table-wrap::-webkit-scrollbar-thumb { background: var(--line-hover); border-radius: 99px; }

.pr-table { width: 100%; min-width: 920px; border-collapse: collapse; }
.pr-table thead th {
  height: 36px;
  padding: 0 10px;
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
  white-space: nowrap;
  user-select: none;
}
.pr-table thead th.r { text-align: right; }
.pr-table thead th.c { text-align: center; }

.pr-sort-btn {
  all: unset;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: inherit;
  font: inherit;
  transition: color .15s;
}
.pr-sort-btn:hover { color: var(--ink); }
.pr-sort-btn.active { color: var(--teal); }
.pr-sort-btn:focus-visible { outline: 2px solid var(--teal); outline-offset: 3px; border-radius: 4px; }

.pr-table tbody tr {
  border-bottom: 1px solid var(--line);
  transition: background .12s;
  animation: pr-slide .35s cubic-bezier(.2,.7,.2,1) calc(var(--i) * 24ms) backwards;
}
.pr-table tbody tr:last-child { border-bottom: 0; }
.pr-table tbody tr:hover { background: var(--surface-2); }
.pr-table tbody td { padding: 8px 10px; vertical-align: middle; font-size: 12px; color: var(--ink); }
.pr-table tbody td.r { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.pr-table tbody td.c { text-align: center; white-space: nowrap; }

.pr-who { display: flex; align-items: center; gap: 8px; min-width: 0; }
.pr-who b { display: block; font-size: 12.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 180px; color: var(--ink); }
.pr-sub { display: block; font-size: 11px; color: var(--muted); margin-top: 1px; white-space: nowrap; }
.pr-date-cell { color: var(--muted); font-size: 11.5px; white-space: nowrap; }
.pr-money { font-weight: 600; color: var(--ink); font-size: 12px; }
.pr-money.neg { color: #dc2626; }
html.dark .pr-money.neg, body.dark .pr-money.neg, [data-theme="dark"] .pr-money.neg, .dark .pr-money.neg { color: #f87171; }
.pr-money.total { font-weight: 800; font-size: 12.5px; color: var(--teal); }

.pr-acts { display: inline-flex; gap: 6px; justify-content: flex-end; }
.pr-ib { all: unset; box-sizing: border-box; cursor: pointer; width: 28px; height: 28px; display: grid; place-items: center; border-radius: 8px; border: 1px solid var(--line); background: var(--surface); color: var(--muted); transition: background .15s, color .15s, border-color .15s, transform .15s; }
.pr-ib:hover { transform: translateY(-1px); }
.pr-ib.v:hover { background: rgba(37,99,235,.14); color: #3b82f6; border-color: rgba(37,99,235,.35); }
.pr-ib.p:hover { background: var(--teal-soft); color: var(--teal); border-color: var(--teal); }
.pr-ib:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

.pr-empty { padding: 52px 20px; text-align: center; color: var(--muted); }
.pr-empty b { display: block; color: var(--ink); font-size: 14px; margin-bottom: 4px; }
.pr-skel { height: 50px; margin: 0 18px; border-bottom: 1px solid var(--line); display: flex; align-items: center; gap: 12px; }
.pr-skel i { display: block; height: 12px; border-radius: 6px; background: linear-gradient(90deg,var(--surface-3),var(--surface-2),var(--surface-3)); background-size: 200% 100%; animation: pr-shine 1.3s linear infinite; }

.pr-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 12px 18px; border-top: 1px solid var(--line); background: var(--surface-2); color: var(--muted); font-size: 12.5px; }
.pr-pager { display: flex; align-items: center; gap: 6px; }
.pr-pg { all: unset; box-sizing: border-box; cursor: pointer; width: 32px; height: 32px; display: grid; place-items: center; border-radius: 9px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); transition: background .15s; }
.pr-pg:hover:not(:disabled) { background: var(--surface-3); } .pr-pg:disabled { opacity: .4; cursor: not-allowed; }
.pr-pager span { min-width: 64px; text-align: center; font-weight: 600; color: var(--ink); }

.pr-num { all: unset; cursor: pointer; display: block; font-weight: 700; font-size: 12.5px; color: var(--teal); white-space: nowrap; }
.pr-num:hover { text-decoration: underline; }
.pr-num:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; border-radius: 4px; }
.pr-av { width: 30px; height: 30px; border-radius: 8px; flex-shrink: 0; display: grid; place-items: center; font-weight: 800; font-size: 12px; transition: transform .2s; }
.pr-table tbody tr:hover .pr-av { transform: scale(1.06); }
.pr-pay { display: inline-block; padding: 2px 7px; border-radius: 6px; background: var(--surface-3); color: var(--ink); font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .3px; }
.pr-badge { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: 600; width: fit-content; background: var(--surface-3); color: var(--muted); }
.pr-badge::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
.pr-badge.completed { background: #e7f8ee; color: #15803d; }
.pr-badge.pending { background: #fff4e0; color: #b45309; }
.pr-badge.cancelled { background: #fdecea; color: #c0392b; }
html.dark .pr-badge.completed, body.dark .pr-badge.completed, [data-theme="dark"] .pr-badge.completed, .dark .pr-badge.completed { background: rgba(34,197,94,.2); color: #4ade80; }
html.dark .pr-badge.pending, body.dark .pr-badge.pending, [data-theme="dark"] .pr-badge.pending, .dark .pr-badge.pending { background: rgba(245,158,11,.2); color: #fbbf24; }
html.dark .pr-badge.cancelled, body.dark .pr-badge.cancelled, [data-theme="dark"] .pr-badge.cancelled, .dark .pr-badge.cancelled { background: rgba(239,68,68,.2); color: #fca5a5; }

@keyframes pr-up { from { opacity: 0; transform: translateY(14px); } }
@keyframes pr-slide { from { opacity: 0; transform: translateX(-8px); } }
@keyframes pr-shine { to { background-position: -200% 0; } }
@keyframes pr-rot { to { transform: rotate(360deg); } }

@media (max-width: 1100px) { .pr-tiles { grid-template-columns: repeat(2, minmax(0,1fr)); } }
@media (max-width: 720px) {
  .pr { padding: 14px; }
  .pr-tiles { grid-template-columns: 1fr; }
  .pr-search, .pr-left { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .pr-tile, .pr-panel, .pr-table tbody tr, .pr-skel i, .pr-spin { animation: none !important; }
  .pr-tile, .pr-av { transition: none; }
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
const num = (v) => parseFloat(v || 0) || 0;
const money = (n) =>
  num(n).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const totalOf = (p) => num(p.total ?? p.total_amount);
const statusOf = (p) => String(p.status || "").toLowerCase();

function useCountUp(target, decimals = 0, duration = 1000) {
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
      className={`pr-tile${hero ? " hero" : ""}`}
      style={{ "--d": `${delay}ms` }}
    >
      <div className={`pr-chip-i ${tone}`}>
        <Icon size={20} strokeWidth={2} />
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

function SortIcon({ active, dir }) {
  if (!active) return <ArrowUpDown size={12} style={{ opacity: 0.45 }} />;
  return dir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
}

export default function PurchaseReportPage() {
  const { lang, t } = useTranslation();
  const tpr = t.purchaseReports;

  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const years = Array.from({ length: 6 }, (_, i) => thisYear - i);

  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [payFilter, setPayFilter] = useState("all");
  const [sortBy, setSortBy] = useState("created_at"); // created_at | invoice | supplier | subtotal | discount | tax | total | payment | status
  const [sortDir, setSortDir] = useState("desc"); // asc | desc
  const [page, setPage] = useState(1);
  const [invoice, setInvoice] = useState(null);

  const fmtDateTime = (s) => {
    if (!s) return "";
    const d = new Date(s);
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
    fetchPurchases();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year]);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await getPurchaseReports({ year });
      const list = res?.data || (Array.isArray(res) ? res : []);
      setPurchases(Array.isArray(list) ? list : []);
      setPage(1);
    } catch (err) {
      console.error("Error fetching purchase reports:", err);
      const msg = err?.message || tpr.fetchError;
      setErrorMsg(msg);
      toastr.error(tpr.toastErrorTitle, msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(key);
      setSortDir(
        key === "supplier" ||
          key === "invoice" ||
          key === "payment" ||
          key === "status"
          ? "asc"
          : "desc",
      );
    }
    setPage(1);
  };

  const sortSelectValue = `${sortBy}:${sortDir}`;
  const handleSortSelect = (val) => {
    const [k, d] = val.split(":");
    setSortBy(k);
    setSortDir(d);
    setPage(1);
  };

  const stats = useMemo(() => {
    const counts = {
      all: purchases.length,
      completed: 0,
      pending: 0,
      cancelled: 0,
    };
    let spent = 0;
    let discount = 0;
    let valid = 0;
    purchases.forEach((p) => {
      const st = statusOf(p);
      if (counts[st] !== undefined) counts[st] += 1;
      if (st !== "cancelled") {
        spent += totalOf(p);
        discount += num(p.discount);
        valid += 1;
      }
    });
    return { counts, spent, discount, avg: valid ? spent / valid : 0 };
  }, [purchases]);

  const payments = useMemo(
    () => [
      ...new Set(
        purchases
          .map((p) => String(p.payment_method || "").toLowerCase())
          .filter(Boolean),
      ),
    ],
    [purchases],
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = purchases.filter((p) => {
      const matchSearch =
        !q ||
        [p.supplier?.name, p.supplier?.company, p.purchase_number, p.id].some(
          (x) =>
            String(x ?? "")
              .toLowerCase()
              .includes(q),
        );
      return (
        matchSearch &&
        (statusFilter === "all" || statusOf(p) === statusFilter) &&
        (payFilter === "all" ||
          String(p.payment_method || "").toLowerCase() === payFilter)
      );
    });

    const getVal = (p, key) => {
      switch (key) {
        case "invoice":
          return String(p.purchase_number || `#${p.id || ""}`).toLowerCase();
        case "created_at":
          return new Date(p.created_at || 0).getTime() || 0;
        case "supplier":
          return String(p.supplier?.name || "").toLowerCase();
        case "subtotal":
          return num(p.subtotal);
        case "discount":
          return num(p.discount);
        case "tax":
          return num(p.tax);
        case "total":
          return totalOf(p);
        case "payment":
          return String(p.payment_method || "").toLowerCase();
        case "status":
          return statusOf(p);
        default:
          return 0;
      }
    };

    const mul = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      const va = getVal(a, sortBy);
      const vb = getVal(b, sortBy);
      if (typeof va === "number" && typeof vb === "number")
        return (va - vb) * mul;
      return String(va).localeCompare(String(vb)) * mul;
    });
  }, [purchases, search, statusFilter, payFilter, sortBy, sortDir]);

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
        "Purchase #",
        "Date",
        "Supplier",
        "Company",
        "Subtotal",
        "Discount",
        "Tax",
        "Total",
        "Payment",
        "Status",
      ],
      ...visible.map((p) => [
        p.purchase_number || `#${p.id}`,
        p.created_at || "",
        p.supplier?.name || "",
        p.supplier?.company || "",
        num(p.subtotal),
        num(p.discount),
        num(p.tax),
        totalOf(p),
        p.payment_method || "",
        p.status || "",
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
    a.download = `purchase-report-${year}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const FILTERS = [
    { key: "all", label: tpr.filterAll },
    { key: "completed", label: tpr.filterCompleted },
    { key: "pending", label: tpr.filterPending },
    { key: "cancelled", label: tpr.filterCancelled },
  ];

  const renderTh = (key, label, alignClass = "") => {
    const active = sortBy === key;
    return (
      <th
        className={alignClass}
        aria-sort={
          active ? (sortDir === "asc" ? "ascending" : "descending") : "none"
        }
      >
        <button
          type="button"
          className={`pr-sort-btn${active ? " active" : ""}`}
          onClick={() => handleSort(key)}
        >
          <span>{label}</span>
          <SortIcon active={active} dir={sortDir} />
        </button>
      </th>
    );
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="pr">
        <div className="pr-top">
          <div>
            <h2>{tpr.heading}</h2>
            <p>{tpr.subHeading}</p>
          </div>
          <div className="pr-actions">
            <select
              className="pr-select"
              value={year}
              onChange={(e) =>
                setYear(
                  e.target.value === "all" ? "all" : Number(e.target.value),
                )
              }
              aria-label="Filter by year"
            >
              <option value="all">
                {lang === "km" ? "គ្រប់ឆ្នាំ" : "All Years"}
              </option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            <button
              className="pr-btn"
              onClick={exportCsv}
              disabled={visible.length === 0}
            >
              <Download size={16} /> {tpr.exportCsv}
            </button>
            <button
              className="pr-btn primary"
              onClick={fetchPurchases}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? "pr-spin" : ""} />{" "}
              {tpr.refresh}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="pr-err" role="alert">
            <span>{errorMsg}</span>
            <button onClick={fetchPurchases}>{tpr.tryAgain}</button>
          </div>
        )}

        <div className="pr-tiles">
          <Tile
            label={tpr.tileSpent}
            target={stats.spent}
            prefix="$"
            decimals={2}
            icon={DollarSign}
            tone="t-dark"
            hero
            delay={0}
          />
          <Tile
            label={tpr.tileCount}
            target={stats.counts.all}
            icon={ShoppingBag}
            tone="t-blue"
            delay={70}
          />
          <Tile
            label={tpr.tileAvg}
            target={stats.avg}
            prefix="$"
            decimals={2}
            icon={Gauge}
            tone="t-green"
            delay={140}
          />
          <Tile
            label={tpr.tileDiscount}
            target={stats.discount}
            prefix="$"
            decimals={2}
            icon={BadgePercent}
            tone="t-amber"
            delay={210}
          />
        </div>

        <section className="pr-panel">
          <div className="pr-tools">
            <div className="pr-left">
              <div className="pr-search">
                <Search size={16} />
                <input
                  value={search}
                  onChange={(e) => reset(setSearch)(e.target.value)}
                  placeholder={tpr.searchPlaceholder}
                  aria-label="Search purchases"
                />
                {search && (
                  <button
                    className="pr-x"
                    onClick={() => reset(setSearch)("")}
                    aria-label={tpr.clearSearch}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <div className="pr-seg" role="group" aria-label="Status">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    className={`pr-sb${statusFilter === f.key ? " on" : ""}`}
                    aria-pressed={statusFilter === f.key}
                    onClick={() => reset(setStatusFilter)(f.key)}
                  >
                    {f.label}{" "}
                    <span style={{ opacity: 0.6 }}>{stats.counts[f.key]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pr-right">
              {payments.length > 0 && (
                <select
                  className="pr-select"
                  value={payFilter}
                  onChange={(e) => reset(setPayFilter)(e.target.value)}
                  aria-label="Payment method"
                >
                  <option value="all">{tpr.allPayments}</option>
                  {payments.map((p) => (
                    <option key={p} value={p}>
                      {p.toUpperCase()}
                    </option>
                  ))}
                </select>
              )}
              <select
                className="pr-select"
                value={sortSelectValue}
                onChange={(e) => handleSortSelect(e.target.value)}
                aria-label="Sort purchases"
              >
                <option value="created_at:desc">{tpr.sortNewest}</option>
                <option value="created_at:asc">{tpr.sortOldest}</option>
                <option value="total:desc">{tpr.sortTotal}</option>
                <option value="total:asc">
                  {tpr.sortTotalLow || "Total: low to high"}
                </option>
                <option value="supplier:asc">
                  {tpr.sortSupplierAZ || "Supplier: A–Z"}
                </option>
                <option value="supplier:desc">
                  {tpr.sortSupplierZA || "Supplier: Z–A"}
                </option>
              </select>
            </div>
          </div>

          {loading ? (
            [0, 1, 2, 3, 4].map((i) => (
              <div className="pr-skel" key={i}>
                <i style={{ width: 36, height: 36, borderRadius: 10 }} />
                <i style={{ width: "28%" }} />
              </div>
            ))
          ) : rows.length === 0 ? (
            <div className="pr-empty">
              <b>
                {purchases.length === 0 ? tpr.emptyNoData : tpr.emptyNoResult}
              </b>
              {purchases.length > 0 && tpr.emptyHint}
            </div>
          ) : (
            <div className="pr-table-wrap">
              <table className="pr-table">
                <thead>
                  <tr>
                    {renderTh("invoice", tpr.colInvoice)}
                    {renderTh("created_at", tpr.colDate || "Date")}
                    {renderTh("supplier", tpr.colSupplier)}
                    {renderTh("subtotal", tpr.colSubtotal || "Subtotal", "r")}
                    {renderTh("discount", tpr.colDiscount || "Discount", "r")}
                    {renderTh("tax", tpr.colTax || "Tax", "r")}
                    {renderTh("total", tpr.colTotal, "r")}
                    {renderTh("payment", tpr.colPayment || "Payment", "c")}
                    {renderTh("status", tpr.colStatus, "c")}
                    <th className="r">{tpr.colActions || ""}</th>
                  </tr>
                </thead>
                <tbody
                  key={`${statusFilter}-${payFilter}-${sortBy}-${sortDir}-${current}`}
                >
                  {rows.map((p, i) => {
                    const supName = p.supplier?.name || tpr.noSupplier;
                    const [bg, fg] = toneFor(p.supplier?.company || supName);
                    const st = statusOf(p);
                    return (
                      <tr key={p.id ?? i} style={{ "--i": i }}>
                        <td>
                          <button
                            className="pr-num"
                            onClick={() =>
                              setInvoice({ purchase: p, auto: false })
                            }
                          >
                            {p.purchase_number || `#${p.id}`}
                          </button>
                        </td>
                        <td className="pr-date-cell">
                          {fmtDateTime(p.created_at) || "-"}
                        </td>
                        <td>
                          <div className="pr-who">
                            <span
                              className="pr-av"
                              style={{ background: bg, color: fg }}
                            >
                              {String(p.supplier?.company || supName)
                                .trim()
                                .charAt(0)
                                .toUpperCase()}
                            </span>
                            <div style={{ minWidth: 0 }}>
                              <b>{supName}</b>
                              {p.supplier?.company && (
                                <span className="pr-sub">
                                  {p.supplier.company}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="r pr-money">${money(p.subtotal)}</td>
                        <td className="r pr-money neg">
                          -${money(p.discount)}
                        </td>
                        <td className="r pr-money">${money(p.tax)}</td>
                        <td className="r pr-money total">
                          ${money(totalOf(p))}
                        </td>
                        <td className="c">
                          <span className="pr-pay">
                            {p.payment_method || "cash"}
                          </span>
                        </td>
                        <td className="c">
                          <span className={`pr-badge ${st}`}>
                            {st
                              ? st.charAt(0).toUpperCase() + st.slice(1)
                              : "-"}
                          </span>
                        </td>
                        <td className="r">
                          <div className="pr-acts">
                            <button
                              className="pr-ib v"
                              onClick={() =>
                                setInvoice({ purchase: p, auto: false })
                              }
                              aria-label="Preview invoice"
                              title={tpr.viewInvoiceTitle}
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              className="pr-ib p"
                              onClick={() =>
                                setInvoice({ purchase: p, auto: true })
                              }
                              aria-label="Print invoice"
                              title={tpr.printInvoiceTitle}
                            >
                              <Printer size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {!loading && visible.length > 0 && (
            <div className="pr-foot">
              <span>
                {tpr.showing} {start + 1}–
                {Math.min(start + PAGE_SIZE, visible.length)} {tpr.of}{" "}
                {visible.length}
              </span>
              <div className="pr-pager">
                <button
                  className="pr-pg"
                  onClick={() => setPage(current - 1)}
                  disabled={current === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>
                <span>
                  {current} / {pages}
                </span>
                <button
                  className="pr-pg"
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

      {invoice && (
        <PurchaseReportInvoiceModal
          purchase={invoice.purchase}
          autoPrint={invoice.auto}
          onAfterPrint={() =>
            setInvoice((prev) => (prev ? { ...prev, auto: false } : null))
          }
          onClose={() => setInvoice(null)}
        />
      )}
    </Layout>
  );
}
