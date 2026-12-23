// src/pages/SupplierPage.jsx
import React, { useEffect, useState, useMemo } from "react";
import Sidebar, { SIDEBAR_WIDTH } from "../components/Sidebar";
import Appbar from "../components/Appbar";
import { listSuppliers, deleteSupplier } from "../services/supplierService";
import CreateSupplierModal from "./suppliers/CreateSupplierModal";
import EditSupplierModal from "./suppliers/EditSupplierModal";
import ViewSupplierModal from "./suppliers/ViewSupplierModal";
import ToastrContainer, { toastr, sweetConfirm } from "../components/Toastr";
import { useTranslation } from "../utils/translations";
import {
  Search,
  Building2,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Plus,
  Pencil,
  Eye,
  Trash2,
  X,
  Phone,
  Mail,
  Globe,
  MapPin,
} from "lucide-react";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.sup {
  --bg-page: #f2f7f5;
  --surface: #ffffff;
  --surface-2: #f7fbfa;
  --surface-3: #eef6f3;
  --row-hover: #f5fbf9;
  --ink: #0f3733;
  --text: #26514b;
  --muted: #5b7873;
  --teal: #1f8a7d;
  --teal-d: #176f65;
  --mint: #e4f3ee;
  --mint-hover: #cfeadf;
  --line: #dcebe6;
  --line-soft: #eef4f2;
  --line-strong: #c8ded7;
  --input-bg: #f6faf8;
  --input-border: #d3e4df;
  --stat-t1-bg: #dff1ea; --stat-t1-fg: #176f65;
  --stat-t2-bg: #dcfce7; --stat-t2-fg: #15803d;
  --stat-t3-bg: #eef1f1; --stat-t3-fg: #5b6f6b;
  --badge-on-bg: #dcfce7; --badge-on-fg: #15803d;
  --badge-off-bg: #eef1f1; --badge-off-fg: #5b6f6b;
  --danger-bg: #fde8e6; --danger-fg: #b42318; --danger-line: #fcd5cf;
  --skel-1: #eaf3f0; --skel-2: #f7fbfa;
  --card-shadow: 0 10px 26px -18px rgba(14, 90, 81, 0.35);

  position: fixed;
  inset: 0;
  z-index: 1;
  overflow-x: hidden;
  overflow-y: auto;
  display: block;
  margin: 0;
  padding: 0;
  max-width: none;
  text-align: left;
  color: var(--ink);
  color-scheme: light;
  line-height: 1.55;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  background: radial-gradient(760px 380px at 92% -6%, rgba(127, 209, 194, 0.2), transparent 70%), var(--bg-page);
}

html.dark .sup,
body.dark .sup,
[data-theme="dark"] .sup,
.dark .sup {
  --bg-page: #0b1514;
  --surface: #11211f;
  --surface-2: #162926;
  --surface-3: #1c3330;
  --row-hover: #152825;
  --ink: #ecfdf5;
  --text: #cbd5e1;
  --muted: #8ca8a3;
  --teal: #25a999;
  --teal-d: #34d399;
  --mint: rgba(37, 169, 153, 0.16);
  --mint-hover: rgba(37, 169, 153, 0.26);
  --line: #1f3834;
  --line-soft: #182d2a;
  --line-strong: #2a4944;
  --input-bg: #0e1b19;
  --input-border: #26423e;
  --stat-t1-bg: rgba(37, 169, 153, 0.16); --stat-t1-fg: #34d399;
  --stat-t2-bg: rgba(34, 197, 94, 0.16); --stat-t2-fg: #4ade80;
  --stat-t3-bg: rgba(148, 163, 184, 0.14); --stat-t3-fg: #94a3b8;
  --badge-on-bg: rgba(34, 197, 94, 0.16); --badge-on-fg: #4ade80;
  --badge-off-bg: rgba(148, 163, 184, 0.14); --badge-off-fg: #94a3b8;
  --danger-bg: rgba(239, 68, 68, 0.16); --danger-fg: #f87171; --danger-line: rgba(239, 68, 68, 0.32);
  --skel-1: #162926; --skel-2: #1f3834;
  --card-shadow: 0 14px 30px -16px rgba(0, 0, 0, 0.65);
  background: var(--bg-page);
  color-scheme: dark;
}

.sup *, .sup *::before, .sup *::after { box-sizing: border-box; }
.sup-main { min-height: 100%; display: flex; flex-direction: column; min-width: 0; transition: margin-left .26s cubic-bezier(.4,0,.2,1); }
.sup-body { padding: 18px 22px 32px; }

.sup-in { animation: sup-rise .5s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--d, 0) * 60ms); }
@keyframes sup-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }

/* ---------- header ---------- */
.sup-head { display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 16px; }
.sup-titlewrap { display: flex; align-items: center; gap: 12px; }
.sup-titleico {
  width: 44px; height: 44px; border-radius: 13px; flex-shrink: 0; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65);
  box-shadow: 0 10px 18px -10px rgba(23,111,101,.6), inset 0 1px 0 rgba(255,255,255,.32);
}
.sup .sup-title { margin: 0; font-size: 20px; line-height: 1.35; font-weight: 800; color: var(--ink); }
.sup .sup-title small { font-weight: 600; font-size: 13px; color: var(--muted); margin-left: 7px; }
.sup .sup-sub { margin: 1px 0 0; color: var(--muted); font-size: 12.5px; line-height: 1.5; max-width: 620px; }
.sup-actions { display: flex; gap: 8px; flex-wrap: wrap; }

.sup-btn {
  all: unset; box-sizing: border-box; cursor: pointer; position: relative; overflow: hidden;
  display: inline-flex; align-items: center; gap: 7px; height: 38px; padding: 0 15px;
  border-radius: 11px; font-family: inherit; font-weight: 700; font-size: 13px;
  transition: transform .15s, box-shadow .22s, background .2s, border-color .2s;
}
.sup-btn:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.sup-btn.primary { color: #fff; background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 8px 16px -8px rgba(23,111,101,.55); }
.sup-btn.primary::after {
  content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; transform: skewX(-20deg);
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.26), transparent); transition: left .7s ease;
}
.sup-btn.primary:hover::after { left: 130%; }
.sup-btn.primary:hover { transform: translateY(-1px); box-shadow: 0 12px 20px -10px rgba(23,111,101,.6); }
.sup-btn.ghost { color: var(--text); background: var(--surface); box-shadow: inset 0 0 0 1.5px var(--line-strong); }
.sup-btn.ghost:hover { background: var(--mint); box-shadow: inset 0 0 0 1.5px var(--teal); color: var(--teal-d); }
.sup-btn:active { transform: scale(.98); }
.sup-btn:disabled { opacity: .65; cursor: not-allowed; }
.sup-spin { animation: sup-spin .8s linear infinite; }
@keyframes sup-spin { to { transform: rotate(360deg); } }

/* ---------- stat cards ---------- */
.sup-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; margin-bottom: 16px; }
.sup-stat {
  display: flex; align-items: center; gap: 12px; padding: 13px 16px;
  background: var(--surface); border: 1px solid var(--line); border-radius: 14px;
  box-shadow: var(--card-shadow); transition: transform .2s, box-shadow .2s;
}
.sup-stat:hover { transform: translateY(-2px); }
.sup-statico { width: 40px; height: 40px; border-radius: 12px; flex-shrink: 0; display: grid; place-items: center; }
.sup-statico.t1 { background: var(--stat-t1-bg); color: var(--stat-t1-fg); }
.sup-statico.t2 { background: var(--stat-t2-bg); color: var(--stat-t2-fg); }
.sup-statico.t3 { background: var(--stat-t3-bg); color: var(--stat-t3-fg); }
.sup-statlabel { font-size: 12px; color: var(--muted); font-weight: 600; }
.sup-statnum { font-size: 20px; line-height: 1.25; font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; }
.sup-statnum small { font-size: 11.5px; font-weight: 600; color: var(--muted); margin-left: 4px; }

/* ---------- panel: toolbar + table ---------- */
.sup-panel {
  background: var(--surface); border: 1px solid var(--line); border-radius: 16px;
  overflow: hidden; box-shadow: var(--card-shadow);
}
.sup-toolbar {
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
  padding: 12px 16px; border-bottom: 1px solid var(--line); background: var(--surface-2);
}
.sup-search { position: relative; flex: 1 1 250px; max-width: 440px; display: flex; align-items: center; }
.sup-search > svg { position: absolute; left: 12px; color: var(--muted); pointer-events: none; transition: color .2s; }
.sup-search:focus-within > svg { color: var(--teal); }
.sup-search input {
  width: 100%; height: 38px; padding: 0 36px 0 36px; font-size: 13px; font-family: inherit;
  color: var(--ink); background: var(--input-bg); border: 1.5px solid var(--input-border);
  border-radius: 10px; outline: none; transition: border-color .2s, box-shadow .2s, background .2s;
}
.sup-search input::placeholder { color: var(--muted); opacity: .75; }
.sup-search input:hover { border-color: var(--line-strong); }
.sup-search input:focus { background: var(--surface); border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.14); }
.sup-clear {
  all: unset; cursor: pointer; position: absolute; right: 6px; width: 26px; height: 26px;
  display: grid; place-items: center; border-radius: 7px; color: var(--muted); transition: background .2s, color .2s;
}
.sup-clear:hover { background: var(--mint); color: var(--teal-d); }
.sup-clear:focus-visible { outline: 2px solid var(--teal); }

.sup-seg { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 3px; background: var(--surface-3); border: 1px solid var(--line); border-radius: 11px; }
.sup-seg button {
  all: unset; cursor: pointer; height: 31px; padding: 0 10px 0 12px; display: inline-flex; align-items: center; gap: 6px;
  border-radius: 8px; font-family: inherit; font-size: 12.5px; font-weight: 600; color: var(--muted); white-space: nowrap;
  transition: background .2s, color .2s, box-shadow .2s;
}
.sup-seg button:hover { color: var(--ink); }
.sup-seg button:focus-visible { outline: 2px solid var(--teal); outline-offset: 1px; }
.sup-seg button.on { background: var(--surface); color: var(--teal-d); box-shadow: 0 3px 8px -4px rgba(0,0,0,.2); }
.sup-seg .n { font-size: 11px; padding: 0 7px; border-radius: 99px; background: var(--mint); color: var(--teal-d); font-variant-numeric: tabular-nums; }
.sup-count { margin-left: auto; font-size: 12px; color: var(--muted); }
.sup-count b { color: var(--ink); font-weight: 700; }

.sup-tablewrap { overflow-x: auto; }
.sup-table { width: 100%; min-width: 1000px; border-collapse: collapse; text-align: left; }
.sup-table th {
  padding: 11px 14px; background: var(--surface-2); color: var(--muted);
  font-size: 11.5px; font-weight: 700; letter-spacing: .25px; white-space: nowrap;
  border-bottom: 1px solid var(--line);
}
.sup-table td {
  padding: 11px 14px; font-size: 13px; border-bottom: 1px solid var(--line-soft); vertical-align: middle;
}
.sup-table tbody tr:last-child td { border-bottom: 0; }
.sup-row { animation: sup-fadein .35s ease both; animation-delay: calc(min(var(--i), 12) * 25ms); transition: background .15s; }
.sup-row:hover { background: var(--row-hover); }
@keyframes sup-fadein { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }

.sup-idx { color: var(--muted); font-weight: 600; font-variant-numeric: tabular-nums; font-size: 12.5px; }
.sup-co { display: flex; align-items: center; gap: 10px; }
.sup-avbtn { all: unset; cursor: pointer; display: block; flex-shrink: 0; border-radius: 11px; transition: transform .15s; }
.sup-avbtn:hover { transform: scale(1.06); }
.sup-avbtn:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.sup-av {
  display: grid; place-items: center; width: 38px; height: 38px; border-radius: 11px;
  color: #fff; font-weight: 800; font-size: 15px;
  background: linear-gradient(145deg, #3bb5a4, #1a7d70);
}
.sup-name { all: unset; cursor: pointer; display: block; font-weight: 700; font-size: 13.5px; color: var(--ink); transition: color .15s; }
.sup-name:hover { color: var(--teal-d); text-decoration: underline; text-underline-offset: 3px; }
.sup-name:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; border-radius: 4px; }
.sup-id { font-size: 11.5px; color: var(--muted); margin-top: 1px; }
.sup-contact { font-weight: 600; color: var(--text); }
.sup-line { display: flex; align-items: center; gap: 6px; max-width: 220px; }
.sup-line span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sup-line svg { flex-shrink: 0; }
.sup-phone { color: var(--teal-d); font-weight: 700; font-size: 12.5px; }
.sup-mail { color: var(--muted); font-size: 12px; margin-top: 2px; }
.sup-addr { color: var(--text); font-size: 12.5px; max-width: 210px; }
.sup-dash { color: var(--muted); opacity: .55; }
.sup-link {
  display: inline-flex; align-items: center; gap: 6px; max-width: 180px;
  padding: 3px 10px 3px 8px; border-radius: 99px; background: var(--mint); color: var(--teal-d);
  font-size: 12px; font-weight: 700; text-decoration: none; transition: background .2s, transform .15s;
}
.sup-link span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sup-link svg { flex-shrink: 0; }
.sup-link:hover { background: var(--mint-hover); transform: translateY(-1px); }
.sup-link:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

.sup-badge { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 99px; font-size: 11.5px; font-weight: 700; }
.sup-badge::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.sup-badge.on { background: var(--badge-on-bg); color: var(--badge-on-fg); }
.sup-badge.off { background: var(--badge-off-bg); color: var(--badge-off-fg); }

.sup-acts { display: inline-flex; gap: 3px; }
.sup-act {
  all: unset; cursor: pointer; width: 32px; height: 32px; display: grid; place-items: center;
  border-radius: 9px; color: var(--muted); transition: background .16s, color .16s, transform .15s;
}
.sup-act:hover { background: var(--mint); color: var(--teal-d); transform: translateY(-1px); }
.sup-act.danger:hover { background: var(--danger-bg); color: var(--danger-fg); }
.sup-act:focus-visible { outline: 2px solid var(--teal); outline-offset: 1px; }

/* ---------- states ---------- */
.sup-error {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  margin-bottom: 14px; padding: 11px 14px; border-radius: 12px;
  background: var(--danger-bg); color: var(--danger-fg); border: 1px solid var(--danger-line);
  font-size: 13px; font-weight: 600; animation: sup-fadein .3s ease both;
}
.sup-error button {
  all: unset; cursor: pointer; font-weight: 700; padding: 4px 11px; border-radius: 8px;
  background: var(--surface); color: var(--danger-fg); box-shadow: inset 0 0 0 1px var(--danger-line);
}
.sup-error button:hover { filter: brightness(.97); }
.sup-skel-row { display: flex; align-items: center; gap: 20px; padding: 13px 16px; border-bottom: 1px solid var(--line-soft); }
.sup-skel {
  height: 13px; border-radius: 7px;
  background: linear-gradient(90deg, var(--skel-1) 25%, var(--skel-2) 37%, var(--skel-1) 63%);
  background-size: 400% 100%; animation: sup-shim 1.4s ease infinite;
}
@keyframes sup-shim { from { background-position: 100% 0; } to { background-position: 0 0; } }
.sup-empty { padding: 48px 20px 52px; text-align: center; }
.sup-emptyico {
  width: 62px; height: 62px; margin: 0 auto 12px; border-radius: 20px;
  display: grid; place-items: center; background: var(--mint); color: var(--teal-d);
  animation: sup-float 4s ease-in-out infinite alternate;
}
@keyframes sup-float { from { transform: translateY(0); } to { transform: translateY(-5px); } }
.sup .sup-emptytitle { margin: 0 0 4px; font-size: 15.5px; font-weight: 700; color: var(--ink); }
.sup-emptytext { margin: 0 0 16px; color: var(--muted); font-size: 13px; }

@media (max-width: 720px) {
  .sup-body { padding: 14px 12px 26px; }
  .sup .sup-title small { display: block; margin: 0; }
  .sup-count { margin-left: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .sup *, .sup *::before, .sup *::after {
    animation-duration: .01ms !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}
`;

function safeUrl(raw) {
  if (!raw) return null;
  const t = String(raw).trim();
  if (!t) return null;
  if (/^https?:\/\//i.test(t)) return t;
  if (/^[a-z][a-z0-9+.-]*:/i.test(t)) return null;
  return `https://${t}`;
}

function hostOf(url, fallback) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return fallback;
  }
}

export default function SupplierPage() {
  const { lang, t } = useTranslation();
  const tsup = t.suppliers;

  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_WIDTH);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [viewingSupplier, setViewingSupplier] = useState(null);
  const [editingSupplier, setEditingSupplier] = useState(null);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await listSuppliers();
      const items =
        res?.data || res?.suppliers || (Array.isArray(res) ? res : []);
      setSuppliers(Array.isArray(items) ? items : []);
    } catch (error) {
      console.error("Error fetching suppliers:", error);
      const msg = error.message || tsup.fetchError;
      setErrorMsg(msg);
      toastr.error(tsup.toastErrorTitle, msg);
    } finally {
      setLoading(false);
    }
  };

  // មុខងារលុបអ្នកផ្គត់ផ្គង់ដោយប្រើ Sweet Confirm & Toastr
  const handleDelete = async (sup) => {
    const label = sup.company || sup.name;
    const confirmed = await sweetConfirm({
      title: tsup.confirmDeleteTitle,
      text: tsup.confirmDeleteText(label),
      confirmText: tsup.confirmDeleteBtn,
      cancelText: tsup.cancelBtn,
      type: "danger",
    });

    if (confirmed) {
      try {
        await deleteSupplier(sup.id);
        setSuppliers((prev) => prev.filter((item) => item.id !== sup.id));
        toastr.success(tsup.toastDeleteSuccessTitle, tsup.toastDeleteSuccessMsg(label));
      } catch (err) {
        toastr.error(tsup.toastErrorTitle, err?.message || tsup.toastDeleteErrorMsg);
      }
    }
  };

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((s) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        s.name?.toLowerCase().includes(q) ||
        s.company?.toLowerCase().includes(q) ||
        s.contact_name?.toLowerCase().includes(q) ||
        s.phone?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.address?.toLowerCase().includes(q);

      const isActive = Number(s.is_active ?? 1) === 1;
      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && isActive) ||
        (statusFilter === "inactive" && !isActive);

      return matchSearch && matchStatus;
    });
  }, [suppliers, search, statusFilter]);

  const stats = useMemo(() => {
    const total = suppliers.length;
    const active = suppliers.filter(
      (s) => Number(s.is_active ?? 1) === 1,
    ).length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [suppliers]);

  const statCards = [
    {
      label: tsup.statTotal,
      value: stats.total,
      icon: Building2,
      tone: "t1",
    },
    {
      label: tsup.statActive,
      value: stats.active,
      icon: CheckCircle2,
      tone: "t2",
    },
    {
      label: tsup.statInactive,
      value: stats.inactive,
      icon: XCircle,
      tone: "t3",
    },
  ];

  const filters = [
    { key: "all", label: tsup.filterAll, n: stats.total },
    { key: "active", label: tsup.filterActive, n: stats.active },
    { key: "inactive", label: tsup.filterInactive, n: stats.inactive },
  ];

  const hasSearch = search.trim() !== "";
  const hasFilter = hasSearch || statusFilter !== "all";
  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
  };

  return (
    <>
      <style>{css}</style>
      <ToastrContainer />
      <div className="sup">
        <Sidebar onCollapseChange={(_, width) => setSidebarWidth(width)} />

        <div className="sup-main" style={{ marginLeft: `${sidebarWidth}px` }}>
          <Appbar />

          <div className="sup-body">
            {/* Header & Action Buttons */}
            <div className="sup-head sup-in" style={{ "--d": 0 }}>
              <div className="sup-titlewrap">
                <div className="sup-titleico">
                  <Building2 size={22} strokeWidth={2} />
                </div>
                <div>
                  <h2 className="sup-title">
                    {tsup.heading}
                    {lang === "km" && <small>Suppliers</small>}
                  </h2>
                  <p className="sup-sub">{tsup.subHeading}</p>
                </div>
              </div>

              <div className="sup-actions">
                <button
                  className="sup-btn ghost"
                  onClick={fetchSuppliers}
                  disabled={loading}
                >
                  <RefreshCw size={15} className={loading ? "sup-spin" : ""} />
                  <span>{tsup.refresh}</span>
                </button>
                <button
                  className="sup-btn primary"
                  onClick={() => setIsCreateOpen(true)}
                >
                  <Plus size={16} strokeWidth={2.4} />
                  <span>{tsup.addNew}</span>
                </button>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="sup-stats">
              {statCards.map((c, i) => {
                const Icon = c.icon;
                return (
                  <div
                    className="sup-stat sup-in"
                    style={{ "--d": i + 1 }}
                    key={c.label}
                  >
                    <div className={`sup-statico ${c.tone}`}>
                      <Icon size={20} strokeWidth={2} />
                    </div>
                    <div>
                      <div className="sup-statlabel">{c.label}</div>
                      <div className="sup-statnum">
                        {c.value}
                        <small>{tsup.companySuffix}</small>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {errorMsg && (
              <div className="sup-error" role="alert">
                <span>{errorMsg}</span>
                <button type="button" onClick={fetchSuppliers}>
                  {tsup.tryAgain}
                </button>
              </div>
            )}

            {/* Search & Status Filter + Suppliers Table */}
            <div className="sup-panel sup-in" style={{ "--d": 4 }}>
              <div className="sup-toolbar">
                <div className="sup-search">
                  <Search size={15} />
                  <input
                    type="text"
                    placeholder={tsup.searchPlaceholder}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label={tsup.searchPlaceholder}
                  />
                  {hasSearch && (
                    <button
                      type="button"
                      className="sup-clear"
                      onClick={() => setSearch("")}
                      aria-label={tsup.clearSearch}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div
                  className="sup-seg"
                  role="group"
                  aria-label="Filter by status"
                >
                  {filters.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      className={statusFilter === f.key ? "on" : ""}
                      aria-pressed={statusFilter === f.key}
                      onClick={() => setStatusFilter(f.key)}
                    >
                      {f.label}
                      <span className="n">{f.n}</span>
                    </button>
                  ))}
                </div>

                {!loading && (
                  <div className="sup-count">
                    {tsup.showing} <b>{filteredSuppliers.length}</b> /{" "}
                    {suppliers.length} {tsup.companySuffix}
                  </div>
                )}
              </div>

              {loading ? (
                <div aria-busy="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div className="sup-skel-row" key={i}>
                      <div className="sup-skel" style={{ width: 22 }} />
                      <div
                        className="sup-skel"
                        style={{ width: 38, height: 38, borderRadius: 11 }}
                      />
                      <div className="sup-skel" style={{ width: "16%" }} />
                      <div className="sup-skel" style={{ width: "12%" }} />
                      <div className="sup-skel" style={{ width: "14%" }} />
                      <div
                        className="sup-skel"
                        style={{ width: "12%", marginLeft: "auto" }}
                      />
                    </div>
                  ))}
                </div>
              ) : filteredSuppliers.length === 0 ? (
                <div className="sup-empty">
                  <div className="sup-emptyico">
                    <Building2 size={28} strokeWidth={1.7} />
                  </div>
                  <h3 className="sup-emptytitle">
                    {hasFilter ? tsup.emptyFilter : tsup.emptyNoFilter}
                  </h3>
                  <p className="sup-emptytext">
                    {hasFilter ? tsup.emptySubFilter : tsup.emptySubNoFilter}
                  </p>
                  {hasFilter ? (
                    <button className="sup-btn ghost" onClick={clearFilters}>
                      <X size={15} />
                      <span>{tsup.clearFilters}</span>
                    </button>
                  ) : (
                    <button
                      className="sup-btn primary"
                      onClick={() => setIsCreateOpen(true)}
                    >
                      <Plus size={16} strokeWidth={2.4} />
                      <span>{tsup.addNew}</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="sup-tablewrap">
                  <table className="sup-table">
                    <thead>
                      <tr>
                        <th style={{ width: 48 }}>#</th>
                        <th>{tsup.colCompany}</th>
                        <th>{tsup.colContact}</th>
                        <th>{tsup.colPhoneEmail}</th>
                        <th>{tsup.colWebsite}</th>
                        <th>{tsup.colAddress}</th>
                        <th style={{ textAlign: "center" }}>{tsup.colStatus}</th>
                        <th style={{ textAlign: "center" }}>{tsup.colActions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSuppliers.map((sup, index) => {
                        const isActive = Number(sup.is_active ?? 1) === 1;
                        const title = sup.company || sup.name;
                        const initial = (title || "S")
                          .trim()
                          .charAt(0)
                          .toUpperCase();
                        const href = safeUrl(sup.website);

                        return (
                          <tr
                            className="sup-row"
                            style={{ "--i": index }}
                            key={sup.id || index}
                          >
                            <td className="sup-idx">{index + 1}</td>

                            {/* Company & Name */}
                            <td>
                              <div className="sup-co">
                                <button
                                  type="button"
                                  className="sup-avbtn"
                                  onClick={() => setViewingSupplier(sup)}
                                  aria-label={`${tsup.viewTitle} ${title}`}
                                >
                                  <span className="sup-av">{initial}</span>
                                </button>
                                <div>
                                  <button
                                    type="button"
                                    className="sup-name"
                                    onClick={() => setViewingSupplier(sup)}
                                  >
                                    {title}
                                  </button>
                                  <div className="sup-id">
                                    {sup.company && sup.name
                                      ? `${sup.name} · `
                                      : ""}
                                    ID: #{sup.id}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Contact Name */}
                            <td className="sup-contact">
                              {sup.contact_name || sup.name || "-"}
                            </td>

                            {/* Phone & Email */}
                            <td>
                              <div className="sup-line sup-phone">
                                <Phone size={12} />
                                <span>{sup.phone || "-"}</span>
                              </div>
                              {sup.email && (
                                <div
                                  className="sup-line sup-mail"
                                  title={sup.email}
                                >
                                  <Mail size={11} />
                                  <span>{sup.email}</span>
                                </div>
                              )}
                            </td>

                            {/* Website */}
                            <td>
                              {href ? (
                                <a
                                  className="sup-link"
                                  href={href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={href}
                                >
                                  <Globe size={12} />
                                  <span>{hostOf(href, tsup.websiteFallback)}</span>
                                </a>
                              ) : (
                                <span className="sup-dash">-</span>
                              )}
                            </td>

                            {/* Address */}
                            <td>
                              {sup.address ? (
                                <div
                                  className="sup-line sup-addr"
                                  title={sup.address}
                                >
                                  <MapPin size={13} color="var(--muted)" />
                                  <span>{sup.address}</span>
                                </div>
                              ) : (
                                <span className="sup-dash">-</span>
                              )}
                            </td>

                            {/* Status */}
                            <td style={{ textAlign: "center" }}>
                              <span
                                className={`sup-badge ${isActive ? "on" : "off"}`}
                              >
                                {isActive ? tsup.statusActive : tsup.statusInactive}
                              </span>
                            </td>

                            {/* Actions (View, Edit, Delete) */}
                            <td style={{ textAlign: "center" }}>
                              <div className="sup-acts">
                                <button
                                  type="button"
                                  className="sup-act"
                                  onClick={() => setViewingSupplier(sup)}
                                  title={tsup.viewTitle}
                                  aria-label={`${tsup.viewTitle} ${title}`}
                                >
                                  <Eye size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="sup-act"
                                  onClick={() => setEditingSupplier(sup)}
                                  title={tsup.editTitle}
                                  aria-label={`${tsup.editTitle} ${title}`}
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="sup-act danger"
                                  onClick={() => handleDelete(sup)}
                                  title={tsup.deleteTitle}
                                  aria-label={`${tsup.deleteTitle} ${title}`}
                                >
                                  <Trash2 size={15} />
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
            </div>
          </div>
        </div>

        {/* Modal បង្កើតអ្នកផ្គត់ផ្គង់ថ្មី */}
        <CreateSupplierModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onSuccess={() => {
            fetchSuppliers();
            toastr.success(tsup.toastCreateSuccessTitle, tsup.toastCreateSuccessMsg);
          }}
        />

        {/* Modal មើលព័ត៌មានលម្អិតអ្នកផ្គត់ផ្គង់ */}
        <ViewSupplierModal
          isOpen={Boolean(viewingSupplier)}
          supplier={viewingSupplier}
          onClose={() => setViewingSupplier(null)}
          onEdit={(s) => setEditingSupplier(s)}
          onDelete={handleDelete}
        />

        {/* Modal កែប្រែព័ត៌មានអ្នកផ្គត់ផ្គង់ */}
        <EditSupplierModal
          isOpen={Boolean(editingSupplier)}
          supplier={editingSupplier}
          onClose={() => setEditingSupplier(null)}
          onSuccess={() => {
            fetchSuppliers();
            toastr.success(tsup.toastUpdateSuccessTitle, tsup.toastUpdateSuccessMsg);
          }}
        />
      </div>
    </>
  );
}