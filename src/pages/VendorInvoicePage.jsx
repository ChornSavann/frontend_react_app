// src/pages/VendorInvoicePage.jsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  FileText,
  Plus,
  Search,
  RefreshCw,
  Download,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  DollarSign,
  Eye,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import Layout from "../components/Layout";
import VendorInvoiceDocumentModal from "../components/VendorInvoiceDocumentModal";
import {
  getVendorInvoices,
  createVendorInvoice,
  updateVendorInvoice,
  deleteVendorInvoice,
} from "../services/vendorInvoiceService";
import api from "../services/api";
import ToastrContainer, { toastr, sweetConfirm } from "../components/Toastr";
import { useTranslation } from "../utils/translations";

const PAGE_SIZE = 10;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

:is([data-theme="dark"], .dark) html,
:is([data-theme="dark"], .dark) body,
:is([data-theme="dark"], .dark) main {
  background-color: #091211;
}

.vi { --ink:#0f3733; --text:#26514b; --muted:#5b7873; --teal:#1f8a7d; --teal-d:#176f65; --mint:#e4f3ee; --line:#e1ece8;
  --surface:#ffffff; --surface-2:#f6faf8; --head-bg:#f3f9f7; --pager-bg:#fcfefd; --row-hover:#f6fbf9; --chip-bg:#eef5f2;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif; color: var(--ink); text-align: left; line-height: 1.6; color-scheme: light;
  padding: 28px 32px 44px; font-size: 14px; min-height: calc(100vh - 64px); }

:is([data-theme="dark"], .dark, [data-theme="dark"] .vi, .dark .vi) {
  --ink:#e6f4f1; --text:#c4ded8; --muted:#8aa9a3; --teal:#2dd4bf; --teal-d:#5eead4; --mint:rgba(45,212,191,.14); --line:#1f3835;
  --surface:#0f1d1c; --surface-2:#142625; --head-bg:#132423; --pager-bg:#0d1918; --row-hover:#162928; --chip-bg:#132423;
  color-scheme: dark;
}

.vi *, .vi *::before, .vi *::after { box-sizing: border-box; }
.vi h2, .vi h3 { margin: 0; font-family: inherit; }

/* ---------- header ---------- */
.vi-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 24px; animation: vi-up .6s cubic-bezier(.2,.8,.2,1) both; }
.vi-brand { display: flex; align-items: center; gap: 14px; }
.vi-brand-ico { width: 52px; height: 52px; border-radius: 17px; flex-shrink: 0; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65); box-shadow: 0 14px 24px -12px rgba(23,111,101,.65), inset 0 1px 0 rgba(255,255,255,.35); }
.vi .vi-title { font-size: 23px; line-height: 1.5; font-weight: 700; letter-spacing: 0; color: var(--ink); }
.vi .vi-title small { font-weight: 600; font-size: 14px; color: var(--muted); margin-left: 8px; }
.vi .vi-sub { margin: 2px 0 0; color: var(--muted); font-size: 13.5px; line-height: 1.7; max-width: 640px; }
.vi-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

.vi-btn { all: unset; box-sizing: border-box; cursor: pointer; position: relative; overflow: hidden; height: 44px; padding: 0 18px; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  border-radius: 13px; font-family: inherit; font-size: 14px; font-weight: 700; color: var(--text); background: var(--surface); box-shadow: inset 0 0 0 1.5px var(--line);
  transition: transform .15s, box-shadow .25s, background .2s, color .2s; }
.vi-btn:hover:not(:disabled) { background: var(--mint); box-shadow: inset 0 0 0 1.5px var(--teal); color: var(--teal-d); }
.vi-btn.primary { color: #fff; background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 10px 20px -8px rgba(23,111,101,.55); }
.vi-btn.primary::after { content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; transform: skewX(-20deg);
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.28), transparent); transition: left .7s ease; }
.vi-btn.primary:hover:not(:disabled)::after { left: 130%; }
.vi-btn.primary:hover:not(:disabled) { color: #fff; background: linear-gradient(135deg, #25998b, #176f65); transform: translateY(-1px); box-shadow: 0 14px 26px -10px rgba(23,111,101,.6); }
.vi-btn:active:not(:disabled) { transform: scale(.98); }
.vi-btn:disabled { opacity: .6; cursor: not-allowed; }
.vi button:focus-visible, .vi input:focus-visible, .vi select:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.vi-spin { animation: vi-rot .8s linear infinite; }

.vi-err { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; padding: 13px 16px; border-radius: 14px;
  background: #fff4f2; color: #b42318; border: 1px solid #fcd5cf; font-size: 14px; }
.vi-err button { all: unset; cursor: pointer; font-weight: 700; padding: 5px 12px; border-radius: 9px; background: var(--surface); box-shadow: inset 0 0 0 1px #fcd5cf; }
.vi-err button:hover { background: #fde8e6; }

/* ---------- tiles ---------- */
.vi-tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 20px; }
.vi-tile { display: flex; align-items: center; gap: 14px; padding: 18px 20px; background: var(--surface); border: 1px solid var(--line); border-radius: 18px;
  box-shadow: 0 12px 26px -20px rgba(14,90,81,.55); transition: transform .22s, box-shadow .22s; animation: vi-up .6s cubic-bezier(.2,.8,.2,1) var(--d, 0ms) backwards; }
.vi-tile:hover { transform: translateY(-2px); box-shadow: 0 16px 30px -18px rgba(14,90,81,.6); }
.vi-chip-i { width: 48px; height: 48px; border-radius: 15px; display: grid; place-items: center; flex-shrink: 0; }
.t-dark { background: rgba(255,255,255,.18); color: #fff; } .t-amber { background: #fdf1d6; color: #9a6a0a; }
.t-green { background: #e8f5d6; color: #4d7c0f; } .t-red { background: #fdeceb; color: #b9382d; }
:is([data-theme="dark"], .dark) .t-amber { background: rgba(251,191,36,.16); color: #fcd34d; }
:is([data-theme="dark"], .dark) .t-green { background: rgba(163,230,53,.15); color: #bef264; }
:is([data-theme="dark"], .dark) .t-red { background: rgba(248,113,113,.16); color: #fca5a5; }
.vi-tile span { display: block; font-size: 13px; font-weight: 500; color: var(--muted); line-height: 1.5; }
.vi-tile b { display: block; font-size: 24px; font-weight: 800; margin-top: 1px; font-variant-numeric: tabular-nums; line-height: 1.3; }
.vi-tile em { display: block; font-style: normal; font-size: 12px; color: var(--muted); }
.vi-tile.hero { border-color: transparent; color: #fff; box-shadow: 0 18px 32px -18px rgba(11,70,63,.7);
  background: radial-gradient(240px 120px at 100% 0%, rgba(255,255,255,.2), transparent 65%), linear-gradient(150deg, #19917f 0%, #0e5a51 60%, #0b463f 100%); }
.vi-tile.hero span, .vi-tile.hero em { color: rgba(255,255,255,.8); }

/* ---------- panel ---------- */
.vi-panel { background: var(--surface); border: 1px solid var(--line); border-radius: 20px; overflow: hidden; box-shadow: 0 16px 34px -26px rgba(14,90,81,.6); animation: vi-up .6s cubic-bezier(.2,.8,.2,1) 200ms backwards; }
.vi-tools { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; padding: 16px 20px; border-bottom: 1px solid var(--line); }
.vi-search { position: relative; display: flex; align-items: center; width: 340px; max-width: 100%; }
.vi-search > svg { position: absolute; left: 14px; color: var(--muted); pointer-events: none; transition: color .2s; }
.vi-search:focus-within > svg { color: var(--teal); }
.vi-search input { width: 100%; height: 44px; padding: 0 40px 0 42px; font: inherit; font-size: 14px; color: var(--ink); background: var(--surface-2); border: 1.5px solid var(--line); border-radius: 13px; outline: none;
  transition: border-color .2s, box-shadow .2s, background .2s; }
.vi-search input::placeholder { color: var(--muted); }
.vi-search input:hover { border-color: var(--teal); }
.vi-search input:focus { background: var(--surface); border-color: var(--teal); box-shadow: 0 0 0 4px rgba(31,138,125,.13); }
.vi-x { all: unset; cursor: pointer; position: absolute; right: 8px; width: 28px; height: 28px; display: grid; place-items: center; border-radius: 8px; color: var(--muted); transition: background .2s, color .2s; }
.vi-x:hover { background: var(--mint); color: var(--teal-d); }

.vi-chips { display: flex; gap: 2px; padding: 4px; background: var(--chip-bg); border-radius: 14px; flex-wrap: wrap; }
.vi-chip { all: unset; box-sizing: border-box; cursor: pointer; height: 36px; display: inline-flex; align-items: center; gap: 8px; padding: 0 12px 0 14px; border-radius: 10px; font-family: inherit; font-size: 13.5px; font-weight: 600; color: var(--muted); white-space: nowrap; transition: background .2s, color .2s, box-shadow .2s; }
.vi-chip:hover { color: var(--ink); }
.vi-chip.on { background: var(--surface); color: var(--teal-d); box-shadow: 0 4px 10px -6px rgba(14,90,81,.5), 0 0 0 1px var(--line); }
.vi-chip em { font-style: normal; font-size: 12px; font-weight: 700; padding: 0 8px; border-radius: 99px; background: var(--mint); color: var(--teal-d); font-variant-numeric: tabular-nums; }

.vi-tablewrap { overflow-x: auto; }
.vi-gridwrap { min-width: 960px; }
.vi-head, .vi-row { display: grid; grid-template-columns: 150px minmax(0, 1.4fr) 130px 190px 150px 118px; gap: 14px; align-items: center; padding: 0 20px; }
.vi-head { height: 42px; font-size: 12.5px; font-weight: 700; letter-spacing: .3px; color: var(--muted); background: var(--head-bg); border-bottom: 1px solid var(--line); }
.vi-row { min-height: 60px; border-bottom: 1px solid var(--line); transition: background .15s; animation: vi-slide .4s cubic-bezier(.2,.8,.2,1) calc(var(--i) * 28ms) backwards; }
.vi-row:last-child { border-bottom: 0; }
.vi-row:hover { background: var(--row-hover); }
.vi-no { all: unset; cursor: pointer; display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: middle; padding: 2px 11px; border-radius: 99px;
  background: var(--mint); color: var(--teal-d); font-weight: 700; font-size: 12.5px; transition: background .2s; }
.vi-no:hover { opacity: .88; }
.vi-sup { display: flex; align-items: center; gap: 11px; min-width: 0; font-weight: 700; }
.vi-sup span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vi-av { width: 36px; height: 36px; border-radius: 12px; flex-shrink: 0; display: grid; place-items: center; font-size: 14px; font-weight: 800; color: #fff; background: linear-gradient(145deg, #3bb5a4, #1a7d70); }
.vi-amt { font-weight: 800; color: var(--teal-d); font-variant-numeric: tabular-nums; text-align: right; }
.vi-due { line-height: 1.4; font-size: 13.5px; }
.vi-due small { display: block; font-size: 12px; color: var(--muted); }
.vi-due.late small { color: #e05246; font-weight: 700; }
.vi-badge { display: inline-flex; align-items: center; gap: 6px; padding: 2px 11px; border-radius: 99px; font-size: 12.5px; font-weight: 700; width: fit-content; background: var(--surface-2); color: var(--muted); white-space: nowrap; }
.vi-badge.paid { background: #e8f5d6; color: #4d7c0f; } .vi-badge.pending { background: #fdf1d6; color: #9a6a0a; } .vi-badge.cancelled { background: #fdeceb; color: #b9382d; }
:is([data-theme="dark"], .dark) .vi-badge.paid { background: rgba(163,230,53,.16); color: #bef264; }
:is([data-theme="dark"], .dark) .vi-badge.pending { background: rgba(251,191,36,.16); color: #fcd34d; }
:is([data-theme="dark"], .dark) .vi-badge.cancelled { background: rgba(248,113,113,.16); color: #fca5a5; }
.vi-acts { display: flex; justify-content: flex-end; gap: 2px; }
.vi-ib { all: unset; cursor: pointer; width: 34px; height: 34px; display: grid; place-items: center; border-radius: 11px; color: var(--muted); transition: background .18s, color .18s, transform .15s; }
.vi-ib:hover { background: var(--mint); color: var(--teal-d); transform: translateY(-1px); }
.vi-ib.d:hover { background: #fde8e6; color: #b42318; }

.vi-empty { padding: 60px 20px 64px; text-align: center; color: var(--muted); }
.vi-emptyico { width: 72px; height: 72px; margin: 0 auto 16px; border-radius: 24px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); animation: vi-float 4s ease-in-out infinite alternate; }
@keyframes vi-float { from { transform: translateY(0); } to { transform: translateY(-6px); } }
.vi-empty b { display: block; color: var(--ink); font-size: 17px; margin-bottom: 4px; }
.vi-empty .vi-btn { margin-top: 18px; }
.vi-skel { height: 60px; margin: 0 20px; border-bottom: 1px solid var(--line); display: flex; align-items: center; gap: 24px; }
.vi-skel i { display: block; height: 14px; border-radius: 8px; background: linear-gradient(90deg, var(--surface-2) 25%, var(--head-bg) 37%, var(--surface-2) 63%); background-size: 400% 100%; animation: vi-shine 1.4s ease infinite; }

.vi-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 12px 20px; border-top: 1px solid var(--line); background: var(--pager-bg); color: var(--muted); font-size: 13px; font-variant-numeric: tabular-nums; }
.vi-foot b { color: var(--ink); font-weight: 700; }
.vi-pager { display: flex; align-items: center; gap: 12px; }
.vi-pg { all: unset; box-sizing: border-box; cursor: pointer; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 11px; background: var(--surface); color: var(--text);
  box-shadow: inset 0 0 0 1.5px var(--line); transition: background .2s, color .2s, box-shadow .2s, transform .15s; }
.vi-pg:hover:not(:disabled) { background: var(--mint); color: var(--teal-d); box-shadow: inset 0 0 0 1.5px var(--teal); transform: translateY(-1px); }
.vi-pg:disabled { opacity: .4; cursor: not-allowed; }
.vi-pager span { min-width: 52px; text-align: center; font-size: 14px; font-weight: 700; color: var(--ink); }

/* ---------- form modal ---------- */
.vi-ovl { position: fixed; inset: 0; z-index: 2100; display: flex; align-items: center; justify-content: center; padding: 20px; overflow-y: auto;
  background: rgba(15,55,51,.45); backdrop-filter: blur(4px); animation: vi-fade .2s ease both; }
@keyframes vi-fade { from { opacity: 0; } to { opacity: 1; } }
.vi-modal { position: relative; width: 100%; max-width: 520px; background: var(--surface); border: 1px solid var(--line); border-radius: 24px; overflow: hidden; color: var(--ink);
  box-shadow: 0 30px 70px -20px rgba(15,55,51,.5); animation: vi-pop .32s cubic-bezier(.2,1.2,.4,1) both; }
@keyframes vi-pop { from { opacity: 0; transform: translateY(14px) scale(.96); } to { opacity: 1; transform: none; } }
.vi-mhead { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 20px 24px 6px; }
.vi-mhead h3 { font-size: 18px; font-weight: 700; color: var(--ink); }
.vi-close { all: unset; cursor: pointer; width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; background: var(--chip-bg); color: var(--muted); transition: background .2s, color .2s, transform .2s; }
.vi-close:hover { background: #fde8e6; color: #b42318; transform: rotate(90deg); }
.vi-mbody { display: grid; gap: 16px; padding: 14px 24px 8px; max-height: 70vh; overflow-y: auto; }
.vi-fg label { display: block; margin-bottom: 5px; font-size: 13px; font-weight: 600; color: var(--muted); }
.vi-fg label i { color: #e05246; font-style: normal; }
.vi-input { width: 100%; height: 46px; padding: 0 14px; font: inherit; font-size: 14px; color: var(--ink); background-color: var(--surface-2); border: 1.5px solid var(--line); border-radius: 13px; outline: none;
  transition: border-color .2s, box-shadow .2s, background-color .2s; }
.vi-input:hover { border-color: var(--teal); }
.vi-input:focus { background-color: var(--surface); border-color: var(--teal); box-shadow: 0 0 0 4px rgba(31,138,125,.13); }
.vi-input::placeholder { color: var(--muted); }
select.vi-input { appearance: none; -webkit-appearance: none; padding-right: 38px; cursor: pointer; }
.vi-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.vi-ferr { padding: 10px 12px; border-radius: 12px; background: #fff4f2; color: #b42318; border: 1px solid #fcd5cf; font-size: 13px; }
.vi-mfoot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 24px 22px; }

@keyframes vi-up { from { opacity: 0; transform: translateY(14px); } }
@keyframes vi-slide { from { opacity: 0; transform: translateY(6px); } }
@keyframes vi-shine { from { background-position: 100% 0; } to { background-position: 0 0; } }
@keyframes vi-rot { to { transform: rotate(360deg); } }

@media (max-width: 1100px) { .vi-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 720px) {
  .vi { padding: 20px 16px 36px; } .vi-tiles { grid-template-columns: 1fr; } .vi .vi-title small { display: block; margin: 0; } .vi-search { width: 100%; }
  .vi-row2 { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .vi *, .vi *::before, .vi *::after { animation-duration: .01ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
`;

const STATUS_ICON = { pending: Clock, paid: CheckCircle2, cancelled: XCircle };

const pad = (n) => String(n).padStart(2, "0");
const toLocalISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const money = (n) =>
  `$${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dueOf = (inv) => String(inv?.due_date || "").slice(0, 10);
const fmtDay = (iso) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso || "N/A"
    : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};
const daysLate = (iso, todayISO) =>
  Math.max(0, Math.round((new Date(`${todayISO}T00:00:00`) - new Date(`${iso}T00:00:00`)) / 86400000));
const normStatus = (s) => {
  const v = String(s || "pending").toLowerCase();
  return v === "canceled" ? "cancelled" : v;
};
const csvCell = (x) => {
  let v = String(x ?? "");
  if (/^[=+\-@\t\r]/.test(v) && Number.isNaN(Number(v))) v = `'${v}`;
  return `"${v.replace(/"/g, '""')}"`;
};

function useCountUp(target, decimals = 0, duration = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
  return v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function Tile({ label, target, sub, icon: Icon, tone, hero, delay, color }) {
  const shown = useCountUp(target, 2);
  return (
    <div className={`vi-tile${hero ? " hero" : ""}`} style={{ "--d": `${delay}ms` }}>
      <div className={`vi-chip-i ${tone}`}>
        <Icon size={23} strokeWidth={1.9} />
      </div>
      <div>
        <span>{label}</span>
        <b style={!hero && color ? { color } : undefined}>${shown}</b>
        {sub && <em>{sub}</em>}
      </div>
    </div>
  );
}

const EMPTY_FORM = { invoice_number: "", supplier_id: "", amount: "", due_date: "", status: "pending" };

export default function VendorInvoicePage() {
  const { lang, t } = useTranslation();
  const tvi = t.vendorInvoices;

  const [invoices, setInvoices] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState(EMPTY_FORM);
  const reqId = useRef(0);

  const STATUS_LABELS = {
    pending: tvi.statusPending,
    paid: tvi.statusPaid,
    cancelled: tvi.statusCancelled,
  };

  const FILTERS = [
    { key: "all", label: tvi.filterAll },
    { key: "pending", label: tvi.filterPending },
    { key: "paid", label: tvi.filterPaid },
    { key: "cancelled", label: tvi.filterCancelled },
  ];

  useEffect(() => {
    fetchInvoices();
    fetchSuppliers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchInvoices = async () => {
    const id = ++reqId.current;
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await getVendorInvoices();
      if (id !== reqId.current) return;
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setInvoices(list);
    } catch (err) {
      if (id !== reqId.current) return;
      console.error("Error fetching vendor invoices:", err);
      const msg = err?.message || tvi.fetchError;
      setErrorMsg(msg);
      toastr.error(tvi.toastErrorTitle, msg);
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await api.get("/suppliers");
      const list = res?.data?.data || res?.data || res || [];
      setSuppliers(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Error fetching suppliers:", err);
    }
  };

  const handleOpenCreate = () => {
    setIsEditing(false);
    setSelectedId(null);
    setFormError("");
    setFormData(EMPTY_FORM);
    setShowModal(true);
  };

  const handleOpenEdit = (inv) => {
    setViewItem(null);
    setIsEditing(true);
    setSelectedId(inv.id);
    setFormError("");
    setFormData({
      invoice_number: inv.invoice_number || "",
      supplier_id: inv.supplier_id || "",
      amount: inv.amount ?? "",
      due_date: dueOf(inv),
      status: normStatus(inv.status),
    });
    setShowModal(true);
  };

  const closeForm = () => {
    if (!submitting) setShowModal(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setFormError("");
      const payload = { ...formData, amount: Number(formData.amount) };
      if (isEditing) {
        await updateVendorInvoice(selectedId, payload);
        toastr.success(tvi.toastUpdateSuccessTitle, tvi.toastUpdateSuccessMsg);
      } else {
        await createVendorInvoice(payload);
        toastr.success(tvi.toastCreateSuccessTitle, tvi.toastCreateSuccessMsg);
      }
      setShowModal(false);
      fetchInvoices();
    } catch (err) {
      console.error("Error saving vendor invoice:", err);
      const msg = err?.response?.data?.message || err?.message || tvi.saveError;
      setFormError(msg);
      toastr.error(tvi.toastErrorTitle, msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (inv) => {
    const label = inv.invoice_number || inv.id;
    const confirmed = await sweetConfirm({
      title: tvi.confirmDeleteTitle,
      text: tvi.confirmDeleteText(label),
      confirmText: tvi.confirmDeleteBtn,
      cancelText: tvi.cancelBtn,
      type: "danger",
    });

    if (confirmed) {
      try {
        await deleteVendorInvoice(inv.id);
        setInvoices((prev) => prev.filter((item) => item.id !== inv.id));
        toastr.success(tvi.toastDeleteSuccessTitle, tvi.toastDeleteSuccessMsg(label));
      } catch (err) {
        toastr.error(tvi.toastErrorTitle, err?.response?.data?.message || err?.message || tvi.deleteError);
      }
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && showModal && !submitting) setShowModal(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showModal, submitting]);

  const todayISO = toLocalISO(new Date());
  const isOverdue = (inv) => normStatus(inv.status) === "pending" && dueOf(inv) && dueOf(inv) < todayISO;

  const stats = useMemo(() => {
    const sumOf = (list) => list.reduce((s, i) => s + (Number(i.amount) || 0), 0);
    const pending = invoices.filter((i) => normStatus(i.status) === "pending");
    const paid = invoices.filter((i) => normStatus(i.status) === "paid");
    const cancelled = invoices.filter((i) => normStatus(i.status) === "cancelled");
    const overdue = pending.filter((i) => dueOf(i) && dueOf(i) < todayISO);
    return {
      total: sumOf(invoices.filter((i) => normStatus(i.status) !== "cancelled")),
      count: invoices.length,
      pending: { amount: sumOf(pending), n: pending.length },
      paid: { amount: sumOf(paid), n: paid.length },
      overdue: { amount: sumOf(overdue), n: overdue.length },
      counts: { all: invoices.length, pending: pending.length, paid: paid.length, cancelled: cancelled.length },
    };
  }, [invoices, todayISO]);

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter(
      (inv) =>
        (statusFilter === "all" || normStatus(inv.status) === statusFilter) &&
        (!q ||
          String(inv.supplier?.name || "").toLowerCase().includes(q) ||
          String(inv.invoice_number || "").toLowerCase().includes(q)),
    );
  }, [invoices, search, statusFilter]);

  const pages = Math.max(1, Math.ceil(filteredInvoices.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = filteredInvoices.slice(start, start + PAGE_SIZE);

  const changeFilter = (k) => {
    setStatusFilter(k);
    setPage(1);
  };
  const changeSearch = (v) => {
    setSearch(v);
    setPage(1);
  };

  const exportCsv = () => {
    const lines = [
      ["Invoice", "Supplier", "Amount", "Due date", "Status"],
      ...filteredInvoices.map((i) => [
        i.invoice_number || i.id,
        i.supplier?.name || "",
        Number(i.amount) || 0,
        dueOf(i),
        normStatus(i.status),
      ]),
    ];
    const csv = "\uFEFF" + lines.map((r) => r.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "vendor-invoices.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasFilter = search.trim() !== "" || statusFilter !== "all";
  const setField = (k) => (e) => setFormData((f) => ({ ...f, [k]: e.target.value }));

  const statCards = [
    { label: tvi.tileTotal, target: stats.total, sub: `${stats.count} ${tvi.invoiceSuffix}`, icon: DollarSign, tone: "t-dark", hero: true },
    { label: tvi.tilePending, target: stats.pending.amount, sub: `${stats.pending.n} ${tvi.invoiceSuffix}`, icon: Clock, tone: "t-amber", color: "#9a6a0a" },
    { label: tvi.tilePaid, target: stats.paid.amount, sub: `${stats.paid.n} ${tvi.invoiceSuffix}`, icon: CheckCircle2, tone: "t-green", color: "#4d7c0f" },
    { label: tvi.tileOverdue, target: stats.overdue.amount, sub: `${stats.overdue.n} ${tvi.invoiceSuffix}`, icon: AlertTriangle, tone: "t-red", color: "#b9382d" },
  ];

  const v = viewItem;
  const vStatus = v ? normStatus(v.status) : "pending";
  const vLate = v && isOverdue(v) ? daysLate(dueOf(v), todayISO) : 0;

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="vi">
        {/* Top Header */}
        <div className="vi-top">
          <div className="vi-brand">
            <div className="vi-brand-ico">
              <FileText size={26} strokeWidth={1.9} />
            </div>
            <div>
              <h2 className="vi-title">
                {tvi.heading}
                {lang === "km" && <small>Vendor Invoices</small>}
              </h2>
              <p className="vi-sub">{tvi.subHeading}</p>
            </div>
          </div>

          <div className="vi-actions">
            <button className="vi-btn" onClick={fetchInvoices} disabled={loading}>
              <RefreshCw size={16} className={loading ? "vi-spin" : ""} /> {tvi.refresh}
            </button>
            <button className="vi-btn" onClick={exportCsv} disabled={filteredInvoices.length === 0}>
              <Download size={16} /> {tvi.exportCsv}
            </button>
            <button className="vi-btn primary" onClick={handleOpenCreate}>
              <Plus size={17} strokeWidth={2.4} /> {tvi.addNew}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="vi-err" role="alert">
            <span>{errorMsg}</span>
            <button onClick={fetchInvoices}>{tvi.tryAgain}</button>
          </div>
        )}

        {/* Stat tiles */}
        <div className="vi-tiles">
          {statCards.map((c, i) => (
            <Tile key={c.label} {...c} delay={i * 70} />
          ))}
        </div>

        {/* Table card */}
        <section className="vi-panel">
          <div className="vi-tools">
            <div className="vi-search">
              <Search size={17} />
              <input
                type="text"
                placeholder={tvi.searchPlaceholder}
                value={search}
                onChange={(e) => changeSearch(e.target.value)}
                aria-label={tvi.searchPlaceholder}
              />
              {search && (
                <button className="vi-x" onClick={() => changeSearch("")} aria-label={tvi.clearSearch}>
                  <X size={16} />
                </button>
              )}
            </div>
            <div className="vi-chips" role="group" aria-label="Filter by status">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  aria-pressed={statusFilter === f.key}
                  className={`vi-chip${statusFilter === f.key ? " on" : ""}`}
                  onClick={() => changeFilter(f.key)}
                >
                  {f.label}
                  <em>{stats.counts[f.key]}</em>
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div aria-busy="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <div className="vi-skel" key={i}>
                  <i style={{ width: 120 }} />
                  <i style={{ width: "22%" }} />
                  <i style={{ width: "10%", marginLeft: "auto" }} />
                </div>
              ))}
            </div>
          ) : rows.length === 0 ? (
            <div className="vi-empty">
              <div className="vi-emptyico">
                <FileText size={32} strokeWidth={1.7} />
              </div>
              <b>{invoices.length === 0 ? tvi.emptyNoData : tvi.emptyNoResult}</b>
              {invoices.length === 0 ? tvi.emptySubNoData : tvi.emptySubNoResult}
              <div>
                {invoices.length === 0 ? (
                  <button className="vi-btn primary" onClick={handleOpenCreate}>
                    <Plus size={17} strokeWidth={2.4} /> {tvi.addNew}
                  </button>
                ) : (
                  hasFilter && (
                    <button
                      className="vi-btn"
                      onClick={() => {
                        setSearch("");
                        setStatusFilter("all");
                        setPage(1);
                      }}
                    >
                      <X size={16} /> {tvi.clearFilters}
                    </button>
                  )
                )}
              </div>
            </div>
          ) : (
            <div className="vi-tablewrap">
              <div className="vi-gridwrap">
                <div className="vi-head">
                  <span>{tvi.colInvoiceNo}</span>
                  <span>{tvi.colSupplier}</span>
                  <span style={{ textAlign: "right" }}>{tvi.colAmount}</span>
                  <span>{tvi.colDueDate}</span>
                  <span>{tvi.colStatus}</span>
                  <span style={{ textAlign: "right" }}>{tvi.colActions}</span>
                </div>
                <div key={`${statusFilter}-${current}`}>
                  {rows.map((inv, idx) => {
                    const st = normStatus(inv.status);
                    const StIcon = STATUS_ICON[st];
                    const late = isOverdue(inv);
                    const label = inv.invoice_number || inv.id;
                    const supName = inv.supplier?.name || "N/A";
                    return (
                      <div className="vi-row" style={{ "--i": idx }} key={inv.id ?? idx}>
                        <span>
                          <button className="vi-no" onClick={() => setViewItem(inv)} title={`#${label}`}>
                            #{label}
                          </button>
                        </span>
                        <div className="vi-sup">
                          <span className="vi-av">{supName.trim().charAt(0).toUpperCase()}</span>
                          <span title={supName}>{supName}</span>
                        </div>
                        <span className="vi-amt">{money(inv.amount)}</span>
                        <div className={`vi-due${late ? " late" : ""}`}>
                          {dueOf(inv) ? fmtDay(dueOf(inv)) : "N/A"}
                          {late && <small>{tvi.overdueDays(daysLate(dueOf(inv), todayISO))}</small>}
                        </div>
                        <span className={`vi-badge ${st}`}>
                          {StIcon && <StIcon size={13} />}
                          {STATUS_LABELS[st] || st}
                        </span>
                        <div className="vi-acts">
                          <button className="vi-ib" title={tvi.viewTitle} aria-label={`${tvi.viewTitle} ${label}`} onClick={() => setViewItem(inv)}>
                            <Eye size={17} />
                          </button>
                          <button className="vi-ib" title={tvi.editTitle} aria-label={`${tvi.editTitle} ${label}`} onClick={() => handleOpenEdit(inv)}>
                            <Pencil size={17} />
                          </button>
                          <button
                            className="vi-ib d"
                            title={tvi.deleteTitle}
                            aria-label={`${tvi.deleteTitle} ${label}`}
                            onClick={() => handleDelete(inv)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {!loading && filteredInvoices.length > 0 && (
            <div className="vi-foot">
              <span>
                {tvi.showing}{" "}
                <b>
                  {start + 1}–{Math.min(start + PAGE_SIZE, filteredInvoices.length)}
                </b>{" "}
                {tvi.of} <b>{filteredInvoices.length}</b>
              </span>
              <div className="vi-pager">
                <button className="vi-pg" onClick={() => setPage(current - 1)} disabled={current === 1} aria-label="Previous page">
                  <ChevronLeft size={18} />
                </button>
                <span aria-live="polite">
                  {current} / {pages}
                </span>
                <button className="vi-pg" onClick={() => setPage(current + 1)} disabled={current === pages} aria-label="Next page">
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Modal Create / Edit */}
        {showModal && (
          <div className="vi-ovl" onClick={closeForm}>
            <div className="vi-modal" role="dialog" aria-modal="true" aria-labelledby="vi-form-title" onClick={(e) => e.stopPropagation()}>
              <div className="vi-mhead">
                <h3 id="vi-form-title">{isEditing ? tvi.modalEditTitle : tvi.modalCreateTitle}</h3>
                <button className="vi-close" onClick={closeForm} aria-label={tvi.closeBtn}>
                  <X size={17} />
                </button>
              </div>
              <form onSubmit={handleSave}>
                <div className="vi-mbody">
                  <div className="vi-fg">
                    <label htmlFor="vi-f-no">
                      {tvi.labelInvoiceNo} <i>*</i>
                    </label>
                    <input
                      id="vi-f-no"
                      className="vi-input"
                      type="text"
                      required
                      placeholder={tvi.placeholderInvoiceNo}
                      value={formData.invoice_number}
                      onChange={setField("invoice_number")}
                    />
                  </div>
                  <div className="vi-fg">
                    <label htmlFor="vi-f-sup">
                      {tvi.labelSupplier} <i>*</i>
                    </label>
                    <select id="vi-f-sup" className="vi-input" required value={formData.supplier_id} onChange={setField("supplier_id")}>
                      <option value="">{tvi.selectSupplier}</option>
                      {suppliers.map((sup) => (
                        <option key={sup.id} value={sup.id}>
                          {sup.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="vi-row2">
                    <div className="vi-fg">
                      <label htmlFor="vi-f-amt">
                        {tvi.labelAmount} <i>*</i>
                      </label>
                      <input
                        id="vi-f-amt"
                        className="vi-input"
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        placeholder="0.00"
                        value={formData.amount}
                        onChange={setField("amount")}
                      />
                    </div>
                    <div className="vi-fg">
                      <label htmlFor="vi-f-due">
                        {tvi.labelDueDate} <i>*</i>
                      </label>
                      <input id="vi-f-due" className="vi-input" type="date" required value={formData.due_date} onChange={setField("due_date")} />
                    </div>
                  </div>
                  <div className="vi-fg">
                    <label htmlFor="vi-f-st">{tvi.labelStatus}</label>
                    <select id="vi-f-st" className="vi-input" value={formData.status} onChange={setField("status")}>
                      <option value="pending">{tvi.optionPending}</option>
                      <option value="paid">{tvi.optionPaid}</option>
                      <option value="cancelled">{tvi.optionCancelled}</option>
                    </select>
                  </div>
                  {formError && (
                    <div className="vi-ferr" role="alert">
                      {formError}
                    </div>
                  )}
                </div>
                <div className="vi-mfoot">
                  <button type="button" className="vi-btn" onClick={closeForm} disabled={submitting}>
                    {tvi.cancelBtn}
                  </button>
                  <button type="submit" className="vi-btn primary" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 size={16} className="vi-spin" /> {tvi.savingBtn}
                      </>
                    ) : (
                      tvi.saveBtn
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ឯកសារវិក្កយបត្រ (មើល / បោះពុម្ព) */}
        <VendorInvoiceDocumentModal
          invoice={v}
          statusLabel={STATUS_LABELS[vStatus] || vStatus}
          lateDays={vLate}
          lateText={vLate > 0 ? tvi.overdueDays(vLate) : ""}
          onEdit={handleOpenEdit}
          onClose={() => setViewItem(null)}
        />
      </div>
    </Layout>
  );
}