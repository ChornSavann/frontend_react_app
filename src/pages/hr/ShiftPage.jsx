import React, { useState, useEffect, useMemo } from "react";
import {
  Clock,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Check,
  Loader2,
  RefreshCw,
  Timer,
  Hourglass,
  Sun,
  Moon,
  FileText,
  Coffee,
  CheckCircle2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import Layout from "../../components/Layout";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";
import {
  getShifts,
  createShift,
  updateShift,
  deleteShift,
} from "../../services/hr/shiftService";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.dark body,
[data-theme="dark"] body,
body.dark {
  background: #0b1918;
}

.sp {
  --ink: #0f3733; --title: #16443f; --text: #244843; --muted: #567670; --line: #d5e6e1;
  --teal: #1f8a7d; --teal-d: #176f65; --mint: #e6f4ef; --mint-b: #cce6de;
  --bg: #f6faf9; --card: #ffffff; --card-b: #e2efeb; --row-hover: #f5fbf9; --th-bg: #f8fcfa;
  --input-bg: #ffffff; --search-bg: #f7fbfa; --pill-bg: #f1f6f5;
  --ok: #2e9e72; --bad: #d9564a; --warn: #d9822b;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  color: var(--ink);
  padding: 24px;
  min-height: calc(100vh - 64px);
  background: var(--bg);
  transition: background .25s ease, color .25s ease;
}
.sp *, .sp *::before, .sp *::after { box-sizing: border-box; }

/* ---------- Dark Mode Variables ---------- */
.dark .sp,
[data-theme="dark"] .sp,
body.dark .sp {
  --ink: #e4f2ef; --title: #d7ede9; --text: #c3dbd6; --muted: #84a69f; --line: #233f3b;
  --teal: #2cb1a1; --teal-d: #38c9b8; --mint: rgba(44, 177, 161, 0.14); --mint-b: rgba(44, 177, 161, 0.28);
  --bg: #0b1918; --card: #112422; --card-b: #1c3633; --row-hover: #152c29; --th-bg: #0e1e1c;
  --input-bg: #0d1d1b; --search-bg: #0d1d1b; --pill-bg: #18302d;
}

/* ---------- header ---------- */
.sp-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 22px; }
.sp-title-wrap { display: flex; align-items: center; gap: 14px; }
.sp-icon-box { width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65); box-shadow: 0 10px 20px -8px rgba(23,111,101,.45); flex-shrink: 0; }
.sp-head h1 { margin: 0; font-size: 20px; font-weight: 600; letter-spacing: -0.01em; color: var(--title); line-height: 1.35; }
.sp-head p { margin: 2px 0 0; font-size: 13.5px; font-weight: 400; color: var(--muted); }

.sp-actions { display: flex; align-items: center; gap: 10px; }
.sp-btn-primary { all: unset; box-sizing: border-box; cursor: pointer; height: 42px; padding: 0 18px; border-radius: 12px;
  display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #fff;
  background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 8px 18px -6px rgba(23,111,101,.45);
  transition: transform .15s, box-shadow .2s; }
.sp-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 12px 22px -6px rgba(23,111,101,.55); }
.sp-btn-primary:active { transform: scale(.98); }

.sp-btn-icon { all: unset; box-sizing: border-box; cursor: pointer; width: 42px; height: 42px; border-radius: 12px;
  display: grid; place-items: center; background: var(--card); border: 1.5px solid var(--line); color: var(--text);
  transition: border-color .2s, background .2s, color .2s; }
.sp-btn-icon:hover { border-color: var(--teal); color: var(--teal-d); background: var(--mint); }

/* ---------- stats ---------- */
.sp-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; margin-bottom: 20px; }
.sp-stat { background: var(--card); border: 1px solid var(--card-b); border-radius: 18px; padding: 16px 20px;
  display: flex; align-items: center; justify-content: space-between;
  box-shadow: 0 10px 24px -18px rgba(15,55,51,.25); transition: background .25s, border-color .25s; }
.sp-stat-label { font-size: 13px; color: var(--muted); font-weight: 500; }
.sp-stat-val { font-size: 23px; font-weight: 800; color: var(--ink); margin-top: 2px; font-variant-numeric: tabular-nums; }
.sp-stat-ico { width: 42px; height: 42px; border-radius: 12px; background: var(--mint); color: var(--teal-d); display: grid; place-items: center; }

/* ---------- card & toolbar ---------- */
.sp-card { background: var(--card); border: 1px solid var(--card-b); border-radius: 20px; overflow: hidden;
  box-shadow: 0 16px 36px -22px rgba(15,55,51,.25); transition: background .25s, border-color .25s; }
.sp-toolbar { padding: 14px 18px; border-bottom: 1px solid var(--card-b); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.sp-filters { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; flex: 1; }
.sp-search { position: relative; width: 100%; max-width: 280px; display: flex; align-items: center; }
.sp-search svg { position: absolute; left: 13px; color: var(--muted); pointer-events: none; }
.sp-search input { all: unset; box-sizing: border-box; width: 100%; height: 38px; padding: 0 12px 0 38px; border-radius: 11px; font-size: 13px;
  background: var(--search-bg); border: 1.5px solid var(--line); color: var(--ink); transition: border-color .2s, background .2s, box-shadow .2s; }
.sp-search input:focus { background: var(--input-bg); border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.15); }

.sp-filter-select { height: 38px; padding: 0 12px; border-radius: 11px; font-size: 13px; font-family: inherit;
  background: var(--search-bg); border: 1.5px solid var(--line); color: var(--ink); outline: none; cursor: pointer; }
.sp-filter-select:focus { border-color: var(--teal); }
.sp-count-pill { font-size: 12.5px; font-weight: 600; color: var(--teal-d); background: var(--mint); padding: 5px 12px; border-radius: 99px; white-space: nowrap; }

/* ---------- table & sortable headers ---------- */
.sp-table-wrap { width: 100%; overflow-x: auto; }
.sp-table { width: 100%; border-collapse: collapse; text-align: left; }
.sp-table th { padding: 12px 14px; font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .03em;
  color: var(--muted); background: var(--th-bg); border-bottom: 1px solid var(--card-b); white-space: nowrap; }
.sp-table td { padding: 12px 14px; font-size: 13.5px; color: var(--text); border-bottom: 1px solid var(--card-b); vertical-align: middle; }
.sp-table tbody tr { transition: background .15s; }
.sp-table tbody tr:hover { background: var(--row-hover); }
.sp-table tbody tr:last-child td { border-bottom: none; }

.sp-th-sort { all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
  color: inherit; font: inherit; text-transform: inherit; letter-spacing: inherit; user-select: none; transition: color .15s; }
.sp-th-sort:hover { color: var(--teal-d); }
.sp-th-sort.is-active { color: var(--teal-d); }
.sp-sort-ico { opacity: 0.45; transition: opacity .15s, transform .15s; flex-shrink: 0; }
.sp-th-sort:hover .sp-sort-ico,
.sp-th-sort.is-active .sp-sort-ico { opacity: 1; color: var(--teal-d); }

.sp-badge-id { font-size: 12px; font-weight: 700; color: var(--teal-d); background: var(--mint); padding: 4px 8px; border-radius: 8px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.sp-time-pill { display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12.5px; color: var(--ink);
  background: var(--pill-bg); padding: 4px 9px; border-radius: 8px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.sp-duration-tag { display: inline-flex; align-items: center; gap: 5px; font-weight: 700; font-size: 12px; color: var(--teal-d);
  background: var(--mint); padding: 4px 9px; border-radius: 99px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.sp-grace-badge { font-weight: 600; font-size: 13px; color: var(--warn); font-variant-numeric: tabular-nums; white-space: nowrap; }
.sp-break-badge { display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }

.sp-type-pill { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 99px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.sp-type-pill.day { background: rgba(46, 158, 114, 0.14); color: #248a61; }
.sp-type-pill.night { background: rgba(99, 102, 241, 0.14); color: #4f46e5; }
.dark .sp-type-pill.day { color: #4cd49c; }
.dark .sp-type-pill.night { color: #a5b4fc; }

/* status pills */
.sp-status { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 99px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.sp-status::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.sp-status.active { background: rgba(46, 158, 114, 0.14); color: #248a61; }
.sp-status.inactive { background: rgba(217, 86, 74, 0.14); color: #c83e32; }
.dark .sp-status.active { color: #4cd49c; }
.dark .sp-status.inactive { color: #f0766b; }

.sp-row-acts { display: flex; align-items: center; justify-content: flex-end; gap: 7px; }
.sp-act { all: unset; box-sizing: border-box; cursor: pointer; width: 32px; height: 32px; border-radius: 9px;
  display: grid; place-items: center; transition: background .18s, color .18s; }
.sp-act.edit { background: var(--mint); color: var(--teal-d); }
.sp-act.edit:hover { background: var(--teal); color: #fff; }
.sp-act.del { background: rgba(217, 86, 74, 0.12); color: #e05d50; }
.sp-act.del:hover { background: var(--bad); color: #fff; }

/* ---------- empty / loading ---------- */
.sp-state { padding: 56px 20px; text-align: center; color: var(--muted); }
.sp-state-ico { width: 54px; height: 54px; margin: 0 auto 12px; border-radius: 16px; background: var(--mint); color: var(--teal-d); display: grid; place-items: center; }
.sp-state h3 { margin: 0 0 4px; font-size: 16px; font-weight: 700; color: var(--ink); }
.sp-state p { margin: 0; font-size: 13.5px; }

/* ---------- Compact Modal ---------- */
.sp-backdrop { position: fixed; inset: 0; z-index: 1200; background: rgba(6, 22, 20, .62); backdrop-filter: blur(4px);
  display: grid; place-items: center; padding: 14px; overflow-y: auto; animation: sp-fade .18s ease-out; }
@keyframes sp-fade { from { opacity: 0; } to { opacity: 1; } }

.sp-modal { width: 100%; max-width: 460px; background: var(--card); border-radius: 18px; border: 1px solid var(--card-b);
  box-shadow: 0 24px 55px -14px rgba(0,0,0,.42); overflow: hidden; margin: auto; animation: sp-pop .22s cubic-bezier(.2,.8,.2,1); }
@keyframes sp-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } to { opacity: 1; transform: none; } }

.sp-modal-head { padding: 12px 18px; border-bottom: 1px solid var(--card-b); display: flex; align-items: center; justify-content: space-between;
  background: linear-gradient(180deg, var(--th-bg), var(--card)); }
.sp-modal-title-group { display: flex; align-items: center; gap: 10px; }
.sp-modal-ico { width: 32px; height: 32px; border-radius: 9px; background: var(--mint); color: var(--teal-d);
  border: 1px solid var(--mint-b); display: grid; place-items: center; flex-shrink: 0; }
.sp-modal-head h2 { margin: 0; font-size: 15px; font-weight: 700; color: var(--ink); line-height: 1.25; }
.sp-modal-head p { margin: 1px 0 0; font-size: 11.5px; color: var(--muted); }
.sp-close { all: unset; cursor: pointer; width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; color: var(--muted); transition: .15s; }
.sp-close:hover { background: var(--pill-bg); color: var(--ink); }

.sp-modal-body { padding: 14px 18px; max-height: 78vh; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
.sp-sec { background: var(--search-bg); border: 1px solid var(--card-b); border-radius: 12px; padding: 12px; }
.sp-sec-head { display: flex; align-items: center; gap: 6px; margin-bottom: 9px; padding-bottom: 6px;
  border-bottom: 1px dashed var(--line); font-size: 11px; font-weight: 700; color: var(--teal-d); text-transform: uppercase; letter-spacing: .03em; }

.sp-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 9px; }
.sp-field.full { grid-column: 1 / -1; }
.sp-field label { display: flex; align-items: center; gap: 4px; margin-bottom: 4px; font-size: 11.5px; font-weight: 600; color: var(--ink); }
.sp-field label span { color: var(--bad); }

.sp-input-wrap { position: relative; display: flex; align-items: center; }
.sp-input-suffix { position: absolute; right: 10px; font-size: 11.5px; font-weight: 600; color: var(--muted); pointer-events: none; }
.sp-input.has-suffix { padding-right: 44px; }

.sp-input { box-sizing: border-box; width: 100%; height: 34px; padding: 0 10px; border-radius: 8px; font-size: 13px; font-family: inherit;
  background: var(--input-bg); border: 1.5px solid var(--line); color: var(--ink); outline: none; transition: border-color .2s, box-shadow .2s; }
.sp-input:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.14); }

/* Compact Toggle Pills in Modal */
.sp-status-group { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.sp-status-opt { all: unset; box-sizing: border-box; cursor: pointer; height: 34px; padding: 0 10px; border-radius: 8px;
  border: 1.5px solid var(--line); background: var(--input-bg); color: var(--muted); font-size: 12.5px; font-weight: 600;
  display: flex; align-items: center; justify-content: center; gap: 5px; transition: .18s; }
.sp-status-opt:hover { border-color: var(--teal); color: var(--ink); }
.sp-status-opt.is-selected.active { background: rgba(46, 158, 114, 0.14); border-color: #2e9e72; color: #248a61; }
.sp-status-opt.is-selected.night { background: rgba(99, 102, 241, 0.14); border-color: #4f46e5; color: #4f46e5; }
.sp-status-opt.is-selected.inactive { background: rgba(217, 86, 74, 0.14); border-color: #d9564a; color: #c83e32; }
.dark .sp-status-opt.is-selected.active { color: #4cd49c; }
.dark .sp-status-opt.is-selected.night { color: #a5b4fc; }
.dark .sp-status-opt.is-selected.inactive { color: #f0766b; }

.sp-preview-bar { margin-top: 10px; padding: 7px 10px; border-radius: 8px; background: var(--mint); border: 1px solid var(--mint-b);
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; font-size: 12px; color: var(--teal-d); font-weight: 600; }

.sp-modal-foot { padding: 10px 18px 12px; border-top: 1px solid var(--card-b); background: var(--card);
  display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.sp-foot-note { font-size: 11px; color: var(--muted); }
.sp-foot-btns { display: flex; align-items: center; gap: 8px; }
.sp-modal-foot .sp-btn-cancel,
.sp-modal-foot .sp-btn-primary,
.sp-modal-foot .sp-btn-danger { height: 34px; font-size: 13px; border-radius: 8px; }

.sp-btn-cancel { all: unset; box-sizing: border-box; cursor: pointer; height: 42px; padding: 0 14px; border-radius: 12px;
  font-size: 14px; font-weight: 600; color: var(--muted); background: var(--pill-bg); transition: background .2s, color .2s; }
.sp-btn-cancel:hover { filter: brightness(.95); color: var(--ink); }
.sp-btn-danger { all: unset; box-sizing: border-box; cursor: pointer; height: 42px; padding: 0 16px; border-radius: 12px;
  display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #fff;
  background: var(--bad); box-shadow: 0 8px 18px -6px rgba(217,86,74,.45); }
.sp-btn-danger:hover { background: #c5463a; }

.sp-spin { animation: sp-spin .8s linear infinite; }
@keyframes sp-spin { to { transform: rotate(360deg); } }

@media (max-width: 640px) {
  .sp { padding: 16px; }
  .sp-search { max-width: none; }
}
@media (max-width: 480px) {
  .sp-grid-2 { grid-template-columns: 1fr; }
}
`;

const initialForm = {
  shift_name: "",
  shift_type: "day",
  start_time: "08:00",
  end_time: "17:00",
  grace_minutes: "15",
  break_minutes: "60",
  is_active: true,
};

const parseMinutes = (timeStr) => {
  if (!timeStr) return null;
  const parts = String(timeStr).split(":");
  if (parts.length < 2) return null;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
};

const calcShiftDuration = (start, end, breakMins = 0) => {
  const s = parseMinutes(start);
  const e = parseMinutes(end);
  if (s === null || e === null) return null;
  let totalMins = e - s;
  const isOvernight = totalMins <= 0;
  if (isOvernight) totalMins += 24 * 60;

  const netMins = Math.max(0, totalMins - Number(breakMins || 0));
  const hours = Math.floor(netMins / 60);
  const mins = netMins % 60;
  return { totalMins, netMins, hours, mins, isOvernight };
};

const formatTime12 = (timeStr) => {
  if (!timeStr) return "—";
  const parts = String(timeStr).split(":");
  const h = Number(parts[0]);
  const m = String(parts[1] || "00").padStart(2, "0");
  if (Number.isNaN(h)) return timeStr;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, "0")}:${m} ${suffix}`;
};

export default function ShiftPage() {
  const { t } = useTranslation();
  const tr = t?.hr?.shifts || {};

  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  // Sort state: { key: 'id' | 'shift_name' | 'shift_type' | 'start_time' | 'end_time' | 'break_minutes' | 'net_hours' | 'grace_minutes' | 'is_active', dir: 'asc' | 'desc' }
  const [sortConfig, setSortConfig] = useState({ key: null, dir: "asc" });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getShifts();
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : [];
      setShifts(list);
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return { key: null, dir: "asc" };
    });
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown size={13} className="sp-sort-ico" />;
    }
    return sortConfig.dir === "asc" ? (
      <ArrowUp size={13} className="sp-sort-ico" />
    ) : (
      <ArrowDown size={13} className="sp-sort-ico" />
    );
  };

  const processedShifts = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = shifts.filter((s) => {
      const activeBool = Boolean(s.is_active ?? true);
      const dur = calcShiftDuration(
        s.start_time,
        s.end_time,
        s.break_minutes ?? 0
      );
      const shiftType = s.shift_type || (dur?.isOvernight ? "night" : "day");

      const matchStatus =
        filterStatus === "" ||
        (filterStatus === "active" && activeBool) ||
        (filterStatus === "inactive" && !activeBool);
      const matchType = filterType === "" || shiftType === filterType;
      const matchQuery =
        !q ||
        s.shift_name?.toLowerCase().includes(q) ||
        s.start_time?.toLowerCase().includes(q) ||
        s.end_time?.toLowerCase().includes(q);
      return matchStatus && matchType && matchQuery;
    });

    if (!sortConfig.key) return filtered;

    const getVal = (item) => {
      const breakMins = Number(item.break_minutes ?? 0);
      const dur = calcShiftDuration(item.start_time, item.end_time, breakMins);
      switch (sortConfig.key) {
        case "id":
          return Number(item.shift_id ?? item.id ?? 0);
        case "shift_name":
          return (item.shift_name || "").toLowerCase();
        case "shift_type":
          return item.shift_type || (dur?.isOvernight ? "night" : "day");
        case "start_time":
          return parseMinutes(item.start_time) ?? 0;
        case "end_time":
          return parseMinutes(item.end_time) ?? 0;
        case "break_minutes":
          return breakMins;
        case "net_hours":
          return dur?.netMins ?? 0;
        case "grace_minutes":
          return Number(item.grace_minutes ?? 0);
        case "is_active":
          return (item.is_active ?? true) ? 1 : 0;
        default:
          return "";
      }
    };

    return [...filtered].sort((a, b) => {
      const valA = getVal(a);
      const valB = getVal(b);
      if (valA < valB) return sortConfig.dir === "asc" ? -1 : 1;
      if (valA > valB) return sortConfig.dir === "asc" ? 1 : -1;
      return 0;
    });
  }, [shifts, search, filterType, filterStatus, sortConfig]);

  const stats = useMemo(() => {
    const total = shifts.length;
    let activeCount = 0;
    let totalNetMins = 0;
    let totalGrace = 0;

    shifts.forEach((s) => {
      if (s.is_active ?? true) activeCount += 1;
      const dur = calcShiftDuration(
        s.start_time,
        s.end_time,
        s.break_minutes ?? 0
      );
      if (dur) {
        totalNetMins += dur.netMins;
      }
      totalGrace += Number(s.grace_minutes ?? 0);
    });

    const avgHours =
      total > 0 ? (totalNetMins / total / 60).toFixed(1) : "0.0";
    const avgGrace = total > 0 ? Math.round(totalGrace / total) : 0;

    return {
      total,
      activeCount,
      avgHours,
      avgGrace,
    };
  }, [shifts]);

  const formDuration = useMemo(
    () =>
      calcShiftDuration(form.start_time, form.end_time, form.break_minutes || 0),
    [form.start_time, form.end_time, form.break_minutes]
  );

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (shift) => {
    const dur = calcShiftDuration(
      shift.start_time,
      shift.end_time,
      shift.break_minutes ?? 0
    );
    setEditingItem(shift);
    setForm({
      shift_name: shift.shift_name || "",
      shift_type: shift.shift_type || (dur?.isOvernight ? "night" : "day"),
      start_time: shift.start_time ? String(shift.start_time).slice(0, 5) : "",
      end_time: shift.end_time ? String(shift.end_time).slice(0, 5) : "",
      grace_minutes:
        shift.grace_minutes !== null && shift.grace_minutes !== undefined
          ? String(shift.grace_minutes)
          : "0",
      break_minutes:
        shift.break_minutes !== null && shift.break_minutes !== undefined
          ? String(shift.break_minutes)
          : "0",
      is_active: shift.is_active !== undefined ? Boolean(shift.is_active) : true,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setModalOpen(false);
    setEditingItem(null);
    setForm(initialForm);
  };

  const handleTimeChange = (field, value) => {
    setForm((f) => {
      const next = { ...f, [field]: value };
      const dur = calcShiftDuration(next.start_time, next.end_time, 0);
      if (dur) {
        next.shift_type = dur.isOvernight ? "night" : "day";
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.shift_name.trim() || !form.start_time || !form.end_time) {
      toastr.warning(
        tr.valRequired || "សូមបញ្ចូលឈ្មោះវេន ម៉ោងចូល និងម៉ោងចេញធ្វើការ"
      );
      return;
    }

    setSubmitting(true);
    const payload = {
      shift_name: form.shift_name.trim(),
      shift_type: form.shift_type || "day",
      start_time: form.start_time.slice(0, 5),
      end_time: form.end_time.slice(0, 5),
      grace_minutes:
        form.grace_minutes !== "" ? Number(form.grace_minutes) : 0,
      break_minutes:
        form.break_minutes !== "" ? Number(form.break_minutes) : 0,
      is_active: Boolean(form.is_active),
    };

    try {
      if (editingItem) {
        const id = editingItem.shift_id ?? editingItem.id;
        await updateShift(id, payload);
        toastr.success(
          tr.msgUpdateSuccess || "កែប្រែព័ត៌មានវេនធ្វើការបានជោគជ័យ!"
        );
      } else {
        await createShift(payload);
        toastr.success(tr.msgCreateSuccess || "បង្កើតវេនធ្វើការថ្មីបានជោគជ័យ!");
      }
      closeModal();
      fetchData();
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const id = deleteTarget.shift_id ?? deleteTarget.id;
      await deleteShift(id);
      toastr.success(
        (tr.msgDeleteSuccess || 'បានលុបវេនធ្វើការ "{name}" រួចរាល់!').replace(
          "{name}",
          deleteTarget.shift_name
        )
      );
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />

      <div className="sp">
        {/* Header */}
        <div className="sp-head">
          <div className="sp-title-wrap">
            <div className="sp-icon-box">
              <Clock size={22} />
            </div>
            <div>
              <h1>{tr.title || "គ្រប់គ្រងវេនធ្វើការ (Shifts)"}</h1>
              <p>
                {tr.subtitle ||
                  "កំណត់ម៉ោងចូលធ្វើការ ម៉ោងចេញ រយៈពេលសម្រាក និងអនុគ្រោះយឺត"}
              </p>
            </div>
          </div>

          <div className="sp-actions">
            <button
              type="button"
              className="sp-btn-icon"
              onClick={fetchData}
              title={tr.refresh || "ផ្ទុកទិន្នន័យឡើងវិញ"}
              aria-label={tr.refresh || "Refresh"}
            >
              <RefreshCw size={18} className={loading ? "sp-spin" : ""} />
            </button>
            <button
              type="button"
              className="sp-btn-primary"
              onClick={openCreateModal}
            >
              <Plus size={18} strokeWidth={2.5} />
              {tr.addBtn || "បន្ថែមវេនធ្វើការ"}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="sp-stats">
          <div className="sp-stat">
            <div>
              <div className="sp-stat-label">
                {tr.statTotal || "វេនធ្វើការសរុប"}
              </div>
              <div className="sp-stat-val">{stats.total}</div>
            </div>
            <div className="sp-stat-ico">
              <Clock size={20} />
            </div>
          </div>

          <div className="sp-stat">
            <div>
              <div className="sp-stat-label">
                {tr.statActive || "វេនកំពុងប្រើប្រាស់"}
              </div>
              <div className="sp-stat-val">{stats.activeCount}</div>
            </div>
            <div className="sp-stat-ico">
              <CheckCircle2 size={20} />
            </div>
          </div>

          <div className="sp-stat">
            <div>
              <div className="sp-stat-label">
                {tr.statAvgHours || "មធ្យមម៉ោងធ្វើការជាក់ស្តែង"}
              </div>
              <div className="sp-stat-val">
                {stats.avgHours} {tr.unitHourShort || "ម៉ោង"}
              </div>
            </div>
            <div className="sp-stat-ico">
              <Timer size={20} />
            </div>
          </div>

          <div className="sp-stat">
            <div>
              <div className="sp-stat-label">
                {tr.statAvgGrace || "មធ្យមអនុគ្រោះយឺត"}
              </div>
              <div className="sp-stat-val">
                {stats.avgGrace} {tr.unitMinShort || "នាទី"}
              </div>
            </div>
            <div className="sp-stat-ico">
              <Hourglass size={20} />
            </div>
          </div>
        </div>

        {/* Table Card */}
        <div className="sp-card">
          <div className="sp-toolbar">
            <div className="sp-filters">
              <div className="sp-search">
                <Search size={16} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    tr.searchPlaceholder || "ស្វែងរកតាមឈ្មោះវេន ឬម៉ោងធ្វើការ..."
                  }
                />
              </div>

              <select
                className="sp-filter-select"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="">
                  {tr.allTypes || "All Shift Types"}
                </option>
                <option value="day">{tr.typeDay || "វេនថ្ងៃ"}</option>
                <option value="night">
                  {tr.typeNight || "វេនយប់ (ឆ្លងថ្ងៃ)"}
                </option>
              </select>

              <select
                className="sp-filter-select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">
                  {tr.allStatuses || "គ្រប់ស្ថានភាពទាំងអស់"}
                </option>
                <option value="active">
                  {tr.statusActive || "ដំណើរការ (Active)"}
                </option>
                <option value="inactive">
                  {tr.statusInactive || "ផ្អាកប្រើ (Inactive)"}
                </option>
              </select>
            </div>

            <span className="sp-count-pill">
              {(tr.showingCount || "បង្ហាញ {count} វេន").replace(
                "{count}",
                processedShifts.length
              )}
            </span>
          </div>

          {loading ? (
            <div className="sp-state">
              <div className="sp-state-ico">
                <Loader2 size={24} className="sp-spin" />
              </div>
              <h3>{tr.loadingTitle || "កំពុងទាញទិន្នន័យវេនធ្វើការ..."}</h3>
              <p>{tr.loadingSub || "សូមរង់ចាំបន្តិច"}</p>
            </div>
          ) : processedShifts.length === 0 ? (
            <div className="sp-state">
              <div className="sp-state-ico">
                <Clock size={24} />
              </div>
              <h3>{tr.emptyTitle || "មិនមានទិន្នន័យវេនធ្វើការទេ"}</h3>
              <p>
                {search || filterType || filterStatus
                  ? tr.emptySearch || "រកមិនឃើញវេនធ្វើការដែលត្រូវនឹងការស្វែងរកទេ"
                  : tr.emptyDefault ||
                    "ចុចប៊ូតុង «បន្ថែមវេនធ្វើការ» ខាងលើដើម្បីចាប់ផ្តើម"}
              </p>
            </div>
          ) : (
            <div className="sp-table-wrap">
              <table className="sp-table">
                <thead>
                  <tr>
                    <th>
                      <button
                        type="button"
                        className={`sp-th-sort ${sortConfig.key === "id" ? "is-active" : ""}`}
                        onClick={() => handleSort("id")}
                      >
                        <span>{tr.colId || "លេខសម្គាល់"}</span>
                        {renderSortIcon("id")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`sp-th-sort ${sortConfig.key === "shift_name" ? "is-active" : ""}`}
                        onClick={() => handleSort("shift_name")}
                      >
                        <span>{tr.colName || "ឈ្មោះវេនធ្វើការ"}</span>
                        {renderSortIcon("shift_name")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`sp-th-sort ${sortConfig.key === "shift_type" ? "is-active" : ""}`}
                        onClick={() => handleSort("shift_type")}
                      >
                        <span>{tr.colType || "ប្រភេទវេន"}</span>
                        {renderSortIcon("shift_type")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`sp-th-sort ${sortConfig.key === "start_time" ? "is-active" : ""}`}
                        onClick={() => handleSort("start_time")}
                      >
                        <span>{tr.colStartTime || "ម៉ោងចូល"}</span>
                        {renderSortIcon("start_time")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`sp-th-sort ${sortConfig.key === "end_time" ? "is-active" : ""}`}
                        onClick={() => handleSort("end_time")}
                      >
                        <span>{tr.colEndTime || "ម៉ោងចេញ"}</span>
                        {renderSortIcon("end_time")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`sp-th-sort ${sortConfig.key === "break_minutes" ? "is-active" : ""}`}
                        onClick={() => handleSort("break_minutes")}
                      >
                        <span>{tr.colBreak || "ម៉ោងសម្រាក"}</span>
                        {renderSortIcon("break_minutes")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`sp-th-sort ${sortConfig.key === "net_hours" ? "is-active" : ""}`}
                        onClick={() => handleSort("net_hours")}
                      >
                        <span>{tr.colDuration || "ម៉ោងធ្វើការជាក់ស្តែង"}</span>
                        {renderSortIcon("net_hours")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`sp-th-sort ${sortConfig.key === "grace_minutes" ? "is-active" : ""}`}
                        onClick={() => handleSort("grace_minutes")}
                      >
                        <span>{tr.colGrace || "អនុគ្រោះយឺត"}</span>
                        {renderSortIcon("grace_minutes")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`sp-th-sort ${sortConfig.key === "is_active" ? "is-active" : ""}`}
                        onClick={() => handleSort("is_active")}
                      >
                        <span>{tr.colStatus || "ស្ថានភាព"}</span>
                        {renderSortIcon("is_active")}
                      </button>
                    </th>
                    <th style={{ textAlign: "right" }}>
                      {tr.colActions || "សកម្មភាព"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {processedShifts.map((shift, idx) => {
                    const id = shift.shift_id ?? shift.id ?? idx + 1;
                    const grace = Number(shift.grace_minutes ?? 0);
                    const breakMins = Number(shift.break_minutes ?? 0);
                    const isActive = Boolean(shift.is_active ?? true);
                    const dur = calcShiftDuration(
                      shift.start_time,
                      shift.end_time,
                      breakMins
                    );
                    const shiftType =
                      shift.shift_type || (dur?.isOvernight ? "night" : "day");

                    return (
                      <tr key={id}>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <span className="sp-badge-id">#{id}</span>
                        </td>
                        <td
                          style={{
                            whiteSpace: "nowrap",
                            fontWeight: 600,
                            color: "var(--ink)",
                          }}
                        >
                          {shift.shift_name}
                        </td>
                        <td>
                          {shiftType === "night" ? (
                            <span className="sp-type-pill night">
                              <Moon size={12} />{" "}
                              {tr.typeNight || "វេនយប់ (ឆ្លងថ្ងៃ)"}
                            </span>
                          ) : (
                            <span className="sp-type-pill day">
                              <Sun size={12} /> {tr.typeDay || "វេនថ្ងៃ"}
                            </span>
                          )}
                        </td>
                        <td>
                          <span className="sp-time-pill">
                            <Clock size={12} /> {formatTime12(shift.start_time)}
                          </span>
                        </td>
                        <td>
                          <span className="sp-time-pill">
                            <Clock size={12} /> {formatTime12(shift.end_time)}
                          </span>
                        </td>
                        <td>
                          <span className="sp-break-badge">
                            <Coffee size={13} /> {breakMins}{" "}
                            {tr.unitMinShort || "នាទី"}
                          </span>
                        </td>
                        <td>
                          {dur ? (
                            <span className="sp-duration-tag">
                              {dur.hours}h {dur.mins > 0 ? `${dur.mins}m` : ""}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          <span className="sp-grace-badge">
                            {grace} {tr.unitMinShort || "នាទី"}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`sp-status ${isActive ? "active" : "inactive"}`}
                          >
                            {isActive
                              ? tr.statusActive || "ដំណើរការ"
                              : tr.statusInactive || "ផ្អាកប្រើ"}
                          </span>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <div className="sp-row-acts">
                            <button
                              type="button"
                              className="sp-act edit"
                              onClick={() => openEditModal(shift)}
                              title={tr.editTitle || "កែប្រែ"}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="sp-act del"
                              onClick={() => setDeleteTarget(shift)}
                              title={tr.deleteTitle || "លុប"}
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

        {/* Compact Create / Edit Modal */}
        {modalOpen && (
          <div className="sp-backdrop" onClick={closeModal}>
            <div className="sp-modal" onClick={(e) => e.stopPropagation()}>
              <div className="sp-modal-head">
                <div className="sp-modal-title-group">
                  <div className="sp-modal-ico">
                    <Clock size={16} />
                  </div>
                  <div>
                    <h2>
                      {editingItem
                        ? tr.modalEditTitle || "កែប្រែវេនធ្វើការ"
                        : tr.modalCreateTitle || "បន្ថែមវេនធ្វើការថ្មី"}
                    </h2>
                    <p>
                      {editingItem
                        ? editingItem.shift_name
                        : tr.modalCreateSubtitle ||
                          "កំណត់ឈ្មោះវេន ម៉ោងធ្វើការ រយៈពេលសម្រាក និងនាទីអនុគ្រោះយឺត"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="sp-close"
                  onClick={closeModal}
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="sp-modal-body">
                  <div className="sp-sec">
                    <div className="sp-sec-head">
                      <FileText size={13} />
                      <span>
                        {tr.sectionDetails || "ព័ត៌មានវេនធ្វើការ (Shift Details)"}
                      </span>
                    </div>

                    <div className="sp-grid-2">
                      <div className="sp-field full">
                        <label htmlFor="shift_name">
                          {tr.labelName || "ឈ្មោះវេនធ្វើការ"} <span>*</span>
                        </label>
                        <input
                          id="shift_name"
                          type="text"
                          className="sp-input"
                          placeholder={
                            tr.placeholderName || "ឧ. Morning Shift, Full Day"
                          }
                          value={form.shift_name}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              shift_name: e.target.value,
                            }))
                          }
                          autoFocus
                          required
                        />
                      </div>

                      <div className="sp-field full">
                        <label>{tr.colType || "ប្រភេទវេន"}</label>
                        <div className="sp-status-group">
                          <button
                            type="button"
                            className={`sp-status-opt active ${
                              form.shift_type === "day" ? "is-selected" : ""
                            }`}
                            onClick={() =>
                              setForm((f) => ({ ...f, shift_type: "day" }))
                            }
                          >
                            <Sun size={13} />
                            {tr.typeDay || "វេនថ្ងៃ"}
                          </button>

                          <button
                            type="button"
                            className={`sp-status-opt night ${
                              form.shift_type === "night" ? "is-selected" : ""
                            }`}
                            onClick={() =>
                              setForm((f) => ({ ...f, shift_type: "night" }))
                            }
                          >
                            <Moon size={13} />
                            {tr.typeNight || "វេនយប់ (ឆ្លងថ្ងៃ)"}
                          </button>
                        </div>
                      </div>

                      <div className="sp-field">
                        <label htmlFor="start_time">
                          {tr.labelStartTime || "ម៉ោងចូលធ្វើការ"} <span>*</span>
                        </label>
                        <input
                          id="start_time"
                          type="time"
                          className="sp-input"
                          value={form.start_time}
                          onChange={(e) =>
                            handleTimeChange("start_time", e.target.value)
                          }
                          required
                        />
                      </div>

                      <div className="sp-field">
                        <label htmlFor="end_time">
                          {tr.labelEndTime || "ម៉ោងចេញធ្វើការ"} <span>*</span>
                        </label>
                        <input
                          id="end_time"
                          type="time"
                          className="sp-input"
                          value={form.end_time}
                          onChange={(e) =>
                            handleTimeChange("end_time", e.target.value)
                          }
                          required
                        />
                      </div>

                      <div className="sp-field">
                        <label htmlFor="break_minutes">
                          {tr.labelBreak || "រយៈពេលសម្រាក (Break)"}
                        </label>
                        <div className="sp-input-wrap">
                          <input
                            id="break_minutes"
                            type="number"
                            min="0"
                            max="480"
                            className="sp-input has-suffix"
                            placeholder="60"
                            value={form.break_minutes}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                break_minutes: e.target.value,
                              }))
                            }
                          />
                          <span className="sp-input-suffix">
                            {tr.unitMinShort || "នាទី"}
                          </span>
                        </div>
                      </div>

                      <div className="sp-field">
                        <label htmlFor="grace_minutes">
                          {tr.labelGrace || "រយៈពេលអនុគ្រោះយឺត"}
                        </label>
                        <div className="sp-input-wrap">
                          <input
                            id="grace_minutes"
                            type="number"
                            min="0"
                            max="180"
                            className="sp-input has-suffix"
                            placeholder="15"
                            value={form.grace_minutes}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                grace_minutes: e.target.value,
                              }))
                            }
                          />
                          <span className="sp-input-suffix">
                            {tr.unitMinShort || "នាទី"}
                          </span>
                        </div>
                      </div>

                      <div className="sp-field full">
                        <label>{tr.labelStatus || "ស្ថានភាពប្រើប្រាស់"}</label>
                        <div className="sp-status-group">
                          <button
                            type="button"
                            className={`sp-status-opt active ${
                              form.is_active ? "is-selected" : ""
                            }`}
                            onClick={() =>
                              setForm((f) => ({ ...f, is_active: true }))
                            }
                          >
                            {form.is_active && <Check size={13} />}
                            {tr.statusActive || "ដំណើរការ (Active)"}
                          </button>

                          <button
                            type="button"
                            className={`sp-status-opt inactive ${
                              !form.is_active ? "is-selected" : ""
                            }`}
                            onClick={() =>
                              setForm((f) => ({ ...f, is_active: false }))
                            }
                          >
                            {!form.is_active && <Check size={13} />}
                            {tr.statusInactive || "ផ្អាកប្រើ (Inactive)"}
                          </button>
                        </div>
                      </div>
                    </div>

                    {formDuration && (
                      <div className="sp-preview-bar">
                        <span>
                          {tr.previewDurationLabel || "ម៉ោងធ្វើការជាក់ស្តែង"}៖{" "}
                          <strong>
                            {formDuration.hours} {tr.unitHourShort || "ម៉ោង"}{" "}
                            {formDuration.mins > 0
                              ? `${formDuration.mins} ${tr.unitMinShort || "នាទី"}`
                              : ""}
                          </strong>
                        </span>
                        <span>
                          {form.shift_type === "night"
                            ? tr.typeNight || "វេនយប់ (ឆ្លងថ្ងៃ)"
                            : tr.typeDay || "វេនថ្ងៃ"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="sp-modal-foot">
                  <span className="sp-foot-note">
                    {tr.requiredNotePrefix || "សញ្ញា"}{" "}
                    <strong style={{ color: "var(--bad)" }}>*</strong>{" "}
                    {tr.requiredNoteSuffix || "តម្រូវឱ្យបំពេញជាចាំបាច់"}
                  </span>
                  <div className="sp-foot-btns">
                    <button
                      type="button"
                      className="sp-btn-cancel"
                      onClick={closeModal}
                      disabled={submitting}
                    >
                      {tr.cancelBtn || "បោះបង់"}
                    </button>
                    <button
                      type="submit"
                      className="sp-btn-primary"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={14} className="sp-spin" />
                          {tr.savingBtn || "កំពុងរក្សាទុក..."}
                        </>
                      ) : (
                        <>
                          <Check size={14} strokeWidth={2.5} />
                          {editingItem
                            ? tr.updateBtn || "រក្សាទុកការកែប្រែ"
                            : tr.createBtn || "បង្កើតវេនធ្វើការ"}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Modal */}
        {deleteTarget && (
          <div
            className="sp-backdrop"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <div
              className="sp-modal"
              style={{ maxWidth: 400 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sp-modal-head">
                <h2>{tr.deleteModalTitle || "បញ្ជាក់ការលុបវេនធ្វើការ"}</h2>
                <button
                  type="button"
                  className="sp-close"
                  onClick={() => !deleting && setDeleteTarget(null)}
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="sp-modal-body">
                <p style={{ margin: 0, fontSize: 13.5, color: "var(--text)" }}>
                  {tr.deleteConfirmText || "តើអ្នកពិតជាចង់លុបវេនធ្វើការ"}{" "}
                  <strong style={{ color: "var(--ink)" }}>
                    "{deleteTarget.shift_name}"
                  </strong>{" "}
                  ?
                </p>
              </div>
              <div className="sp-modal-foot">
                <button
                  type="button"
                  className="sp-btn-cancel"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                >
                  {tr.cancelBtn || "បោះបង់"}
                </button>
                <button
                  type="button"
                  className="sp-btn-danger"
                  onClick={confirmDelete}
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <Loader2 size={14} className="sp-spin" />
                      {tr.deletingBtn || "កំពុងលុប..."}
                    </>
                  ) : (
                    <>
                      <Trash2 size={14} />
                      {tr.deleteBtn || "លុបចេញ"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}