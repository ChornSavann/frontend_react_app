import React, { useState, useEffect, useMemo } from "react";
import {
  CalendarCheck,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Check,
  Loader2,
  UserCheck,
  Clock,
  AlertCircle,
  UserX,
  RefreshCw,
  LogIn,
  LogOut,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Building2,
} from "lucide-react";
import Layout from "../../components/Layout";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";
import { getAssetUrl } from "../../services/api";
import {
  getAttendanceLogs,
  createAttendanceLog,
  updateAttendanceLog,
  deleteAttendanceLog,
  checkInEmployee,
  checkOutEmployee,
} from "../../services/hr/attendanceService";
import { getEmployees } from "../../services/hr/employeeService";
import { getDepartments } from "../../services/hr/departmentService";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.dark body,
[data-theme="dark"] body,
body.dark {
  background: #0b1918;
}

.at {
  --ink: #0f3733; --title: #16443f; --text: #244843; --muted: #567670; --line: #d5e6e1;
  --teal: #1f8a7d; --teal-d: #176f65; --mint: #e6f4ef; --mint-b: #cce6de;
  --bg: #f6faf9; --card: #ffffff; --card-b: #e2efeb; --row-hover: #f5fbf9; --th-bg: #f8fcfa;
  --input-bg: #ffffff; --search-bg: #f7fbfa; --pill-bg: #f1f6f5;
  --ok: #2e9e72; --bad: #d9564a; --warn: #d9822b; --info: #2563eb;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  color: var(--ink);
  padding: 22px;
  min-height: calc(100vh - 64px);
  background: var(--bg);
  transition: background .25s ease, color .25s ease;
}
.at *, .at *::before, .at *::after { box-sizing: border-box; }

/* ---------- Dark Mode Variables ---------- */
.dark .at,
[data-theme="dark"] .at,
body.dark .at {
  --ink: #e4f2ef; --title: #d7ede9; --text: #c3dbd6; --muted: #84a69f; --line: #233f3b;
  --teal: #2cb1a1; --teal-d: #38c9b8; --mint: rgba(44, 177, 161, 0.14); --mint-b: rgba(44, 177, 161, 0.28);
  --bg: #0b1918; --card: #112422; --card-b: #1c3633; --row-hover: #152c29; --th-bg: #0e1e1c;
  --input-bg: #0d1d1b; --search-bg: #0d1d1b; --pill-bg: #18302d;
  color-scheme: dark;
}

/* ---------- header ---------- */
.at-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 20px; }
.at-title-wrap { display: flex; align-items: center; gap: 14px; }
.at-icon-box { width: 44px; height: 44px; border-radius: 13px; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65); box-shadow: 0 9px 18px -7px rgba(23,111,101,.45); flex-shrink: 0; }
.at-head h1 { margin: 0; font-size: 19.5px; font-weight: 600; letter-spacing: -0.01em; color: var(--title); line-height: 1.35; }
.at-head p { margin: 2px 0 0; font-size: 13.5px; font-weight: 400; color: var(--muted); }

.at-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 9px; }
.at-btn-primary { all: unset; box-sizing: border-box; cursor: pointer; height: 40px; padding: 0 17px; border-radius: 11px;
  display: inline-flex; align-items: center; gap: 7px; font-size: 13.5px; font-weight: 600; color: #fff;
  background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 7px 16px -6px rgba(23,111,101,.45);
  transition: transform .15s, box-shadow .2s; }
.at-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 11px 20px -6px rgba(23,111,101,.55); }
.at-btn-primary:active { transform: scale(.98); }

.at-btn-quick { all: unset; box-sizing: border-box; cursor: pointer; height: 40px; padding: 0 15px; border-radius: 11px;
  display: inline-flex; align-items: center; gap: 7px; font-size: 13px; font-weight: 600;
  background: var(--card); border: 1.5px solid var(--mint-b); color: var(--teal-d);
  transition: border-color .2s, background .2s, transform .15s; }
.at-btn-quick:hover { border-color: var(--teal); background: var(--mint); transform: translateY(-1px); }

.at-btn-icon { all: unset; box-sizing: border-box; cursor: pointer; width: 40px; height: 40px; border-radius: 11px;
  display: grid; place-items: center; background: var(--card); border: 1.5px solid var(--line); color: var(--text);
  transition: border-color .2s, background .2s, color .2s; }
.at-btn-icon:hover { border-color: var(--teal); color: var(--teal-d); background: var(--mint); }

/* ---------- stats ---------- */
.at-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(205px, 1fr)); gap: 14px; margin-bottom: 18px; }
.at-stat { background: var(--card); border: 1px solid var(--card-b); border-radius: 16px; padding: 15px 18px;
  display: flex; align-items: center; justify-content: space-between;
  box-shadow: 0 10px 24px -18px rgba(15,55,51,.25); transition: background .25s, border-color .25s; }
.at-stat-label { font-size: 13px; color: var(--muted); font-weight: 500; }
.at-stat-val { font-size: 23px; font-weight: 800; color: var(--ink); margin-top: 2px; font-variant-numeric: tabular-nums; }
.at-stat-ico { width: 40px; height: 40px; border-radius: 11px; background: var(--mint); color: var(--teal-d); display: grid; place-items: center; }

/* ---------- card & toolbar ---------- */
.at-card { background: var(--card); border: 1px solid var(--card-b); border-radius: 18px; overflow: hidden;
  box-shadow: 0 16px 36px -22px rgba(15,55,51,.25); transition: background .25s, border-color .25s; }
.at-toolbar { padding: 13px 16px; border-bottom: 1px solid var(--card-b); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.at-filters { display: flex; flex-wrap: wrap; align-items: center; gap: 9px; flex: 1; }
.at-search { position: relative; width: 100%; max-width: 245px; display: flex; align-items: center; }
.at-search svg { position: absolute; left: 12px; color: var(--muted); pointer-events: none; }
.at-search input { all: unset; box-sizing: border-box; width: 100%; height: 36px; padding: 0 12px 0 36px; border-radius: 10px; font-size: 13px;
  background: var(--search-bg); border: 1.5px solid var(--line); color: var(--ink); transition: border-color .2s, background .2s, box-shadow .2s; }
.at-search input:focus { background: var(--input-bg); border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.15); }

.at-seg { display: inline-flex; padding: 3px; border-radius: 10px; background: var(--pill-bg); border: 1px solid var(--line); gap: 2px; }
.at-seg-btn { all: unset; box-sizing: border-box; cursor: pointer; height: 28px; padding: 0 10px; border-radius: 7px;
  font-size: 12px; font-weight: 600; color: var(--muted); white-space: nowrap; transition: background .15s, color .15s; }
.at-seg-btn:hover { color: var(--ink); }
.at-seg-btn.on { background: var(--card); color: var(--teal-d); box-shadow: 0 1px 3px rgba(15,55,51,.14); }

.at-filter-input, .at-filter-select { height: 36px; padding: 0 11px; border-radius: 10px; font-size: 13px; font-family: inherit;
  background: var(--search-bg); border: 1.5px solid var(--line); color: var(--ink); outline: none; cursor: pointer; }
.at-filter-input:focus, .at-filter-select:focus { border-color: var(--teal); }
.at-count-pill { font-size: 12.5px; font-weight: 600; color: var(--teal-d); background: var(--mint); padding: 5px 11px; border-radius: 99px; white-space: nowrap; }

/* ---------- table & sortable headers ---------- */
.at-table-wrap { width: 100%; overflow-x: auto; }
.at-table { width: 100%; border-collapse: collapse; text-align: left; }
.at-table th { padding: 11px 14px; font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .03em;
  color: var(--muted); background: var(--th-bg); border-bottom: 1px solid var(--card-b); white-space: nowrap; }
.at-table td { padding: 11px 14px; font-size: 13.5px; color: var(--text); border-bottom: 1px solid var(--card-b); vertical-align: middle; }
.at-table tbody tr { transition: background .15s; }
.at-table tbody tr:hover { background: var(--row-hover); }
.at-table tbody tr:last-child td { border-bottom: none; }

.at-th-sort { all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
  color: inherit; font: inherit; text-transform: inherit; letter-spacing: inherit; user-select: none; transition: color .15s; }
.at-th-sort:hover { color: var(--teal-d); }
.at-th-sort.is-active { color: var(--teal-d); }
.at-sort-ico { opacity: 0.45; transition: opacity .15s, transform .15s; flex-shrink: 0; }
.at-th-sort:hover .at-sort-ico,
.at-th-sort.is-active .at-sort-ico { opacity: 1; color: var(--teal-d); }

.at-code-badge {
  display: inline-block; padding: 3px 9px; border-radius: 7px; font-size: 12px; font-weight: 700;
  background: var(--pill-bg); color: var(--teal-d); border: 1px solid var(--line);
  font-variant-numeric: tabular-nums;
}
.at-emp-cell { display: flex; align-items: center; gap: 10px; }
.at-avatar { width: 34px; height: 34px; border-radius: 9px; object-fit: cover; flex-shrink: 0;
  background: var(--mint); color: var(--teal-d); display: grid; place-items: center; font-weight: 700; font-size: 12px; border: 1px solid var(--mint-b); }
.at-emp-name { font-weight: 600; color: var(--ink); font-size: 13.5px; line-height: 1.3; }
.at-emp-en { font-weight: 500; color: var(--text); font-size: 13.5px; }

.at-time-pill { display: inline-flex; align-items: center; gap: 5px; font-size: 12.5px; font-weight: 600; padding: 3px 9px; border-radius: 8px; font-variant-numeric: tabular-nums; }
.at-time-pill.in { background: rgba(46, 158, 114, 0.12); color: #248a61; }
.at-time-pill.out { background: rgba(37, 99, 235, 0.12); color: #2563eb; }
.dark .at-time-pill.in { color: #4cd49c; }
.dark .at-time-pill.out { color: #60a5fa; }

.at-hours { font-weight: 700; color: var(--ink); font-size: 13.5px; font-variant-numeric: tabular-nums; }
.at-late-badge { font-size: 12px; font-weight: 600; color: #c4711d; background: rgba(217, 130, 43, 0.14); padding: 3px 8px; border-radius: 7px; }
.dark .at-late-badge { color: #f3a658; }

/* status pills */
.at-status { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 99px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.at-status::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.at-status.present { background: rgba(46, 158, 114, 0.14); color: #248a61; }
.at-status.late { background: rgba(217, 130, 43, 0.15); color: #c4711d; }
.at-status.absent { background: rgba(217, 86, 74, 0.14); color: #c83e32; }
.at-status.leave { background: rgba(37, 99, 235, 0.14); color: #2563eb; }
.at-status.half_day { background: var(--pill-bg); color: var(--muted); }
.dark .at-status.present { color: #4cd49c; }
.dark .at-status.late { color: #f3a658; }
.dark .at-status.absent { color: #f0766b; }
.dark .at-status.leave { color: #60a5fa; }

.at-note-cell { max-width: 170px; font-size: 12.5px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.at-row-acts { display: flex; align-items: center; justify-content: flex-end; gap: 6px; }
.at-act { all: unset; box-sizing: border-box; cursor: pointer; width: 31px; height: 31px; border-radius: 8px;
  display: grid; place-items: center; transition: background .18s, color .18s; }
.at-act.edit { background: var(--mint); color: var(--teal-d); }
.at-act.edit:hover { background: var(--teal); color: #fff; }
.at-act.del { background: rgba(217, 86, 74, 0.12); color: #e05d50; }
.at-act.del:hover { background: var(--bad); color: #fff; }

/* ---------- empty / loading ---------- */
.at-state { padding: 52px 20px; text-align: center; color: var(--muted); }
.at-state-ico { width: 52px; height: 52px; margin: 0 auto 12px; border-radius: 15px; background: var(--mint); color: var(--teal-d); display: grid; place-items: center; }
.at-state h3 { margin: 0 0 4px; font-size: 15.5px; font-weight: 700; color: var(--ink); }
.at-state p { margin: 0; font-size: 13.5px; }

/* ---------- modal (Balanced Medium Fields) ---------- */
.at-backdrop { position: fixed; inset: 0; z-index: 1200; background: rgba(6, 22, 20, .62); backdrop-filter: blur(4px);
  display: grid; place-items: center; padding: 14px; overflow-y: auto; animation: at-fade .18s ease-out; }
@keyframes at-fade { from { opacity: 0; } to { opacity: 1; } }

.at-modal { width: 100%; max-width: 480px; background: var(--card); border-radius: 18px; border: 1px solid var(--card-b);
  box-shadow: 0 24px 55px -14px rgba(0,0,0,.42); overflow: hidden; margin: auto; animation: at-pop .22s cubic-bezier(.2,.8,.2,1); }
@keyframes at-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } to { opacity: 1; transform: none; } }

.at-modal-head { padding: 15px 18px; border-bottom: 1px solid var(--card-b); display: flex; align-items: center; justify-content: space-between;
  background: linear-gradient(180deg, var(--th-bg), var(--card)); }
.at-modal-head h2 { margin: 0; font-size: 16px; font-weight: 700; color: var(--ink); }
.at-close { all: unset; cursor: pointer; width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; color: var(--muted); }
.at-close:hover { background: var(--pill-bg); color: var(--ink); }

.at-modal-body { padding: 16px 18px; display: flex; flex-direction: column; gap: 13px; }
.at-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 11px; }
.at-field label { display: block; margin-bottom: 5px; font-size: 12.5px; font-weight: 600; color: var(--ink); }
.at-field label span { color: var(--bad); }

.at-input, .at-select, .at-textarea { box-sizing: border-box; width: 100%; border-radius: 9px; font-size: 13.5px; font-family: inherit;
  background: var(--input-bg); border: 1.5px solid var(--line); color: var(--ink); outline: none; transition: border-color .2s, box-shadow .2s; }
.at-input, .at-select { height: 38px; padding: 0 11px; }
.at-textarea { min-height: 66px; padding: 8px 11px; line-height: 1.45; resize: vertical; }
.at-input:focus, .at-select:focus, .at-textarea:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.15); }

.at-modal-foot { padding: 12px 18px 16px; border-top: 1px solid var(--card-b); display: flex; justify-content: flex-end; gap: 9px; }
.at-btn-cancel { all: unset; box-sizing: border-box; cursor: pointer; height: 38px; padding: 0 15px; border-radius: 10px;
  font-size: 13px; font-weight: 600; color: var(--muted); background: var(--pill-bg); transition: .2s; }
.at-btn-cancel:hover { filter: brightness(.95); color: var(--ink); }
.at-btn-danger { all: unset; box-sizing: border-box; cursor: pointer; height: 38px; padding: 0 15px; border-radius: 10px;
  display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: #fff;
  background: var(--bad); box-shadow: 0 7px 16px -6px rgba(217,86,74,.45); }
.at-btn-danger:hover { background: #c5463a; }

.at-spin { animation: at-spin .8s linear infinite; }
@keyframes at-spin { to { transform: rotate(360deg); } }

@media (max-width: 640px) {
  .at { padding: 15px; }
  .at-search { max-width: none; }
  .at-grid-2 { grid-template-columns: 1fr; }
}
`;

const todayStr = () => new Date().toISOString().slice(0, 10);
const currentMonthStr = () => new Date().toISOString().slice(0, 7);
const currentYearStr = () => String(new Date().getFullYear());

const yearOptions = () => {
  const y = new Date().getFullYear();
  return [y + 1, y, y - 1, y - 2, y - 3];
};

const initialForm = {
  emp_id: "",
  work_date: todayStr(),
  check_in_time: "08:00",
  check_out_time: "",
  status: "present",
  note: "",
};

export default function AttendancePage() {
  const { t } = useTranslation();
  const tr = t?.hr?.attendance || {};

  const [logs, setLogs] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Sort
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState("month"); // "month" | "day" | "year" | "all"
  const [filterMonth, setFilterMonth] = useState(currentMonthStr());
  const [filterDate, setFilterDate] = useState(todayStr());
  const [filterYear, setFilterYear] = useState(currentYearStr());
  const [filterDept, setFilterDept] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, dir: "asc" });

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  // Quick Check-in / Check-out Modal
  const [quickModal, setQuickModal] = useState(null); // "in" | "out" | null
  const [quickEmpId, setQuickEmpId] = useState("");
  const [quickNote, setQuickNote] = useState("");
  const [quickSubmitting, setQuickSubmitting] = useState(false);

  // Delete Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterMode === "month" && filterMonth) {
        params.month = filterMonth;
      } else if (filterMode === "day" && filterDate) {
        params.work_date = filterDate;
      } else if (filterMode === "year" && filterYear) {
        params.year = filterYear;
      }

      const [logRes, empRes, deptRes] = await Promise.all([
        getAttendanceLogs(params),
        getEmployees().catch(() => ({ data: [] })),
        getDepartments().catch(() => ({ data: [] })),
      ]);
      setLogs(Array.isArray(logRes?.data) ? logRes.data : []);
      setEmployees(Array.isArray(empRes?.data) ? empRes.data : []);
      setDepartments(Array.isArray(deptRes?.data) ? deptRes.data : []);
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterMode, filterMonth, filterDate, filterYear]);

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return { key: null, dir: "asc" };
    });
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown size={13} className="at-sort-ico" />;
    }
    return sortConfig.dir === "asc" ? (
      <ArrowUp size={13} className="at-sort-ico" />
    ) : (
      <ArrowDown size={13} className="at-sort-ico" />
    );
  };

  const formatTimeOnly = (dt) => {
    if (!dt) return "—";
    const parts = String(dt).split(" ");
    if (parts[1]) return parts[1].slice(0, 5);
    if (String(dt).includes("T")) return String(dt).split("T")[1].slice(0, 5);
    return String(dt).slice(0, 5);
  };

  const processedLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = logs.filter((log) => {
      const emp = log.employee || {};
      const matchDept =
        !filterDept || String(emp.dept_id) === String(filterDept);
      const matchStatus = !filterStatus || log.status === filterStatus;
      const matchQuery =
        !q ||
        emp.emp_code?.toLowerCase().includes(q) ||
        emp.full_name_kh?.toLowerCase().includes(q) ||
        emp.full_name_en?.toLowerCase().includes(q) ||
        log.note?.toLowerCase().includes(q);
      return matchDept && matchStatus && matchQuery;
    });

    if (!sortConfig.key) return filtered;

    const getVal = (item) => {
      const emp = item.employee || {};
      switch (sortConfig.key) {
        case "emp_code":
          return (emp.emp_code || "").toLowerCase();
        case "full_name_kh":
          return (emp.full_name_kh || "").toLowerCase();
        case "full_name_en":
          return (emp.full_name_en || "").toLowerCase();
        case "dept":
          return (emp.department?.dept_name || "").toLowerCase();
        case "work_date":
          return item.work_date || "";
        case "check_in":
          return formatTimeOnly(item.check_in);
        case "check_out":
          return formatTimeOnly(item.check_out);
        case "work_hours":
          return Number(item.work_hours || 0);
        case "late_minutes":
          return Number(item.late_minutes || 0);
        case "status":
          return (item.status || "").toLowerCase();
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
  }, [logs, search, filterDept, filterStatus, sortConfig]);

  const stats = useMemo(() => {
    const present = processedLogs.filter((l) => l.status === "present").length;
    const late = processedLogs.filter((l) => l.status === "late").length;
    const absent = processedLogs.filter((l) => l.status === "absent").length;
    const leave = processedLogs.filter(
      (l) => l.status === "leave" || l.status === "half_day",
    ).length;
    return { total: processedLogs.length, present, late, absent, leave };
  }, [processedLogs]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm({
      ...initialForm,
      work_date: filterMode === "day" && filterDate ? filterDate : todayStr(),
    });
    setModalOpen(true);
  };

  const openEditModal = (log) => {
    setEditingItem(log);
    const inT = formatTimeOnly(log.check_in);
    const outT = formatTimeOnly(log.check_out);
    setForm({
      emp_id: log.emp_id ?? "",
      work_date: log.work_date ? log.work_date.slice(0, 10) : todayStr(),
      check_in_time: inT !== "—" ? inT : "",
      check_out_time: outT !== "—" ? outT : "",
      status: log.status || "present",
      note: log.note || "",
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setModalOpen(false);
    setEditingItem(null);
    setForm(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.emp_id || !form.work_date) {
      toastr.warning(
        tr.valRequired || "សូមជ្រើសរើសបុគ្គលិក និងកាលបរិច្ឆេទធ្វើការ",
      );
      return;
    }

    setSubmitting(true);
    const payload = {
      emp_id: Number(form.emp_id),
      work_date: form.work_date,
      check_in: form.check_in_time
        ? `${form.work_date} ${form.check_in_time}:00`
        : null,
      check_out: form.check_out_time
        ? `${form.work_date} ${form.check_out_time}:00`
        : null,
      status: form.status,
      note: form.note.trim() || null,
    };

    try {
      if (editingItem) {
        await updateAttendanceLog(editingItem.log_id, payload);
        toastr.success(
          tr.msgUpdateSuccess || "កែប្រែកំណត់ត្រាវត្តមានបានជោគជ័យ!",
        );
      } else {
        await createAttendanceLog(payload);
        toastr.success(tr.msgCreateSuccess || "កត់ត្រាវត្តមានបានជោគជ័យ!");
      }
      closeModal();
      fetchData();
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickSubmit = async (e) => {
    e.preventDefault();
    if (!quickEmpId) {
      toastr.warning(tr.valSelectEmployee || "សូមជ្រើសរើសបុគ្គលិកជាមុនសិន!");
      return;
    }
    setQuickSubmitting(true);
    try {
      const payload = {
        emp_id: Number(quickEmpId),
        note: quickNote.trim() || null,
      };
      if (quickModal === "in") {
        await checkInEmployee(payload);
        toastr.success(tr.msgCheckInSuccess || "Check-in បានជោគជ័យ!");
      } else {
        await checkOutEmployee(payload);
        toastr.success(tr.msgCheckOutSuccess || "Check-out បានជោគជ័យ!");
      }
      setQuickModal(null);
      setQuickEmpId("");
      setQuickNote("");
      fetchData();
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setQuickSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAttendanceLog(deleteTarget.log_id);
      toastr.success(tr.msgDeleteSuccess || "បានលុបកំណត់ត្រាវត្តមានរួចរាល់!");
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const renderStatusLabel = (status) => {
    const map = {
      present: tr.statusPresent || "មកធ្វើការ (Present)",
      late: tr.statusLate || "មកយឺត (Late)",
      absent: tr.statusAbsent || "អវត្តមាន (Absent)",
      leave: tr.statusLeave || "សុំច្បាប់ (Leave)",
      half_day: tr.statusHalfDay || "កន្លះថ្ងៃ (Half Day)",
    };
    return map[status] || status;
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />

      <div className="at">
        {/* Header */}
        <div className="at-head">
          <div className="at-title-wrap">
            <div className="at-icon-box">
              <CalendarCheck size={21} />
            </div>
            <div>
              <h1>{tr.title || "កំណត់ត្រាវត្តមាន (Attendance Logs)"}</h1>
              <p>
                {tr.subtitle ||
                  "តាមដានម៉ោងចូល-ចេញធ្វើការ ការមកយឺត និងអវត្តមានប្រចាំថ្ងៃ ខែ និងឆ្នាំ"}
              </p>
            </div>
          </div>

          <div className="at-actions">
            <button
              type="button"
              className="at-btn-icon"
              onClick={fetchData}
              title={tr.refresh || "ផ្ទុកទិន្នន័យឡើងវិញ"}
              aria-label={tr.refresh || "Refresh"}
            >
              <RefreshCw size={17} className={loading ? "at-spin" : ""} />
            </button>
            <button
              type="button"
              className="at-btn-quick"
              onClick={() => setQuickModal("in")}
            >
              <LogIn size={16} />
              {tr.quickCheckInBtn || "Check-In រហ័ស"}
            </button>
            <button
              type="button"
              className="at-btn-quick"
              onClick={() => setQuickModal("out")}
            >
              <LogOut size={16} />
              {tr.quickCheckOutBtn || "Check-Out រហ័ស"}
            </button>
            <button
              type="button"
              className="at-btn-primary"
              onClick={openCreateModal}
            >
              <Plus size={17} strokeWidth={2.5} />
              {tr.addBtn || "កត់ត្រាវត្តមាន"}
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="at-stats">
          <div className="at-stat">
            <div>
              <div className="at-stat-label">
                {tr.statPresent || "មកធ្វើការទាន់ម៉ោង"}
              </div>
              <div className="at-stat-val">{stats.present}</div>
            </div>
            <div className="at-stat-ico">
              <UserCheck size={19} />
            </div>
          </div>

          <div className="at-stat">
            <div>
              <div className="at-stat-label">
                {tr.statLate || "មកយឺត (Late)"}
              </div>
              <div className="at-stat-val">{stats.late}</div>
            </div>
            <div className="at-stat-ico">
              <Clock size={19} />
            </div>
          </div>

          <div className="at-stat">
            <div>
              <div className="at-stat-label">
                {tr.statAbsent || "អវត្តមាន (Absent)"}
              </div>
              <div className="at-stat-val">{stats.absent}</div>
            </div>
            <div className="at-stat-ico">
              <UserX size={19} />
            </div>
          </div>

          <div className="at-stat">
            <div>
              <div className="at-stat-label">
                {tr.statLeave || "សុំច្បាប់ / កន្លះថ្ងៃ"}
              </div>
              <div className="at-stat-val">{stats.leave}</div>
            </div>
            <div className="at-stat-ico">
              <AlertCircle size={19} />
            </div>
          </div>
        </div>

        {/* Main Table Card */}
        <div className="at-card">
          <div className="at-toolbar">
            <div className="at-filters">
              <div className="at-search">
                <Search size={15} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    tr.searchPlaceholder || "ស្វែងរកតាមកូដ ឈ្មោះបុគ្គលិក..."
                  }
                />
              </div>

              {/* Filter Mode: Day / Month / Year / All */}
              <div className="at-seg" role="group" aria-label="Filter period">
                <button
                  type="button"
                  className={`at-seg-btn ${filterMode === "month" ? "on" : ""}`}
                  onClick={() => setFilterMode("month")}
                >
                  {tr.modeMonth || "តាមខែ"}
                </button>
                <button
                  type="button"
                  className={`at-seg-btn ${filterMode === "day" ? "on" : ""}`}
                  onClick={() => setFilterMode("day")}
                >
                  {tr.modeDay || "តាមថ្ងៃ"}
                </button>
                <button
                  type="button"
                  className={`at-seg-btn ${filterMode === "year" ? "on" : ""}`}
                  onClick={() => setFilterMode("year")}
                >
                  {tr.modeYear || "តាមឆ្នាំ"}
                </button>
                <button
                  type="button"
                  className={`at-seg-btn ${filterMode === "all" ? "on" : ""}`}
                  onClick={() => setFilterMode("all")}
                >
                  {tr.modeAll || "ទាំងអស់"}
                </button>
              </div>

              {filterMode === "month" && (
                <input
                  type="month"
                  className="at-filter-input"
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                  title={tr.filterMonthTitle || "ជ្រើសរើសខែ និងឆ្នាំ"}
                />
              )}

              {filterMode === "day" && (
                <input
                  type="date"
                  className="at-filter-input"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  title={tr.filterDateTitle || "ជ្រើសរើសថ្ងៃធ្វើការ"}
                />
              )}

              {filterMode === "year" && (
                <select
                  className="at-filter-select"
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                  title={tr.filterYearTitle || "ជ្រើសរើសឆ្នាំ"}
                >
                  {yearOptions().map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                </select>
              )}

              <select
                className="at-filter-select"
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
              >
                <option value="">
                  {tr.allDepartments || "គ្រប់ផ្នែកទាំងអស់"}
                </option>
                {departments.map((d) => (
                  <option key={d.dept_id} value={d.dept_id}>
                    {d.dept_name}
                  </option>
                ))}
              </select>

              <select
                className="at-filter-select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">
                  {tr.allStatuses || "គ្រប់ស្ថានភាពទាំងអស់"}
                </option>
                <option value="present">
                  {tr.statusPresent || "មកធ្វើការ (Present)"}
                </option>
                <option value="late">{tr.statusLate || "មកយឺត (Late)"}</option>
                <option value="absent">
                  {tr.statusAbsent || "អវត្តមាន (Absent)"}
                </option>
                <option value="leave">
                  {tr.statusLeave || "សុំច្បាប់ (Leave)"}
                </option>
                <option value="half_day">
                  {tr.statusHalfDay || "កន្លះថ្ងៃ (Half Day)"}
                </option>
              </select>
            </div>

            <span className="at-count-pill">
              {(tr.showingCount || "បង្ហាញ {count} កំណត់ត្រា").replace(
                "{count}",
                processedLogs.length,
              )}
            </span>
          </div>

          {loading ? (
            <div className="at-state">
              <div className="at-state-ico">
                <Loader2 size={23} className="at-spin" />
              </div>
              <h3>{tr.loadingTitle || "កំពុងទាញទិន្នន័យវត្តមាន..."}</h3>
              <p>{tr.loadingSub || "សូមរង់ចាំបន្តិច"}</p>
            </div>
          ) : processedLogs.length === 0 ? (
            <div className="at-state">
              <div className="at-state-ico">
                <CalendarCheck size={23} />
              </div>
              <h3>{tr.emptyTitle || "មិនមានកំណត់ត្រាវត្តមានទេ"}</h3>
              <p>
                {search || filterMode !== "all" || filterDept || filterStatus
                  ? tr.emptySearch ||
                    "រកមិនឃើញទិន្នន័យវត្តមានតាមលក្ខខណ្ឌដែលបានជ្រើសរើសទេ"
                  : tr.emptyDefault ||
                    "ចុចប៊ូតុង «កត់ត្រាវត្តមាន» ឬ «Check-In រហ័ស» ដើម្បីចាប់ផ្តើម"}
              </p>
            </div>
          ) : (
            <div className="at-table-wrap">
              <table className="at-table">
                <thead>
                  <tr>
                    <th>
                      <button
                        type="button"
                        className={`at-th-sort ${sortConfig.key === "emp_code" ? "is-active" : ""}`}
                        onClick={() => handleSort("emp_code")}
                      >
                        <span>{tr.colEmpCode || "កូដ"}</span>
                        {renderSortIcon("emp_code")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`at-th-sort ${sortConfig.key === "full_name_kh" ? "is-active" : ""}`}
                        onClick={() => handleSort("full_name_kh")}
                      >
                        <span>{tr.colFullNameKh || "ឈ្មោះខ្មែរ"}</span>
                        {renderSortIcon("full_name_kh")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`at-th-sort ${sortConfig.key === "full_name_en" ? "is-active" : ""}`}
                        onClick={() => handleSort("full_name_en")}
                      >
                        <span>{tr.colFullNameEn || "ឈ្មោះអង់គ្លេស"}</span>
                        {renderSortIcon("full_name_en")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`at-th-sort ${sortConfig.key === "dept" ? "is-active" : ""}`}
                        onClick={() => handleSort("dept")}
                      >
                        <span>{tr.colDept || "ផ្នែកការងារ"}</span>
                        {renderSortIcon("dept")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`at-th-sort ${sortConfig.key === "work_date" ? "is-active" : ""}`}
                        onClick={() => handleSort("work_date")}
                      >
                        <span>{tr.colDate || "កាលបរិច្ឆេទ"}</span>
                        {renderSortIcon("work_date")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`at-th-sort ${sortConfig.key === "check_in" ? "is-active" : ""}`}
                        onClick={() => handleSort("check_in")}
                      >
                        <span>{tr.colCheckIn || "ម៉ោងចូល"}</span>
                        {renderSortIcon("check_in")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`at-th-sort ${sortConfig.key === "check_out" ? "is-active" : ""}`}
                        onClick={() => handleSort("check_out")}
                      >
                        <span>{tr.colCheckOut || "ម៉ោងចេញ"}</span>
                        {renderSortIcon("check_out")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`at-th-sort ${sortConfig.key === "work_hours" ? "is-active" : ""}`}
                        onClick={() => handleSort("work_hours")}
                      >
                        <span>{tr.colWorkHours || "ម៉ោងធ្វើការ"}</span>
                        {renderSortIcon("work_hours")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`at-th-sort ${sortConfig.key === "late_minutes" ? "is-active" : ""}`}
                        onClick={() => handleSort("late_minutes")}
                      >
                        <span>{tr.colLate || "មកយឺត"}</span>
                        {renderSortIcon("late_minutes")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`at-th-sort ${sortConfig.key === "status" ? "is-active" : ""}`}
                        onClick={() => handleSort("status")}
                      >
                        <span>{tr.colStatus || "ស្ថានភាព"}</span>
                        {renderSortIcon("status")}
                      </button>
                    </th>
                    <th>{tr.colNote || "ចំណាំ"}</th>
                    <th style={{ textAlign: "right" }}>
                      {tr.colActions || "សកម្មភាព"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {processedLogs.map((log) => {
                    const emp = log.employee || {};
                    const imgSrc = getAssetUrl(emp.photo);
                    const initials = (emp.full_name_en || "EM")
                      .slice(0, 2)
                      .toUpperCase();

                    return (
                      <tr key={log.log_id}>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <span className="at-code-badge">
                            {emp.emp_code || `#${log.emp_id}`}
                          </span>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <div className="at-emp-cell">
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={emp.full_name_kh || emp.full_name_en}
                                className="at-avatar"
                              />
                            ) : (
                              <div className="at-avatar">{initials}</div>
                            )}
                            <span className="at-emp-name">
                              {emp.full_name_kh || "—"}
                            </span>
                          </div>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <span className="at-emp-en">
                            {emp.full_name_en || "—"}
                          </span>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {emp.department?.dept_name ? (
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 5,
                                fontWeight: 600,
                                fontSize: 12.5,
                              }}
                            >
                              <Building2 size={12} /> {emp.department.dept_name}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td style={{ whiteSpace: "nowrap", fontSize: 13 }}>
                          {log.work_date ? log.work_date.slice(0, 10) : "—"}
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {log.check_in ? (
                            <span className="at-time-pill in">
                              <LogIn size={12} /> {formatTimeOnly(log.check_in)}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {log.check_out ? (
                            <span className="at-time-pill out">
                              <LogOut size={12} />{" "}
                              {formatTimeOnly(log.check_out)}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <span className="at-hours">
                            {Number(log.work_hours || 0).toFixed(2)}{" "}
                            {tr.unitHours || "ម៉ោង"}
                          </span>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {log.late_minutes > 0 ? (
                            <span className="at-late-badge">
                              {log.late_minutes} {tr.unitMinutes || "នាទី"}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <span className={`at-status ${log.status}`}>
                            {renderStatusLabel(log.status)}
                          </span>
                        </td>
                        <td>
                          <div className="at-note-cell" title={log.note || ""}>
                            {log.note || "—"}
                          </div>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <div className="at-row-acts">
                            <button
                              type="button"
                              className="at-act edit"
                              onClick={() => openEditModal(log)}
                              title={tr.editTitle || "កែប្រែ"}
                            >
                              <Pencil size={14.5} />
                            </button>
                            <button
                              type="button"
                              className="at-act del"
                              onClick={() => setDeleteTarget(log)}
                              title={tr.deleteTitle || "លុប"}
                            >
                              <Trash2 size={14.5} />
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

        {/* Manual Create / Edit Modal */}
        {modalOpen && (
          <div className="at-backdrop" onClick={closeModal}>
            <div className="at-modal" onClick={(e) => e.stopPropagation()}>
              <div className="at-modal-head">
                <h2>
                  {editingItem
                    ? tr.modalEditTitle || "កែប្រែកំណត់ត្រាវត្តមាន"
                    : tr.modalCreateTitle || "កត់ត្រាវត្តមានបុគ្គលិក"}
                </h2>
                <button
                  type="button"
                  className="at-close"
                  onClick={closeModal}
                  aria-label="Close"
                >
                  <X size={17} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="at-modal-body">
                  <div className="at-field">
                    <label htmlFor="emp_id">
                      {tr.labelEmployee || "ជ្រើសរើសបុគ្គលិក"} <span>*</span>
                    </label>
                    <select
                      id="emp_id"
                      className="at-select"
                      value={form.emp_id}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, emp_id: e.target.value }))
                      }
                      disabled={Boolean(editingItem)}
                      required
                    >
                      <option value="">
                        {tr.selectEmployee || "-- ជ្រើសរើសបុគ្គលិក --"}
                      </option>
                      {employees
                        .filter((e) => e.status !== "resigned")
                        .map((emp) => (
                          <option key={emp.emp_id} value={emp.emp_id}>
                            {emp.emp_code} - {emp.full_name_kh} (
                            {emp.full_name_en})
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="at-grid-2">
                    <div className="at-field">
                      <label htmlFor="work_date">
                        {tr.labelWorkDate || "ថ្ងៃធ្វើការ"} <span>*</span>
                      </label>
                      <input
                        id="work_date"
                        type="date"
                        className="at-input"
                        value={form.work_date}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, work_date: e.target.value }))
                        }
                        required
                      />
                    </div>

                    <div className="at-field">
                      <label htmlFor="status">
                        {tr.labelStatus || "ស្ថានភាពវត្តមាន"}
                      </label>
                      <select
                        id="status"
                        className="at-select"
                        value={form.status}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, status: e.target.value }))
                        }
                      >
                        <option value="present">
                          {tr.statusPresent || "មកធ្វើការ (Present)"}
                        </option>
                        <option value="late">
                          {tr.statusLate || "មកយឺត (Late)"}
                        </option>
                        <option value="absent">
                          {tr.statusAbsent || "អវត្តមាន (Absent)"}
                        </option>
                        <option value="leave">
                          {tr.statusLeave || "សុំច្បាប់ (Leave)"}
                        </option>
                        <option value="half_day">
                          {tr.statusHalfDay || "កន្លះថ្ងៃ (Half Day)"}
                        </option>
                      </select>
                    </div>

                    <div className="at-field">
                      <label htmlFor="check_in_time">
                        {tr.labelCheckIn || "ម៉ោងចូល (Check-In)"}
                      </label>
                      <input
                        id="check_in_time"
                        type="time"
                        className="at-input"
                        value={form.check_in_time}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            check_in_time: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="at-field">
                      <label htmlFor="check_out_time">
                        {tr.labelCheckOut || "ម៉ោងចេញ (Check-Out)"}
                      </label>
                      <input
                        id="check_out_time"
                        type="time"
                        className="at-input"
                        value={form.check_out_time}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            check_out_time: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="at-field">
                    <label htmlFor="note">
                      {tr.labelNote || "ចំណាំ (Note)"}
                    </label>
                    <textarea
                      id="note"
                      className="at-textarea"
                      placeholder={
                        tr.placeholderNote ||
                        "ឧ. ជាប់រវល់ស្ទះផ្លូវ ឬសុំច្បាប់ពាក់កណ្តាលថ្ងៃ..."
                      }
                      value={form.note}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, note: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="at-modal-foot">
                  <button
                    type="button"
                    className="at-btn-cancel"
                    onClick={closeModal}
                    disabled={submitting}
                  >
                    {tr.cancelBtn || "បោះបង់"}
                  </button>
                  <button
                    type="submit"
                    className="at-btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={15} className="at-spin" />
                        {tr.savingBtn || "កំពុងរក្សាទុក..."}
                      </>
                    ) : (
                      <>
                        <Check size={15} strokeWidth={2.5} />
                        {editingItem
                          ? tr.updateBtn || "រក្សាទុកការកែប្រែ"
                          : tr.createBtn || "រក្សាទុកវត្តមាន"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Quick Check-In / Check-Out Modal */}
        {quickModal && (
          <div
            className="at-backdrop"
            onClick={() => !quickSubmitting && setQuickModal(null)}
          >
            <div
              className="at-modal"
              style={{ maxWidth: 400 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="at-modal-head">
                <h2>
                  {quickModal === "in"
                    ? tr.quickInTitle || "កត់ត្រា Check-In ថ្ងៃនេះ"
                    : tr.quickOutTitle || "កត់ត្រា Check-Out ថ្ងៃនេះ"}
                </h2>
                <button
                  type="button"
                  className="at-close"
                  onClick={() => !quickSubmitting && setQuickModal(null)}
                  aria-label="Close"
                >
                  <X size={17} />
                </button>
              </div>

              <form onSubmit={handleQuickSubmit}>
                <div className="at-modal-body">
                  <div className="at-field">
                    <label htmlFor="quick_emp">
                      {tr.labelEmployee || "ជ្រើសរើសបុគ្គលិក"} <span>*</span>
                    </label>
                    <select
                      id="quick_emp"
                      className="at-select"
                      value={quickEmpId}
                      onChange={(e) => setQuickEmpId(e.target.value)}
                      required
                    >
                      <option value="">
                        {tr.selectEmployee || "-- ជ្រើសរើសបុគ្គលិក --"}
                      </option>
                      {employees
                        .filter((e) => e.status !== "resigned")
                        .map((emp) => (
                          <option key={emp.emp_id} value={emp.emp_id}>
                            {emp.emp_code} - {emp.full_name_kh} (
                            {emp.full_name_en})
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="at-field">
                    <label htmlFor="quick_note">
                      {tr.labelQuickNote || "ចំណាំ (មិនបង្ខំ)"}
                    </label>
                    <input
                      id="quick_note"
                      type="text"
                      className="at-input"
                      placeholder={
                        tr.placeholderQuickNote || "បញ្ចូលចំណាំប្រសិនបើមាន..."
                      }
                      value={quickNote}
                      onChange={(e) => setQuickNote(e.target.value)}
                    />
                  </div>
                </div>

                <div className="at-modal-foot">
                  <button
                    type="button"
                    className="at-btn-cancel"
                    onClick={() => setQuickModal(null)}
                    disabled={quickSubmitting}
                  >
                    {tr.cancelBtn || "បោះបង់"}
                  </button>
                  <button
                    type="submit"
                    className="at-btn-primary"
                    disabled={quickSubmitting}
                  >
                    {quickSubmitting ? (
                      <>
                        <Loader2 size={15} className="at-spin" />
                        {tr.processingBtn || "កំពុងដំណើរការ..."}
                      </>
                    ) : quickModal === "in" ? (
                      <>
                        <LogIn size={15} />{" "}
                        {tr.confirmCheckIn || "បញ្ជាក់ Check-In"}
                      </>
                    ) : (
                      <>
                        <LogOut size={15} />{" "}
                        {tr.confirmCheckOut || "បញ្ជាក់ Check-Out"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteTarget && (
          <div
            className="at-backdrop"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <div
              className="at-modal"
              style={{ maxWidth: 390 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="at-modal-head">
                <h2>{tr.deleteModalTitle || "បញ្ជាក់ការលុបទិន្នន័យ"}</h2>
                <button
                  type="button"
                  className="at-close"
                  onClick={() => !deleting && setDeleteTarget(null)}
                  aria-label="Close"
                >
                  <X size={17} />
                </button>
              </div>
              <div className="at-modal-body">
                <p style={{ margin: 0, fontSize: 13.5, color: "var(--text)" }}>
                  {tr.deleteConfirmText ||
                    "តើអ្នកពិតជាចង់លុបកំណត់ត្រាវត្តមានរបស់"}{" "}
                  <strong style={{ color: "var(--ink)" }}>
                    "
                    {deleteTarget.employee?.full_name_kh ||
                      deleteTarget.employee?.full_name_en ||
                      `#${deleteTarget.emp_id}`}
                    "
                  </strong>{" "}
                  ({deleteTarget.work_date?.slice(0, 10)}) ?
                </p>
              </div>
              <div className="at-modal-foot">
                <button
                  type="button"
                  className="at-btn-cancel"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                >
                  {tr.cancelBtn || "បោះបង់"}
                </button>
                <button
                  type="button"
                  className="at-btn-danger"
                  onClick={confirmDelete}
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <Loader2 size={15} className="at-spin" />
                      {tr.deletingBtn || "កំពុងលុប..."}
                    </>
                  ) : (
                    <>
                      <Trash2 size={15} />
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