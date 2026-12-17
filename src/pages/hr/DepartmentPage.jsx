import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Building2,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Check,
  Loader2,
  Users,
  FileText,
  RefreshCw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronDown,
} from "lucide-react";
import Layout from "../../components/Layout";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";
import { getAssetUrl } from "../../services/api";
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "../../services/hr/departmentService";
import { getEmployees } from "../../services/hr/employeeService";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.dark body,
[data-theme="dark"] body,
body.dark {
  background: #0b1918;
}

.dp {
  --ink: #0f3733; --title: #16443f; --text: #244843; --muted: #567670; --line: #d5e6e1;
  --teal: #1f8a7d; --teal-d: #176f65; --mint: #e6f4ef; --mint-b: #cce6de;
  --bg: #f6faf9; --card: #ffffff; --card-b: #e2efeb; --row-hover: #f5fbf9; --th-bg: #f8fcfa;
  --input-bg: #ffffff; --search-bg: #f7fbfa; --pill-bg: #f1f6f5;
  --ok: #2e9e72; --bad: #d9564a;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  color: var(--ink);
  padding: 16px 20px;
  min-height: calc(100vh - 64px);
  background: var(--bg);
  transition: background .25s ease, color .25s ease;
}
.dp *, .dp *::before, .dp *::after { box-sizing: border-box; }

/* ---------- Dark Mode Variables ---------- */
.dark .dp,
[data-theme="dark"] .dp,
body.dark .dp {
  --ink: #e4f2ef; --title: #d7ede9; --text: #c3dbd6; --muted: #84a69f; --line: #233f3b;
  --teal: #2cb1a1; --teal-d: #38c9b8; --mint: rgba(44, 177, 161, 0.14); --mint-b: rgba(44, 177, 161, 0.28);
  --bg: #0b1918; --card: #112422; --card-b: #1c3633; --row-hover: #152c29; --th-bg: #0e1e1c;
  --input-bg: #0d1d1b; --search-bg: #0d1d1b; --pill-bg: #18302d;
}

/* ---------- header (Compact) ---------- */
.dp-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.dp-title-wrap { display: flex; align-items: center; gap: 11px; }
.dp-icon-box {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65);
  box-shadow: 0 6px 14px -6px rgba(23, 111, 101, 0.45);
  flex-shrink: 0;
}
.dp-head h1 { margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; color: var(--title); line-height: 1.3; }
.dp-head p { margin: 1px 0 0; font-size: 12.5px; font-weight: 400; color: var(--muted); }

.dp-actions { display: flex; align-items: center; gap: 8px; }
.dp-btn-primary { all: unset; box-sizing: border-box; cursor: pointer; height: 36px; padding: 0 14px; border-radius: 10px;
  display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: #fff;
  background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 6px 14px -5px rgba(23,111,101,.45);
  transition: transform .15s, box-shadow .2s; }
.dp-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 18px -5px rgba(23,111,101,.55); }
.dp-btn-primary:active { transform: scale(.98); }

.dp-btn-icon { all: unset; box-sizing: border-box; cursor: pointer; width: 36px; height: 36px; border-radius: 10px;
  display: grid; place-items: center; background: var(--card); border: 1.5px solid var(--line); color: var(--text);
  transition: border-color .2s, background .2s, color .2s; }
.dp-btn-icon:hover { border-color: var(--teal); color: var(--teal-d); background: var(--mint); }

/* ---------- stats (Compact) ---------- */
.dp-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-bottom: 14px; }
.dp-stat { background: var(--card); border: 1px solid var(--card-b); border-radius: 14px; padding: 16px 16px;
  display: flex; align-items: center; justify-content: space-between;
  box-shadow: 0 8px 18px -14px rgba(15,55,51,.22); transition: background .25s, border-color .25s; }
.dp-stat-label { font-size: 12px; color: var(--muted); font-weight: 500; }
.dp-stat-val { font-size: 20px; font-weight: 800; color: var(--ink); margin-top: 1px; font-variant-numeric: tabular-nums; line-height: 1.2; }
.dp-stat-ico { width: 36px; height: 36px; border-radius: 10px; background: var(--mint); color: var(--teal-d); display: grid; place-items: center; }

/* ---------- card & toolbar (Compact) ---------- */
.dp-card { background: var(--card); border: 1px solid var(--card-b); border-radius: 16px; overflow: hidden;
  box-shadow: 0 12px 28px -18px rgba(15,55,51,.22); transition: background .25s, border-color .25s; }
.dp-toolbar { padding: 11px 16px; border-bottom: 1px solid var(--card-b); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.dp-search { position: relative; width: 100%; max-width: 320px; display: flex; align-items: center; }
.dp-search svg { position: absolute; left: 12px; color: var(--muted); pointer-events: none; }
.dp-search input { all: unset; box-sizing: border-box; width: 100%; height: 34px; padding: 0 12px 0 34px; border-radius: 9px; font-size: 13px;
  background: var(--search-bg); border: 1.5px solid var(--line); color: var(--ink); transition: border-color .2s, background .2s, box-shadow .2s; }
.dp-search input:focus { background: var(--input-bg); border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.14); }
.dp-count-pill { font-size: 12px; font-weight: 600; color: var(--teal-d); background: var(--mint); padding: 4px 10px; border-radius: 99px; }

/* ---------- table & sortable headers (Compact) ---------- */
.dp-table-wrap { width: 100%; overflow-x: auto; }
.dp-table { width: 100%; border-collapse: collapse; text-align: left; }
.dp-table th { padding: 9px 14px; font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .03em;
  color: var(--muted); background: var(--th-bg); border-bottom: 1px solid var(--card-b); white-space: nowrap; }
.dp-table td { padding: 9px 14px; font-size: 13px; color: var(--text); border-bottom: 1px solid var(--card-b); vertical-align: middle; }
.dp-table tbody tr { transition: background .15s; }
.dp-table tbody tr:hover { background: var(--row-hover); }
.dp-table tbody tr:last-child td { border-bottom: none; }

.dp-th-sort { all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
  color: inherit; font: inherit; text-transform: inherit; letter-spacing: inherit; user-select: none; transition: color .15s; }
.dp-th-sort:hover { color: var(--teal-d); }
.dp-th-sort.is-active { color: var(--teal-d); }
.dp-sort-ico { opacity: 0.45; transition: opacity .15s, transform .15s; flex-shrink: 0; }
.dp-th-sort:hover .dp-sort-ico,
.dp-th-sort.is-active .dp-sort-ico { opacity: 1; color: var(--teal-d); }

.dp-name-cell { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 13px; color: var(--ink); }
.dp-badge-id { font-size: 11px; font-weight: 700; color: var(--teal-d); background: var(--mint); padding: 2px 7px; border-radius: 6px; font-variant-numeric: tabular-nums; }
.dp-desc { max-width: 340px; color: var(--muted); font-size: 12.5px; line-height: 1.4; }

/* Manager Display in Table (Compact) */
.dp-mgr-box { display: inline-flex; align-items: center; gap: 8px; }
.dp-mgr-avatar {
  width: 28px; height: 28px; border-radius: 7px; object-fit: cover; flex-shrink: 0;
  background: var(--mint); color: var(--teal-d); display: grid; place-items: center;
  font-weight: 700; font-size: 10.5px; border: 1px solid var(--mint-b);
}
.dp-mgr-name { font-weight: 600; font-size: 12.5px; color: var(--ink); line-height: 1.2; }
.dp-mgr-sub { font-size: 11px; color: var(--muted); margin-top: 1px; }
.dp-mgr-pill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 99px; font-size: 11.5px; font-weight: 600;
  background: var(--pill-bg); color: var(--text); }
.dp-unassigned { color: var(--muted); opacity: .75; font-size: 12px; }

.dp-row-acts { display: flex; align-items: center; justify-content: flex-end; gap: 6px; }
.dp-act { all: unset; box-sizing: border-box; cursor: pointer; width: 28px; height: 28px; border-radius: 8px;
  display: grid; place-items: center; transition: background .18s, color .18s, transform .15s; }
.dp-act.edit { background: var(--mint); color: var(--teal-d); }
.dp-act.edit:hover { background: var(--teal); color: #fff; }
.dp-act.del { background: rgba(217, 86, 74, 0.12); color: #e05d50; }
.dp-act.del:hover { background: var(--bad); color: #fff; }

/* ---------- empty / loading ---------- */
.dp-state { padding: 40px 16px; text-align: center; color: var(--muted); }
.dp-state-ico { width: 44px; height: 44px; margin: 0 auto 10px; border-radius: 13px; background: var(--mint); color: var(--teal-d); display: grid; place-items: center; }
.dp-state h3 { margin: 0 0 3px; font-size: 14.5px; font-weight: 700; color: var(--ink); }
.dp-state p { margin: 0; font-size: 12.5px; }

/* ---------- modal (Compact) ---------- */
.dp-backdrop { position: fixed; inset: 0; z-index: 1200; background: rgba(6, 22, 20, .6); backdrop-filter: blur(4px);
  display: grid; place-items: center; padding: 14px; overflow-y: auto; animation: dp-fade .2s ease-out; }
@keyframes dp-fade { from { opacity: 0; } to { opacity: 1; } }

.dp-modal { width: 100%; max-width: 420px; background: var(--card); border-radius: 18px; border: 1px solid var(--card-b);
  box-shadow: 0 24px 50px -14px rgba(0,0,0,.42); overflow: visible; margin: auto; animation: dp-pop .22s cubic-bezier(.2,.8,.2,1); }
@keyframes dp-pop { from { opacity: 0; transform: scale(.95) translateY(8px); } to { opacity: 1; transform: none; } }

.dp-modal-head { padding: 14px 18px; border-bottom: 1px solid var(--card-b); display: flex; align-items: center; justify-content: space-between;
  border-radius: 18px 18px 0 0; }
.dp-modal-head h2 { margin: 0; font-size: 15.5px; font-weight: 700; color: var(--ink); }
.dp-close { all: unset; cursor: pointer; width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; color: var(--muted); }
.dp-close:hover { background: var(--pill-bg); color: var(--ink); }

.dp-modal-body { padding: 16px 18px; }
.dp-field { margin-bottom: 13px; }
.dp-field:last-child { margin-bottom: 0; }
.dp-field label { display: block; margin-bottom: 5px; font-size: 12.5px; font-weight: 600; color: var(--ink); }
.dp-field label span { color: var(--bad); }

.dp-input, .dp-textarea { box-sizing: border-box; width: 100%; border-radius: 10px; font-size: 13px; font-family: inherit;
  background: var(--input-bg); border: 1.5px solid var(--line); color: var(--ink); outline: none; transition: border-color .2s, box-shadow .2s; }
.dp-input { height: 38px; padding: 0 12px; }
.dp-textarea { min-height: 76px; padding: 8px 12px; line-height: 1.45; resize: vertical; }
.dp-input:focus, .dp-textarea:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.15); }

/* ---------- Custom Searchable Employee Select (Compact) ---------- */
.dp-emp-picker { position: relative; }
.dp-emp-trigger {
  width: 100%; min-height: 38px; padding: 5px 10px; border-radius: 10px;
  background: var(--input-bg); border: 1.5px solid var(--line); color: var(--ink);
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  cursor: pointer; user-select: none; transition: border-color .2s, box-shadow .2s;
}
.dp-emp-trigger:hover { border-color: var(--teal); }
.dp-emp-trigger.is-open { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.15); }

.dp-emp-selected { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1; }
.dp-emp-mini-av {
  width: 24px; height: 24px; border-radius: 6px; object-fit: cover; flex-shrink: 0;
  background: var(--mint); color: var(--teal-d); display: grid; place-items: center;
  font-weight: 700; font-size: 10px; border: 1px solid var(--mint-b);
}
.dp-emp-sel-info { min-width: 0; flex: 1; }
.dp-emp-sel-name { font-size: 12.5px; font-weight: 600; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dp-emp-sel-code { font-size: 11px; color: var(--muted); }
.dp-emp-placeholder { font-size: 13px; color: var(--muted); }

.dp-emp-clear {
  all: unset; cursor: pointer; width: 20px; height: 20px; border-radius: 5px;
  display: grid; place-items: center; color: var(--muted); transition: .15s;
}
.dp-emp-clear:hover { background: rgba(217, 86, 74, 0.14); color: var(--bad); }

.dp-emp-menu {
  position: absolute; top: calc(100% + 5px); left: 0; right: 0; z-index: 50;
  background: var(--card); border: 1.5px solid var(--mint-b); border-radius: 12px;
  box-shadow: 0 14px 32px -8px rgba(6, 22, 20, 0.28); overflow: hidden;
  animation: dp-pop .16s ease-out;
}
.dp-emp-search-box {
  padding: 7px 8px; border-bottom: 1px solid var(--card-b); background: var(--th-bg);
  position: relative; display: flex; align-items: center;
}
.dp-emp-search-box svg { position: absolute; left: 17px; color: var(--muted); pointer-events: none; }
.dp-emp-search-input {
  width: 100%; height: 31px; padding: 0 8px 0 28px; border-radius: 8px;
  font-size: 12.5px; font-family: inherit; background: var(--input-bg);
  border: 1.5px solid var(--line); color: var(--ink); outline: none;
}
.dp-emp-search-input:focus { border-color: var(--teal); }

.dp-emp-list { max-height: 190px; overflow-y: auto; padding: 4px; }
.dp-emp-list::-webkit-scrollbar { width: 5px; }
.dp-emp-list::-webkit-scrollbar-thumb { background: var(--mint-b); border-radius: 99px; }

.dp-emp-item {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 6px 8px; border-radius: 8px; cursor: pointer; transition: background .14s;
}
.dp-emp-item:hover { background: var(--row-hover); }
.dp-emp-item.is-selected { background: var(--mint); }
.dp-emp-item-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dp-emp-item-name { font-size: 12.5px; font-weight: 600; color: var(--ink); }
.dp-emp-item-sub { font-size: 11px; color: var(--muted); }
.dp-emp-empty { padding: 14px 10px; text-align: center; font-size: 12.5px; color: var(--muted); }

.dp-modal-foot { padding: 10px 18px 16px; display: flex; justify-content: flex-end; gap: 8px; }
.dp-btn-cancel { all: unset; box-sizing: border-box; cursor: pointer; height: 36px; padding: 0 14px; border-radius: 10px;
  font-size: 13px; font-weight: 600; color: var(--muted); background: var(--pill-bg); transition: background .2s, color .2s; }
.dp-btn-cancel:hover { filter: brightness(.95); color: var(--ink); }
.dp-btn-danger { all: unset; box-sizing: border-box; cursor: pointer; height: 36px; padding: 0 14px; border-radius: 10px;
  display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: #fff;
  background: var(--bad); box-shadow: 0 6px 14px -5px rgba(217,86,74,.45); }
.dp-btn-danger:hover { background: #c5463a; }

.dp-spin { animation: dp-spin .8s linear infinite; }
@keyframes dp-spin { to { transform: rotate(360deg); } }

@media (max-width: 640px) {
  .dp { padding: 12px; }
  .dp-search { max-width: none; }
}
`;

const initialForm = {
  dept_name: "",
  manager_id: "",
  description: "",
};

export default function DepartmentPage() {
  const { t } = useTranslation();
  const tr = t?.hr?.departments || {};

  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, dir: "asc" });

  // Modal state (create / edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  // Searchable Manager Dropdown State
  const [empDropdownOpen, setEmpDropdownOpen] = useState(false);
  const [empSearch, setEmpSearch] = useState("");
  const pickerRef = useRef(null);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [deptRes, empRes] = await Promise.all([
        getDepartments(),
        getEmployees().catch(() => ({ data: [] })),
      ]);
      setDepartments(Array.isArray(deptRes?.data) ? deptRes.data : []);
      setEmployees(Array.isArray(empRes?.data) ? empRes.data : []);
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setEmpDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const employeeMap = useMemo(() => {
    const map = new Map();
    employees.forEach((emp) => {
      map.set(Number(emp.emp_id), emp);
    });
    return map;
  }, [employees]);

  const filteredEmployeesForSelect = useMemo(() => {
    const activeEmps = employees.filter((e) => e.status !== "resigned");
    const q = empSearch.trim().toLowerCase();
    if (!q) return activeEmps;
    return activeEmps.filter(
      (emp) =>
        emp.emp_code?.toLowerCase().includes(q) ||
        emp.full_name_kh?.toLowerCase().includes(q) ||
        emp.full_name_en?.toLowerCase().includes(q),
    );
  }, [employees, empSearch]);

  const selectedManager = useMemo(() => {
    if (!form.manager_id) return null;
    return employeeMap.get(Number(form.manager_id)) || null;
  }, [form.manager_id, employeeMap]);

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return { key: null, dir: "asc" };
    });
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown size={13} className="dp-sort-ico" />;
    }
    return sortConfig.dir === "asc" ? (
      <ArrowUp size={13} className="dp-sort-ico" />
    ) : (
      <ArrowDown size={13} className="dp-sort-ico" />
    );
  };

  const processedDepartments = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = !q
      ? departments
      : departments.filter((d) => {
          const mgr = d.manager || employeeMap.get(Number(d.manager_id));
          return (
            d.dept_name?.toLowerCase().includes(q) ||
            d.description?.toLowerCase().includes(q) ||
            String(d.dept_id).includes(q) ||
            String(d.manager_id || "").includes(q) ||
            mgr?.emp_code?.toLowerCase().includes(q) ||
            mgr?.full_name_kh?.toLowerCase().includes(q) ||
            mgr?.full_name_en?.toLowerCase().includes(q)
          );
        });

    if (!sortConfig.key) return filtered;

    const getVal = (item) => {
      switch (sortConfig.key) {
        case "dept_id":
          return Number(item.dept_id ?? 0);
        case "dept_name":
          return (item.dept_name || "").toLowerCase();
        case "manager_id": {
          if (!item.manager_id) return "";
          const mgr = item.manager || employeeMap.get(Number(item.manager_id));
          return (
            mgr?.full_name_kh ||
            mgr?.full_name_en ||
            String(item.manager_id)
          ).toLowerCase();
        }
        case "description":
          return (item.description || "").toLowerCase();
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
  }, [departments, employeeMap, search, sortConfig]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(initialForm);
    setEmpSearch("");
    setEmpDropdownOpen(false);
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingItem(dept);
    setForm({
      dept_name: dept.dept_name || "",
      manager_id: dept.manager_id ? String(dept.manager_id) : "",
      description: dept.description || "",
    });
    setEmpSearch("");
    setEmpDropdownOpen(false);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setModalOpen(false);
    setEditingItem(null);
    setForm(initialForm);
    setEmpDropdownOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.dept_name.trim()) {
      toastr.warning(
        tr.valNameRequired || "សូមបញ្ចូលឈ្មោះផ្នែក (Department Name)",
      );
      return;
    }

    setSubmitting(true);
    const payload = {
      dept_name: form.dept_name.trim(),
      manager_id: form.manager_id !== "" ? Number(form.manager_id) : null,
      description: form.description.trim() || null,
    };

    try {
      if (editingItem) {
        await updateDepartment(editingItem.dept_id, payload);
        toastr.success(tr.msgUpdateSuccess || "កែប្រែព័ត៌មានផ្នែកបានជោគជ័យ!");
      } else {
        await createDepartment(payload);
        toastr.success(tr.msgCreateSuccess || "បង្កើតផ្នែកថ្មីបានជោគជ័យ!");
      }
      closeModal();
      fetchAllData();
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
      await deleteDepartment(deleteTarget.dept_id);
      const delMsg = (
        tr.msgDeleteSuccess || 'បានលុបផ្នែក "{name}" រួចរាល់!'
      ).replace("{name}", deleteTarget.dept_name);
      toastr.success(delMsg);
      setDeleteTarget(null);
      fetchAllData();
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const withManagerCount = useMemo(
    () => departments.filter((d) => Boolean(d.manager_id)).length,
    [departments],
  );

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />

      <div className="dp">
        {/* Header */}
        <div className="dp-head">
          <div className="dp-title-wrap">
            <div className="dp-icon-box">
              <Building2 size={19} />
            </div>
            <div>
              <h1>{tr.title || "គ្រប់គ្រងផ្នែក (Departments)"}</h1>
              <p>
                {tr.subtitle ||
                  "រៀបចំ និងគ្រប់គ្រងផ្នែកការងារទាំងអស់នៅក្នុងហាង ឬក្រុមហ៊ុន"}
              </p>
            </div>
          </div>

          <div className="dp-actions">
            <button
              type="button"
              className="dp-btn-icon"
              onClick={fetchAllData}
              title={tr.refresh || "ផ្ទុកទិន្នន័យឡើងវិញ"}
              aria-label={tr.refresh || "Refresh"}
            >
              <RefreshCw size={16} className={loading ? "dp-spin" : ""} />
            </button>
            <button
              type="button"
              className="dp-btn-primary"
              onClick={openCreateModal}
            >
              <Plus size={16} strokeWidth={2.5} />
              {tr.addBtn || "បន្ថែមផ្នែកថ្មី"}
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="dp-stats">
          <div className="dp-stat">
            <div>
              <div className="dp-stat-label">
                {tr.statTotal || "ផ្នែកសរុប (Total)"}
              </div>
              <div className="dp-stat-val">{departments.length}</div>
            </div>
            <div className="dp-stat-ico">
              <Building2 size={18} />
            </div>
          </div>

          <div className="dp-stat">
            <div>
              <div className="dp-stat-label">
                {tr.statAssigned || "មានប្រធានផ្នែក (Assigned Manager)"}
              </div>
              <div className="dp-stat-val">{withManagerCount}</div>
            </div>
            <div className="dp-stat-ico">
              <Users size={18} />
            </div>
          </div>

          <div className="dp-stat">
            <div>
              <div className="dp-stat-label">
                {tr.statUnassigned || "មិនទាន់មានប្រធានផ្នែក"}
              </div>
              <div className="dp-stat-val">
                {departments.length - withManagerCount}
              </div>
            </div>
            <div className="dp-stat-ico">
              <FileText size={18} />
            </div>
          </div>
        </div>

        {/* Main Table Card */}
        <div className="dp-card">
          <div className="dp-toolbar">
            <div className="dp-search">
              <Search size={15} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  tr.searchPlaceholder ||
                  "ស្វែងរកតាមឈ្មោះផ្នែក ឬឈ្មោះប្រធានផ្នែក..."
                }
              />
            </div>

            <span className="dp-count-pill">
              {(tr.showingCount || "បង្ហាញ {count} ផ្នែក").replace(
                "{count}",
                processedDepartments.length,
              )}
            </span>
          </div>

          {loading ? (
            <div className="dp-state">
              <div className="dp-state-ico">
                <Loader2 size={20} className="dp-spin" />
              </div>
              <h3>{tr.loadingTitle || "កំពុងទាញទិន្នន័យ..."}</h3>
              <p>{tr.loadingSub || "សូមរង់ចាំបន្តិច"}</p>
            </div>
          ) : processedDepartments.length === 0 ? (
            <div className="dp-state">
              <div className="dp-state-ico">
                <Building2 size={20} />
              </div>
              <h3>{tr.emptyTitle || "មិនមានទិន្នន័យផ្នែកទេ"}</h3>
              <p>
                {search
                  ? tr.emptySearch ||
                    "រកមិនឃើញផ្នែកដែលត្រូវនឹងពាក្យស្វែងរករបស់អ្នកទេ"
                  : tr.emptyDefault ||
                    "ចុចប៊ូតុង «បន្ថែមផ្នែកថ្មី» ខាងលើដើម្បីចាប់ផ្តើម"}
              </p>
            </div>
          ) : (
            <div className="dp-table-wrap">
              <table className="dp-table">
                <thead>
                  <tr>
                    <th style={{ width: 95 }}>
                      <button
                        type="button"
                        className={`dp-th-sort ${sortConfig.key === "dept_id" ? "is-active" : ""}`}
                        onClick={() => handleSort("dept_id")}
                      >
                        <span>{tr.colId || "លេខកូដ"}</span>
                        {renderSortIcon("dept_id")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`dp-th-sort ${sortConfig.key === "dept_name" ? "is-active" : ""}`}
                        onClick={() => handleSort("dept_name")}
                      >
                        <span>{tr.colName || "ឈ្មោះផ្នែក (Department)"}</span>
                        {renderSortIcon("dept_name")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`dp-th-sort ${sortConfig.key === "manager_id" ? "is-active" : ""}`}
                        onClick={() => handleSort("manager_id")}
                      >
                        <span>{tr.colManager || "ប្រធានផ្នែក (Manager)"}</span>
                        {renderSortIcon("manager_id")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`dp-th-sort ${sortConfig.key === "description" ? "is-active" : ""}`}
                        onClick={() => handleSort("description")}
                      >
                        <span>{tr.colDesc || "ការពិពណ៌នា (Description)"}</span>
                        {renderSortIcon("description")}
                      </button>
                    </th>
                    <th style={{ textAlign: "right", width: 100 }}>
                      {tr.colActions || "សកម្មភាព"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {processedDepartments.map((dept) => {
                    const mgr =
                      dept.manager || employeeMap.get(Number(dept.manager_id));
                    const imgSrc = mgr ? getAssetUrl(mgr.photo) : null;
                    const initials = (mgr?.full_name_en || "MG")
                      .slice(0, 2)
                      .toUpperCase();

                    return (
                      <tr key={dept.dept_id}>
                        <td>
                          <span className="dp-badge-id">#{dept.dept_id}</span>
                        </td>
                        <td>
                          <div className="dp-name-cell">{dept.dept_name}</div>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {dept.manager_id ? (
                            mgr ? (
                              <div className="dp-mgr-box">
                                {imgSrc ? (
                                  <img
                                    src={imgSrc}
                                    alt={mgr.full_name_kh || mgr.full_name_en}
                                    className="dp-mgr-avatar"
                                  />
                                ) : (
                                  <div className="dp-mgr-avatar">
                                    {initials}
                                  </div>
                                )}
                                <div>
                                  <div className="dp-mgr-name">
                                    {mgr.full_name_kh || mgr.full_name_en}
                                  </div>
                                  <div className="dp-mgr-sub">
                                    {mgr.emp_code}
                                    {mgr.full_name_en
                                      ? ` • ${mgr.full_name_en}`
                                      : ""}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <span className="dp-mgr-pill">
                                <Users size={12} /> EMP #{dept.manager_id}
                              </span>
                            )
                          ) : (
                            <span className="dp-unassigned">
                              {tr.unassigned || "— មិនទាន់កំណត់ —"}
                            </span>
                          )}
                        </td>
                        <td>
                          <div className="dp-desc">
                            {dept.description || tr.noDesc || "គ្មានការពិពណ៌នា"}
                          </div>
                        </td>
                        <td>
                          <div className="dp-row-acts">
                            <button
                              type="button"
                              className="dp-act edit"
                              onClick={() => openEditModal(dept)}
                              title={tr.editTitle || "កែប្រែ"}
                              aria-label={`${tr.editTitle || "Edit"} ${dept.dept_name}`}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="dp-act del"
                              onClick={() => setDeleteTarget(dept)}
                              title={tr.deleteTitle || "លុប"}
                              aria-label={`${tr.deleteTitle || "Delete"} ${dept.dept_name}`}
                            >
                              <Trash2 size={14} />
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
          <div className="dp-backdrop" onClick={closeModal}>
            <div className="dp-modal" onClick={(e) => e.stopPropagation()}>
              <div className="dp-modal-head">
                <h2>
                  {editingItem
                    ? tr.modalEditTitle || "កែប្រែផ្នែក (Edit Department)"
                    : tr.modalCreateTitle || "បន្ថែមផ្នែកថ្មី"}
                </h2>
                <button
                  type="button"
                  className="dp-close"
                  onClick={closeModal}
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="dp-modal-body">
                  <div className="dp-field">
                    <label htmlFor="dept_name">
                      {tr.labelName || "ឈ្មោះផ្នែក (Department Name)"}{" "}
                      <span>*</span>
                    </label>
                    <input
                      id="dept_name"
                      type="text"
                      className="dp-input"
                      placeholder={
                        tr.placeholderName ||
                        "ឧ. Sales & Cashier, Warehouse, Kitchen..."
                      }
                      value={form.dept_name}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, dept_name: e.target.value }))
                      }
                      autoFocus
                      required
                    />
                  </div>

                  {/* Custom Searchable Manager Select */}
                  <div className="dp-field">
                    <label>
                      {tr.labelManager || "ប្រធានផ្នែក (Manager - មិនបង្ខំ)"}
                    </label>
                    <div className="dp-emp-picker" ref={pickerRef}>
                      <div
                        className={`dp-emp-trigger ${empDropdownOpen ? "is-open" : ""}`}
                        onClick={() => setEmpDropdownOpen((o) => !o)}
                      >
                        {selectedManager ? (
                          <div className="dp-emp-selected">
                            {getAssetUrl(selectedManager.photo) ? (
                              <img
                                src={getAssetUrl(selectedManager.photo)}
                                alt={selectedManager.full_name_kh}
                                className="dp-emp-mini-av"
                              />
                            ) : (
                              <div className="dp-emp-mini-av">
                                {(selectedManager.full_name_en || "EM")
                                  .slice(0, 2)
                                  .toUpperCase()}
                              </div>
                            )}
                            <div className="dp-emp-sel-info">
                              <div className="dp-emp-sel-name">
                                {selectedManager.full_name_kh ||
                                  selectedManager.full_name_en}
                              </div>
                              <div className="dp-emp-sel-code">
                                {selectedManager.emp_code} •{" "}
                                {selectedManager.full_name_en}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <span className="dp-emp-placeholder">
                            {tr.selectManager ||
                              "-- ជ្រើសរើសប្រធានផ្នែក (មិនបង្ខំ) --"}
                          </span>
                        )}

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          {selectedManager && (
                            <button
                              type="button"
                              className="dp-emp-clear"
                              title="ដកប្រធានផ្នែកចេញ"
                              onClick={(e) => {
                                e.stopPropagation();
                                setForm((f) => ({ ...f, manager_id: "" }));
                              }}
                            >
                              <X size={13} />
                            </button>
                          )}
                          <ChevronDown
                            size={15}
                            style={{
                              color: "var(--muted)",
                              transform: empDropdownOpen
                                ? "rotate(180deg)"
                                : "none",
                              transition: "transform .18s",
                            }}
                          />
                        </div>
                      </div>

                      {empDropdownOpen && (
                        <div className="dp-emp-menu">
                          <div className="dp-emp-search-box">
                            <Search size={13} />
                            <input
                              type="text"
                              className="dp-emp-search-input"
                              placeholder={
                                tr.searchEmpPlaceholder ||
                                "ស្វែងរកតាមកូដ ឬឈ្មោះបុគ្គលិក..."
                              }
                              value={empSearch}
                              onChange={(e) => setEmpSearch(e.target.value)}
                              autoFocus
                            />
                          </div>

                          <div className="dp-emp-list">
                            {filteredEmployeesForSelect.length === 0 ? (
                              <div className="dp-emp-empty">
                                {tr.noEmpFound || "រកមិនឃើញឈ្មោះបុគ្គលិកទេ"}
                              </div>
                            ) : (
                              filteredEmployeesForSelect.map((emp) => {
                                const isSel =
                                  String(form.manager_id) ===
                                  String(emp.emp_id);
                                const avSrc = getAssetUrl(emp.photo);
                                return (
                                  <div
                                    key={emp.emp_id}
                                    className={`dp-emp-item ${isSel ? "is-selected" : ""}`}
                                    onClick={() => {
                                      setForm((f) => ({
                                        ...f,
                                        manager_id: String(emp.emp_id),
                                      }));
                                      setEmpDropdownOpen(false);
                                      setEmpSearch("");
                                    }}
                                  >
                                    <div className="dp-emp-item-left">
                                      {avSrc ? (
                                        <img
                                          src={avSrc}
                                          alt={emp.full_name_kh}
                                          className="dp-emp-mini-av"
                                        />
                                      ) : (
                                        <div className="dp-emp-mini-av">
                                          {(emp.full_name_en || "EM")
                                            .slice(0, 2)
                                            .toUpperCase()}
                                        </div>
                                      )}
                                      <div>
                                        <div className="dp-emp-item-name">
                                          {emp.full_name_kh || emp.full_name_en}
                                        </div>
                                        <div className="dp-emp-item-sub">
                                          {emp.emp_code} • {emp.full_name_en}
                                        </div>
                                      </div>
                                    </div>
                                    {isSel && (
                                      <Check
                                        size={14}
                                        style={{ color: "var(--teal-d)" }}
                                      />
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="dp-field">
                    <label htmlFor="description">
                      {tr.labelDesc || "ការពិពណ៌នា (Description)"}
                    </label>
                    <textarea
                      id="description"
                      className="dp-textarea"
                      placeholder={
                        tr.placeholderDesc ||
                        "សរសេរព័ត៌មានបន្ថែមអំពីតួនាទីរបស់ផ្នែកនេះ..."
                      }
                      value={form.description}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, description: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="dp-modal-foot">
                  <button
                    type="button"
                    className="dp-btn-cancel"
                    onClick={closeModal}
                    disabled={submitting}
                  >
                    {tr.cancelBtn || "បោះបង់"}
                  </button>
                  <button
                    type="submit"
                    className="dp-btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={15} className="dp-spin" />
                        {tr.savingBtn || "កំពុងរក្សាទុក..."}
                      </>
                    ) : (
                      <>
                        <Check size={15} strokeWidth={2.5} />
                        {editingItem
                          ? tr.updateBtn || "រក្សាទុកការកែប្រែ"
                          : tr.createBtn || "បង្កើតផ្នែក"}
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
            className="dp-backdrop"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <div
              className="dp-modal"
              style={{ maxWidth: 370 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="dp-modal-head">
                <h2>{tr.deleteModalTitle || "បញ្ជាក់ការលុបទិន្នន័យ"}</h2>
                <button
                  type="button"
                  className="dp-close"
                  onClick={() => !deleting && setDeleteTarget(null)}
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="dp-modal-body">
                <p style={{ margin: 0, fontSize: 13.5, color: "var(--text)" }}>
                  {tr.deleteConfirmText || "តើអ្នកពិតជាចង់លុបផ្នែក"}{" "}
                  <strong style={{ color: "var(--ink)" }}>
                    "{deleteTarget.dept_name}"
                  </strong>{" "}
                  ?
                </p>
              </div>
              <div className="dp-modal-foot">
                <button
                  type="button"
                  className="dp-btn-cancel"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                >
                  {tr.cancelBtn || "បោះបង់"}
                </button>
                <button
                  type="button"
                  className="dp-btn-danger"
                  onClick={confirmDelete}
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <Loader2 size={15} className="dp-spin" />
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