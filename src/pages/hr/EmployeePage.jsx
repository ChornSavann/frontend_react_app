import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Users,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Check,
  Loader2,
  UserCheck,
  Clock,
  DollarSign,
  RefreshCw,
  Camera,
  Phone,
  Building2,
  Briefcase,
  User,
  MapPin,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Heart,
  IdCard,
} from "lucide-react";
import Layout from "../../components/Layout";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";
import { getAssetUrl } from "../../services/api";
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from "../../services/hr/employeeService";
import { getDepartments } from "../../services/hr/departmentService";
import { getPositions } from "../../services/hr/positionService";
import { getShifts } from "../../services/hr/shiftService";
import EmployeeCardModal from "../../pages/hr/EmployeeCardModal";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.dark body,
[data-theme="dark"] body,
body.dark {
  background: #0b1918;
}

.ep {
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
.ep *, .ep *::before, .ep *::after { box-sizing: border-box; }

/* ---------- Dark Mode Variables ---------- */
.dark .ep,
[data-theme="dark"] .ep,
body.dark .ep {
  --ink: #e4f2ef; --title: #d7ede9; --text: #c3dbd6; --muted: #84a69f; --line: #233f3b;
  --teal: #2cb1a1; --teal-d: #38c9b8; --mint: rgba(44, 177, 161, 0.14); --mint-b: rgba(44, 177, 161, 0.28);
  --bg: #0b1918; --card: #112422; --card-b: #1c3633; --row-hover: #152c29; --th-bg: #0e1e1c;
  --input-bg: #0d1d1b; --search-bg: #0d1d1b; --pill-bg: #18302d;
}

/* ---------- header ---------- */
.ep-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 22px; }
.ep-title-wrap { display: flex; align-items: center; gap: 14px; }
.ep-icon-box { width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65); box-shadow: 0 10px 20px -8px rgba(23,111,101,.45); flex-shrink: 0; }
.ep-head h1 { margin: 0; font-size: 20px; font-weight: 600; letter-spacing: -0.01em; color: var(--title); line-height: 1.35; }
.ep-head p { margin: 2px 0 0; font-size: 13.5px; font-weight: 400; color: var(--muted); }

.ep-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.ep-btn-primary { all: unset; box-sizing: border-box; cursor: pointer; height: 42px; padding: 0 18px; border-radius: 12px;
  display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #fff;
  background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 8px 18px -6px rgba(23,111,101,.45);
  transition: transform .15s, box-shadow .2s; }
.ep-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 12px 22px -6px rgba(23,111,101,.55); }
.ep-btn-primary:active { transform: scale(.98); }

.ep-btn-icon { all: unset; box-sizing: border-box; cursor: pointer; width: 42px; height: 42px; border-radius: 12px;
  display: grid; place-items: center; background: var(--card); border: 1.5px solid var(--line); color: var(--text);
  transition: border-color .2s, background .2s, color .2s; }
.ep-btn-icon:hover:not(:disabled) { border-color: var(--teal); color: var(--teal-d); background: var(--mint); }
.ep-btn-icon:disabled { opacity: 0.55; cursor: not-allowed; }

/* ---------- stats ---------- */
.ep-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; margin-bottom: 20px; }
.ep-stat { background: var(--card); border: 1px solid var(--card-b); border-radius: 18px; padding: 16px 20px;
  display: flex; align-items: center; justify-content: space-between;
  box-shadow: 0 10px 24px -18px rgba(15,55,51,.25); transition: background .25s, border-color .25s; }
.ep-stat-label { font-size: 13px; color: var(--muted); font-weight: 500; }
.ep-stat-val { font-size: 23px; font-weight: 800; color: var(--ink); margin-top: 2px; font-variant-numeric: tabular-nums; }
.ep-stat-ico { width: 42px; height: 42px; border-radius: 12px; background: var(--mint); color: var(--teal-d); display: grid; place-items: center; }

/* ---------- card & toolbar ---------- */
.ep-card { background: var(--card); border: 1px solid var(--card-b); border-radius: 20px; overflow: hidden;
  box-shadow: 0 16px 36px -22px rgba(15,55,51,.25); transition: background .25s, border-color .25s; }
.ep-toolbar { padding: 14px 18px; border-bottom: 1px solid var(--card-b); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.ep-filters { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; flex: 1; }
.ep-search { position: relative; width: 100%; max-width: 280px; display: flex; align-items: center; }
.ep-search svg { position: absolute; left: 13px; color: var(--muted); pointer-events: none; }
.ep-search input { all: unset; box-sizing: border-box; width: 100%; height: 38px; padding: 0 12px 0 38px; border-radius: 11px; font-size: 13px;
  background: var(--search-bg); border: 1.5px solid var(--line); color: var(--ink); transition: border-color .2s, background .2s, box-shadow .2s; }
.ep-search input:focus { background: var(--input-bg); border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.15); }

.ep-filter-select { height: 38px; padding: 0 12px; border-radius: 11px; font-size: 13px; font-family: inherit;
  background: var(--search-bg); border: 1.5px solid var(--line); color: var(--ink); outline: none; cursor: pointer; }
.ep-filter-select:focus { border-color: var(--teal); }
.ep-count-pill { font-size: 12.5px; font-weight: 600; color: var(--teal-d); background: var(--mint); padding: 5px 12px; border-radius: 99px; white-space: nowrap; }

/* ---------- table & sortable headers ---------- */
.ep-table-wrap { width: 100%; overflow-x: auto; }
.ep-table { width: 100%; border-collapse: collapse; text-align: left; }
.ep-table th { padding: 12px 14px; font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .03em;
  color: var(--muted); background: var(--th-bg); border-bottom: 1px solid var(--card-b); white-space: nowrap; }
.ep-table td { padding: 11px 14px; font-size: 13.5px; color: var(--text); border-bottom: 1px solid var(--card-b); vertical-align: middle; }
.ep-table tbody tr { transition: background .15s; }
.ep-table tbody tr:hover { background: var(--row-hover); }
.ep-table tbody tr:last-child td { border-bottom: none; }

.ep-th-sort { all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
  color: inherit; font: inherit; text-transform: inherit; letter-spacing: inherit; user-select: none; transition: color .15s; }
.ep-th-sort:hover { color: var(--teal-d); }
.ep-th-sort.is-active { color: var(--teal-d); }
.ep-sort-ico { opacity: 0.45; transition: opacity .15s, transform .15s; flex-shrink: 0; }
.ep-th-sort:hover .ep-sort-ico,
.ep-th-sort.is-active .ep-sort-ico { opacity: 1; color: var(--teal-d); }

.ep-badge-id { font-size: 12px; font-weight: 700; color: var(--teal-d); background: var(--mint); padding: 4px 8px; border-radius: 8px; font-variant-numeric: tabular-nums; white-space: nowrap; }

.ep-avatar { width: 38px; height: 38px; border-radius: 10px; object-fit: cover; flex-shrink: 0;
  background: var(--mint); color: var(--teal-d); display: grid; place-items: center; font-weight: 700; font-size: 13px; border: 1px solid var(--mint-b); }
.ep-phone { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; color: var(--teal-d); }
.ep-dept-tag { display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12.5px; color: var(--ink); }
.ep-pos-sub { display: inline-flex; align-items: center; gap: 5px; font-size: 13px; color: var(--text); }
.ep-salary { font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }
.ep-marital-pill { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; padding: 3px 9px; border-radius: 99px; background: var(--pill-bg); color: var(--text); white-space: nowrap; }
.ep-addr-cell { max-width: 190px; font-size: 12.5px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* status pills */
.ep-status { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 99px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.ep-status::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.ep-status.active { background: rgba(46, 158, 114, 0.14); color: #248a61; }
.ep-status.probation { background: rgba(217, 130, 43, 0.15); color: #c4711d; }
.ep-status.suspended { background: rgba(217, 86, 74, 0.14); color: #c83e32; }
.ep-status.resigned { background: var(--pill-bg); color: var(--muted); }
.dark .ep-status.active { color: #4cd49c; }
.dark .ep-status.probation { color: #f3a658; }
.dark .ep-status.suspended { color: #f0766b; }

.ep-row-acts { display: flex; align-items: center; justify-content: flex-end; gap: 7px; }
.ep-act { all: unset; box-sizing: border-box; cursor: pointer; width: 32px; height: 32px; border-radius: 9px;
  display: grid; place-items: center; transition: background .18s, color .18s; }
.ep-act.edit { background: var(--mint); color: var(--teal-d); }
.ep-act.edit:hover { background: var(--teal); color: #fff; }
.ep-act.del { background: rgba(217, 86, 74, 0.12); color: #e05d50; }
.ep-act.del:hover { background: var(--bad); color: #fff; }

/* ---------- empty / loading ---------- */
.ep-state { padding: 56px 20px; text-align: center; color: var(--muted); }
.ep-state-ico { width: 54px; height: 54px; margin: 0 auto 12px; border-radius: 16px; background: var(--mint); color: var(--teal-d); display: grid; place-items: center; }
.ep-state h3 { margin: 0 0 4px; font-size: 16px; font-weight: 700; color: var(--ink); }
.ep-state p { margin: 0; font-size: 13.5px; }

/* ---------- Compact & Clean Modal ---------- */
.ep-backdrop { position: fixed; inset: 0; z-index: 1200; background: rgba(6, 22, 20, .62); backdrop-filter: blur(4px);
  display: grid; place-items: center; padding: 14px; overflow-y: auto; animation: ep-fade .18s ease-out; }
@keyframes ep-fade { from { opacity: 0; } to { opacity: 1; } }

.ep-modal { width: 100%; max-width: 600px; background: var(--card); border-radius: 18px; border: 1px solid var(--card-b);
  box-shadow: 0 24px 55px -14px rgba(0,0,0,.42); overflow: hidden; margin: auto; animation: ep-pop .22s cubic-bezier(.2,.8,.2,1); }
@keyframes ep-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } to { opacity: 1; transform: none; } }

.ep-modal-head { padding: 12px 18px; border-bottom: 1px solid var(--card-b); display: flex; align-items: center; justify-content: space-between;
  background: linear-gradient(180deg, var(--th-bg), var(--card)); }
.ep-modal-title-group { display: flex; align-items: center; gap: 10px; }
.ep-modal-ico { width: 32px; height: 32px; border-radius: 9px; background: var(--mint); color: var(--teal-d);
  border: 1px solid var(--mint-b); display: grid; place-items: center; flex-shrink: 0; }
.ep-modal-head h2 { margin: 0; font-size: 15px; font-weight: 700; color: var(--ink); line-height: 1.25; }
.ep-modal-head p { margin: 1px 0 0; font-size: 11.5px; color: var(--muted); }
.ep-close { all: unset; cursor: pointer; width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; color: var(--muted); transition: .15s; }
.ep-close:hover { background: var(--pill-bg); color: var(--ink); }

.ep-modal-body { padding: 12px 16px; max-height: 78vh; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }

/* Section Card inside Modal */
.ep-sec { background: var(--search-bg); border: 1px solid var(--card-b); border-radius: 12px; padding: 11px 12px; }
.ep-sec-head { display: flex; align-items: center; gap: 6px; margin-bottom: 9px; padding-bottom: 6px;
  border-bottom: 1px dashed var(--line); font-size: 11px; font-weight: 700; color: var(--teal-d); text-transform: uppercase; letter-spacing: .03em; }

/* Profile Top Layout */
.ep-profile-top { display: grid; grid-template-columns: 140px 1fr; gap: 12px; align-items: center; }
.ep-avatar-uploader { display: flex; flex-direction: column; align-items: center; text-align: center;
  background: var(--card); border: 1.5px dashed var(--line); border-radius: 11px; padding: 8px; }
.ep-photo-preview { width: 58px; height: 58px; border-radius: 14px; object-fit: cover; background: var(--mint);
  color: var(--teal-d); display: grid; place-items: center; border: 1.5px solid var(--mint-b); margin-bottom: 6px; }
.ep-photo-btn { all: unset; box-sizing: border-box; cursor: pointer; height: 28px; padding: 0 8px; border-radius: 7px;
  display: inline-flex; align-items: center; justify-content: center; gap: 4px; font-size: 11px; font-weight: 600;
  white-space: nowrap; background: var(--mint); color: var(--teal-d); transition: .2s; width: 100%; }
.ep-photo-btn svg { flex-shrink: 0; }
.ep-photo-btn:hover { background: var(--teal); color: #fff; }
.ep-photo-hint { font-size: 10px; color: var(--muted); margin-top: 3px; line-height: 1.2; }

/* Form Grids */
.ep-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 10px; }
.ep-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px 10px; }
.ep-field.span-2 { grid-column: span 2; }
.ep-field.full { grid-column: 1 / -1; }

.ep-field label { display: flex; align-items: center; gap: 4px; margin-bottom: 3px; font-size: 11.5px; font-weight: 600; color: var(--ink); white-space: nowrap; }
.ep-field label span { color: var(--bad); }

.ep-input-wrap { position: relative; display: flex; align-items: center; }
.ep-input-prefix { position: absolute; left: 10px; font-size: 12.5px; font-weight: 700; color: var(--teal-d); pointer-events: none; }
.ep-input.has-prefix { padding-left: 22px; font-weight: 600; }

.ep-input, .ep-select, .ep-textarea { box-sizing: border-box; width: 100%; border-radius: 8px; font-size: 13px; font-family: inherit;
  background: var(--input-bg); border: 1.5px solid var(--line); color: var(--ink); outline: none; transition: border-color .2s, box-shadow .2s; }
.ep-input, .ep-select { height: 34px; padding: 0 10px; }
.ep-textarea { min-height: 44px; padding: 7px 10px; line-height: 1.4; resize: vertical; }
.ep-input:focus, .ep-select:focus, .ep-textarea:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.14); }

/* Status Segmented Pills inside Modal */
.ep-status-group { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.ep-status-opt { all: unset; box-sizing: border-box; cursor: pointer; height: 32px; padding: 0 6px; border-radius: 8px;
  border: 1.5px solid var(--line); background: var(--input-bg); color: var(--muted); font-size: 11.5px; font-weight: 600;
  display: flex; align-items: center; justify-content: center; gap: 4px; transition: .18s; white-space: nowrap; }
.ep-status-opt:hover { border-color: var(--teal); color: var(--ink); }
.ep-status-opt.is-selected.active { background: rgba(46, 158, 114, 0.14); border-color: #2e9e72; color: #248a61; }
.ep-status-opt.is-selected.probation { background: rgba(217, 130, 43, 0.15); border-color: #d9822b; color: #c4711d; }
.ep-status-opt.is-selected.suspended { background: rgba(217, 86, 74, 0.14); border-color: #d9564a; color: #c83e32; }
.ep-status-opt.is-selected.resigned { background: var(--pill-bg); border-color: var(--muted); color: var(--ink); }
.dark .ep-status-opt.is-selected.active { color: #4cd49c; }
.dark .ep-status-opt.is-selected.probation { color: #f3a658; }
.dark .ep-status-opt.is-selected.suspended { color: #f0766b; }

.ep-modal-foot { padding: 10px 18px 12px; border-top: 1px solid var(--card-b); background: var(--card);
  display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.ep-foot-note { font-size: 11px; color: var(--muted); }
.ep-foot-btns { display: flex; align-items: center; gap: 8px; }
.ep-modal-foot .ep-btn-cancel,
.ep-modal-foot .ep-btn-primary,
.ep-modal-foot .ep-btn-danger { height: 34px; font-size: 13px; border-radius: 8px; }

.ep-btn-cancel { all: unset; box-sizing: border-box; cursor: pointer; height: 42px; padding: 0 14px; border-radius: 12px;
  font-size: 14px; font-weight: 600; color: var(--muted); background: var(--pill-bg); transition: background .2s, color .2s; }
.ep-btn-cancel:hover { filter: brightness(.95); color: var(--ink); }
.ep-btn-danger { all: unset; box-sizing: border-box; cursor: pointer; height: 42px; padding: 0 16px; border-radius: 12px;
  display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #fff;
  background: var(--bad); box-shadow: 0 8px 18px -6px rgba(217,86,74,.45); }
.ep-btn-danger:hover { background: #c5463a; }

.ep-spin { animation: ep-spin .8s linear infinite; }
@keyframes ep-spin { to { transform: rotate(360deg); } }

@media (max-width: 700px) {
  .ep-profile-top { grid-template-columns: 1fr; }
  .ep-avatar-uploader { flex-direction: row; text-align: left; gap: 12px; }
  .ep-photo-preview { margin-bottom: 0; width: 54px; height: 54px; }
  .ep-grid-3 { grid-template-columns: repeat(2, 1fr); }
  .ep-status-group { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 640px) {
  .ep { padding: 16px; }
  .ep-search { max-width: none; }
}
@media (max-width: 520px) {
  .ep-grid-2, .ep-grid-3 { grid-template-columns: 1fr; }
  .ep-field.span-2 { grid-column: auto; }
}
`;

const initialForm = {
  emp_code: "",
  full_name_en: "",
  full_name_kh: "",
  gender: "male",
  marital_status: "single",
  dob: "",
  phone: "",
  national_id: "",
  address: "",
  currend_address: "",
  dept_id: "",
  position_id: "",
  shift_id: "",
  join_date: new Date().toISOString().slice(0, 10),
  base_salary: "",
  status: "active",
  photo: null,
};

export default function EmployeePage() {
  const { t } = useTranslation();
  const tr = t?.hr?.employees || {};

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Sort
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, dir: "asc" });

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  // Employee ID Card modals (Single & All)
  const [cardTarget, setCardTarget] = useState(null);
  const [printAllOpen, setPrintAllOpen] = useState(false);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [empRes, deptRes, posRes, shiftRes] = await Promise.all([
        getEmployees(),
        getDepartments().catch(() => ({ data: [] })),
        getPositions().catch(() => ({ data: [] })),
        getShifts().catch(() => ({ data: [] })),
      ]);
      setEmployees(Array.isArray(empRes?.data) ? empRes.data : []);
      setDepartments(Array.isArray(deptRes?.data) ? deptRes.data : []);
      setPositions(Array.isArray(posRes?.data) ? posRes.data : []);
      setShifts(Array.isArray(shiftRes?.data) ? shiftRes.data : []);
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
      return <ArrowUpDown size={13} className="ep-sort-ico" />;
    }
    return sortConfig.dir === "asc" ? (
      <ArrowUp size={13} className="ep-sort-ico" />
    ) : (
      <ArrowDown size={13} className="ep-sort-ico" />
    );
  };

  const getDeptName = (emp) =>
    emp.department?.dept_name ||
    departments.find((d) => String(d.dept_id) === String(emp.dept_id))
      ?.dept_name ||
    "";

  const getPosTitle = (emp) =>
    emp.position?.title ||
    positions.find((p) => String(p.position_id) === String(emp.position_id))
      ?.title ||
    "";

  const getShiftName = (emp) =>
    emp.shift?.shift_name ||
    shifts.find((s) => String(s.shift_id) === String(emp.shift_id))
      ?.shift_name ||
    "";

  // ត្រងមុខតំណែងតាមផ្នែកការងារ (Dept) ប្រសិនបើ Position មានភ្ជាប់ dept_id
  const availablePositions = useMemo(() => {
    if (!form.dept_id) return positions;
    const matched = positions.filter(
      (p) => !p.dept_id || String(p.dept_id) === String(form.dept_id),
    );
    return matched.length > 0 ? matched : positions;
  }, [positions, form.dept_id]);

  const processedEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = employees.filter((emp) => {
      const matchDept =
        !filterDept || String(emp.dept_id) === String(filterDept);
      const matchStatus = !filterStatus || emp.status === filterStatus;
      const matchQuery =
        !q ||
        emp.emp_code?.toLowerCase().includes(q) ||
        emp.full_name_en?.toLowerCase().includes(q) ||
        emp.full_name_kh?.toLowerCase().includes(q) ||
        emp.phone?.toLowerCase().includes(q) ||
        emp.currend_address?.toLowerCase().includes(q) ||
        emp.address?.toLowerCase().includes(q);
      return matchDept && matchStatus && matchQuery;
    });

    if (!sortConfig.key) return filtered;

    const getVal = (item) => {
      switch (sortConfig.key) {
        case "emp_code":
          return (item.emp_code || "").toLowerCase();
        case "full_name_kh":
          return (item.full_name_kh || "").toLowerCase();
        case "full_name_en":
          return (item.full_name_en || "").toLowerCase();
        case "gender":
          return (item.gender || "").toLowerCase();
        case "marital_status":
          return (item.marital_status || "").toLowerCase();
        case "phone":
          return (item.phone || "").toLowerCase();
        case "currend_address":
          return (item.currend_address || "").toLowerCase();
        case "dept":
          return getDeptName(item).toLowerCase();
        case "position":
          return getPosTitle(item).toLowerCase();
        case "shift":
          return getShiftName(item).toLowerCase();
        case "join_date":
          return item.join_date ? item.join_date.slice(0, 10) : "";
        case "base_salary":
          return Number(item.base_salary || 0);
        case "status":
          return (item.status || "active").toLowerCase();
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
  }, [
    employees,
    departments,
    positions,
    shifts,
    search,
    filterDept,
    filterStatus,
    sortConfig,
  ]);

  const stats = useMemo(() => {
    const active = employees.filter((e) => e.status === "active").length;
    const probation = employees.filter((e) => e.status === "probation").length;
    const payroll = employees
      .filter((e) => e.status === "active" || e.status === "probation")
      .reduce((sum, e) => sum + Number(e.base_salary || 0), 0);
    return { total: employees.length, active, probation, payroll };
  }, [employees]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(initialForm);
    setPhotoPreview(null);
    setModalOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingItem(emp);
    setForm({
      emp_code: emp.emp_code || "",
      full_name_en: emp.full_name_en || "",
      full_name_kh: emp.full_name_kh || "",
      gender: emp.gender || "male",
      marital_status: emp.marital_status || "single",
      dob: emp.dob ? emp.dob.slice(0, 10) : "",
      phone: emp.phone || "",
      national_id: emp.national_id || "",
      address: emp.address || "",
      currend_address: emp.currend_address || "",
      dept_id: emp.dept_id ?? "",
      position_id: emp.position_id ?? "",
      shift_id: emp.shift_id ?? "",
      join_date: emp.join_date ? emp.join_date.slice(0, 10) : "",
      base_salary: emp.base_salary ?? "",
      status: emp.status || "active",
      photo: null,
    });
    setPhotoPreview(getAssetUrl(emp.photo));
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setModalOpen(false);
    setEditingItem(null);
    setForm(initialForm);
    setPhotoPreview(null);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setForm((f) => ({ ...f, photo: file }));
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !form.full_name_en.trim() ||
      !form.full_name_kh.trim() ||
      !form.join_date ||
      form.base_salary === ""
    ) {
      toastr.warning(
        tr.valRequired ||
          "សូមបញ្ចូលឈ្មោះអង់គ្លេស ឈ្មោះខ្មែរ ថ្ងៃចូលធ្វើការ និងប្រាក់ខែគោល",
      );
      return;
    }

    setSubmitting(true);
    const payload = {
      emp_code: form.emp_code.trim() || null,
      full_name_en: form.full_name_en.trim(),
      full_name_kh: form.full_name_kh.trim(),
      gender: form.gender,
      marital_status: form.marital_status || null,
      dob: form.dob || null,
      phone: form.phone.trim() || null,
      national_id: form.national_id.trim() || null,
      address: form.address.trim() || null,
      currend_address: form.currend_address.trim() || null,
      dept_id: form.dept_id !== "" ? Number(form.dept_id) : null,
      position_id: form.position_id !== "" ? Number(form.position_id) : null,
      shift_id: form.shift_id !== "" ? Number(form.shift_id) : null,
      join_date: form.join_date,
      base_salary: Number(form.base_salary),
      status: form.status,
      ...(form.photo instanceof File ? { photo: form.photo } : {}),
    };

    try {
      if (editingItem) {
        await updateEmployee(editingItem.emp_id, payload);
        toastr.success(
          tr.msgUpdateSuccess || "កែប្រែព័ត៌មានបុគ្គលិកបានជោគជ័យ!",
        );
      } else {
        await createEmployee(payload);
        toastr.success(tr.msgCreateSuccess || "បន្ថែមបុគ្គលិកថ្មីបានជោគជ័យ!");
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
      await deleteEmployee(deleteTarget.emp_id);
      const delMsg = (
        tr.msgDeleteSuccess || 'បានលុបបុគ្គលិក "{name}" រួចរាល់!'
      ).replace(
        "{name}",
        deleteTarget.full_name_kh || deleteTarget.full_name_en,
      );
      toastr.success(delMsg);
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
      active: tr.statusActive || "កំពុងធ្វើការ",
      probation: tr.statusProbation || "សាកល្បង",
      suspended: tr.statusSuspended || "ផ្អាកការងារ",
      resigned: tr.statusResigned || "ឈប់ធ្វើការ",
    };
    return map[status] || status;
  };

  const renderMaritalLabel = (status) => {
    if (!status) return "—";
    const map = {
      single: tr.maritalSingle || "នៅលីវ (Single)",
      married: tr.maritalMarried || "រៀបការហើយ (Married)",
      divorced: tr.maritalDivorced || "លែងលះ (Divorced)",
      widowed: tr.maritalWidowed || "មេម៉ាយ/ពោះម៉ាយ (Widowed)",
    };
    return map[status] || status;
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />

      <div className="ep">
        {/* Header */}
        <div className="ep-head">
          <div className="ep-title-wrap">
            <div className="ep-icon-box">
              <Users size={22} />
            </div>
            <div>
              <h1>{tr.title || "គ្រប់គ្រងបុគ្គលិក (Employees)"}</h1>
              <p>
                {tr.subtitle ||
                  "គ្រប់គ្រងប្រវត្តិរូបបុគ្គលិក ផ្នែកការងារ វេនធ្វើការ និងប្រាក់ខែគោល"}
              </p>
            </div>
          </div>

          <div className="ep-actions">
            <button
              type="button"
              className="ep-btn-icon"
              onClick={fetchData}
              title={tr.refresh || "ផ្ទុកទិន្នន័យឡើងវិញ"}
              aria-label={tr.refresh || "Refresh"}
            >
              <RefreshCw size={18} className={loading ? "ep-spin" : ""} />
            </button>
            <button
              type="button"
              className="ep-btn-icon"
              style={{
                width: "auto",
                padding: "0 14px",
                display: "inline-flex",
                gap: 6,
                fontSize: 13.5,
                fontWeight: 600,
              }}
              onClick={() => setPrintAllOpen(true)}
              disabled={processedEmployees.length === 0}
              title={tr.printAllTitle || "បោះពុម្ពកាតបុគ្គលិកទាំងអស់"}
            >
              <IdCard size={18} />
              {(tr.printAllCards || "Print កាតទាំងអស់ ({count})").replace(
                "{count}",
                processedEmployees.length,
              )}
            </button>
            <button
              type="button"
              className="ep-btn-primary"
              onClick={openCreateModal}
            >
              <Plus size={18} strokeWidth={2.5} />
              {tr.addBtn || "បន្ថែមបុគ្គលិកថ្មី"}
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="ep-stats">
          <div className="ep-stat">
            <div>
              <div className="ep-stat-label">
                {tr.statTotal || "បុគ្គលិកសរុប (Total)"}
              </div>
              <div className="ep-stat-val">{stats.total}</div>
            </div>
            <div className="ep-stat-ico">
              <Users size={20} />
            </div>
          </div>

          <div className="ep-stat">
            <div>
              <div className="ep-stat-label">
                {tr.statActive || "កំពុងបម្រើការ (Active)"}
              </div>
              <div className="ep-stat-val">{stats.active}</div>
            </div>
            <div className="ep-stat-ico">
              <UserCheck size={20} />
            </div>
          </div>

          <div className="ep-stat">
            <div>
              <div className="ep-stat-label">
                {tr.statProbation || "សាកល្បងការងារ (Probation)"}
              </div>
              <div className="ep-stat-val">{stats.probation}</div>
            </div>
            <div className="ep-stat-ico">
              <Clock size={20} />
            </div>
          </div>

          <div className="ep-stat">
            <div>
              <div className="ep-stat-label">
                {tr.statPayroll || "ប្រាក់ខែគោលសរុប/ខែ"}
              </div>
              <div className="ep-stat-val">
                $
                {stats.payroll.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </div>
            </div>
            <div className="ep-stat-ico">
              <DollarSign size={20} />
            </div>
          </div>
        </div>

        {/* Main Table Card */}
        <div className="ep-card">
          <div className="ep-toolbar">
            <div className="ep-filters">
              <div className="ep-search">
                <Search size={16} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    tr.searchPlaceholder ||
                    "ស្វែងរកតាមកូដ ឈ្មោះខ្មែរ/អង់គ្លេស ឬលេខទូរស័ព្ទ..."
                  }
                />
              </div>

              <select
                className="ep-filter-select"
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
                className="ep-filter-select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">
                  {tr.allStatuses || "គ្រប់ស្ថានភាពទាំងអស់"}
                </option>
                <option value="active">
                  {tr.statusActive || "កំពុងធ្វើការ"}
                </option>
                <option value="probation">
                  {tr.statusProbation || "សាកល្បង"}
                </option>
                <option value="suspended">
                  {tr.statusSuspended || "ផ្អាកការងារ"}
                </option>
                <option value="resigned">
                  {tr.statusResigned || "ឈប់ធ្វើការ"}
                </option>
              </select>
            </div>

            <span className="ep-count-pill">
              {(tr.showingCount || "បង្ហាញ {count} នាក់").replace(
                "{count}",
                processedEmployees.length,
              )}
            </span>
          </div>

          {loading ? (
            <div className="ep-state">
              <div className="ep-state-ico">
                <Loader2 size={24} className="ep-spin" />
              </div>
              <h3>{tr.loadingTitle || "កំពុងទាញទិន្នន័យបុគ្គលិក..."}</h3>
              <p>{tr.loadingSub || "សូមរង់ចាំបន្តិច"}</p>
            </div>
          ) : processedEmployees.length === 0 ? (
            <div className="ep-state">
              <div className="ep-state-ico">
                <Users size={24} />
              </div>
              <h3>{tr.emptyTitle || "មិនមានទិន្នន័យបុគ្គលិកទេ"}</h3>
              <p>
                {search || filterDept || filterStatus
                  ? tr.emptySearch ||
                    "រកមិនឃើញបុគ្គលិកដែលត្រូវនឹងការស្វែងរករបស់អ្នកទេ"
                  : tr.emptyDefault ||
                    "ចុចប៊ូតុង «បន្ថែមបុគ្គលិកថ្មី» ខាងលើដើម្បីចាប់ផ្តើម"}
              </p>
            </div>
          ) : (
            <div className="ep-table-wrap">
              <table className="ep-table">
                <thead>
                  <tr>
                    <th>
                      <button
                        type="button"
                        className={`ep-th-sort ${sortConfig.key === "emp_code" ? "is-active" : ""}`}
                        onClick={() => handleSort("emp_code")}
                      >
                        <span>{tr.colCode || "លេខកូដ"}</span>
                        {renderSortIcon("emp_code")}
                      </button>
                    </th>
                    <th>{tr.colPhoto || "រូបភាព"}</th>
                    <th>
                      <button
                        type="button"
                        className={`ep-th-sort ${sortConfig.key === "full_name_kh" ? "is-active" : ""}`}
                        onClick={() => handleSort("full_name_kh")}
                      >
                        <span>{tr.colNameKh || "ឈ្មោះខ្មែរ"}</span>
                        {renderSortIcon("full_name_kh")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`ep-th-sort ${sortConfig.key === "full_name_en" ? "is-active" : ""}`}
                        onClick={() => handleSort("full_name_en")}
                      >
                        <span>{tr.colNameEn || "ឈ្មោះអង់គ្លេស"}</span>
                        {renderSortIcon("full_name_en")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`ep-th-sort ${sortConfig.key === "gender" ? "is-active" : ""}`}
                        onClick={() => handleSort("gender")}
                      >
                        <span>{tr.colGender || "ភេទ"}</span>
                        {renderSortIcon("gender")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`ep-th-sort ${sortConfig.key === "marital_status" ? "is-active" : ""}`}
                        onClick={() => handleSort("marital_status")}
                      >
                        <span>{tr.colMaritalStatus || "ស្ថានភាពគ្រួសារ"}</span>
                        {renderSortIcon("marital_status")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`ep-th-sort ${sortConfig.key === "phone" ? "is-active" : ""}`}
                        onClick={() => handleSort("phone")}
                      >
                        <span>{tr.colPhone || "លេខទូរស័ព្ទ"}</span>
                        {renderSortIcon("phone")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`ep-th-sort ${sortConfig.key === "currend_address" ? "is-active" : ""}`}
                        onClick={() => handleSort("currend_address")}
                      >
                        <span>
                          {tr.colCurrentAddress || "អាសយដ្ឋានបច្ចុប្បន្ន"}
                        </span>
                        {renderSortIcon("currend_address")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`ep-th-sort ${sortConfig.key === "dept" ? "is-active" : ""}`}
                        onClick={() => handleSort("dept")}
                      >
                        <span>{tr.colDept || "ផ្នែកការងារ"}</span>
                        {renderSortIcon("dept")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`ep-th-sort ${sortConfig.key === "position" ? "is-active" : ""}`}
                        onClick={() => handleSort("position")}
                      >
                        <span>{tr.colPosition || "មុខតំណែង"}</span>
                        {renderSortIcon("position")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`ep-th-sort ${sortConfig.key === "shift" ? "is-active" : ""}`}
                        onClick={() => handleSort("shift")}
                      >
                        <span>{tr.colShift || "វេនធ្វើការ"}</span>
                        {renderSortIcon("shift")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`ep-th-sort ${sortConfig.key === "join_date" ? "is-active" : ""}`}
                        onClick={() => handleSort("join_date")}
                      >
                        <span>{tr.colJoinDate || "ថ្ងៃចូលធ្វើការ"}</span>
                        {renderSortIcon("join_date")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`ep-th-sort ${sortConfig.key === "base_salary" ? "is-active" : ""}`}
                        onClick={() => handleSort("base_salary")}
                      >
                        <span>{tr.colSalary || "ប្រាក់ខែគោល"}</span>
                        {renderSortIcon("base_salary")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`ep-th-sort ${sortConfig.key === "status" ? "is-active" : ""}`}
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
                  {processedEmployees.map((emp) => {
                    const imgSrc = getAssetUrl(emp.photo);
                    const initials = (emp.full_name_en || "EM")
                      .slice(0, 2)
                      .toUpperCase();
                    const genderLabel =
                      emp.gender === "female"
                        ? tr.genderFemale || "ស្រី"
                        : emp.gender === "other"
                          ? tr.genderOther || "ផ្សេងទៀត"
                          : tr.genderMale || "ប្រុស";

                    const deptName = getDeptName(emp);
                    const posTitle = getPosTitle(emp);
                    const shiftName = getShiftName(emp);

                    return (
                      <tr key={emp.emp_id}>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <span className="ep-badge-id">{emp.emp_code}</span>
                        </td>
                        <td>
                          {imgSrc ? (
                            <img
                              src={imgSrc}
                              alt={emp.full_name_en}
                              className="ep-avatar"
                            />
                          ) : (
                            <div className="ep-avatar">{initials}</div>
                          )}
                        </td>
                        <td
                          style={{
                            whiteSpace: "nowrap",
                            fontWeight: 600,
                            color: "var(--ink)",
                          }}
                        >
                          {emp.full_name_kh}
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {emp.full_name_en}
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>{genderLabel}</td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {emp.marital_status ? (
                            <span className="ep-marital-pill">
                              <Heart size={11} />{" "}
                              {renderMaritalLabel(emp.marital_status)}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {emp.phone ? (
                            <span className="ep-phone">
                              <Phone size={12} /> {emp.phone}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          <div
                            className="ep-addr-cell"
                            title={emp.currend_address || ""}
                          >
                            {emp.currend_address || "—"}
                          </div>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {deptName ? (
                            <span className="ep-dept-tag">
                              <Building2 size={12} /> {deptName}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {posTitle ? (
                            <span className="ep-pos-sub">
                              <Briefcase size={12} /> {posTitle}
                            </span>
                          ) : emp.position_id ? (
                            `Position #${emp.position_id}`
                          ) : (
                            "—"
                          )}
                        </td>
                        <td style={{ whiteSpace: "nowrap", fontSize: 13 }}>
                          {shiftName ||
                            (emp.shift_id ? `Shift #${emp.shift_id}` : "—")}
                        </td>
                        <td style={{ whiteSpace: "nowrap", fontSize: 13 }}>
                          {emp.join_date ? emp.join_date.slice(0, 10) : "—"}
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <span className="ep-salary">
                            $
                            {Number(emp.base_salary || 0).toLocaleString(
                              "en-US",
                              {
                                minimumFractionDigits: 2,
                              },
                            )}
                          </span>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <span
                            className={`ep-status ${emp.status || "active"}`}
                          >
                            {renderStatusLabel(emp.status || "active")}
                          </span>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <div className="ep-row-acts">
                            <button
                              type="button"
                              className="ep-act edit"
                              onClick={() => openEditModal(emp)}
                              title={tr.editTitle || "កែប្រែ"}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="ep-act del"
                              onClick={() => setDeleteTarget(emp)}
                              title={tr.deleteTitle || "លុប"}
                            >
                              <Trash2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="ep-act edit"
                              onClick={() => setCardTarget(emp)}
                              title={
                                tr.printCardTitle || "បោះពុម្ពកាតបុគ្គលិក (ID Card)"
                              }
                            >
                              <IdCard size={15} />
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

        {/* Create / Edit Modal */}
        {modalOpen && (
          <div className="ep-backdrop" onClick={closeModal}>
            <div className="ep-modal" onClick={(e) => e.stopPropagation()}>
              {/* Modal Header */}
              <div className="ep-modal-head">
                <div className="ep-modal-title-group">
                  <div className="ep-modal-ico">
                    <Users size={16} />
                  </div>
                  <div>
                    <h2>
                      {editingItem
                        ? tr.modalEditTitle || "កែប្រែព័ត៌មានបុគ្គលិក"
                        : tr.modalCreateTitle || "បន្ថែមបុគ្គលិកថ្មី"}
                    </h2>
                    <p>
                      {editingItem
                        ? `${editingItem.emp_code} • ${editingItem.full_name_kh}`
                        : tr.modalSubtitleCreate ||
                          "បំពេញព័ត៌មានប្រវត្តិរូប តួនាទី និងប្រាក់ខែគោលរបស់បុគ្គលិក"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="ep-close"
                  onClick={closeModal}
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="ep-modal-body">
                  {/* SECTION 1: Profile & Photo */}
                  <div className="ep-sec">
                    <div className="ep-sec-head">
                      <User size={13} />
                      <span>
                        {tr.secPersonal || "ព័ត៌មានផ្ទាល់ខ្លួន (Personal Profile)"}
                      </span>
                    </div>

                    <div className="ep-profile-top">
                      {/* Left: Photo Uploader */}
                      <div className="ep-avatar-uploader">
                        {photoPreview ? (
                          <img
                            src={photoPreview}
                            alt="Preview"
                            className="ep-photo-preview"
                          />
                        ) : (
                          <div className="ep-photo-preview">
                            <Camera size={20} />
                          </div>
                        )}
                        <div style={{ width: "100%" }}>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            style={{ display: "none" }}
                            onChange={handlePhotoChange}
                          />
                          <button
                            type="button"
                            className="ep-photo-btn"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <Camera size={12} />
                            {photoPreview
                              ? tr.changePhoto || "ប្តូររូបភាព"
                              : tr.uploadPhoto || "រើសរូបភាព"}
                          </button>
                          <div className="ep-photo-hint">
                            {tr.photoHint || "JPG, PNG, WEBP (≤ 2MB)"}
                          </div>
                        </div>
                      </div>

                      {/* Right: Name, Gender, DOB, Marital Status */}
                      <div className="ep-grid-2">
                        <div className="ep-field">
                          <label htmlFor="full_name_kh">
                            {tr.labelNameKh || "ឈ្មោះពេញ (ខ្មែរ)"}{" "}
                            <span>*</span>
                          </label>
                          <input
                            id="full_name_kh"
                            type="text"
                            className="ep-input"
                            placeholder={tr.placeholderNameKh || "ឧ. សុខ ដារ៉ា"}
                            value={form.full_name_kh}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                full_name_kh: e.target.value,
                              }))
                            }
                            autoFocus
                            required
                          />
                        </div>

                        <div className="ep-field">
                          <label htmlFor="full_name_en">
                            {tr.labelNameEn || "ឈ្មោះពេញ (អង់គ្លេស)"}{" "}
                            <span>*</span>
                          </label>
                          <input
                            id="full_name_en"
                            type="text"
                            className="ep-input"
                            placeholder={tr.placeholderNameEn || "ឧ. Sok Dara"}
                            value={form.full_name_en}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                full_name_en: e.target.value,
                              }))
                            }
                            required
                          />
                        </div>

                        <div className="ep-field">
                          <label htmlFor="gender">
                            {tr.labelGender || "ភេទ"}
                          </label>
                          <select
                            id="gender"
                            className="ep-select"
                            value={form.gender}
                            onChange={(e) =>
                              setForm((f) => ({ ...f, gender: e.target.value }))
                            }
                          >
                            <option value="male">
                              {tr.genderMale || "ប្រុស (Male)"}
                            </option>
                            <option value="female">
                              {tr.genderFemale || "ស្រី (Female)"}
                            </option>
                            <option value="other">
                              {tr.genderOther || "ផ្សេងទៀត (Other)"}
                            </option>
                          </select>
                        </div>

                        <div className="ep-field">
                          <label htmlFor="marital_status">
                            {tr.labelMaritalStatus || "ស្ថានភាពគ្រួសារ"}
                          </label>
                          <select
                            id="marital_status"
                            className="ep-select"
                            value={form.marital_status}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                marital_status: e.target.value,
                              }))
                            }
                          >
                            <option value="single">
                              {tr.maritalSingle || "នៅលីវ (Single)"}
                            </option>
                            <option value="married">
                              {tr.maritalMarried || "រៀបការហើយ (Married)"}
                            </option>
                            <option value="divorced">
                              {tr.maritalDivorced || "លែងលះ (Divorced)"}
                            </option>
                            <option value="widowed">
                              {tr.maritalWidowed || "មេម៉ាយ/ពោះម៉ាយ (Widowed)"}
                            </option>
                          </select>
                        </div>

                        <div className="ep-field full">
                          <label htmlFor="dob">
                            {tr.labelDob || "ថ្ងៃខែឆ្នាំកំណើត"}
                          </label>
                          <input
                            id="dob"
                            type="date"
                            className="ep-input"
                            value={form.dob}
                            onChange={(e) =>
                              setForm((f) => ({ ...f, dob: e.target.value }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: Job & Compensation */}
                  <div className="ep-sec">
                    <div className="ep-sec-head">
                      <Briefcase size={13} />
                      <span>
                        {tr.secJob || "ព័ត៌មានការងារ និងប្រាក់បៀវត្ស (Job & Salary)"}
                      </span>
                    </div>

                    <div className="ep-grid-3">
                      <div className="ep-field">
                        <label htmlFor="emp_code">
                          {tr.labelCodeShort || "អត្តលេខ (Auto)"}
                        </label>
                        <input
                          id="emp_code"
                          type="text"
                          className="ep-input"
                          placeholder={tr.placeholderCode || "ឧ. EMP-001"}
                          value={form.emp_code}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, emp_code: e.target.value }))
                          }
                        />
                      </div>

                      <div className="ep-field">
                        <label htmlFor="dept_id">
                          {tr.labelDept || "ផ្នែកការងារ (Department)"}
                        </label>
                        <select
                          id="dept_id"
                          className="ep-select"
                          value={form.dept_id}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              dept_id: e.target.value,
                              position_id: "",
                            }))
                          }
                        >
                          <option value="">
                            {tr.selectDept || "-- ជ្រើសរើសផ្នែក --"}
                          </option>
                          {departments.map((d) => (
                            <option key={d.dept_id} value={d.dept_id}>
                              {d.dept_name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="ep-field">
                        <label htmlFor="position_id">
                          {tr.labelPosition || "មុខតំណែង (Position)"}
                        </label>
                        <select
                          id="position_id"
                          className="ep-select"
                          value={form.position_id}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              position_id: e.target.value,
                            }))
                          }
                        >
                          <option value="">
                            {tr.selectPosition || "-- ជ្រើសរើសតំណែង --"}
                          </option>
                          {availablePositions.map((p) => (
                            <option key={p.position_id} value={p.position_id}>
                              {p.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="ep-field">
                        <label htmlFor="shift_id">
                          {tr.labelShift || "វេនធ្វើការ (Shift)"}
                        </label>
                        <select
                          id="shift_id"
                          className="ep-select"
                          value={form.shift_id}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              shift_id: e.target.value,
                            }))
                          }
                        >
                          <option value="">
                            {tr.selectShift || "-- ជ្រើសរើសវេន --"}
                          </option>
                          {shifts.map((s) => (
                            <option key={s.shift_id} value={s.shift_id}>
                              {s.shift_name}
                              {s.start_time && s.end_time
                                ? ` (${s.start_time.slice(0, 5)}-${s.end_time.slice(0, 5)})`
                                : ""}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="ep-field">
                        <label htmlFor="join_date">
                          {tr.labelJoinDate || "ថ្ងៃចូលធ្វើការ"} <span>*</span>
                        </label>
                        <input
                          id="join_date"
                          type="date"
                          className="ep-input"
                          value={form.join_date}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              join_date: e.target.value,
                            }))
                          }
                          required
                        />
                      </div>

                      <div className="ep-field">
                        <label htmlFor="base_salary">
                          {tr.labelSalary || "ប្រាក់ខែគោល"} <span>*</span>
                        </label>
                        <div className="ep-input-wrap">
                          <span className="ep-input-prefix">$</span>
                          <input
                            id="base_salary"
                            type="number"
                            step="0.01"
                            min="0"
                            className="ep-input has-prefix"
                            placeholder="0.00"
                            value={form.base_salary}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                base_salary: e.target.value,
                              }))
                            }
                            required
                          />
                        </div>
                      </div>

                      <div className="ep-field full">
                        <label>{tr.labelStatus || "ស្ថានភាពការងារ"}</label>
                        <div className="ep-status-group">
                          {[
                            {
                              val: "active",
                              label: tr.statusActive || "កំពុងធ្វើការ",
                            },
                            {
                              val: "probation",
                              label: tr.statusProbation || "សាកល្បង",
                            },
                            {
                              val: "suspended",
                              label: tr.statusSuspended || "ផ្អាកការងារ",
                            },
                            {
                              val: "resigned",
                              label: tr.statusResigned || "ឈប់ធ្វើការ",
                            },
                          ].map((st) => (
                            <button
                              key={st.val}
                              type="button"
                              className={`ep-status-opt ${st.val} ${
                                form.status === st.val ? "is-selected" : ""
                              }`}
                              onClick={() =>
                                setForm((f) => ({ ...f, status: st.val }))
                              }
                            >
                              {form.status === st.val && <Check size={12} />}
                              {st.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 3: Contact & Address */}
                  <div className="ep-sec">
                    <div className="ep-sec-head">
                      <MapPin size={13} />
                      <span>
                        {tr.secContact ||
                          "ព័ត៌មានទំនាក់ទំនង និងអាសយដ្ឋាន (Contact & Address)"}
                      </span>
                    </div>

                    <div className="ep-grid-2">
                      <div className="ep-field">
                        <label htmlFor="phone">
                          {tr.labelPhone || "លេខទូរស័ព្ទ"}
                        </label>
                        <input
                          id="phone"
                          type="text"
                          className="ep-input"
                          placeholder={tr.placeholderPhone || "ឧ. 012 345 678"}
                          value={form.phone}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, phone: e.target.value }))
                          }
                        />
                      </div>

                      <div className="ep-field">
                        <label htmlFor="national_id">
                          {tr.labelNationalId ||
                            "អត្តសញ្ញាណប័ណ្ណ / លិខិតឆ្លងដែន"}
                        </label>
                        <input
                          id="national_id"
                          type="text"
                          className="ep-input"
                          placeholder={
                            tr.placeholderNationalId || "ឧ. 010203040"
                          }
                          value={form.national_id}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              national_id: e.target.value,
                            }))
                          }
                        />
                      </div>

                      <div className="ep-field">
                        <label htmlFor="address">
                          {tr.labelAddress || "អាសយដ្ឋានអចិន្ត្រៃយ៍"}
                        </label>
                        <textarea
                          id="address"
                          className="ep-textarea"
                          placeholder={
                            tr.placeholderAddress ||
                            "ភូមិ ឃុំ/សង្កាត់ ស្រុក/ខណ្ឌ ខេត្ត/ក្រុង..."
                          }
                          value={form.address}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, address: e.target.value }))
                          }
                        />
                      </div>

                      <div className="ep-field">
                        <label htmlFor="currend_address">
                          {tr.labelCurrentAddress || "អាសយដ្ឋានបច្ចុប្បន្ន"}
                        </label>
                        <textarea
                          id="currend_address"
                          className="ep-textarea"
                          placeholder={
                            tr.placeholderCurrentAddress ||
                            "ផ្ទះលេខ ផ្លូវ ភូមិ/សង្កាត់ ខណ្ឌ/ក្រុង..."
                          }
                          value={form.currend_address}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              currend_address: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="ep-modal-foot">
                  <span className="ep-foot-note">
                    {tr.requiredNote || "សញ្ញា * តម្រូវឱ្យបំពេញជាចាំបាច់"}
                  </span>
                  <div className="ep-foot-btns">
                    <button
                      type="button"
                      className="ep-btn-cancel"
                      onClick={closeModal}
                      disabled={submitting}
                    >
                      {tr.cancelBtn || "បោះបង់"}
                    </button>
                    <button
                      type="submit"
                      className="ep-btn-primary"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={14} className="ep-spin" />
                          {tr.savingBtn || "កំពុងរក្សាទុក..."}
                        </>
                      ) : (
                        <>
                          <Check size={14} strokeWidth={2.5} />
                          {editingItem
                            ? tr.updateBtn || "រក្សាទុកការកែប្រែ"
                            : tr.createBtn || "បង្កើតបុគ្គលិក"}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Employee ID Card Modal (Single) */}
        {cardTarget && (
          <EmployeeCardModal
            employee={cardTarget}
            deptName={getDeptName(cardTarget)}
            posTitle={getPosTitle(cardTarget)}
            companyName="POS KHMER"
            companyPhone="012 345 678"
            companyAddress="Phnom Penh, Cambodia"
            onClose={() => setCardTarget(null)}
          />
        )}

        {/* Employee ID Card Modal (All / Filtered) */}
        {printAllOpen && (
          <EmployeeCardModal
            employees={processedEmployees}
            getDeptName={getDeptName}
            getPosTitle={getPosTitle}
            companyName="POS KHMER"
            companyPhone="012 345 678"
            companyAddress="Phnom Penh, Cambodia"
            onClose={() => setPrintAllOpen(false)}
          />
        )}

        {/* Delete Confirmation Modal */}
        {deleteTarget && (
          <div
            className="ep-backdrop"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <div
              className="ep-modal"
              style={{ maxWidth: 400 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="ep-modal-head">
                <h2>{tr.deleteModalTitle || "បញ្ជាក់ការលុបបុគ្គលិក"}</h2>
                <button
                  type="button"
                  className="ep-close"
                  onClick={() => !deleting && setDeleteTarget(null)}
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="ep-modal-body">
                <p style={{ margin: 0, fontSize: 13.5, color: "var(--text)" }}>
                  {tr.deleteConfirmText || "តើអ្នកពិតជាចង់លុបបុគ្គលិក"}{" "}
                  <strong style={{ color: "var(--ink)" }}>
                    "{deleteTarget.full_name_kh} ({deleteTarget.full_name_en})"
                  </strong>{" "}
                  ?
                </p>
              </div>
              <div className="ep-modal-foot">
                <button
                  type="button"
                  className="ep-btn-cancel"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                >
                  {tr.cancelBtn || "បោះបង់"}
                </button>
                <button
                  type="button"
                  className="ep-btn-danger"
                  onClick={confirmDelete}
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <Loader2 size={14} className="ep-spin" />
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