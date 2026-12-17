import React, { useState, useEffect, useMemo } from "react";
import {
  CalendarOff,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Check,
  XCircle,
  Loader2,
  Clock,
  CheckCircle2,
  Layers,
  RefreshCw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Building2,
  CalendarHeart,
} from "lucide-react";
import Layout from "../../components/Layout";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";
import { getAssetUrl } from "../../services/api";
import {
  getLeaveRequests,
  createLeaveRequest,
  updateLeaveRequest,
  approveLeaveRequest,
  rejectLeaveRequest,
  deleteLeaveRequest,
  getLeaveBalances,
  createLeaveBalance,
  updateLeaveBalance,
  deleteLeaveBalance,
  getPublicHolidays,
  createPublicHoliday,
  updatePublicHoliday,
  deletePublicHoliday,
} from "../../services/hr/leaveService";
import { getEmployees } from "../../services/hr/employeeService";
import { getDepartments } from "../../services/hr/departmentService";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.dark body,
[data-theme="dark"] body,
body.dark {
  background: #0b1918;
}

.lv {
  --ink: #0f3733; --title: #16443f; --text: #244843; --muted: #567670; --line: #d5e6e1;
  --teal: #1f8a7d; --teal-d: #176f65; --mint: #e6f4ef; --mint-b: #cce6de;
  --bg: #f6faf9; --card: #ffffff; --card-b: #e2efeb; --row-hover: #f5fbf9; --th-bg: #f8fcfa;
  --input-bg: #ffffff; --search-bg: #f7fbfa; --pill-bg: #f1f6f5;
  --ok: #2e9e72; --bad: #d9564a; --warn: #d9822b; --info: #2563eb;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  color: var(--ink);
  padding: 24px;
  min-height: calc(100vh - 64px);
  background: var(--bg);
  transition: background .25s ease, color .25s ease;
}
.lv *, .lv *::before, .lv *::after { box-sizing: border-box; }

/* ---------- Dark Mode Variables ---------- */
.dark .lv,
[data-theme="dark"] .lv,
body.dark .lv {
  --ink: #e4f2ef; --title: #d7ede9; --text: #c3dbd6; --muted: #84a69f; --line: #233f3b;
  --teal: #2cb1a1; --teal-d: #38c9b8; --mint: rgba(44, 177, 161, 0.14); --mint-b: rgba(44, 177, 161, 0.28);
  --bg: #0b1918; --card: #112422; --card-b: #1c3633; --row-hover: #152c29; --th-bg: #0e1e1c;
  --input-bg: #0d1d1b; --search-bg: #0d1d1b; --pill-bg: #18302d;
}

/* ---------- header ---------- */
.lv-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 20px; }
.lv-title-wrap { display: flex; align-items: center; gap: 14px; }
.lv-icon-box { width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65); box-shadow: 0 10px 20px -8px rgba(23,111,101,.45); flex-shrink: 0; }
.lv-head h1 { margin: 0; font-size: 20px; font-weight: 600; letter-spacing: -0.01em; color: var(--title); line-height: 1.35; }
.lv-head p { margin: 2px 0 0; font-size: 13.5px; font-weight: 400; color: var(--muted); }

.lv-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.lv-btn-primary { all: unset; box-sizing: border-box; cursor: pointer; height: 42px; padding: 0 18px; border-radius: 12px;
  display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #fff;
  background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 8px 18px -6px rgba(23,111,101,.45);
  transition: transform .15s, box-shadow .2s; }
.lv-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 12px 22px -6px rgba(23,111,101,.55); }
.lv-btn-primary:active { transform: scale(.98); }

.lv-btn-icon { all: unset; box-sizing: border-box; cursor: pointer; width: 42px; height: 42px; border-radius: 12px;
  display: grid; place-items: center; background: var(--card); border: 1.5px solid var(--line); color: var(--text);
  transition: border-color .2s, background .2s, color .2s; }
.lv-btn-icon:hover { border-color: var(--teal); color: var(--teal-d); background: var(--mint); }

/* ---------- tabs ---------- */
.lv-tabs { display: inline-flex; flex-wrap: wrap; gap: 6px; padding: 5px; border-radius: 14px; background: var(--card);
  border: 1px solid var(--card-b); margin-bottom: 18px; }
.lv-tab { all: unset; box-sizing: border-box; cursor: pointer; height: 38px; padding: 0 16px; border-radius: 10px;
  display: inline-flex; align-items: center; gap: 8px; font-size: 13.5px; font-weight: 600; color: var(--muted);
  transition: background .2s, color .2s; }
.lv-tab:hover { color: var(--ink); }
.lv-tab.active { background: var(--mint); color: var(--teal-d); }
.lv-tab-badge { font-size: 11.5px; font-weight: 700; padding: 1px 7px; border-radius: 99px; background: var(--pill-bg); color: var(--text); }
.lv-tab.active .lv-tab-badge { background: var(--teal); color: #fff; }

/* ---------- stats ---------- */
.lv-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; margin-bottom: 20px; }
.lv-stat { background: var(--card); border: 1px solid var(--card-b); border-radius: 18px; padding: 16px 20px;
  display: flex; align-items: center; justify-content: space-between;
  box-shadow: 0 10px 24px -18px rgba(15,55,51,.25); transition: background .25s, border-color .25s; }
.lv-stat-label { font-size: 13px; color: var(--muted); font-weight: 500; }
.lv-stat-val { font-size: 24px; font-weight: 800; color: var(--ink); margin-top: 2px; font-variant-numeric: tabular-nums; }
.lv-stat-ico { width: 42px; height: 42px; border-radius: 12px; background: var(--mint); color: var(--teal-d); display: grid; place-items: center; }

/* ---------- card & toolbar ---------- */
.lv-card { background: var(--card); border: 1px solid var(--card-b); border-radius: 20px; overflow: hidden;
  box-shadow: 0 16px 36px -22px rgba(15,55,51,.25); transition: background .25s, border-color .25s; }
.lv-toolbar { padding: 14px 18px; border-bottom: 1px solid var(--card-b); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.lv-filters { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; flex: 1; }
.lv-search { position: relative; width: 100%; max-width: 260px; display: flex; align-items: center; }
.lv-search svg { position: absolute; left: 13px; color: var(--muted); pointer-events: none; }
.lv-search input { all: unset; box-sizing: border-box; width: 100%; height: 38px; padding: 0 12px 0 38px; border-radius: 11px; font-size: 13px;
  background: var(--search-bg); border: 1.5px solid var(--line); color: var(--ink); transition: border-color .2s, background .2s, box-shadow .2s; }
.lv-search input:focus { background: var(--input-bg); border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.15); }

.lv-filter-select, .lv-filter-input { height: 38px; padding: 0 12px; border-radius: 11px; font-size: 13px; font-family: inherit;
  background: var(--search-bg); border: 1.5px solid var(--line); color: var(--ink); outline: none; cursor: pointer; }
.lv-filter-select:focus, .lv-filter-input:focus { border-color: var(--teal); }
.lv-count-pill { font-size: 12.5px; font-weight: 600; color: var(--teal-d); background: var(--mint); padding: 5px 12px; border-radius: 99px; white-space: nowrap; }

/* ---------- table & sortable headers ---------- */
.lv-table-wrap { width: 100%; overflow-x: auto; }
.lv-table { width: 100%; border-collapse: collapse; text-align: left; }
.lv-table th { padding: 12px 14px; font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .03em;
  color: var(--muted); background: var(--th-bg); border-bottom: 1px solid var(--card-b); white-space: nowrap; }
.lv-table td { padding: 11px 14px; font-size: 13.5px; color: var(--text); border-bottom: 1px solid var(--card-b); vertical-align: middle; }
.lv-table tbody tr { transition: background .15s; }
.lv-table tbody tr:hover { background: var(--row-hover); }
.lv-table tbody tr:last-child td { border-bottom: none; }

.lv-th-sort { all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
  color: inherit; font: inherit; text-transform: inherit; letter-spacing: inherit; user-select: none; transition: color .15s; }
.lv-th-sort:hover { color: var(--teal-d); }
.lv-th-sort.is-active { color: var(--teal-d); }
.lv-sort-ico { opacity: 0.45; transition: opacity .15s, transform .15s; flex-shrink: 0; }
.lv-th-sort:hover .lv-sort-ico,
.lv-th-sort.is-active .lv-sort-ico { opacity: 1; color: var(--teal-d); }

.lv-code-badge {
  display: inline-block; padding: 3px 8px; border-radius: 7px; font-size: 12px; font-weight: 700;
  background: var(--pill-bg); color: var(--teal-d); border: 1px solid var(--line);
  font-variant-numeric: tabular-nums;
}
.lv-emp-cell { display: flex; align-items: center; gap: 10px; }
.lv-avatar { width: 32px; height: 32px; border-radius: 8px; object-fit: cover; flex-shrink: 0;
  background: var(--mint); color: var(--teal-d); display: grid; place-items: center; font-weight: 700; font-size: 11.5px; border: 1px solid var(--mint-b); }
.lv-emp-name { font-weight: 600; color: var(--ink); font-size: 13.5px; line-height: 1.25; }
.lv-emp-en { font-weight: 500; color: var(--text); font-size: 13px; }

.lv-type-pill { display: inline-flex; align-items: center; padding: 3px 10px; border-radius: 8px; font-size: 12px; font-weight: 600;
  background: var(--pill-bg); color: var(--ink); }
.lv-ph-tag { display: inline-flex; align-items: center; gap: 4px; margin-top: 4px; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 600;
  background: rgba(37, 99, 235, 0.12); color: #2563eb; }
.dark .lv-ph-tag { color: #60a5fa; }

.lv-days-badge { font-weight: 700; color: var(--teal-d); background: var(--mint); padding: 4px 10px; border-radius: 8px; font-size: 12.5px; font-variant-numeric: tabular-nums; display: inline-block; }
.lv-used-badge { font-weight: 700; color: #c4711d; background: rgba(217, 130, 43, 0.14); padding: 4px 10px; border-radius: 8px; font-size: 12.5px; font-variant-numeric: tabular-nums; display: inline-block; }
.dark .lv-used-badge { color: #f3a658; }

.lv-reason-cell { max-width: 210px; font-size: 12.5px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* ---------- Clean Compact Leave Quota Chips ---------- */
.lv-quota-wrap { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.lv-quota-pill {
  display: inline-flex; align-items: center; gap: 6px;
  height: 30px; padding: 0 7px 0 10px; border-radius: 8px;
  font-size: 12px; background: var(--pill-bg); border: 1px solid var(--line);
  transition: border-color .15s, background .15s;
}
.lv-quota-pill:hover { border-color: var(--teal); background: var(--card); }
.lv-quota-label { font-weight: 600; color: var(--ink); }
.lv-quota-val {
  font-weight: 700; font-size: 11.5px; color: var(--teal-d);
  background: var(--mint); padding: 1px 6px; border-radius: 5px;
  font-variant-numeric: tabular-nums;
}
.lv-quota-val.is-low { color: #c4711d; background: rgba(217, 130, 43, 0.16); }
.lv-quota-val.is-empty { color: #c83e32; background: rgba(217, 86, 74, 0.14); }
.lv-quota-used {
  font-weight: 600; font-size: 11px; color: #c4711d;
  background: rgba(217, 130, 43, 0.13); padding: 1px 5px; border-radius: 5px;
  font-variant-numeric: tabular-nums;
}
.dark .lv-quota-used { color: #f3a658; }

.lv-quota-btns { display: inline-flex; align-items: center; gap: 2px; margin-left: 2px; border-left: 1px solid var(--line); padding-left: 4px; }
.lv-q-btn { all: unset; cursor: pointer; width: 20px; height: 20px; border-radius: 5px; display: grid; place-items: center; color: var(--muted); transition: .15s; }
.lv-q-btn:hover { background: var(--mint); color: var(--teal-d); }
.lv-q-btn.del:hover { background: rgba(217, 86, 74, 0.15); color: var(--bad); }

.lv-q-add {
  all: unset; cursor: pointer; height: 30px; padding: 0 9px; border-radius: 8px;
  display: inline-flex; align-items: center; gap: 4px; font-size: 11.5px; font-weight: 600;
  color: var(--teal-d); border: 1px dashed var(--teal); background: transparent; transition: .15s;
}
.lv-q-add:hover { background: var(--mint); }

/* status pills */
.lv-status { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 99px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.lv-status::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.lv-status.pending { background: rgba(217, 130, 43, 0.15); color: #c4711d; }
.lv-status.approved { background: rgba(46, 158, 114, 0.14); color: #248a61; }
.lv-status.rejected { background: rgba(217, 86, 74, 0.14); color: #c83e32; }
.lv-status.cancelled { background: var(--pill-bg); color: var(--muted); }
.dark .lv-status.pending { color: #f3a658; }
.dark .lv-status.approved { color: #4cd49c; }
.dark .lv-status.rejected { color: #f0766b; }

.lv-row-acts { display: flex; align-items: center; justify-content: flex-end; gap: 6px; }
.lv-act { all: unset; box-sizing: border-box; cursor: pointer; width: 32px; height: 32px; border-radius: 9px;
  display: grid; place-items: center; transition: background .18s, color .18s; }
.lv-act.approve { background: rgba(46, 158, 114, 0.14); color: #248a61; }
.lv-act.approve:hover { background: var(--ok); color: #fff; }
.lv-act.reject { background: rgba(217, 130, 43, 0.15); color: #c4711d; }
.lv-act.reject:hover { background: var(--warn); color: #fff; }
.lv-act.edit { background: var(--mint); color: var(--teal-d); }
.lv-act.edit:hover { background: var(--teal); color: #fff; }
.lv-act.del { background: rgba(217, 86, 74, 0.12); color: #e05d50; }
.lv-act.del:hover { background: var(--bad); color: #fff; }

/* ---------- empty / loading ---------- */
.lv-state { padding: 56px 20px; text-align: center; color: var(--muted); }
.lv-state-ico { width: 54px; height: 54px; margin: 0 auto 12px; border-radius: 16px; background: var(--mint); color: var(--teal-d); display: grid; place-items: center; }
.lv-state h3 { margin: 0 0 4px; font-size: 16px; font-weight: 700; color: var(--ink); }
.lv-state p { margin: 0; font-size: 13.5px; }

/* ---------- modal ---------- */
.lv-backdrop { position: fixed; inset: 0; z-index: 1200; background: rgba(6, 22, 20, .62); backdrop-filter: blur(4px);
  display: grid; place-items: center; padding: 14px; overflow-y: auto; animation: lv-fade .18s ease-out; }
@keyframes lv-fade { from { opacity: 0; } to { opacity: 1; } }

.lv-modal { width: 100%; max-width: 520px; background: var(--card); border-radius: 20px; border: 1px solid var(--card-b);
  box-shadow: 0 24px 55px -14px rgba(0,0,0,.42); overflow: hidden; margin: auto; animation: lv-pop .22s cubic-bezier(.2,.8,.2,1); }
@keyframes lv-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } to { opacity: 1; transform: none; } }

.lv-modal-head { padding: 16px 20px; border-bottom: 1px solid var(--card-b); display: flex; align-items: center; justify-content: space-between;
  background: linear-gradient(180deg, var(--th-bg), var(--card)); }
.lv-modal-head h2 { margin: 0; font-size: 16.5px; font-weight: 700; color: var(--ink); }
.lv-close { all: unset; cursor: pointer; width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; color: var(--muted); }
.lv-close:hover { background: var(--pill-bg); color: var(--ink); }

.lv-modal-body { padding: 18px 20px; display: flex; flex-direction: column; gap: 14px; }
.lv-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.lv-field label { display: block; margin-bottom: 5px; font-size: 12.5px; font-weight: 600; color: var(--ink); }
.lv-field label span { color: var(--bad); }

.lv-input, .lv-select, .lv-textarea { box-sizing: border-box; width: 100%; border-radius: 10px; font-size: 13.5px; font-family: inherit;
  background: var(--input-bg); border: 1.5px solid var(--line); color: var(--ink); outline: none; transition: border-color .2s, box-shadow .2s; }
.lv-input, .lv-select { height: 40px; padding: 0 12px; }
.lv-textarea { min-height: 76px; padding: 9px 12px; line-height: 1.45; resize: vertical; }
.lv-input:focus, .lv-select:focus, .lv-textarea:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.15); }

.lv-hint { font-size: 11.5px; color: var(--teal-d); margin-top: 4px; }
.lv-check-row { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: var(--ink); cursor: pointer; }
.lv-check-row input { width: 16px; height: 16px; accent-color: var(--teal); cursor: pointer; }

.lv-modal-foot { padding: 12px 20px 18px; border-top: 1px solid var(--card-b); display: flex; justify-content: flex-end; gap: 10px; }
.lv-btn-cancel { all: unset; box-sizing: border-box; cursor: pointer; height: 40px; padding: 0 16px; border-radius: 11px;
  font-size: 13.5px; font-weight: 600; color: var(--muted); background: var(--pill-bg); transition: .2s; }
.lv-btn-cancel:hover { filter: brightness(.95); color: var(--ink); }
.lv-btn-danger { all: unset; box-sizing: border-box; cursor: pointer; height: 40px; padding: 0 16px; border-radius: 11px;
  display: inline-flex; align-items: center; gap: 7px; font-size: 13.5px; font-weight: 600; color: #fff;
  background: var(--bad); box-shadow: 0 8px 18px -6px rgba(217,86,74,.45); }
.lv-btn-danger:hover { background: #c5463a; }

.lv-spin { animation: lv-spin .8s linear infinite; }
@keyframes lv-spin { to { transform: rotate(360deg); } }

@media (max-width: 640px) {
  .lv { padding: 16px; }
  .lv-search { max-width: none; }
  .lv-grid-2 { grid-template-columns: 1fr; }
}
`;

const todayStr = () => new Date().toISOString().slice(0, 10);
const currentYear = new Date().getFullYear();

const LEAVE_TYPES = [
  "annual",
  "sick",
  "special",
  "maternity",
  "paternity",
  "marriage",
  "bereavement",
  "unpaid",
  "public_holiday",
];

const initialRequestForm = {
  emp_id: "",
  holiday_id: "",
  leave_type: "annual",
  start_date: todayStr(),
  end_date: todayStr(),
  total_days: 1,
  reason: "",
};

const initialBalanceForm = {
  emp_id: "",
  year: currentYear,
  leave_type: "annual",
  total_days: 18,
  used_days: 0,
};

const initialHolidayForm = {
  title_kh: "",
  title_en: "",
  holiday_date: todayStr(),
  is_paid: true,
  note: "",
};

export default function LeavePage() {
  const { t } = useTranslation();
  const tr = t?.hr?.leave || {};

  const [activeTab, setActiveTab] = useState("requests");
  const [requests, setRequests] = useState([]);
  const [balances, setBalances] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Sort
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterYear, setFilterYear] = useState(String(currentYear));
  const [sortConfig, setSortConfig] = useState({ key: null, dir: "asc" });

  // Request Modal
  const [reqModalOpen, setReqModalOpen] = useState(false);
  const [editingReq, setEditingReq] = useState(null);
  const [reqForm, setReqForm] = useState(initialRequestForm);
  const [reqSubmitting, setReqSubmitting] = useState(false);

  // Reject Modal
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejecting, setRejecting] = useState(false);

  // Balance Modal
  const [balModalOpen, setBalModalOpen] = useState(false);
  const [editingBal, setEditingBal] = useState(null);
  const [balForm, setBalForm] = useState(initialBalanceForm);
  const [balSubmitting, setBalSubmitting] = useState(false);

  // Holiday Modal
  const [holModalOpen, setHolModalOpen] = useState(false);
  const [editingHol, setEditingHol] = useState(null);
  const [holForm, setHolForm] = useState(initialHolidayForm);
  const [holSubmitting, setHolSubmitting] = useState(false);

  // Delete Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [reqRes, balRes, holRes, empRes, deptRes] = await Promise.all([
        getLeaveRequests(),
        getLeaveBalances(),
        getPublicHolidays().catch(() => ({ data: [] })),
        getEmployees().catch(() => ({ data: [] })),
        getDepartments().catch(() => ({ data: [] })),
      ]);
      setRequests(Array.isArray(reqRes?.data) ? reqRes.data : []);
      setBalances(Array.isArray(balRes?.data) ? balRes.data : []);
      setHolidays(Array.isArray(holRes?.data) ? holRes.data : []);
      setEmployees(Array.isArray(empRes?.data) ? empRes.data : []);
      setDepartments(Array.isArray(deptRes?.data) ? deptRes.data : []);
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const holidayDateSet = useMemo(() => {
    return new Set(
      holidays.map((h) => (h.holiday_date || "").slice(0, 10)).filter(Boolean)
    );
  }, [holidays]);

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return { key: null, dir: "asc" };
    });
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown size={13} className="lv-sort-ico" />;
    }
    return sortConfig.dir === "asc" ? (
      <ArrowUp size={13} className="lv-sort-ico" />
    ) : (
      <ArrowDown size={13} className="lv-sort-ico" />
    );
  };

  const calcWorkingDays = (startStr, endStr) => {
    const s = new Date(`${startStr}T00:00:00`);
    const e = new Date(`${endStr}T00:00:00`);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) {
      return 1;
    }
    let count = 0;
    const cur = new Date(s);
    while (cur <= e) {
      const y = cur.getFullYear();
      const m = String(cur.getMonth() + 1).padStart(2, "0");
      const d = String(cur.getDate()).padStart(2, "0");
      const iso = `${y}-${m}-${d}`;
      if (cur.getDay() !== 0 && !holidayDateSet.has(iso)) {
        count += 1;
      }
      cur.setDate(cur.getDate() + 1);
    }
    return Math.max(0.5, count);
  };

  const handleDateChange = (field, value) => {
    setReqForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (updated.start_date && updated.end_date) {
        updated.total_days = calcWorkingDays(
          updated.start_date,
          updated.end_date
        );
      }
      return updated;
    });
  };

  const handleSelectHolidayInRequest = (holidayId) => {
    if (!holidayId) {
      setReqForm((prev) => ({ ...prev, holiday_id: "" }));
      return;
    }
    const found = holidays.find(
      (h) => String(h.holiday_id) === String(holidayId)
    );
    if (found) {
      const hDate = found.holiday_date.slice(0, 10);
      setReqForm((prev) => ({
        ...prev,
        holiday_id: String(found.holiday_id),
        leave_type: "public_holiday",
        start_date: hDate,
        end_date: hDate,
        total_days: 1,
        reason: prev.reason || found.title_kh || found.title_en || "",
      }));
    }
  };

  // Filtered & Sorted Requests
  const processedRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = requests.filter((r) => {
      const emp = r.employee || {};
      const matchDept =
        !filterDept || String(emp.dept_id) === String(filterDept);
      const matchType = !filterType || r.leave_type === filterType;
      const matchStatus = !filterStatus || r.status === filterStatus;
      const matchQuery =
        !q ||
        emp.emp_code?.toLowerCase().includes(q) ||
        emp.full_name_kh?.toLowerCase().includes(q) ||
        emp.full_name_en?.toLowerCase().includes(q) ||
        r.reason?.toLowerCase().includes(q) ||
        r.public_holiday?.title_kh?.toLowerCase().includes(q);
      return matchDept && matchType && matchStatus && matchQuery;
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
        case "leave_type":
          return (item.leave_type || "").toLowerCase();
        case "start_date":
          return item.start_date || "";
        case "total_days":
          return Number(item.total_days || 0);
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
  }, [requests, search, filterDept, filterType, filterStatus, sortConfig]);

  // Filtered Balances
  const processedBalances = useMemo(() => {
    const q = search.trim().toLowerCase();
    return balances.filter((b) => {
      const emp = b.employee || {};
      const matchDept =
        !filterDept || String(emp.dept_id) === String(filterDept);
      const matchType = !filterType || b.leave_type === filterType;
      const matchYear = !filterYear || String(b.year) === String(filterYear);
      const matchQuery =
        !q ||
        emp.emp_code?.toLowerCase().includes(q) ||
        emp.full_name_kh?.toLowerCase().includes(q) ||
        emp.full_name_en?.toLowerCase().includes(q);
      return matchDept && matchType && matchYear && matchQuery;
    });
  }, [balances, search, filterDept, filterType, filterYear]);

  // Group Leave Balances តាមបុគ្គលិក និងឆ្នាំ
  const groupedBalances = useMemo(() => {
    const map = new Map();
    processedBalances.forEach((bal) => {
      const key = `${bal.emp_id}_${bal.year}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          emp_id: bal.emp_id,
          year: bal.year,
          employee: bal.employee || {},
          items: [],
          totalUsed: 0,
          totalRemaining: 0,
        });
      }
      const group = map.get(key);
      group.items.push(bal);
      group.totalUsed += Number(bal.used_days || 0);
      group.totalRemaining += Number(bal.remaining_days || 0);
    });

    const list = Array.from(map.values());
    if (!sortConfig.key) return list;

    const getVal = (grp) => {
      const emp = grp.employee || {};
      switch (sortConfig.key) {
        case "emp_code":
          return (emp.emp_code || "").toLowerCase();
        case "full_name_kh":
          return (emp.full_name_kh || "").toLowerCase();
        case "full_name_en":
          return (emp.full_name_en || "").toLowerCase();
        case "dept":
          return (emp.department?.dept_name || "").toLowerCase();
        case "year":
          return Number(grp.year || 0);
        case "used_days":
          return Number(grp.totalUsed || 0);
        case "remaining_days":
          return Number(grp.totalRemaining || 0);
        default:
          return "";
      }
    };

    return [...list].sort((a, b) => {
      const valA = getVal(a);
      const valB = getVal(b);
      if (valA < valB) return sortConfig.dir === "asc" ? -1 : 1;
      if (valA > valB) return sortConfig.dir === "asc" ? 1 : -1;
      return 0;
    });
  }, [processedBalances, sortConfig]);

  // Filtered & Sorted Holidays
  const processedHolidays = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = holidays.filter((h) => {
      const matchYear = !filterYear || String(h.year) === String(filterYear);
      const matchQuery =
        !q ||
        h.title_kh?.toLowerCase().includes(q) ||
        h.title_en?.toLowerCase().includes(q) ||
        h.holiday_date?.includes(q) ||
        h.note?.toLowerCase().includes(q);
      return matchYear && matchQuery;
    });

    if (!sortConfig.key) return filtered;

    const getVal = (item) => {
      switch (sortConfig.key) {
        case "title_kh":
          return (item.title_kh || "").toLowerCase();
        case "holiday_date":
          return item.holiday_date || "";
        case "year":
          return Number(item.year || 0);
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
  }, [holidays, search, filterYear, sortConfig]);

  const stats = useMemo(() => {
    const pending = requests.filter((r) => r.status === "pending").length;
    const approved = requests.filter((r) => r.status === "approved").length;
    const yearHolidays = holidays.filter(
      (h) => String(h.year) === String(currentYear)
    ).length;
    return {
      totalReq: requests.length,
      pending,
      approved,
      yearHolidays,
    };
  }, [requests, holidays]);

  // Request Handlers
  const openCreateRequest = () => {
    setEditingReq(null);
    const today = todayStr();
    setReqForm({
      ...initialRequestForm,
      start_date: today,
      end_date: today,
      total_days: calcWorkingDays(today, today),
    });
    setReqModalOpen(true);
  };

  const openEditRequest = (item) => {
    setEditingReq(item);
    setReqForm({
      emp_id: item.emp_id ?? "",
      holiday_id: item.holiday_id ? String(item.holiday_id) : "",
      leave_type: item.leave_type || "annual",
      start_date: item.start_date ? item.start_date.slice(0, 10) : todayStr(),
      end_date: item.end_date ? item.end_date.slice(0, 10) : todayStr(),
      total_days: item.total_days ?? 1,
      reason: item.reason || "",
    });
    setReqModalOpen(true);
  };

  const handleReqSubmit = async (e) => {
    e.preventDefault();
    if (!reqForm.emp_id || !reqForm.start_date || !reqForm.end_date) {
      toastr.warning(tr.valReqFields || "សូមបំពេញព័ត៌មានចាំបាច់ទាំងអស់!");
      return;
    }
    setReqSubmitting(true);
    const payload = {
      emp_id: Number(reqForm.emp_id),
      holiday_id: reqForm.holiday_id ? Number(reqForm.holiday_id) : null,
      leave_type: reqForm.leave_type,
      start_date: reqForm.start_date,
      end_date: reqForm.end_date,
      total_days: Number(reqForm.total_days),
      reason: reqForm.reason.trim() || null,
    };
    try {
      if (editingReq) {
        await updateLeaveRequest(editingReq.leave_id, payload);
        toastr.success(
          tr.msgReqUpdateSuccess || "កែប្រែសំណើសុំច្បាប់បានជោគជ័យ!"
        );
      } else {
        await createLeaveRequest(payload);
        toastr.success(tr.msgReqCreateSuccess || "ដាក់សំណើសុំច្បាប់បានជោគជ័យ!");
      }
      setReqModalOpen(false);
      fetchAll();
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setReqSubmitting(false);
    }
  };

  const handleApprove = async (item) => {
    try {
      await approveLeaveRequest(item.leave_id);
      toastr.success(
        tr.msgApproveSuccess || "បានអនុម័តសំណើសុំច្បាប់ និងកាត់សមតុល្យរួចរាល់!"
      );
      fetchAll();
    } catch (err) {
      toastr.error(err.message);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setRejecting(true);
    try {
      await rejectLeaveRequest(rejectTarget.leave_id, {
        reject_reason: rejectReason.trim() || null,
      });
      toastr.success(tr.msgRejectSuccess || "បានបដិសេធសំណើសុំច្បាប់!");
      setRejectTarget(null);
      setRejectReason("");
      fetchAll();
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setRejecting(false);
    }
  };

  // Balance Handlers
  const openCreateBalance = (presetEmpId = "", presetYear = null) => {
    setEditingBal(null);
    setBalForm({
      ...initialBalanceForm,
      emp_id: presetEmpId ? String(presetEmpId) : "",
      year: presetYear || Number(filterYear) || currentYear,
    });
    setBalModalOpen(true);
  };

  const openEditBalance = (item) => {
    setEditingBal(item);
    setBalForm({
      emp_id: item.emp_id ?? "",
      year: item.year ?? currentYear,
      leave_type: item.leave_type || "annual",
      total_days: item.total_days ?? 0,
      used_days: item.used_days ?? 0,
    });
    setBalModalOpen(true);
  };

  const handleBalSubmit = async (e) => {
    e.preventDefault();
    if (!balForm.emp_id) {
      toastr.warning(tr.valSelectEmployee || "សូមជ្រើសរើសបុគ្គលិក!");
      return;
    }
    setBalSubmitting(true);
    try {
      if (editingBal) {
        await updateLeaveBalance(editingBal.balance_id, {
          total_days: Number(balForm.total_days),
          used_days: Number(balForm.used_days),
        });
        toastr.success(
          tr.msgBalUpdateSuccess || "កែប្រែសមតុល្យច្បាប់បានជោគជ័យ!"
        );
      } else {
        await createLeaveBalance({
          emp_id: Number(balForm.emp_id),
          year: Number(balForm.year),
          leave_type: balForm.leave_type,
          total_days: Number(balForm.total_days),
          used_days: Number(balForm.used_days || 0),
        });
        toastr.success(
          tr.msgBalCreateSuccess || "កំណត់សមតុល្យច្បាប់បានជោគជ័យ!"
        );
      }
      setBalModalOpen(false);
      fetchAll();
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setBalSubmitting(false);
    }
  };

  // Holiday Handlers
  const openCreateHoliday = () => {
    setEditingHol(null);
    setHolForm(initialHolidayForm);
    setHolModalOpen(true);
  };

  const openEditHoliday = (item) => {
    setEditingHol(item);
    setHolForm({
      title_kh: item.title_kh || "",
      title_en: item.title_en || "",
      holiday_date: item.holiday_date
        ? item.holiday_date.slice(0, 10)
        : todayStr(),
      is_paid: Boolean(item.is_paid),
      note: item.note || "",
    });
    setHolModalOpen(true);
  };

  const handleHolSubmit = async (e) => {
    e.preventDefault();
    if (!holForm.title_kh.trim() || !holForm.holiday_date) {
      toastr.warning(tr.valReqFields || "សូមបំពេញព័ត៌មានចាំបាច់ទាំងអស់!");
      return;
    }
    setHolSubmitting(true);
    const payload = {
      title_kh: holForm.title_kh.trim(),
      title_en: holForm.title_en.trim() || null,
      holiday_date: holForm.holiday_date,
      is_paid: Boolean(holForm.is_paid),
      note: holForm.note.trim() || null,
    };
    try {
      if (editingHol) {
        await updatePublicHoliday(editingHol.holiday_id, payload);
        toastr.success(
          tr.msgHolUpdateSuccess || "កែប្រែថ្ងៃបុណ្យជាតិបានជោគជ័យ!"
        );
      } else {
        await createPublicHoliday(payload);
        toastr.success(
          tr.msgHolCreateSuccess || "បន្ថែមថ្ងៃបុណ្យជាតិបានជោគជ័យ!"
        );
      }
      setHolModalOpen(false);
      fetchAll();
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setHolSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === "request") {
        await deleteLeaveRequest(deleteTarget.item.leave_id);
        toastr.success(tr.msgReqDeleteSuccess || "បានលុបសំណើសុំច្បាប់រួចរាល់!");
      } else if (deleteTarget.type === "balance") {
        await deleteLeaveBalance(deleteTarget.item.balance_id);
        toastr.success(tr.msgBalDeleteSuccess || "បានលុបសមតុល្យច្បាប់រួចរាល់!");
      } else {
        await deletePublicHoliday(deleteTarget.item.holiday_id);
        toastr.success(tr.msgHolDeleteSuccess || "បានលុបថ្ងៃបុណ្យជាតិរួចរាល់!");
      }
      setDeleteTarget(null);
      fetchAll();
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const renderLeaveType = (type) => {
    const map = {
      annual: tr.typeAnnual || "ច្បាប់ប្រចាំឆ្នាំ (Annual)",
      sick: tr.typeSick || "ច្បាប់ឈឺ (Sick)",
      special: tr.typeSpecial || "ច្បាប់ពិសេស (Special)",
      maternity: tr.typeMaternity || "ច្បាប់មាតុភាព (Maternity)",
      paternity: tr.typePaternity || "ច្បាប់បិតុភាព (Paternity)",
      marriage: tr.typeMarriage || "ច្បាប់រៀបអាពាហ៍ពិពាហ៍ (Marriage)",
      bereavement: tr.typeBereavement || "ច្បាប់កាន់ទុក្ខ (Bereavement)",
      unpaid: tr.typeUnpaid || "ច្បាប់អត់ប្រាក់ខែ (Unpaid)",
      public_holiday: tr.typePublicHoliday || "បុណ្យជាតិ (Public Holiday)",
    };
    return map[type] || type;
  };

  const renderShortLeaveType = (type) => {
    const map = {
      annual: "Annual",
      sick: "Sick",
      special: "Special",
      maternity: "Maternity",
      paternity: "Paternity",
      marriage: "Marriage",
      bereavement: "Bereavement",
      unpaid: "Unpaid",
      public_holiday: "PH",
    };
    return map[type] || type;
  };

  const renderStatus = (status) => {
    const map = {
      pending: tr.statusPending || "កំពុងរង់ចាំ (Pending)",
      approved: tr.statusApproved || "អនុម័ត (Approved)",
      rejected: tr.statusRejected || "បដិសេធ (Rejected)",
      cancelled: tr.statusCancelled || "បោះបង់ (Cancelled)",
    };
    return map[status] || status;
  };

  const handlePrimaryAdd = () => {
    if (activeTab === "requests") openCreateRequest();
    else if (activeTab === "balances") openCreateBalance();
    else openCreateHoliday();
  };

  const getPrimaryAddLabel = () => {
    if (activeTab === "requests")
      return tr.addRequestBtn || "ដាក់សំណើសុំច្បាប់";
    if (activeTab === "balances")
      return tr.addBalanceBtn || "កំណត់សមតុល្យច្បាប់";
    return tr.addHolidayBtn || "បន្ថែមថ្ងៃបុណ្យជាតិ (PH)";
  };

  const currentListLength =
    activeTab === "requests"
      ? processedRequests.length
      : activeTab === "balances"
      ? groupedBalances.length
      : processedHolidays.length;

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />

      <div className="lv">
        {/* Header */}
        <div className="lv-head">
          <div className="lv-title-wrap">
            <div className="lv-icon-box">
              <CalendarOff size={22} />
            </div>
            <div>
              <h1>
                {tr.title || "គ្រប់គ្រងច្បាប់ឈប់សម្រាក (Leave Management)"}
              </h1>
              <p>
                {tr.subtitle ||
                  "ពិនិត្យសំណើសុំច្បាប់ អនុម័ត សមតុល្យច្បាប់ប្រចាំឆ្នាំ និងថ្ងៃឈប់សម្រាកបុណ្យជាតិ (PH)"}
              </p>
            </div>
          </div>

          <div className="lv-actions">
            <button
              type="button"
              className="lv-btn-icon"
              onClick={fetchAll}
              title={tr.refresh || "ផ្ទុកទិន្នន័យឡើងវិញ"}
              aria-label={tr.refresh || "Refresh"}
            >
              <RefreshCw size={18} className={loading ? "lv-spin" : ""} />
            </button>
            <button
              type="button"
              className="lv-btn-primary"
              onClick={handlePrimaryAdd}
            >
              <Plus size={18} strokeWidth={2.5} />
              {getPrimaryAddLabel()}
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="lv-stats">
          <div className="lv-stat">
            <div>
              <div className="lv-stat-label">
                {tr.statTotal || "សំណើសុំច្បាប់សរុប"}
              </div>
              <div className="lv-stat-val">{stats.totalReq}</div>
            </div>
            <div className="lv-stat-ico">
              <Layers size={20} />
            </div>
          </div>

          <div className="lv-stat">
            <div>
              <div className="lv-stat-label">
                {tr.statPending || "កំពុងរង់ចាំអនុម័ត"}
              </div>
              <div className="lv-stat-val">{stats.pending}</div>
            </div>
            <div className="lv-stat-ico">
              <Clock size={20} />
            </div>
          </div>

          <div className="lv-stat">
            <div>
              <div className="lv-stat-label">
                {tr.statApproved || "បានអនុម័ត (Approved)"}
              </div>
              <div className="lv-stat-val">{stats.approved}</div>
            </div>
            <div className="lv-stat-ico">
              <CheckCircle2 size={20} />
            </div>
          </div>

          <div className="lv-stat">
            <div>
              <div className="lv-stat-label">
                {tr.statHolidays || `ថ្ងៃបុណ្យជាតិឆ្នាំ ${currentYear} (PH)`}
              </div>
              <div className="lv-stat-val">{stats.yearHolidays}</div>
            </div>
            <div className="lv-stat-ico">
              <CalendarHeart size={20} />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="lv-tabs">
          <button
            type="button"
            className={`lv-tab ${activeTab === "requests" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("requests");
              setSortConfig({ key: null, dir: "asc" });
            }}
          >
            <span>{tr.tabRequests || "សំណើសុំច្បាប់ (Leave Requests)"}</span>
            <span className="lv-tab-badge">{requests.length}</span>
          </button>

          <button
            type="button"
            className={`lv-tab ${activeTab === "balances" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("balances");
              setSortConfig({ key: null, dir: "asc" });
            }}
          >
            <span>
              {tr.tabBalances || "សមតុល្យច្បាប់ប្រចាំឆ្នាំ (Leave Balances)"}
            </span>
            <span className="lv-tab-badge">{groupedBalances.length}</span>
          </button>

          <button
            type="button"
            className={`lv-tab ${activeTab === "holidays" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("holidays");
              setSortConfig({ key: null, dir: "asc" });
            }}
          >
            <span>
              {tr.tabHolidays || "ថ្ងៃឈប់សម្រាកបុណ្យជាតិ (Public Holidays)"}
            </span>
            <span className="lv-tab-badge">{holidays.length}</span>
          </button>
        </div>

        {/* Main Card */}
        <div className="lv-card">
          <div className="lv-toolbar">
            <div className="lv-filters">
              <div className="lv-search">
                <Search size={16} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    activeTab === "holidays"
                      ? tr.searchHolPlaceholder || "ស្វែងរកឈ្មោះបុណ្យជាតិ..."
                      : tr.searchPlaceholder || "ស្វែងរកតាមកូដ ឈ្មោះបុគ្គលិក..."
                  }
                />
              </div>

              {activeTab !== "holidays" && (
                <>
                  <select
                    className="lv-filter-select"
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
                    className="lv-filter-select"
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    <option value="">
                      {tr.allTypes || "គ្រប់ប្រភេទច្បាប់ទាំងអស់"}
                    </option>
                    {LEAVE_TYPES.map((lt) => (
                      <option key={lt} value={lt}>
                        {renderLeaveType(lt)}
                      </option>
                    ))}
                  </select>
                </>
              )}

              {activeTab === "requests" ? (
                <select
                  className="lv-filter-select"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="">
                    {tr.allStatuses || "គ្រប់ស្ថានភាពទាំងអស់"}
                  </option>
                  <option value="pending">
                    {tr.statusPending || "កំពុងរង់ចាំ (Pending)"}
                  </option>
                  <option value="approved">
                    {tr.statusApproved || "អនុម័ត (Approved)"}
                  </option>
                  <option value="rejected">
                    {tr.statusRejected || "បដិសេធ (Rejected)"}
                  </option>
                </select>
              ) : (
                <input
                  type="number"
                  className="lv-filter-input"
                  style={{ width: 110 }}
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                  placeholder="ឆ្នាំ (Year)"
                />
              )}
            </div>

            <span className="lv-count-pill">
              {(tr.showingCount || "បង្ហាញ {count} ទិន្នន័យ").replace(
                "{count}",
                currentListLength
              )}
            </span>
          </div>

          {loading ? (
            <div className="lv-state">
              <div className="lv-state-ico">
                <Loader2 size={24} className="lv-spin" />
              </div>
              <h3>{tr.loadingTitle || "កំពុងទាញទិន្នន័យ..."}</h3>
              <p>{tr.loadingSub || "សូមរង់ចាំបន្តិច"}</p>
            </div>
          ) : activeTab === "requests" ? (
            /* ================= TAB 1: LEAVE REQUESTS ================= */
            processedRequests.length === 0 ? (
              <div className="lv-state">
                <div className="lv-state-ico">
                  <CalendarOff size={24} />
                </div>
                <h3>{tr.emptyReqTitle || "មិនមានសំណើសុំច្បាប់ទេ"}</h3>
                <p>
                  {tr.emptyReqSub ||
                    "ចុចប៊ូតុង «ដាក់សំណើសុំច្បាប់» ខាងលើដើម្បីបង្កើតសំណើថ្មី"}
                </p>
              </div>
            ) : (
              <div className="lv-table-wrap">
                <table className="lv-table">
                  <thead>
                    <tr>
                      <th>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "emp_code" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("emp_code")}
                        >
                          <span>{tr.colEmpCode || "កូដ"}</span>
                          {renderSortIcon("emp_code")}
                        </button>
                      </th>
                      <th>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "full_name_kh" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("full_name_kh")}
                        >
                          <span>{tr.colFullNameKh || "ឈ្មោះខ្មែរ"}</span>
                          {renderSortIcon("full_name_kh")}
                        </button>
                      </th>
                      <th>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "full_name_en" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("full_name_en")}
                        >
                          <span>{tr.colFullNameEn || "ឈ្មោះអង់គ្លេស"}</span>
                          {renderSortIcon("full_name_en")}
                        </button>
                      </th>
                      <th>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "dept" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("dept")}
                        >
                          <span>{tr.colDept || "ផ្នែកការងារ"}</span>
                          {renderSortIcon("dept")}
                        </button>
                      </th>
                      <th>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "leave_type" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("leave_type")}
                        >
                          <span>{tr.colLeaveType || "ប្រភេទច្បាប់"}</span>
                          {renderSortIcon("leave_type")}
                        </button>
                      </th>
                      <th>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "start_date" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("start_date")}
                        >
                          <span>{tr.colDateRange || "កាលបរិច្ឆេទឈប់"}</span>
                          {renderSortIcon("start_date")}
                        </button>
                      </th>
                      <th>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "total_days" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("total_days")}
                        >
                          <span>{tr.colTotalDays || "ចំនួនថ្ងៃ"}</span>
                          {renderSortIcon("total_days")}
                        </button>
                      </th>
                      <th>{tr.colReason || "មូលហេតុ"}</th>
                      <th>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "status" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("status")}
                        >
                          <span>{tr.colStatus || "ស្ថានភាព"}</span>
                          {renderSortIcon("status")}
                        </button>
                      </th>
                      <th style={{ textAlign: "right" }}>
                        {tr.colActions || "សកម្មភាព"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {processedRequests.map((req) => {
                      const emp = req.employee || {};
                      const imgSrc = getAssetUrl(emp.photo);
                      const initials = (emp.full_name_en || "EM")
                        .slice(0, 2)
                        .toUpperCase();
                      const ph = req.public_holiday || req.publicHoliday;

                      return (
                        <tr key={req.leave_id}>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <span className="lv-code-badge">
                              {emp.emp_code || `#${req.emp_id}`}
                            </span>
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <div className="lv-emp-cell">
                              {imgSrc ? (
                                <img
                                  src={imgSrc}
                                  alt={emp.full_name_kh || emp.full_name_en}
                                  className="lv-avatar"
                                />
                              ) : (
                                <div className="lv-avatar">{initials}</div>
                              )}
                              <span className="lv-emp-name">
                                {emp.full_name_kh || "—"}
                              </span>
                            </div>
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <span className="lv-emp-en">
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
                                <Building2 size={12} />{" "}
                                {emp.department.dept_name}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <div>
                              <span className="lv-type-pill">
                                {renderLeaveType(req.leave_type)}
                              </span>
                              {ph && (
                                <div>
                                  <span className="lv-ph-tag">
                                    <CalendarHeart size={11} /> {ph.title_kh}
                                  </span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td style={{ whiteSpace: "nowrap", fontSize: 13 }}>
                            {req.start_date?.slice(0, 10)} →{" "}
                            {req.end_date?.slice(0, 10)}
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <span className="lv-days-badge">
                              {req.total_days} {tr.unitDays || "ថ្ងៃ"}
                            </span>
                          </td>
                          <td>
                            <div
                              className="lv-reason-cell"
                              title={req.reason || req.reject_reason || ""}
                            >
                              {req.reason || "—"}
                            </div>
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <span className={`lv-status ${req.status}`}>
                              {renderStatus(req.status)}
                            </span>
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <div className="lv-row-acts">
                              {req.status === "pending" && (
                                <>
                                  <button
                                    type="button"
                                    className="lv-act approve"
                                    onClick={() => handleApprove(req)}
                                    title={tr.approveTitle || "អនុម័ត"}
                                  >
                                    <Check size={15} strokeWidth={2.5} />
                                  </button>
                                  <button
                                    type="button"
                                    className="lv-act reject"
                                    onClick={() => {
                                      setRejectTarget(req);
                                      setRejectReason("");
                                    }}
                                    title={tr.rejectTitle || "បដិសេធ"}
                                  >
                                    <XCircle size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="lv-act edit"
                                    onClick={() => openEditRequest(req)}
                                    title={tr.editTitle || "កែប្រែ"}
                                  >
                                    <Pencil size={15} />
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                className="lv-act del"
                                onClick={() =>
                                  setDeleteTarget({
                                    type: "request",
                                    item: req,
                                  })
                                }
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
            )
          ) : activeTab === "balances" ? (
            /* ================= TAB 2: LEAVE BALANCES ================= */
            groupedBalances.length === 0 ? (
              <div className="lv-state">
                <div className="lv-state-ico">
                  <Layers size={24} />
                </div>
                <h3>{tr.emptyBalTitle || "មិនទាន់មានសមតុល្យច្បាប់ទេ"}</h3>
                <p>
                  {tr.emptyBalSub ||
                    "ចុចប៊ូតុង «កំណត់សមតុល្យច្បាប់» ខាងលើដើម្បីផ្តល់ថ្ងៃឈប់សម្រាកជូនបុគ្គលិក"}
                </p>
              </div>
            ) : (
              <div className="lv-table-wrap">
                <table className="lv-table">
                  <thead>
                    <tr>
                      <th>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "emp_code" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("emp_code")}
                        >
                          <span>{tr.colEmpCode || "កូដ"}</span>
                          {renderSortIcon("emp_code")}
                        </button>
                      </th>
                      <th>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "full_name_kh" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("full_name_kh")}
                        >
                          <span>{tr.colFullNameKh || "ឈ្មោះខ្មែរ"}</span>
                          {renderSortIcon("full_name_kh")}
                        </button>
                      </th>
                      <th>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "full_name_en" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("full_name_en")}
                        >
                          <span>{tr.colFullNameEn || "ឈ្មោះអង់គ្លេស"}</span>
                          {renderSortIcon("full_name_en")}
                        </button>
                      </th>
                      <th>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "dept" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("dept")}
                        >
                          <span>{tr.colDept || "ផ្នែកការងារ"}</span>
                          {renderSortIcon("dept")}
                        </button>
                      </th>
                      <th>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "year" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("year")}
                        >
                          <span>{tr.colYear || "ឆ្នាំ"}</span>
                          {renderSortIcon("year")}
                        </button>
                      </th>
                      <th>
                        {tr.colLeaveQuotas ||
                          "កញ្ចប់ច្បាប់ឈប់សម្រាក (នៅសល់ / សរុប • បានឈប់)"}
                      </th>
                      <th style={{ textAlign: "right" }}>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "used_days" ? "is-active" : ""
                          }`}
                          onClick={() => handleSort("used_days")}
                        >
                          <span>{tr.colTotalUsed || "បានឈប់សរុប"}</span>
                          {renderSortIcon("used_days")}
                        </button>
                      </th>
                      <th style={{ textAlign: "right" }}>
                        <button
                          type="button"
                          className={`lv-th-sort ${
                            sortConfig.key === "remaining_days"
                              ? "is-active"
                              : ""
                          }`}
                          onClick={() => handleSort("remaining_days")}
                        >
                          <span>{tr.colTotalRemaining || "នៅសល់សរុប"}</span>
                          {renderSortIcon("remaining_days")}
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupedBalances.map((grp) => {
                      const emp = grp.employee;
                      const imgSrc = getAssetUrl(emp.photo);
                      const initials = (emp.full_name_en || "EM")
                        .slice(0, 2)
                        .toUpperCase();

                      return (
                        <tr key={grp.key}>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <span className="lv-code-badge">
                              {emp.emp_code || `#${grp.emp_id}`}
                            </span>
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <div className="lv-emp-cell">
                              {imgSrc ? (
                                <img
                                  src={imgSrc}
                                  alt={emp.full_name_kh || emp.full_name_en}
                                  className="lv-avatar"
                                />
                              ) : (
                                <div className="lv-avatar">{initials}</div>
                              )}
                              <span className="lv-emp-name">
                                {emp.full_name_kh || "—"}
                              </span>
                            </div>
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            <span className="lv-emp-en">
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
                                <Building2 size={12} />{" "}
                                {emp.department.dept_name}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td style={{ whiteSpace: "nowrap", fontWeight: 700 }}>
                            {grp.year}
                          </td>
                          <td>
                            <div className="lv-quota-wrap">
                              {grp.items.map((bal) => {
                                const rem = Number(bal.remaining_days || 0);
                                const tot = Number(bal.total_days || 0);
                                const used = Number(bal.used_days || 0);
                                const statusCls =
                                  rem <= 0
                                    ? "is-empty"
                                    : rem <= 2
                                    ? "is-low"
                                    : "";

                                return (
                                  <div
                                    key={bal.balance_id}
                                    className="lv-quota-pill"
                                    title={`${renderLeaveType(
                                      bal.leave_type
                                    )} — នៅសល់: ${rem} ថ្ងៃ, បានឈប់: ${used} ថ្ងៃ, សរុប: ${tot} ថ្ងៃ`}
                                  >
                                    <span className="lv-quota-label">
                                      {renderShortLeaveType(bal.leave_type)}
                                    </span>
                                    <span className={`lv-quota-val ${statusCls}`}>
                                      {rem}/{tot}d
                                    </span>
                                    <span className="lv-quota-used">
                                      ឈប់ {used}d
                                    </span>
                                    <span className="lv-quota-btns">
                                      <button
                                        type="button"
                                        className="lv-q-btn"
                                        onClick={() => openEditBalance(bal)}
                                        title={tr.editTitle || "កែប្រែ"}
                                      >
                                        <Pencil size={12} />
                                      </button>
                                      <button
                                        type="button"
                                        className="lv-q-btn del"
                                        onClick={() =>
                                          setDeleteTarget({
                                            type: "balance",
                                            item: bal,
                                          })
                                        }
                                        title={tr.deleteTitle || "លុប"}
                                      >
                                        <Trash2 size={12} />
                                      </button>
                                    </span>
                                  </div>
                                );
                              })}

                              <button
                                type="button"
                                className="lv-q-add"
                                onClick={() =>
                                  openCreateBalance(grp.emp_id, grp.year)
                                }
                                title="បន្ថែមប្រភេទច្បាប់ថ្មីឱ្យបុគ្គលិកនេះ"
                              >
                                <Plus size={12} strokeWidth={2.5} />
                                <span>ថែម</span>
                              </button>
                            </div>
                          </td>
                          <td
                            style={{ whiteSpace: "nowrap", textAlign: "right" }}
                          >
                            <span className="lv-used-badge">
                              {grp.totalUsed} {tr.unitDays || "ថ្ងៃ"}
                            </span>
                          </td>
                          <td
                            style={{ whiteSpace: "nowrap", textAlign: "right" }}
                          >
                            <span className="lv-days-badge">
                              {grp.totalRemaining} {tr.unitDays || "ថ្ងៃ"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : /* ================= TAB 3: PUBLIC HOLIDAYS (PH) ================= */
          processedHolidays.length === 0 ? (
            <div className="lv-state">
              <div className="lv-state-ico">
                <CalendarHeart size={24} />
              </div>
              <h3>{tr.emptyHolTitle || "មិនទាន់មានថ្ងៃបុណ្យជាតិទេ"}</h3>
              <p>
                {tr.emptyHolSub ||
                  "ចុចប៊ូតុង «បន្ថែមថ្ងៃបុណ្យជាតិ (PH)» ខាងលើដើម្បីបង្កើតថ្ងៃឈប់សម្រាក"}
              </p>
            </div>
          ) : (
            <div className="lv-table-wrap">
              <table className="lv-table">
                <thead>
                  <tr>
                    <th>
                      <button
                        type="button"
                        className={`lv-th-sort ${
                          sortConfig.key === "holiday_date" ? "is-active" : ""
                        }`}
                        onClick={() => handleSort("holiday_date")}
                      >
                        <span>{tr.colHolidayDate || "កាលបរិច្ឆេទ"}</span>
                        {renderSortIcon("holiday_date")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`lv-th-sort ${
                          sortConfig.key === "title_kh" ? "is-active" : ""
                        }`}
                        onClick={() => handleSort("title_kh")}
                      >
                        <span>{tr.colHolidayKh || "ឈ្មោះបុណ្យជាតិ (ខ្មែរ)"}</span>
                        {renderSortIcon("title_kh")}
                      </button>
                    </th>
                    <th>{tr.colHolidayEn || "ឈ្មោះអង់គ្លេស (English)"}</th>
                    <th>
                      <button
                        type="button"
                        className={`lv-th-sort ${
                          sortConfig.key === "year" ? "is-active" : ""
                        }`}
                        onClick={() => handleSort("year")}
                      >
                        <span>{tr.colYear || "ឆ្នាំ"}</span>
                        {renderSortIcon("year")}
                      </button>
                    </th>
                    <th>{tr.colPaidStatus || "ប្រាក់ឈ្នួល"}</th>
                    <th>{tr.colNote || "សម្គាល់"}</th>
                    <th style={{ textAlign: "right" }}>
                      {tr.colActions || "សកម្មភាព"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {processedHolidays.map((hol) => (
                    <tr key={hol.holiday_id}>
                      <td style={{ whiteSpace: "nowrap", fontWeight: 700 }}>
                        <span className="lv-days-badge">
                          {hol.holiday_date?.slice(0, 10)}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: "var(--ink)" }}>
                        {hol.title_kh}
                      </td>
                      <td style={{ color: "var(--muted)" }}>
                        {hol.title_en || "—"}
                      </td>
                      <td style={{ whiteSpace: "nowrap", fontWeight: 700 }}>
                        {hol.year}
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <span
                          className={`lv-status ${
                            hol.is_paid ? "approved" : "cancelled"
                          }`}
                        >
                          {hol.is_paid
                            ? tr.paidLeave || "មានប្រាក់ឈ្នួល (Paid)"
                            : tr.unpaidLeave || "ឥតប្រាក់ឈ្នួល"}
                        </span>
                      </td>
                      <td>
                        <div
                          className="lv-reason-cell"
                          title={hol.note || ""}
                        >
                          {hol.note || "—"}
                        </div>
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <div className="lv-row-acts">
                          <button
                            type="button"
                            className="lv-act edit"
                            onClick={() => openEditHoliday(hol)}
                            title={tr.editTitle || "កែប្រែ"}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="lv-act del"
                            onClick={() =>
                              setDeleteTarget({ type: "holiday", item: hol })
                            }
                            title={tr.deleteTitle || "លុប"}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Create / Edit Leave Request Modal */}
        {reqModalOpen && (
          <div
            className="lv-backdrop"
            onClick={() => !reqSubmitting && setReqModalOpen(false)}
          >
            <div className="lv-modal" onClick={(e) => e.stopPropagation()}>
              <div className="lv-modal-head">
                <h2>
                  {editingReq
                    ? tr.modalEditReqTitle || "កែប្រែសំណើសុំច្បាប់"
                    : tr.modalCreateReqTitle || "ដាក់សំណើសុំច្បាប់ឈប់សម្រាក"}
                </h2>
                <button
                  type="button"
                  className="lv-close"
                  onClick={() => !reqSubmitting && setReqModalOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleReqSubmit}>
                <div className="lv-modal-body">
                  <div className="lv-field">
                    <label htmlFor="req_emp">
                      {tr.labelEmployee || "ជ្រើសរើសបុគ្គលិក"} <span>*</span>
                    </label>
                    <select
                      id="req_emp"
                      className="lv-select"
                      value={reqForm.emp_id}
                      onChange={(e) =>
                        setReqForm((f) => ({ ...f, emp_id: e.target.value }))
                      }
                      disabled={Boolean(editingReq)}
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

                  {/* Optional Public Holiday Link */}
                  <div className="lv-field">
                    <label htmlFor="req_ph">
                      {tr.labelPublicHoliday ||
                        "ភ្ជាប់ថ្ងៃបុណ្យជាតិ (Public Holiday - ប្រសិនបើមាន)"}
                    </label>
                    <select
                      id="req_ph"
                      className="lv-select"
                      value={reqForm.holiday_id}
                      onChange={(e) =>
                        handleSelectHolidayInRequest(e.target.value)
                      }
                    >
                      <option value="">
                        {tr.noHolidayLink || "-- មិនភ្ជាប់ថ្ងៃបុណ្យជាតិ --"}
                      </option>
                      {holidays.map((h) => (
                        <option key={h.holiday_id} value={h.holiday_id}>
                          {h.holiday_date?.slice(0, 10)} — {h.title_kh}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lv-grid-2">
                    <div className="lv-field">
                      <label htmlFor="req_type">
                        {tr.labelLeaveType || "ប្រភេទច្បាប់"}
                      </label>
                      <select
                        id="req_type"
                        className="lv-select"
                        value={reqForm.leave_type}
                        onChange={(e) =>
                          setReqForm((f) => ({
                            ...f,
                            leave_type: e.target.value,
                          }))
                        }
                      >
                        {LEAVE_TYPES.map((lt) => (
                          <option key={lt} value={lt}>
                            {renderLeaveType(lt)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="lv-field">
                      <label htmlFor="req_days">
                        {tr.labelTotalDays || "ចំនួនថ្ងៃឈប់ (Total Days)"}
                      </label>
                      <input
                        id="req_days"
                        type="number"
                        step="0.5"
                        min="0.5"
                        className="lv-input"
                        value={reqForm.total_days}
                        onChange={(e) =>
                          setReqForm((f) => ({
                            ...f,
                            total_days: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>

                    <div className="lv-field">
                      <label htmlFor="req_start">
                        {tr.labelStartDate || "ចាប់ពីថ្ងៃទី"} <span>*</span>
                      </label>
                      <input
                        id="req_start"
                        type="date"
                        className="lv-input"
                        value={reqForm.start_date}
                        onChange={(e) =>
                          handleDateChange("start_date", e.target.value)
                        }
                        required
                      />
                    </div>

                    <div className="lv-field">
                      <label htmlFor="req_end">
                        {tr.labelEndDate || "រហូតដល់ថ្ងៃទី"} <span>*</span>
                      </label>
                      <input
                        id="req_end"
                        type="date"
                        className="lv-input"
                        value={reqForm.end_date}
                        onChange={(e) =>
                          handleDateChange("end_date", e.target.value)
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="lv-hint">
                    *{" "}
                    {tr.autoDeductPhHint ||
                      "ប្រព័ន្ធដកថ្ងៃអាទិត្យ និងថ្ងៃបុណ្យជាតិ (PH) ចេញពីចំនួនថ្ងៃឈប់ដោយស្វ័យប្រវត្តិ។"}
                  </div>

                  <div className="lv-field">
                    <label htmlFor="req_reason">
                      {tr.labelReason || "មូលហេតុសុំច្បាប់"}
                    </label>
                    <textarea
                      id="req_reason"
                      className="lv-textarea"
                      placeholder={
                        tr.placeholderReason ||
                        "បញ្ជាក់មូលហេតុនៃការសុំឈប់សម្រាក..."
                      }
                      value={reqForm.reason}
                      onChange={(e) =>
                        setReqForm((f) => ({ ...f, reason: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="lv-modal-foot">
                  <button
                    type="button"
                    className="lv-btn-cancel"
                    onClick={() => setReqModalOpen(false)}
                    disabled={reqSubmitting}
                  >
                    {tr.cancelBtn || "បោះបង់"}
                  </button>
                  <button
                    type="submit"
                    className="lv-btn-primary"
                    disabled={reqSubmitting}
                  >
                    {reqSubmitting ? (
                      <>
                        <Loader2 size={16} className="lv-spin" />
                        {tr.savingBtn || "កំពុងរក្សាទុក..."}
                      </>
                    ) : (
                      <>
                        <Check size={16} strokeWidth={2.5} />
                        {editingReq
                          ? tr.updateBtn || "រក្សាទុកការកែប្រែ"
                          : tr.submitReqBtn || "ដាក់សំណើ"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Reject Reason Modal */}
        {rejectTarget && (
          <div
            className="lv-backdrop"
            onClick={() => !rejecting && setRejectTarget(null)}
          >
            <div
              className="lv-modal"
              style={{ maxWidth: 420 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="lv-modal-head">
                <h2>{tr.modalRejectTitle || "បដិសេធសំណើសុំច្បាប់"}</h2>
                <button
                  type="button"
                  className="lv-close"
                  onClick={() => !rejecting && setRejectTarget(null)}
                >
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleRejectSubmit}>
                <div className="lv-modal-body">
                  <div className="lv-field">
                    <label htmlFor="reject_reason">
                      {tr.labelRejectReason || "មូលហេតុនៃការបដិសេធ (មិនបង្ខំ)"}
                    </label>
                    <textarea
                      id="reject_reason"
                      className="lv-textarea"
                      placeholder={
                        tr.placeholderReject || "សរសេរមូលហេតុប្រាប់បុគ្គលិក..."
                      }
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                    />
                  </div>
                </div>
                <div className="lv-modal-foot">
                  <button
                    type="button"
                    className="lv-btn-cancel"
                    onClick={() => setRejectTarget(null)}
                    disabled={rejecting}
                  >
                    {tr.cancelBtn || "បោះបង់"}
                  </button>
                  <button
                    type="submit"
                    className="lv-btn-danger"
                    disabled={rejecting}
                  >
                    {rejecting ? (
                      <>
                        <Loader2 size={16} className="lv-spin" />
                        {tr.processingBtn || "កំពុងដំណើរការ..."}
                      </>
                    ) : (
                      <>
                        <XCircle size={16} />
                        {tr.confirmRejectBtn || "បញ្ជាក់ការបដិសេធ"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Create / Edit Leave Balance Modal */}
        {balModalOpen && (
          <div
            className="lv-backdrop"
            onClick={() => !balSubmitting && setBalModalOpen(false)}
          >
            <div
              className="lv-modal"
              style={{ maxWidth: 460 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="lv-modal-head">
                <h2>
                  {editingBal
                    ? tr.modalEditBalTitle || "កែប្រែសមតុល្យច្បាប់"
                    : tr.modalCreateBalTitle || "កំណត់សមតុល្យច្បាប់ប្រចាំឆ្នាំ"}
                </h2>
                <button
                  type="button"
                  className="lv-close"
                  onClick={() => !balSubmitting && setBalModalOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleBalSubmit}>
                <div className="lv-modal-body">
                  <div className="lv-field">
                    <label htmlFor="bal_emp">
                      {tr.labelEmployee || "ជ្រើសរើសបុគ្គលិក"} <span>*</span>
                    </label>
                    <select
                      id="bal_emp"
                      className="lv-select"
                      value={balForm.emp_id}
                      onChange={(e) =>
                        setBalForm((f) => ({ ...f, emp_id: e.target.value }))
                      }
                      disabled={Boolean(editingBal)}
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

                  <div className="lv-grid-2">
                    <div className="lv-field">
                      <label htmlFor="bal_year">{tr.colYear || "ឆ្នាំ"}</label>
                      <input
                        id="bal_year"
                        type="number"
                        className="lv-input"
                        value={balForm.year}
                        onChange={(e) =>
                          setBalForm((f) => ({ ...f, year: e.target.value }))
                        }
                        disabled={Boolean(editingBal)}
                        required
                      />
                    </div>

                    <div className="lv-field">
                      <label htmlFor="bal_type">
                        {tr.labelLeaveType || "ប្រភេទច្បាប់"}
                      </label>
                      <select
                        id="bal_type"
                        className="lv-select"
                        value={balForm.leave_type}
                        onChange={(e) =>
                          setBalForm((f) => ({
                            ...f,
                            leave_type: e.target.value,
                          }))
                        }
                        disabled={Boolean(editingBal)}
                      >
                        {LEAVE_TYPES.filter(
                          (lt) => lt !== "unpaid" && lt !== "public_holiday"
                        ).map((lt) => (
                          <option key={lt} value={lt}>
                            {renderLeaveType(lt)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="lv-field">
                      <label htmlFor="bal_total">
                        {tr.colAllocated || "ថ្ងៃសរុប (Total Days)"}
                      </label>
                      <input
                        id="bal_total"
                        type="number"
                        step="0.5"
                        min="0"
                        className="lv-input"
                        value={balForm.total_days}
                        onChange={(e) =>
                          setBalForm((f) => ({
                            ...f,
                            total_days: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>

                    <div className="lv-field">
                      <label htmlFor="bal_used">
                        {tr.colUsed || "បានប្រើប្រាស់ (Used Days)"}
                      </label>
                      <input
                        id="bal_used"
                        type="number"
                        step="0.5"
                        min="0"
                        className="lv-input"
                        value={balForm.used_days}
                        onChange={(e) =>
                          setBalForm((f) => ({
                            ...f,
                            used_days: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="lv-modal-foot">
                  <button
                    type="button"
                    className="lv-btn-cancel"
                    onClick={() => setBalModalOpen(false)}
                    disabled={balSubmitting}
                  >
                    {tr.cancelBtn || "បោះបង់"}
                  </button>
                  <button
                    type="submit"
                    className="lv-btn-primary"
                    disabled={balSubmitting}
                  >
                    {balSubmitting ? (
                      <>
                        <Loader2 size={16} className="lv-spin" />
                        {tr.savingBtn || "កំពុងរក្សាទុក..."}
                      </>
                    ) : (
                      <>
                        <Check size={16} strokeWidth={2.5} />
                        {editingBal
                          ? tr.updateBtn || "រក្សាទុកការកែប្រែ"
                          : tr.saveBtn || "រក្សាទុក"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Create / Edit Public Holiday Modal */}
        {holModalOpen && (
          <div
            className="lv-backdrop"
            onClick={() => !holSubmitting && setHolModalOpen(false)}
          >
            <div
              className="lv-modal"
              style={{ maxWidth: 460 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="lv-modal-head">
                <h2>
                  {editingHol
                    ? tr.modalEditHolTitle || "កែប្រែថ្ងៃឈប់សម្រាកបុណ្យជាតិ"
                    : tr.modalCreateHolTitle ||
                      "បន្ថែមថ្ងៃឈប់សម្រាកបុណ្យជាតិ (PH)"}
                </h2>
                <button
                  type="button"
                  className="lv-close"
                  onClick={() => !holSubmitting && setHolModalOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleHolSubmit}>
                <div className="lv-modal-body">
                  <div className="lv-field">
                    <label htmlFor="hol_kh">
                      {tr.colHolidayKh || "ឈ្មោះបុណ្យជាតិ (ខ្មែរ)"} <span>*</span>
                    </label>
                    <input
                      id="hol_kh"
                      type="text"
                      className="lv-input"
                      placeholder="ឧ. ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ"
                      value={holForm.title_kh}
                      onChange={(e) =>
                        setHolForm((f) => ({ ...f, title_kh: e.target.value }))
                      }
                      required
                    />
                  </div>

                  <div className="lv-grid-2">
                    <div className="lv-field">
                      <label htmlFor="hol_en">
                        {tr.colHolidayEn || "ឈ្មោះអង់គ្លេស (English)"}
                      </label>
                      <input
                        id="hol_en"
                        type="text"
                        className="lv-input"
                        placeholder="e.g. Khmer New Year"
                        value={holForm.title_en}
                        onChange={(e) =>
                          setHolForm((f) => ({
                            ...f,
                            title_en: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="lv-field">
                      <label htmlFor="hol_date">
                        {tr.colHolidayDate || "កាលបរិច្ឆេទ"} <span>*</span>
                      </label>
                      <input
                        id="hol_date"
                        type="date"
                        className="lv-input"
                        value={holForm.holiday_date}
                        onChange={(e) =>
                          setHolForm((f) => ({
                            ...f,
                            holiday_date: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                  </div>

                  <label className="lv-check-row">
                    <input
                      type="checkbox"
                      checked={holForm.is_paid}
                      onChange={(e) =>
                        setHolForm((f) => ({ ...f, is_paid: e.target.checked }))
                      }
                    />
                    <span>
                      {tr.paidLeave ||
                        "ឈប់សម្រាកដោយមានប្រាក់ឈ្នួល (Paid Holiday)"}
                    </span>
                  </label>

                  <div className="lv-field">
                    <label htmlFor="hol_note">{tr.colNote || "សម្គាល់"}</label>
                    <textarea
                      id="hol_note"
                      className="lv-textarea"
                      placeholder="កំណត់សម្គាល់បន្ថែម..."
                      value={holForm.note}
                      onChange={(e) =>
                        setHolForm((f) => ({ ...f, note: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="lv-modal-foot">
                  <button
                    type="button"
                    className="lv-btn-cancel"
                    onClick={() => setHolModalOpen(false)}
                    disabled={holSubmitting}
                  >
                    {tr.cancelBtn || "បោះបង់"}
                  </button>
                  <button
                    type="submit"
                    className="lv-btn-primary"
                    disabled={holSubmitting}
                  >
                    {holSubmitting ? (
                      <>
                        <Loader2 size={16} className="lv-spin" />
                        {tr.savingBtn || "កំពុងរក្សាទុក..."}
                      </>
                    ) : (
                      <>
                        <Check size={16} strokeWidth={2.5} />
                        {editingHol
                          ? tr.updateBtn || "រក្សាទុកការកែប្រែ"
                          : tr.saveBtn || "រក្សាទុក"}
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
            className="lv-backdrop"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <div
              className="lv-modal"
              style={{ maxWidth: 400 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="lv-modal-head">
                <h2>{tr.deleteModalTitle || "បញ្ជាក់ការលុបទិន្នន័យ"}</h2>
                <button
                  type="button"
                  className="lv-close"
                  onClick={() => !deleting && setDeleteTarget(null)}
                >
                  <X size={18} />
                </button>
              </div>
              <div className="lv-modal-body">
                <p style={{ margin: 0, fontSize: 14, color: "var(--text)" }}>
                  {tr.deleteConfirmText || "តើអ្នកពិតជាចង់លុបទិន្នន័យ"}{" "}
                  <strong style={{ color: "var(--ink)" }}>
                    "
                    {deleteTarget.type === "holiday"
                      ? deleteTarget.item?.title_kh
                      : deleteTarget.item?.employee?.full_name_kh ||
                        deleteTarget.item?.employee?.full_name_en ||
                        `#${deleteTarget.item?.emp_id}`}
                    "
                  </strong>{" "}
                  ?
                </p>
              </div>
              <div className="lv-modal-foot">
                <button
                  type="button"
                  className="lv-btn-cancel"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                >
                  {tr.cancelBtn || "បោះបង់"}
                </button>
                <button
                  type="button"
                  className="lv-btn-danger"
                  onClick={confirmDelete}
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <Loader2 size={16} className="lv-spin" />
                      {tr.deletingBtn || "កំពុងលុប..."}
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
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