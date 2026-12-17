// src/pages/RolePermissionPage.jsx
import React, { useEffect, useState, useMemo, useRef } from "react";
import {
  ShieldCheck,
  Lock,
  Gauge,
  ShieldOff,
  Search,
  RefreshCw,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  LayoutGrid,
  List,
  ChevronDown,
  Check,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Calendar,
} from "lucide-react";
import {
  listRoles,
  deleteRole,
  listPermissions,
} from "../services/rolePermissionService";
import Layout from "../components/Layout";
import CreateRoleModal from "./roles/CreateRoleModal";
import EditRoleModal from "./roles/EditRoleModal";
import ViewRoleModal from "./roles/ViewRoleModal";
import PermissionListModal from "./roles/PermissionListModal";
import ConfirmDeleteModal from "./brands/ConfirmDeleteModal";
import ToastrContainer, { toastr } from "../components/Toastr";
import { useTranslation } from "../utils/translations";

const css = `
.ro {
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

html.dark .ro, body.dark .ro, [data-theme="dark"] .ro, .dark .ro {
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

.ro *, .ro *::before, .ro *::after { box-sizing: border-box; }
.ro h2 { margin: 0; color: var(--ink); font-family: inherit; }

/* ---------- header ---------- */
.ro-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.ro-top h2 { font-size: 20px; font-weight: 800; letter-spacing: -0.4px; line-height: 1.3; }
.ro-top h2 small { font-size: 13px; font-weight: 600; color: var(--muted); margin-left: 8px; }
.ro-top p { margin: 2px 0 0; color: var(--muted); font-size: 12.5px; }
.ro-actions { display: flex; gap: 8px; flex-wrap: wrap; }

.ro-btn {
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
.ro-btn:not(.primary):hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 14px rgba(12,37,38,.08);
  border-color: var(--line-hover);
  background: var(--surface-2);
}
.ro-btn.primary {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15,118,110,.25);
}
.ro-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15,118,110,.34);
}
.ro-btn.icon { width: 36px; padding: 0; justify-content: center; }
.ro-btn:active { transform: scale(.98); }
.ro-btn:disabled { opacity: .55; cursor: not-allowed; }
.ro button:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.ro-spin { animation: ro-rot .8s linear infinite; }

/* ---------- error ---------- */
.ro-err {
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
.ro-err button { all: unset; cursor: pointer; font-weight: 700; text-decoration: underline; }

/* ---------- tiles ---------- */
.ro-tiles {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
  min-width: 0;
}
.ro-tile {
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
  animation: ro-up .45s cubic-bezier(.2,.7,.2,1) var(--d, 0ms) backwards;
}
.ro-tile:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(12,37,38,.08); border-color: var(--line-hover); }
.ro-chip-i { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; flex-shrink: 0; }
.t-dark { background: #c8f169; color: #0c2526; }
.t-blue { background: #e3eeff; color: #2563eb; }
.t-green { background: #e7f8ee; color: #15803d; }
.t-amber { background: #fff1d6; color: #d97706; }
.ro-tile span { display: block; font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ro-tile b { display: block; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; margin-top: 1px; font-variant-numeric: tabular-nums; line-height: 1.15; }
.ro-tile.hero {
  border-color: transparent;
  color: #f4faf8;
  background: radial-gradient(240px 120px at 100% 0%, rgba(200,241,105,.22), transparent 65%), linear-gradient(145deg,#0f2d2e,#0a1f20);
}
.ro-tile.hero span { color: #9db8b4; }
.ro-tile.hero:hover { border-color: transparent; box-shadow: 0 14px 28px rgba(12,37,38,.25); }

/* ---------- panel ---------- */
.ro-panel {
  width: 100%;
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: visible;
  box-shadow: 0 1px 2px rgba(12,37,38,.03);
  animation: ro-up .45s cubic-bezier(.2,.7,.2,1) 180ms backwards;
}
.ro-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 11px 14px;
  border-bottom: 1px solid var(--line);
}
.ro-left, .ro-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ro-search { position: relative; display: flex; align-items: center; width: 250px; max-width: 100%; }
.ro-search > svg { position: absolute; left: 11px; color: #8aa3a0; pointer-events: none; }
.ro-search input {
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
.ro-search input::placeholder { color: #8aa3a0; }
.ro-search input:focus {
  background: var(--surface);
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(15,118,110,.12);
}
.ro-x {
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
.ro-x:hover { background: var(--surface-3); color: var(--ink); }

.ro-seg { display: flex; gap: 2px; padding: 3px; background: var(--surface-3); border-radius: 10px; flex-wrap: wrap; }
.ro-seg.view { flex-wrap: nowrap; }
.ro-sb {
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
.ro-sb.icon { width: 30px; padding: 0; }
.ro-sb:hover { color: var(--ink); }
.ro-sb.on { background: var(--surface); color: var(--ink); box-shadow: 0 1px 3px rgba(12,37,38,.12); }
.ro-sb .n {
  font-size: 10.5px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 99px;
  background: var(--surface-2);
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
.ro-sb.on .n {
  background: var(--mint);
  color: var(--teal-d);
}

/* custom sort dropdown */
.ro-dd { position: relative; }
.ro-dd-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 35px;
  min-width: 158px;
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
.ro-dd-btn:hover { background: var(--surface-3); border-color: var(--line-hover); }
.ro-dd-btn.open {
  background: var(--surface);
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(15,118,110,.12);
}
.ro-dd-chev { color: var(--muted); transition: transform .18s ease; }
.ro-dd-btn.open .ro-dd-chev { transform: rotate(180deg); color: var(--teal); }
.ro-dd-menu {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  min-width: 185px;
  z-index: 40;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 5px;
  box-shadow: 0 14px 32px rgba(10,31,32,.16);
  animation: ro-menu .14s ease-out;
}
.ro-dd-opt {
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
.ro-dd-opt:hover { background: var(--surface-2); }
.ro-dd-opt.selected { background: var(--mint); color: var(--teal-d); font-weight: 700; }

/* grid cards */
.ro-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 12px;
  padding: 14px;
}
.ro-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border: 1px solid var(--line);
  border-radius: 13px;
  background: var(--surface);
  overflow: hidden;
  transition: transform .2s, box-shadow .2s, border-color .2s;
  animation: ro-up .4s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 26ms) backwards;
}
.ro-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(12,37,38,.08);
  border-color: var(--line-hover);
}
.ro-chead {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 13px 14px;
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
  cursor: pointer;
  min-width: 0;
}
.ro-shield {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  transition: transform .2s;
}
.ro-card:hover .ro-shield { transform: scale(1.06) rotate(-4deg); }
.ro-chead-info { min-width: 0; flex: 1; }
.ro-chead-info b {
  display: block;
  font-size: 14px;
  font-weight: 800;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ro-sub {
  display: block;
  font-size: 11px;
  color: var(--muted);
  margin-top: 2px;
  font-variant-numeric: tabular-nums;
}

.ro-cbody {
  padding: 12px 14px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ro-cov {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--muted);
  margin-bottom: 5px;
}
.ro-cov em { font-style: normal; font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; }
.ro-meter {
  height: 6px;
  border-radius: 99px;
  background: var(--surface-3);
  overflow: hidden;
}
.ro-meter i {
  display: block;
  height: 100%;
  width: 100%;
  border-radius: 99px;
  transform-origin: left;
  animation: ro-fill .8s cubic-bezier(.2,.7,.2,1) backwards;
}

.ro-chips { display: flex; flex-wrap: wrap; gap: 5px; min-height: 24px; }
.ro-chip {
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--surface-3);
  color: var(--text);
  font-size: 11px;
  font-weight: 600;
}
.ro-more {
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--mint);
  color: var(--teal-d);
  font-size: 11px;
  font-weight: 700;
}
.ro-none { color: var(--muted); font-size: 12px; font-style: italic; }

.ro-cfoot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px 9px 14px;
  border-top: 1px solid var(--surface-3);
}
.ro-link {
  all: unset;
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
  color: var(--teal);
}
.ro-link:hover { text-decoration: underline; text-underline-offset: 2px; }

/* list view */
.ro-head, .ro-row {
  display: grid;
  grid-template-columns: minmax(0,1.4fr) minmax(0,1.8fr) minmax(0,.95fr) minmax(0,.95fr) 100px;
  gap: 12px;
  align-items: center;
  padding: 0 14px;
}
.ro-head {
  height: 38px;
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
}
.ro-sort-th {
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
.ro-sort-th:hover { color: var(--ink); }
.ro-sort-th.active { color: var(--teal); }
.ro-sort-th svg { opacity: .65; flex-shrink: 0; }
.ro-sort-th.active svg { opacity: 1; }

.ro-row {
  min-height: 60px;
  border-bottom: 1px solid var(--line);
  transition: background .12s;
  animation: ro-slide .35s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 22ms) backwards;
}
.ro-row:last-child { border-bottom: 0; }
.ro-row:hover { background: var(--surface-2); }
.ro-who { display: flex; align-items: center; gap: 10px; min-width: 0; cursor: pointer; }
.ro-who b {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ro-who:hover b { color: var(--teal); text-decoration: underline; text-underline-offset: 2px; }
.ro-date {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--muted);
  font-size: 12px;
  white-space: nowrap;
}

/* actions */
.ro-acts { display: flex; gap: 4px; justify-content: flex-end; }
.ro-ib {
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
.ro-ib:hover { transform: translateY(-1px); }
.ro-ib.v:hover { background: #e3eeff; color: #2563eb; border-color: #c7dcff; }
.ro-ib.e:hover { background: var(--mint); color: var(--teal-d); border-color: #b9e4de; }
.ro-ib.d:hover { background: #fdecea; color: #c0392b; border-color: #f6cfca; }
.ro-ib:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

/* empty & skeleton */
.ro-empty { padding: 48px 20px; text-align: center; color: var(--muted); }
.ro-empty-ico {
  width: 54px;
  height: 54px;
  margin: 0 auto 12px;
  border-radius: 15px;
  display: grid;
  place-items: center;
  background: var(--surface-3);
  color: var(--teal);
}
.ro-empty b { display: block; color: var(--ink); font-size: 14px; margin-bottom: 3px; }
.ro-empty p { margin: 0 0 14px; font-size: 12.5px; }
.ro-ghost { height: 170px; gap: 12px; padding: 14px; justify-content: flex-start; }
.ro-ghost i {
  display: block;
  height: 12px;
  border-radius: 6px;
  background: linear-gradient(90deg, var(--surface-2), var(--surface-3), var(--surface-2));
  background-size: 200% 100%;
  animation: ro-shine 1.3s linear infinite;
}

/* footer */
.ro-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-top: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--muted);
  font-size: 12px;
  border-radius: 0 0 14px 14px;
}

@keyframes ro-up { from { opacity: 0; transform: translateY(10px); } }
@keyframes ro-slide { from { opacity: 0; transform: translateX(-6px); } }
@keyframes ro-shine { to { background-position: -200% 0; } }
@keyframes ro-fill { from { transform: scaleX(0); } }
@keyframes ro-rot { to { transform: rotate(360deg); } }
@keyframes ro-menu { from { opacity: 0; transform: translateY(-4px); } }

@media (max-width: 1100px) { .ro-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 900px) {
  .ro-head, .ro-row { grid-template-columns: minmax(0,1.4fr) minmax(0,1.5fr) minmax(0,.85fr) 100px; }
  .ro-hide-md { display: none; }
}
@media (max-width: 720px) {
  .ro { padding: 14px 12px 32px; }
  .ro-tiles { grid-template-columns: 1fr; }
  .ro-head { display: none; }
  .ro-row { grid-template-columns: minmax(0,1fr) auto; padding: 10px 12px; gap: 6px 10px; }
  .ro-hide-m { display: none; }
  .ro-search, .ro-left { width: 100%; }
  .ro-cards { grid-template-columns: 1fr; gap: 10px; padding: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .ro *, .ro *::before, .ro *::after { animation: none !important; transition: none !important; }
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
const permsOf = (r) => (Array.isArray(r.permissions) ? r.permissions : []);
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

function Tile({ label, target, decimals = 0, icon: Icon, tone, hero, delay }) {
  const shown = useCountUp(target, decimals);
  return (
    <div
      className={`ro-tile${hero ? " hero" : ""}`}
      style={{ "--d": `${delay}ms` }}
    >
      <div className={`ro-chip-i ${tone}`}>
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

export default function RolePermissionPage() {
  const { lang, t } = useTranslation();
  const tro = t.roles;

  const sortDropRef = useRef(null);

  const [roles, setRoles] = useState([]);
  const [allPerms, setAllPerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("name_asc");
  const [sortOpen, setSortOpen] = useState(false);
  const [view, setView] = useState("grid");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isPermissionListOpen, setIsPermissionListOpen] = useState(false);
  const [viewingRole, setViewingRole] = useState(null);
  const [editingRole, setEditingRole] = useState(null);
  const [deletingRole, setDeletingRole] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    fetchRoles();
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

  const fetchRoles = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const [res, permRes] = await Promise.all([
        listRoles(),
        listPermissions().catch(() => []),
      ]);
      const items = res?.data || res?.roles || (Array.isArray(res) ? res : []);
      const perms =
        permRes?.data ||
        permRes?.permissions ||
        (Array.isArray(permRes) ? permRes : []);
      setRoles(Array.isArray(items) ? items : []);
      setAllPerms(Array.isArray(perms) ? perms : []);
    } catch (error) {
      console.error("Error fetching roles:", error);
      const msg = error.message || tro.fetchError;
      setErrorMsg(msg);
      toastr.error(tro.toastErrorTitle, msg);
    } finally {
      setLoading(false);
    }
  };

  const askDelete = (r) => {
    setDeleteError("");
    setDeletingRole(r);
  };

  const handleConfirmDelete = async () => {
    if (!deletingRole?.id) return;
    try {
      setIsDeleting(true);
      setDeleteError("");
      await deleteRole(deletingRole.id);
      setDeletingRole(null);
      toastr.success(tro.toastDeleteSuccessTitle, tro.toastDeleteSuccessMsg);
      fetchRoles();
    } catch (err) {
      const msg = err?.message || tro.deleteError;
      setDeleteError(msg);
      toastr.error(tro.toastErrorTitle, msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const stats = useMemo(() => {
    const assigned = roles.reduce((s, r) => s + permsOf(r).length, 0);
    const totalPerms =
      allPerms.length ||
      new Set(roles.flatMap((r) => permsOf(r).map((p) => p.id))).size;
    return {
      roles: roles.length,
      totalPerms,
      avg: roles.length ? assigned / roles.length : 0,
      empty: roles.filter((r) => permsOf(r).length === 0).length,
    };
  }, [roles, allPerms]);

  const filterCounts = useMemo(() => {
    const withPerms = roles.filter((r) => permsOf(r).length > 0).length;
    return {
      all: roles.length,
      with: withPerms,
      empty: roles.length - withPerms,
    };
  }, [roles]);

  const sortOptions = [
    { key: "name_asc", label: tro.sortName },
    { key: "perms_desc", label: tro.sortPerms },
    { key: "newest", label: tro.sortNewest },
  ];

  const sortField = useMemo(() => {
    if (sort.startsWith("perms")) return "perms";
    if (sort === "newest" || sort === "oldest") return "date";
    return "name";
  }, [sort]);

  const sortDir = useMemo(
    () => (sort.endsWith("_desc") || sort === "newest" ? "desc" : "asc"),
    [sort],
  );

  const toggleHeaderSort = (field) => {
    setSort((prev) => {
      if (field === "name")
        return prev === "name_asc" ? "name_desc" : "name_asc";
      if (field === "perms")
        return prev === "perms_desc" ? "perms_asc" : "perms_desc";
      if (field === "date") return prev === "newest" ? "oldest" : "newest";
      return "name_asc";
    });
  };

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = roles.filter((r) => {
      const pList = permsOf(r);
      const matchSearch =
        !q ||
        r.name?.toLowerCase().includes(q) ||
        pList.some((p) => p.name?.toLowerCase().includes(q));
      const matchFilter =
        filter === "all" ||
        (filter === "with" ? pList.length > 0 : pList.length === 0);
      return matchSearch && matchFilter;
    });

    const by =
      {
        name_asc: (a, b) =>
          String(a.name || "").localeCompare(String(b.name || "")),
        name_desc: (a, b) =>
          String(b.name || "").localeCompare(String(a.name || "")),
        perms_desc: (a, b) => permsOf(b).length - permsOf(a).length,
        perms_asc: (a, b) => permsOf(a).length - permsOf(b).length,
        newest: (a, b) => new Date(b.created_at) - new Date(a.created_at),
        oldest: (a, b) => new Date(a.created_at) - new Date(b.created_at),
      }[sort] ||
      ((a, b) => String(a.name || "").localeCompare(String(b.name || "")));

    return [...list].sort(by);
  }, [roles, search, filter, sort]);

  const currentSortLabel =
    sortOptions.find((o) => o.key === sort)?.label || sortOptions[0].label;
  const hasFilter = search.trim() !== "" || filter !== "all";

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="ro">
        {/* Header */}
        <div className="ro-top">
          <div>
            <h2>
              {tro.heading}
              {lang === "km" && <small>Roles & Permissions</small>}
            </h2>
            <p>{tro.subHeading}</p>
          </div>
          <div className="ro-actions">
            <button
              type="button"
              className="ro-btn icon"
              onClick={fetchRoles}
              disabled={loading}
              aria-label={tro.refresh}
              title={tro.refresh}
            >
              <RefreshCw size={15} className={loading ? "ro-spin" : ""} />
            </button>
            <button
              type="button"
              className="ro-btn"
              onClick={() => setIsPermissionListOpen(true)}
            >
              <Lock size={15} />
              <span>{tro.managePerms}</span>
            </button>
            <button
              type="button"
              className="ro-btn primary"
              onClick={() => setIsCreateOpen(true)}
            >
              <Plus size={16} strokeWidth={2.4} />
              <span>{tro.addNew}</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="ro-err" role="alert">
            <span>{errorMsg}</span>
            <button type="button" onClick={fetchRoles}>
              {tro.tryAgain}
            </button>
          </div>
        )}

        {/* Tiles */}
        <div className="ro-tiles">
          <Tile
            label={tro.tileTotalRoles}
            target={stats.roles}
            icon={ShieldCheck}
            tone="t-dark"
            hero
            delay={0}
          />
          <Tile
            label={tro.tileSystemPerms}
            target={stats.totalPerms}
            icon={Lock}
            tone="t-blue"
            delay={60}
          />
          <Tile
            label={tro.tileAvgPerms}
            target={stats.avg}
            decimals={1}
            icon={Gauge}
            tone="t-green"
            delay={120}
          />
          <Tile
            label={tro.tileEmptyRoles}
            target={stats.empty}
            icon={ShieldOff}
            tone="t-amber"
            delay={180}
          />
        </div>

        {/* Panel */}
        <section className="ro-panel">
          <div className="ro-tools">
            <div className="ro-left">
              <div className="ro-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={tro.searchPlaceholder}
                  aria-label={tro.searchPlaceholder}
                />
                {search && (
                  <button
                    type="button"
                    className="ro-x"
                    onClick={() => setSearch("")}
                    aria-label={tro.clearSearch}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="ro-seg" role="group" aria-label={tro.filterAria}>
                {[
                  { key: "all", label: tro.filterAll },
                  { key: "with", label: tro.filterWith },
                  { key: "empty", label: tro.filterEmpty },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`ro-sb${filter === f.key ? " on" : ""}`}
                    aria-pressed={filter === f.key}
                    onClick={() => setFilter(f.key)}
                  >
                    {f.label}
                    <span className="n">{filterCounts[f.key]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="ro-right">
              {/* Custom Sort Dropdown */}
              <div className="ro-dd" ref={sortDropRef}>
                <button
                  type="button"
                  className={`ro-dd-btn${sortOpen ? " open" : ""}`}
                  onClick={() => setSortOpen((v) => !v)}
                  aria-haspopup="listbox"
                  aria-expanded={sortOpen}
                >
                  <span>{currentSortLabel}</span>
                  <ChevronDown size={14} className="ro-dd-chev" />
                </button>
                {sortOpen && (
                  <div className="ro-dd-menu" role="listbox">
                    {sortOptions.map((opt) => {
                      const active = sort === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          role="option"
                          aria-selected={active}
                          className={`ro-dd-opt${active ? " selected" : ""}`}
                          onClick={() => {
                            setSort(opt.key);
                            setSortOpen(false);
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
              <div
                className="ro-seg view"
                role="group"
                aria-label={tro.viewAria}
              >
                <button
                  type="button"
                  className={`ro-sb icon${view === "grid" ? " on" : ""}`}
                  onClick={() => setView("grid")}
                  aria-label={tro.gridViewAria}
                  title={tro.gridViewAria}
                  aria-pressed={view === "grid"}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  className={`ro-sb icon${view === "list" ? " on" : ""}`}
                  onClick={() => setView("list")}
                  aria-label={tro.listViewAria}
                  title={tro.listViewAria}
                  aria-pressed={view === "list"}
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>

          {view === "list" && (
            <div className="ro-head">
              <button
                type="button"
                className={`ro-sort-th${sortField === "name" ? " active" : ""}`}
                onClick={() => toggleHeaderSort("name")}
              >
                <span>{tro.colRole}</span>
                <SortIcon
                  field="name"
                  sortField={sortField}
                  sortDir={sortDir}
                />
              </button>
              <span className="ro-hide-m">{tro.permissionsLabel}</span>
              <button
                type="button"
                className={`ro-sort-th ro-hide-m${sortField === "perms" ? " active" : ""}`}
                onClick={() => toggleHeaderSort("perms")}
              >
                <span>{tro.colCoverage}</span>
                <SortIcon
                  field="perms"
                  sortField={sortField}
                  sortDir={sortDir}
                />
              </button>
              <button
                type="button"
                className={`ro-sort-th ro-hide-m ro-hide-md${sortField === "date" ? " active" : ""}`}
                onClick={() => toggleHeaderSort("date")}
              >
                <span>{tro.colCreated}</span>
                <SortIcon
                  field="date"
                  sortField={sortField}
                  sortDir={sortDir}
                />
              </button>
              <span />
            </div>
          )}

          {loading ? (
            <div className="ro-cards">
              {[0, 1, 2].map((i) => (
                <div className="ro-card ro-ghost" key={i}>
                  <i style={{ width: "55%" }} />
                  <i style={{ width: "85%" }} />
                  <i style={{ width: "40%" }} />
                </div>
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="ro-empty">
              <div className="ro-empty-ico">
                <ShieldCheck size={24} strokeWidth={1.8} />
              </div>
              <b>{roles.length === 0 ? tro.emptyNoData : tro.emptyNoResult}</b>
              <p>{roles.length > 0 && tro.emptyHint}</p>
              {hasFilter ? (
                <button
                  type="button"
                  className="ro-btn"
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                  }}
                >
                  <X size={14} />
                  <span>{tro.clearFilters}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="ro-btn primary"
                  onClick={() => setIsCreateOpen(true)}
                >
                  <Plus size={15} strokeWidth={2.4} />
                  <span>{tro.addNew}</span>
                </button>
              )}
            </div>
          ) : view === "grid" ? (
            <div className="ro-cards" key={`g-${sort}-${filter}`}>
              {visible.map((r, i) => {
                const perms = permsOf(r);
                const [bg, fg] = toneFor(r.name);
                const pct = allPerms.length
                  ? Math.min(100, (perms.length / allPerms.length) * 100)
                  : 0;
                return (
                  <div className="ro-card" key={r.id ?? i} style={{ "--i": i }}>
                    <div className="ro-chead" onClick={() => setViewingRole(r)}>
                      <span
                        className="ro-shield"
                        style={{ background: bg, color: fg }}
                      >
                        <ShieldCheck size={19} />
                      </span>
                      <div className="ro-chead-info">
                        <b>{r.name}</b>
                        <span className="ro-sub">
                          ID #{r.id} · {fmtDate(r.created_at)}
                        </span>
                      </div>
                    </div>

                    <div className="ro-cbody">
                      <div>
                        <div className="ro-cov">
                          <span>
                            {perms.length}
                            {allPerms.length
                              ? ` / ${allPerms.length}`
                              : ""}{" "}
                            {tro.permissionsLabel}
                          </span>
                          {allPerms.length > 0 && <em>{pct.toFixed(0)}%</em>}
                        </div>
                        {allPerms.length > 0 && (
                          <div className="ro-meter">
                            <i
                              style={{
                                transform: `scaleX(${pct / 100})`,
                                background: fg,
                                animationDelay: `${i * 50 + 160}ms`,
                              }}
                            />
                          </div>
                        )}
                      </div>

                      <div className="ro-chips">
                        {perms.length === 0 ? (
                          <span className="ro-none">{tro.noPermissions}</span>
                        ) : (
                          perms.slice(0, 5).map((p) => (
                            <span className="ro-chip" key={p.id}>
                              {p.name}
                            </span>
                          ))
                        )}
                        {perms.length > 5 && (
                          <span className="ro-more">+{perms.length - 5}</span>
                        )}
                      </div>
                    </div>

                    <div className="ro-cfoot">
                      <button
                        type="button"
                        className="ro-link"
                        onClick={() => setViewingRole(r)}
                      >
                        {tro.viewPermissions}
                      </button>
                      <div className="ro-acts">
                        <button
                          type="button"
                          className="ro-ib v"
                          onClick={() => setViewingRole(r)}
                          aria-label={tro.viewTitle}
                          title={tro.viewTitle}
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          type="button"
                          className="ro-ib e"
                          onClick={() => setEditingRole(r)}
                          aria-label={tro.editTitle}
                          title={tro.editTitle}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="ro-ib d"
                          onClick={() => askDelete(r)}
                          aria-label={tro.deleteTitle}
                          title={tro.deleteTitle}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div key={`l-${sort}-${filter}`}>
              {visible.map((r, i) => {
                const perms = permsOf(r);
                const [bg, fg] = toneFor(r.name);
                const pct = allPerms.length
                  ? Math.min(100, (perms.length / allPerms.length) * 100)
                  : 0;
                return (
                  <div className="ro-row" key={r.id ?? i} style={{ "--i": i }}>
                    <div className="ro-who" onClick={() => setViewingRole(r)}>
                      <span
                        className="ro-shield"
                        style={{
                          width: 34,
                          height: 34,
                          background: bg,
                          color: fg,
                        }}
                      >
                        <ShieldCheck size={16} />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <b>{r.name}</b>
                      </div>
                    </div>

                    <div className="ro-hide-m ro-chips">
                      {perms.length === 0 ? (
                        <span className="ro-none">{tro.noPermissions}</span>
                      ) : (
                        perms.slice(0, 3).map((p) => (
                          <span className="ro-chip" key={p.id}>
                            {p.name}
                          </span>
                        ))
                      )}
                      {perms.length > 3 && (
                        <span className="ro-more">+{perms.length - 3}</span>
                      )}
                    </div>

                    <div className="ro-hide-m">
                      <div className="ro-cov" style={{ marginBottom: 4 }}>
                        <span>
                          {perms.length}
                          {allPerms.length ? ` / ${allPerms.length}` : ""}
                        </span>
                        {allPerms.length > 0 && <em>{pct.toFixed(0)}%</em>}
                      </div>
                      {allPerms.length > 0 && (
                        <div className="ro-meter">
                          <i
                            style={{
                              transform: `scaleX(${pct / 100})`,
                              background: fg,
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div className="ro-hide-m ro-hide-md ro-date">
                      <Calendar size={12} />
                      <span>{fmtDate(r.created_at)}</span>
                    </div>

                    <div className="ro-acts">
                      <button
                        type="button"
                        className="ro-ib v"
                        onClick={() => setViewingRole(r)}
                        aria-label={tro.viewTitle}
                        title={tro.viewTitle}
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        type="button"
                        className="ro-ib e"
                        onClick={() => setEditingRole(r)}
                        aria-label={tro.editTitle}
                        title={tro.editTitle}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="ro-ib d"
                        onClick={() => askDelete(r)}
                        aria-label={tro.deleteTitle}
                        title={tro.deleteTitle}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && visible.length > 0 && (
            <div className="ro-foot">
              <span>
                {visible.length} / {roles.length} {tro.rolesUnit}
              </span>
              <span>
                {allPerms.length} {tro.permissionsLabel}
              </span>
            </div>
          )}
        </section>
      </div>

      <CreateRoleModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => {
          fetchRoles();
          toastr.success(
            tro.toastCreateSuccessTitle,
            tro.toastCreateSuccessMsg,
          );
        }}
      />
      <PermissionListModal
        isOpen={isPermissionListOpen}
        onClose={() => setIsPermissionListOpen(false)}
        onSuccessRole={fetchRoles}
      />
      <ViewRoleModal
        isOpen={Boolean(viewingRole)}
        role={viewingRole}
        onClose={() => setViewingRole(null)}
        onEdit={(r) => setEditingRole(r)}
        onDelete={askDelete}
      />
      <EditRoleModal
        isOpen={Boolean(editingRole)}
        role={editingRole}
        onClose={() => setEditingRole(null)}
        onSuccess={() => {
          fetchRoles();
          toastr.success(
            tro.toastUpdateSuccessTitle,
            tro.toastUpdateSuccessMsg,
          );
        }}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deletingRole)}
        title={tro.deleteModalTitle}
        message={
          <>
            {tro.deleteModalPrefix} <b>“{deletingRole?.name}”</b>{" "}
            {tro.deleteModalSuffix}
          </>
        }
        confirmLabel={tro.deleteModalConfirm}
        busy={isDeleting}
        error={deleteError}
        onCancel={() => setDeletingRole(null)}
        onConfirm={handleConfirmDelete}
      />
    </Layout>
  );
}