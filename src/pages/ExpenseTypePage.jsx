// src/pages/ExpenseTypePage.jsx
import React, { useEffect, useState, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  FolderKanban,
  CheckCircle2,
  XCircle,
  CalendarPlus,
  Search,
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
  ArrowLeft,
  LayoutGrid,
  List,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Calendar,
} from "lucide-react";
import {
  listExpenseTypes,
  deleteExpenseType,
} from "../services/expenseService";
import Layout from "../components/Layout";
import CreateExpenseTypeModal from "./expenses/CreateExpenseTypeModal";
import EditExpenseTypeModal from "./expenses/EditExpenseTypeModal";
import ViewExpenseTypeModal from "./expenses/ViewExpenseTypeModal";
import ConfirmDeleteModal from "./brands/ConfirmDeleteModal";
import ToastrContainer, { toastr } from "../components/Toastr";
import { useTranslation } from "../utils/translations";

const PAGE_SIZE = 10;

const css = `
.et {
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

html.dark .et, body.dark .et, [data-theme="dark"] .et, .dark .et {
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

.et *, .et *::before, .et *::after { box-sizing: border-box; }
.et h2 { margin: 0; color: var(--ink); font-family: inherit; }

/* ---------- header ---------- */
.et-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.et-top h2 { font-size: 20px; font-weight: 800; letter-spacing: -0.4px; line-height: 1.3; }
.et-top h2 small { font-size: 13px; font-weight: 600; color: var(--muted); margin-left: 8px; }
.et-top p { margin: 2px 0 0; color: var(--muted); font-size: 12.5px; }
.et-actions { display: flex; gap: 8px; flex-wrap: wrap; }

.et-btn {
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
.et-btn:not(.primary):hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 14px rgba(12,37,38,.08);
  border-color: var(--line-hover);
  background: var(--surface-2);
}
.et-btn.primary {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15,118,110,.25);
}
.et-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15,118,110,.34);
}
.et-btn.icon { width: 36px; padding: 0; justify-content: center; }
.et-btn:active { transform: scale(.98); }
.et-btn:disabled { opacity: .55; cursor: not-allowed; }
.et button:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.et-spin { animation: et-rot .8s linear infinite; }

/* ---------- error ---------- */
.et-err {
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
.et-err button { all: unset; cursor: pointer; font-weight: 700; text-decoration: underline; }

/* ---------- tiles ---------- */
.et-tiles {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
  min-width: 0;
}
.et-tile {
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
  animation: et-up .45s cubic-bezier(.2,.7,.2,1) var(--d, 0ms) backwards;
}
.et-tile:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(12,37,38,.08); border-color: var(--line-hover); }
.et-chip-i { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; flex-shrink: 0; }
.t-dark { background: #c8f169; color: #0c2526; }
.t-green { background: #e7f8ee; color: #15803d; }
.t-amber { background: #fff1d6; color: #d97706; }
.t-blue { background: #e3eeff; color: #2563eb; }
.et-tile span { display: block; font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.et-tile b { display: block; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; margin-top: 1px; font-variant-numeric: tabular-nums; line-height: 1.15; }
.et-tile.hero {
  border-color: transparent;
  color: #f4faf8;
  background: radial-gradient(240px 120px at 100% 0%, rgba(200,241,105,.22), transparent 65%), linear-gradient(145deg,#0f2d2e,#0a1f20);
}
.et-tile.hero span { color: #9db8b4; }
.et-tile.hero:hover { border-color: transparent; box-shadow: 0 14px 28px rgba(12,37,38,.25); }

/* ---------- panel ---------- */
.et-panel {
  width: 100%;
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: visible;
  box-shadow: 0 1px 2px rgba(12,37,38,.03);
  animation: et-up .45s cubic-bezier(.2,.7,.2,1) 180ms backwards;
}
.et-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 11px 14px;
  border-bottom: 1px solid var(--line);
}
.et-left, .et-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.et-search { position: relative; display: flex; align-items: center; width: 250px; max-width: 100%; }
.et-search > svg { position: absolute; left: 11px; color: #8aa3a0; pointer-events: none; }
.et-search input {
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
.et-search input::placeholder { color: #8aa3a0; }
.et-search input:focus {
  background: var(--surface);
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(15,118,110,.12);
}
.et-x {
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
.et-x:hover { background: var(--surface-3); color: var(--ink); }

.et-seg { display: flex; gap: 2px; padding: 3px; background: var(--surface-3); border-radius: 10px; flex-wrap: wrap; }
.et-seg.view { flex-wrap: nowrap; }
.et-sb {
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
.et-sb.icon { width: 30px; padding: 0; }
.et-sb:hover { color: var(--ink); }
.et-sb.on { background: var(--surface); color: var(--ink); box-shadow: 0 1px 3px rgba(12,37,38,.12); }
.et-sb .n {
  font-size: 10.5px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 99px;
  background: var(--surface-2);
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
.et-sb.on .n {
  background: var(--mint);
  color: var(--teal-d);
}

/* custom sort dropdown */
.et-dd { position: relative; }
.et-dd-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 35px;
  min-width: 152px;
  padding: 0 10px 0 12px;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
  background: var(--surface-2);
  border: 1px solid var(--line);
  transition: background .15s, border-color .15s, box-shadow .15s;
}
.et-dd-btn:hover { background: var(--surface-3); border-color: var(--line-hover); }
.et-dd-btn.open {
  background: var(--surface);
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(15,118,110,.12);
}
.et-dd-chev { color: var(--muted); transition: transform .18s ease; }
.et-dd-btn.open .et-dd-chev { transform: rotate(180deg); color: var(--teal); }
.et-dd-menu {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  min-width: 175px;
  z-index: 40;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 5px;
  box-shadow: 0 14px 32px rgba(10,31,32,.16);
  animation: et-menu .14s ease-out;
}
.et-dd-opt {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--ink);
  transition: background .12s, color .12s;
}
.et-dd-opt:hover { background: var(--surface-2); }
.et-dd-opt.selected { background: var(--mint); color: var(--teal-d); font-weight: 700; }

/* ---------- list view ---------- */
.et-head, .et-row {
  display: grid;
  grid-template-columns: minmax(0,1.5fr) minmax(0,2fr) minmax(0,.95fr) minmax(0,.85fr) 100px;
  gap: 12px;
  align-items: center;
  padding: 0 14px;
}
.et-head {
  height: 38px;
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
}
.et-sort-th {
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
.et-sort-th:hover { color: var(--ink); }
.et-sort-th.active { color: var(--teal); }
.et-sort-th svg { opacity: .65; flex-shrink: 0; }
.et-sort-th.active svg { opacity: 1; }

.et-row {
  min-height: 60px;
  border-bottom: 1px solid var(--line);
  transition: background .12s;
  animation: et-slide .35s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 22ms) backwards;
}
.et-row:last-child { border-bottom: 0; }
.et-row:hover { background: var(--surface-2); }

.et-ico {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  background: #e3eeff;
  color: #2563eb;
  transition: transform .2s;
}
.et-row:hover .et-ico, .et-card:hover .et-ico { transform: scale(1.06) rotate(-4deg); }

.et-who { display: flex; align-items: center; gap: 10px; min-width: 0; cursor: pointer; }
.et-who b {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.et-who:hover b { color: var(--teal); text-decoration: underline; text-underline-offset: 2px; }
.et-sub { display: block; font-size: 11px; color: var(--muted); margin-top: 2px; font-variant-numeric: tabular-nums; }
.et-desc {
  color: var(--text);
  font-size: 12px;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.et-date { display: inline-flex; align-items: center; gap: 5px; color: var(--muted); font-size: 12px; white-space: nowrap; }

.et-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  width: fit-content;
  white-space: nowrap;
}
.et-badge.on { background: #e7f8ee; color: #15803d; }
.et-badge.off { background: var(--surface-3); color: var(--muted); }

/* ---------- grid cards ---------- */
.et-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 12px;
  padding: 14px;
}
.et-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border: 1px solid var(--line);
  border-radius: 13px;
  background: var(--surface);
  overflow: hidden;
  transition: transform .2s, box-shadow .2s, border-color .2s;
  animation: et-up .4s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 26ms) backwards;
}
.et-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(12,37,38,.08);
  border-color: var(--line-hover);
}
.et-chead {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 13px 14px;
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
  cursor: pointer;
  min-width: 0;
}
.et-chead-info { min-width: 0; flex: 1; }
.et-chead-info b {
  display: block;
  font-size: 13.5px;
  font-weight: 800;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.et-cbody {
  padding: 12px 14px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.et-cbody .et-desc { min-height: 35px; }
.et-cfoot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px 9px 14px;
  border-top: 1px solid var(--surface-3);
}

/* ---------- actions ---------- */
.et-acts { display: flex; gap: 4px; justify-content: flex-end; }
.et-ib {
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
.et-ib:hover { transform: translateY(-1px); }
.et-ib.v:hover { background: #e3eeff; color: #2563eb; border-color: #c7dcff; }
.et-ib.e:hover { background: var(--mint); color: var(--teal-d); border-color: #b9e4de; }
.et-ib.d:hover { background: #fdecea; color: #c0392b; border-color: #f6cfca; }
.et-ib:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

/* ---------- empty & skeleton ---------- */
.et-empty { padding: 48px 20px; text-align: center; color: var(--muted); }
.et-empty-ico {
  width: 54px;
  height: 54px;
  margin: 0 auto 12px;
  border-radius: 15px;
  display: grid;
  place-items: center;
  background: var(--surface-3);
  color: var(--teal);
}
.et-empty b { display: block; color: var(--ink); font-size: 14px; margin-bottom: 3px; }
.et-empty p { margin: 0 0 14px; font-size: 12.5px; }
.et-skel {
  height: 60px;
  margin: 0 14px;
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  gap: 12px;
}
.et-skel i {
  display: block;
  height: 12px;
  border-radius: 6px;
  background: linear-gradient(90deg, var(--surface-2), var(--surface-3), var(--surface-2));
  background-size: 200% 100%;
  animation: et-shine 1.3s linear infinite;
}

/* ---------- footer ---------- */
.et-foot {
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
.et-pager { display: flex; align-items: center; gap: 6px; }
.et-pg {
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
.et-pg:hover:not(:disabled) { background: var(--surface-3); }
.et-pg:disabled { opacity: .4; cursor: not-allowed; }
.et-pager span { min-width: 56px; text-align: center; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }

@keyframes et-up { from { opacity: 0; transform: translateY(10px); } }
@keyframes et-slide { from { opacity: 0; transform: translateX(-6px); } }
@keyframes et-shine { to { background-position: -200% 0; } }
@keyframes et-rot { to { transform: rotate(360deg); } }
@keyframes et-menu { from { opacity: 0; transform: translateY(-4px); } }

@media (max-width: 1100px) { .et-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 900px) {
  .et-head, .et-row { grid-template-columns: minmax(0,1.5fr) minmax(0,.9fr) minmax(0,.85fr) 100px; }
  .et-hide-md { display: none; }
}
@media (max-width: 720px) {
  .et { padding: 14px 12px 32px; }
  .et-tiles { grid-template-columns: 1fr; }
  .et-head { display: none; }
  .et-row { grid-template-columns: minmax(0,1fr) auto; padding: 10px 12px; gap: 6px 10px; }
  .et-hide-m { display: none; }
  .et-search, .et-left { width: 100%; }
  .et-cards { grid-template-columns: 1fr; gap: 10px; padding: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .et *, .et *::before, .et *::after { animation: none !important; transition: none !important; }
}
`;

const isActive = (t) => Number(t.is_active ?? 1) === 1;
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

function useCountUp(target, duration = 700) {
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
  return Math.round(v).toLocaleString("en-US");
}

function Tile({ label, target, icon: Icon, tone, hero, delay }) {
  const shown = useCountUp(target);
  return (
    <div
      className={`et-tile${hero ? " hero" : ""}`}
      style={{ "--d": `${delay}ms` }}
    >
      <div className={`et-chip-i ${tone}`}>
        <Icon size={18} strokeWidth={2} />
      </div>
      <div>
        <span>{label}</span>
        <b>{shown}</b>
      </div>
    </div>
  );
}

function SortIcon({ field, sortField, sortDir }) {
  if (sortField !== field) return <ArrowUpDown size={12} />;
  return sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
}

export default function ExpenseTypePage() {
  const navigate = useNavigate();
  const { lang, t } = useTranslation();
  const tet = t.expenseTypes;

  const sortDropRef = useRef(null);

  const [expenseTypes, setExpenseTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("name_asc");
  const [sortOpen, setSortOpen] = useState(false);
  const [view, setView] = useState("list");
  const [page, setPage] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [viewingType, setViewingType] = useState(null);
  const [editingType, setEditingType] = useState(null);
  const [deletingType, setDeletingType] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    fetchExpenseTypes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onOutside = (e) => {
      if (sortDropRef.current && !sortDropRef.current.contains(e.target)) {
        setSortOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const fetchExpenseTypes = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await listExpenseTypes();
      const items =
        res?.data ||
        res?.expense_types ||
        res?.expenseTypes ||
        (Array.isArray(res) ? res : []);
      setExpenseTypes(Array.isArray(items) ? items : []);
    } catch (error) {
      console.error("Error fetching expense types:", error);
      const msg = error.message || tet.fetchError;
      setErrorMsg(msg);
      toastr.error(tet.toastErrorTitle, msg);
    } finally {
      setLoading(false);
    }
  };

  const askDelete = (item) => {
    setDeleteError("");
    setDeletingType(item);
  };

  const handleConfirmDelete = async () => {
    if (!deletingType?.id) return;
    try {
      setIsDeleting(true);
      setDeleteError("");
      await deleteExpenseType(deletingType.id);
      setDeletingType(null);
      toastr.success(tet.toastDeleteSuccessTitle, tet.toastDeleteSuccessMsg);
      fetchExpenseTypes();
    } catch (err) {
      const msg = err?.message || tet.deleteError;
      setDeleteError(msg);
      toastr.error(tet.toastErrorTitle, msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const stats = useMemo(() => {
    const now = new Date();
    let active = 0;
    let fresh = 0;
    expenseTypes.forEach((item) => {
      if (isActive(item)) active += 1;
      const d = new Date(item.created_at);
      if (
        !Number.isNaN(d.getTime()) &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      ) {
        fresh += 1;
      }
    });
    return {
      counts: {
        all: expenseTypes.length,
        active,
        inactive: expenseTypes.length - active,
      },
      fresh,
    };
  }, [expenseTypes]);

  const sortOptions = [
    { key: "name_asc", label: lang === "km" ? "ឈ្មោះ (ក–អ)" : "Name (A–Z)" },
    { key: "newest", label: lang === "km" ? "ថ្មីបំផុត" : "Newest first" },
    {
      key: "status",
      label: lang === "km" ? "ស្ថានភាព (សកម្មមុន)" : "Active first",
    },
  ];

  const sortField = useMemo(() => {
    if (sort === "newest" || sort === "oldest") return "date";
    if (sort === "status") return "status";
    return "name";
  }, [sort]);

  const sortDir = useMemo(
    () => (sort.endsWith("_desc") || sort === "newest" ? "desc" : "asc"),
    [sort],
  );

  const toggleHeaderSort = (field) => {
    setPage(1);
    setSort((prev) => {
      if (field === "name")
        return prev === "name_asc" ? "name_desc" : "name_asc";
      if (field === "date") return prev === "newest" ? "oldest" : "newest";
      if (field === "status") return "status";
      return "name_asc";
    });
  };

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = expenseTypes.filter(
      (item) =>
        (!q ||
          item.name?.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q)) &&
        (filter === "all" || (filter === "active") === isActive(item)),
    );

    const by =
      {
        name_asc: (a, b) =>
          String(a.name || "").localeCompare(String(b.name || "")),
        name_desc: (a, b) =>
          String(b.name || "").localeCompare(String(a.name || "")),
        newest: (a, b) => new Date(b.created_at) - new Date(a.created_at),
        oldest: (a, b) => new Date(a.created_at) - new Date(b.created_at),
        status: (a, b) => Number(isActive(b)) - Number(isActive(a)),
      }[sort] ||
      ((a, b) => String(a.name || "").localeCompare(String(b.name || "")));

    return [...list].sort(by);
  }, [expenseTypes, search, filter, sort]);

  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = visible.slice(start, start + PAGE_SIZE);
  const reset = (fn) => (v) => {
    fn(v);
    setPage(1);
  };

  const currentSortLabel =
    sortOptions.find((o) => o.key === sort)?.label || sortOptions[0].label;
  const hasFilter = search.trim() !== "" || filter !== "all";

  const FILTERS = [
    { key: "all", label: tet.filterAll },
    { key: "active", label: tet.filterActive },
    { key: "inactive", label: tet.filterInactive },
  ];

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="et">
        {/* Header */}
        <div className="et-top">
          <div>
            <h2>
              {tet.heading}
              {lang === "km" && <small>Expense Types</small>}
            </h2>
            <p>{tet.subHeading}</p>
          </div>
          <div className="et-actions">
            <button
              type="button"
              className="et-btn icon"
              onClick={fetchExpenseTypes}
              disabled={loading}
              aria-label={tet.refresh}
              title={tet.refresh}
            >
              <RefreshCw size={15} className={loading ? "et-spin" : ""} />
            </button>
            <button
              type="button"
              className="et-btn"
              onClick={() => navigate("/expenses")}
            >
              <ArrowLeft size={15} />
              <span>{tet.backToExpenses}</span>
            </button>
            <button
              type="button"
              className="et-btn primary"
              onClick={() => setIsCreateOpen(true)}
            >
              <Plus size={16} strokeWidth={2.4} />
              <span>{tet.addNew}</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="et-err" role="alert">
            <span>{errorMsg}</span>
            <button type="button" onClick={fetchExpenseTypes}>
              {tet.tryAgain}
            </button>
          </div>
        )}

        {/* Tiles */}
        <div className="et-tiles">
          <Tile
            label={tet.tileTotal}
            target={stats.counts.all}
            icon={FolderKanban}
            tone="t-dark"
            hero
            delay={0}
          />
          <Tile
            label={tet.tileActive}
            target={stats.counts.active}
            icon={CheckCircle2}
            tone="t-green"
            delay={60}
          />
          <Tile
            label={tet.tileInactive}
            target={stats.counts.inactive}
            icon={XCircle}
            tone="t-amber"
            delay={120}
          />
          <Tile
            label={tet.tileFresh}
            target={stats.fresh}
            icon={CalendarPlus}
            tone="t-blue"
            delay={180}
          />
        </div>

        {/* Panel */}
        <section className="et-panel">
          <div className="et-tools">
            <div className="et-left">
              <div className="et-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(e) => reset(setSearch)(e.target.value)}
                  placeholder={tet.searchPlaceholder}
                  aria-label={tet.searchPlaceholder}
                />
                {search && (
                  <button
                    type="button"
                    className="et-x"
                    onClick={() => reset(setSearch)("")}
                    aria-label={tet.clearSearch}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="et-seg" role="group" aria-label={tet.colStatus}>
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`et-sb${filter === f.key ? " on" : ""}`}
                    aria-pressed={filter === f.key}
                    onClick={() => reset(setFilter)(f.key)}
                  >
                    {f.label}
                    <span className="n">{stats.counts[f.key]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="et-right">
              {/* Custom Sort Dropdown */}
              <div className="et-dd" ref={sortDropRef}>
                <button
                  type="button"
                  className={`et-dd-btn${sortOpen ? " open" : ""}`}
                  onClick={() => setSortOpen((v) => !v)}
                  aria-haspopup="listbox"
                  aria-expanded={sortOpen}
                >
                  <span>{currentSortLabel}</span>
                  <ChevronDown size={14} className="et-dd-chev" />
                </button>
                {sortOpen && (
                  <div className="et-dd-menu" role="listbox">
                    {sortOptions.map((opt) => {
                      const active = sort === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          role="option"
                          aria-selected={active}
                          className={`et-dd-opt${active ? " selected" : ""}`}
                          onClick={() => {
                            setSort(opt.key);
                            setSortOpen(false);
                            setPage(1);
                          }}
                        >
                          <span>{opt.label}</span>
                          {active && <Check size={14} strokeWidth={2.5} />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* View toggle */}
              <div className="et-seg view" role="group" aria-label="View">
                <button
                  type="button"
                  className={`et-sb icon${view === "grid" ? " on" : ""}`}
                  onClick={() => setView("grid")}
                  aria-label="Grid view"
                  aria-pressed={view === "grid"}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  className={`et-sb icon${view === "list" ? " on" : ""}`}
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
            <div className="et-head">
              <button
                type="button"
                className={`et-sort-th${sortField === "name" ? " active" : ""}`}
                onClick={() => toggleHeaderSort("name")}
              >
                <span>{tet.colType}</span>
                <SortIcon
                  field="name"
                  sortField={sortField}
                  sortDir={sortDir}
                />
              </button>
              <span className="et-hide-m et-hide-md">{tet.colDescription}</span>
              <button
                type="button"
                className={`et-sort-th et-hide-m${sortField === "date" ? " active" : ""}`}
                onClick={() => toggleHeaderSort("date")}
              >
                <span>{tet.colCreated}</span>
                <SortIcon
                  field="date"
                  sortField={sortField}
                  sortDir={sortDir}
                />
              </button>
              <button
                type="button"
                className={`et-sort-th${sortField === "status" ? " active" : ""}`}
                onClick={() => toggleHeaderSort("status")}
              >
                <span>{tet.colStatus}</span>
                <SortIcon
                  field="status"
                  sortField={sortField}
                  sortDir={sortDir}
                />
              </button>
              <span />
            </div>
          )}

          {loading ? (
            [0, 1, 2, 3, 4].map((i) => (
              <div className="et-skel" key={i}>
                <i style={{ width: 36, height: 36, borderRadius: 10 }} />
                <i style={{ width: "28%" }} />
              </div>
            ))
          ) : rows.length === 0 ? (
            <div className="et-empty">
              <div className="et-empty-ico">
                <FolderKanban size={24} strokeWidth={1.8} />
              </div>
              <b>
                {expenseTypes.length === 0
                  ? tet.emptyNoData
                  : tet.emptyNoResult}
              </b>
              <p>{expenseTypes.length > 0 && tet.emptyHint}</p>
              {hasFilter ? (
                <button
                  type="button"
                  className="et-btn"
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                    setPage(1);
                  }}
                >
                  <X size={14} />
                  <span>{tet.clearSearch}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="et-btn primary"
                  onClick={() => setIsCreateOpen(true)}
                >
                  <Plus size={15} strokeWidth={2.4} />
                  <span>{tet.addNew}</span>
                </button>
              )}
            </div>
          ) : view === "grid" ? (
            <div className="et-cards" key={`g-${filter}-${sort}-${current}`}>
              {rows.map((item, i) => (
                <div
                  className="et-card"
                  key={item.id ?? i}
                  style={{ "--i": i }}
                >
                  <div
                    className="et-chead"
                    onClick={() => setViewingType(item)}
                  >
                    <span className="et-ico">
                      <FolderKanban size={18} />
                    </span>
                    <div className="et-chead-info">
                      <b>{item.name}</b>
                      <span className="et-sub">
                        ID #{item.id}
                        {item.expenses_count !== undefined &&
                        item.expenses_count !== null
                          ? ` · ${item.expenses_count} ${tet.expensesLabel}`
                          : ""}
                      </span>
                    </div>
                  </div>

                  <div className="et-cbody">
                    <div className="et-desc">{item.description || "-"}</div>
                    <div className="et-date">
                      <Calendar size={12} />
                      <span>{fmtDate(item.created_at)}</span>
                    </div>
                  </div>

                  <div className="et-cfoot">
                    {isActive(item) ? (
                      <span className="et-badge on">
                        <CheckCircle2 size={12} /> {tet.statusActive}
                      </span>
                    ) : (
                      <span className="et-badge off">
                        <XCircle size={12} /> {tet.statusInactive}
                      </span>
                    )}
                    <div className="et-acts">
                      <button
                        type="button"
                        className="et-ib v"
                        onClick={() => setViewingType(item)}
                        aria-label={tet.viewTitle}
                        title={tet.viewTitle}
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        type="button"
                        className="et-ib e"
                        onClick={() => setEditingType(item)}
                        aria-label={tet.editTitle}
                        title={tet.editTitle}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="et-ib d"
                        onClick={() => askDelete(item)}
                        aria-label={tet.deleteTitle}
                        title={tet.deleteTitle}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div key={`l-${filter}-${sort}-${current}`}>
              {rows.map((item, i) => (
                <div className="et-row" key={item.id ?? i} style={{ "--i": i }}>
                  <div className="et-who" onClick={() => setViewingType(item)}>
                    <span className="et-ico">
                      <FolderKanban size={17} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <b>{item.name}</b>
                      <span className="et-sub">
                        {item.expenses_count !== undefined &&
                        item.expenses_count !== null
                          ? ` · ${item.expenses_count} ${tet.expensesLabel}`
                          : ""}
                      </span>
                    </div>
                  </div>

                  <div className="et-hide-m et-hide-md et-desc">
                    {item.description || "-"}
                  </div>

                  <span className="et-date et-hide-m">
                    <Calendar size={12} />
                    <span>{fmtDate(item.created_at)}</span>
                  </span>

                  {isActive(item) ? (
                    <span className="et-badge on">
                      <CheckCircle2 size={12} /> {tet.statusActive}
                    </span>
                  ) : (
                    <span className="et-badge off">
                      <XCircle size={12} /> {tet.statusInactive}
                    </span>
                  )}

                  <div className="et-acts">
                    <button
                      type="button"
                      className="et-ib v"
                      onClick={() => setViewingType(item)}
                      aria-label={tet.viewTitle}
                      title={tet.viewTitle}
                    >
                      <Eye size={13} />
                    </button>
                    <button
                      type="button"
                      className="et-ib e"
                      onClick={() => setEditingType(item)}
                      aria-label={tet.editTitle}
                      title={tet.editTitle}
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="et-ib d"
                      onClick={() => askDelete(item)}
                      aria-label={tet.deleteTitle}
                      title={tet.deleteTitle}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && visible.length > 0 && (
            <div className="et-foot">
              <span>
                {tet.showing} {start + 1}–
                {Math.min(start + PAGE_SIZE, visible.length)} {tet.of}{" "}
                {visible.length}
              </span>
              <div className="et-pager">
                <button
                  type="button"
                  className="et-pg"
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
                  className="et-pg"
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

      <CreateExpenseTypeModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => {
          fetchExpenseTypes();
          toastr.success(
            tet.toastCreateSuccessTitle,
            tet.toastCreateSuccessMsg,
          );
        }}
      />
      <ViewExpenseTypeModal
        isOpen={Boolean(viewingType)}
        expenseType={viewingType}
        onClose={() => setViewingType(null)}
        onEdit={(item) => setEditingType(item)}
        onDelete={askDelete}
      />
      <EditExpenseTypeModal
        isOpen={Boolean(editingType)}
        expenseType={editingType}
        onClose={() => setEditingType(null)}
        onSuccess={() => {
          fetchExpenseTypes();
          toastr.success(
            tet.toastUpdateSuccessTitle,
            tet.toastUpdateSuccessMsg,
          );
        }}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deletingType)}
        title={tet.deleteModalTitle}
        message={
          <>
            {tet.deleteModalPrefix} <b>“{deletingType?.name}”</b>{" "}
            {tet.deleteModalSuffix}
          </>
        }
        confirmLabel={tet.deleteModalConfirm}
        busy={isDeleting}
        error={deleteError}
        onCancel={() => setDeletingType(null)}
        onConfirm={handleConfirmDelete}
      />
    </Layout>
  );
}
