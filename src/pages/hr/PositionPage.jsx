import React, { useState, useEffect, useMemo } from "react";
import {
  Briefcase,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Check,
  Loader2,
  RefreshCw,
  Building2,
  DollarSign,
  Layers,
  FileText,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import Layout from "../../components/Layout";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";
import {
  getPositions,
  createPosition,
  updatePosition,
  deletePosition,
} from "../../services/hr/positionService";
import { getDepartments } from "../../services/hr/departmentService";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.dark body,
[data-theme="dark"] body,
body.dark {
  background: #0b1918;
}

.pp {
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
.pp *, .pp *::before, .pp *::after { box-sizing: border-box; }

/* ---------- Dark Mode Variables ---------- */
.dark .pp,
[data-theme="dark"] .pp,
body.dark .pp {
  --ink: #e4f2ef; --title: #d7ede9; --text: #c3dbd6; --muted: #84a69f; --line: #233f3b;
  --teal: #2cb1a1; --teal-d: #38c9b8; --mint: rgba(44, 177, 161, 0.14); --mint-b: rgba(44, 177, 161, 0.28);
  --bg: #0b1918; --card: #112422; --card-b: #1c3633; --row-hover: #152c29; --th-bg: #0e1e1c;
  --input-bg: #0d1d1b; --search-bg: #0d1d1b; --pill-bg: #18302d;
}

/* ---------- header ---------- */
.pp-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 22px; }
.pp-title-wrap { display: flex; align-items: center; gap: 14px; }
.pp-icon-box { width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65); box-shadow: 0 10px 20px -8px rgba(23,111,101,.45); flex-shrink: 0; }
.pp-head h1 { margin: 0; font-size: 20px; font-weight: 600; letter-spacing: -0.01em; color: var(--title); line-height: 1.35; }
.pp-head p { margin: 2px 0 0; font-size: 13.5px; font-weight: 400; color: var(--muted); }

.pp-actions { display: flex; align-items: center; gap: 10px; }
.pp-btn-primary { all: unset; box-sizing: border-box; cursor: pointer; height: 42px; padding: 0 18px; border-radius: 12px;
  display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #fff;
  background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 8px 18px -6px rgba(23,111,101,.45);
  transition: transform .15s, box-shadow .2s; }
.pp-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 12px 22px -6px rgba(23,111,101,.55); }
.pp-btn-primary:active { transform: scale(.98); }

.pp-btn-icon { all: unset; box-sizing: border-box; cursor: pointer; width: 42px; height: 42px; border-radius: 12px;
  display: grid; place-items: center; background: var(--card); border: 1.5px solid var(--line); color: var(--text);
  transition: border-color .2s, background .2s, color .2s; }
.pp-btn-icon:hover { border-color: var(--teal); color: var(--teal-d); background: var(--mint); }

/* ---------- stats ---------- */
.pp-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; margin-bottom: 20px; }
.pp-stat { background: var(--card); border: 1px solid var(--card-b); border-radius: 18px; padding: 16px 20px;
  display: flex; align-items: center; justify-content: space-between;
  box-shadow: 0 10px 24px -18px rgba(15,55,51,.25); transition: background .25s, border-color .25s; }
.pp-stat-label { font-size: 13px; color: var(--muted); font-weight: 500; }
.pp-stat-val { font-size: 23px; font-weight: 800; color: var(--ink); margin-top: 2px; font-variant-numeric: tabular-nums; }
.pp-stat-ico { width: 42px; height: 42px; border-radius: 12px; background: var(--mint); color: var(--teal-d); display: grid; place-items: center; }

/* ---------- card & toolbar ---------- */
.pp-card { background: var(--card); border: 1px solid var(--card-b); border-radius: 20px; overflow: hidden;
  box-shadow: 0 16px 36px -22px rgba(15,55,51,.25); transition: background .25s, border-color .25s; }
.pp-toolbar { padding: 14px 18px; border-bottom: 1px solid var(--card-b); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.pp-filters { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; flex: 1; }
.pp-search { position: relative; width: 100%; max-width: 280px; display: flex; align-items: center; }
.pp-search svg { position: absolute; left: 13px; color: var(--muted); pointer-events: none; }
.pp-search input { all: unset; box-sizing: border-box; width: 100%; height: 38px; padding: 0 12px 0 38px; border-radius: 11px; font-size: 13px;
  background: var(--search-bg); border: 1.5px solid var(--line); color: var(--ink); transition: border-color .2s, background .2s, box-shadow .2s; }
.pp-search input:focus { background: var(--input-bg); border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.15); }

.pp-filter-select { height: 38px; padding: 0 12px; border-radius: 11px; font-size: 13px; font-family: inherit;
  background: var(--search-bg); border: 1.5px solid var(--line); color: var(--ink); outline: none; cursor: pointer; }
.pp-filter-select:focus { border-color: var(--teal); }
.pp-count-pill { font-size: 12.5px; font-weight: 600; color: var(--teal-d); background: var(--mint); padding: 5px 12px; border-radius: 99px; white-space: nowrap; }

/* ---------- table & sortable headers ---------- */
.pp-table-wrap { width: 100%; overflow-x: auto; }
.pp-table { width: 100%; border-collapse: collapse; text-align: left; }
.pp-table th { padding: 12px 16px; font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .03em;
  color: var(--muted); background: var(--th-bg); border-bottom: 1px solid var(--card-b); white-space: nowrap; }
.pp-table td { padding: 12px 16px; font-size: 13.5px; color: var(--text); border-bottom: 1px solid var(--card-b); vertical-align: middle; }
.pp-table tbody tr { transition: background .15s; }
.pp-table tbody tr:hover { background: var(--row-hover); }
.pp-table tbody tr:last-child td { border-bottom: none; }

.pp-th-sort { all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
  color: inherit; font: inherit; text-transform: inherit; letter-spacing: inherit; user-select: none; transition: color .15s; }
.pp-th-sort:hover { color: var(--teal-d); }
.pp-th-sort.is-active { color: var(--teal-d); }
.pp-sort-ico { opacity: 0.45; transition: opacity .15s, transform .15s; flex-shrink: 0; }
.pp-th-sort:hover .pp-sort-ico,
.pp-th-sort.is-active .pp-sort-ico { opacity: 1; color: var(--teal-d); }

.pp-badge-id { font-size: 12px; font-weight: 700; color: var(--teal-d); background: var(--mint); padding: 4px 8px; border-radius: 8px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.pp-dept-tag { display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12.5px; color: var(--ink); background: var(--pill-bg); padding: 4px 9px; border-radius: 8px; }
.pp-salary-range { font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; white-space: nowrap; }
.pp-desc { max-width: 260px; color: var(--muted); font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.pp-row-acts { display: flex; align-items: center; justify-content: flex-end; gap: 7px; }
.pp-act { all: unset; box-sizing: border-box; cursor: pointer; width: 32px; height: 32px; border-radius: 9px;
  display: grid; place-items: center; transition: background .18s, color .18s; }
.pp-act.edit { background: var(--mint); color: var(--teal-d); }
.pp-act.edit:hover { background: var(--teal); color: #fff; }
.pp-act.del { background: rgba(217, 86, 74, 0.12); color: #e05d50; }
.pp-act.del:hover { background: var(--bad); color: #fff; }

/* ---------- empty / loading ---------- */
.pp-state { padding: 56px 20px; text-align: center; color: var(--muted); }
.pp-state-ico { width: 54px; height: 54px; margin: 0 auto 12px; border-radius: 16px; background: var(--mint); color: var(--teal-d); display: grid; place-items: center; }
.pp-state h3 { margin: 0 0 4px; font-size: 16px; font-weight: 700; color: var(--ink); }
.pp-state p { margin: 0; font-size: 13.5px; }

/* ---------- Compact Modal ---------- */
.pp-backdrop { position: fixed; inset: 0; z-index: 1200; background: rgba(6, 22, 20, .62); backdrop-filter: blur(4px);
  display: grid; place-items: center; padding: 14px; overflow-y: auto; animation: pp-fade .18s ease-out; }
@keyframes pp-fade { from { opacity: 0; } to { opacity: 1; } }

.pp-modal { width: 100%; max-width: 460px; background: var(--card); border-radius: 18px; border: 1px solid var(--card-b);
  box-shadow: 0 24px 55px -14px rgba(0,0,0,.42); overflow: hidden; margin: auto; animation: pp-pop .22s cubic-bezier(.2,.8,.2,1); }
@keyframes pp-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } to { opacity: 1; transform: none; } }

.pp-modal-head { padding: 12px 18px; border-bottom: 1px solid var(--card-b); display: flex; align-items: center; justify-content: space-between;
  background: linear-gradient(180deg, var(--th-bg), var(--card)); }
.pp-modal-title-group { display: flex; align-items: center; gap: 10px; }
.pp-modal-ico { width: 32px; height: 32px; border-radius: 9px; background: var(--mint); color: var(--teal-d);
  border: 1px solid var(--mint-b); display: grid; place-items: center; flex-shrink: 0; }
.pp-modal-head h2 { margin: 0; font-size: 15px; font-weight: 700; color: var(--ink); line-height: 1.25; }
.pp-modal-head p { margin: 1px 0 0; font-size: 11.5px; color: var(--muted); }
.pp-close { all: unset; cursor: pointer; width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; color: var(--muted); transition: .15s; }
.pp-close:hover { background: var(--pill-bg); color: var(--ink); }

.pp-modal-body { padding: 14px 18px; max-height: 78vh; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
.pp-sec { background: var(--search-bg); border: 1px solid var(--card-b); border-radius: 12px; padding: 12px; }
.pp-sec-head { display: flex; align-items: center; gap: 6px; margin-bottom: 9px; padding-bottom: 6px;
  border-bottom: 1px dashed var(--line); font-size: 11px; font-weight: 700; color: var(--teal-d); text-transform: uppercase; letter-spacing: .03em; }

.pp-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 9px; }
.pp-field.full { grid-column: 1 / -1; }
.pp-field label { display: flex; align-items: center; gap: 4px; margin-bottom: 4px; font-size: 11.5px; font-weight: 600; color: var(--ink); }
.pp-field label span { color: var(--bad); }

.pp-input-wrap { position: relative; display: flex; align-items: center; }
.pp-input-prefix { position: absolute; left: 10px; font-size: 12.5px; font-weight: 700; color: var(--teal-d); pointer-events: none; }
.pp-input.has-prefix { padding-left: 22px; font-weight: 600; }

.pp-input, .pp-select, .pp-textarea { box-sizing: border-box; width: 100%; border-radius: 8px; font-size: 13px; font-family: inherit;
  background: var(--input-bg); border: 1.5px solid var(--line); color: var(--ink); outline: none; transition: border-color .2s, box-shadow .2s; }
.pp-input, .pp-select { height: 34px; padding: 0 10px; }
.pp-textarea { min-height: 60px; padding: 8px 10px; line-height: 1.4; resize: vertical; }
.pp-input:focus, .pp-select:focus, .pp-textarea:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.14); }

.pp-modal-foot { padding: 10px 18px 12px; border-top: 1px solid var(--card-b); background: var(--card);
  display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.pp-foot-note { font-size: 11px; color: var(--muted); }
.pp-foot-btns { display: flex; align-items: center; gap: 8px; }
.pp-modal-foot .pp-btn-cancel,
.pp-modal-foot .pp-btn-primary,
.pp-modal-foot .pp-btn-danger { height: 34px; font-size: 13px; border-radius: 8px; }

.pp-btn-cancel { all: unset; box-sizing: border-box; cursor: pointer; height: 42px; padding: 0 14px; border-radius: 12px;
  font-size: 14px; font-weight: 600; color: var(--muted); background: var(--pill-bg); transition: background .2s, color .2s; }
.pp-btn-cancel:hover { filter: brightness(.95); color: var(--ink); }
.pp-btn-danger { all: unset; box-sizing: border-box; cursor: pointer; height: 42px; padding: 0 16px; border-radius: 12px;
  display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #fff;
  background: var(--bad); box-shadow: 0 8px 18px -6px rgba(217,86,74,.45); }
.pp-btn-danger:hover { background: #c5463a; }

.pp-spin { animation: pp-spin .8s linear infinite; }
@keyframes pp-spin { to { transform: rotate(360deg); } }

@media (max-width: 640px) {
  .pp { padding: 16px; }
  .pp-search { max-width: none; }
}
@media (max-width: 480px) {
  .pp-grid-2 { grid-template-columns: 1fr; }
}
`;

const initialForm = {
  dept_id: "",
  title: "",
  min_salary: "",
  max_salary: "",
  description: "",
};

export default function PositionPage() {
  const { t } = useTranslation();
  const tr = t?.hr?.positions || {};

  const [positions, setPositions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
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
      const [posRes, deptRes] = await Promise.all([
        getPositions(),
        getDepartments().catch(() => ({ data: [] })),
      ]);
      const posList = Array.isArray(posRes?.data)
        ? posRes.data
        : Array.isArray(posRes)
          ? posRes
          : [];
      const deptList = Array.isArray(deptRes?.data)
        ? deptRes.data
        : Array.isArray(deptRes)
          ? deptRes
          : [];
      setPositions(posList);
      setDepartments(deptList);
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
      return <ArrowUpDown size={13} className="pp-sort-ico" />;
    }
    return sortConfig.dir === "asc" ? (
      <ArrowUp size={13} className="pp-sort-ico" />
    ) : (
      <ArrowDown size={13} className="pp-sort-ico" />
    );
  };

  const getDeptName = (pos) =>
    pos.department?.dept_name ||
    departments.find((d) => String(d.dept_id) === String(pos.dept_id))
      ?.dept_name ||
    "";

  const processedPositions = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = positions.filter((pos) => {
      const matchDept =
        !filterDept || String(pos.dept_id) === String(filterDept);
      const deptName = getDeptName(pos);
      const matchQuery =
        !q ||
        pos.title?.toLowerCase().includes(q) ||
        pos.description?.toLowerCase().includes(q) ||
        deptName.toLowerCase().includes(q);
      return matchDept && matchQuery;
    });

    if (!sortConfig.key) return filtered;

    const getVal = (item) => {
      switch (sortConfig.key) {
        case "id":
          return Number(item.position_id ?? item.id ?? 0);
        case "title":
          return (item.title || "").toLowerCase();
        case "dept":
          return getDeptName(item).toLowerCase();
        case "min_salary":
          return item.min_salary !== null && item.min_salary !== undefined && item.min_salary !== ""
            ? Number(item.min_salary)
            : -1;
        case "max_salary":
          return item.max_salary !== null && item.max_salary !== undefined && item.max_salary !== ""
            ? Number(item.max_salary)
            : -1;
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
  }, [positions, departments, search, filterDept, sortConfig]);

  const stats = useMemo(() => {
    const total = positions.length;
    const deptCount = new Set(positions.map((p) => p.dept_id).filter(Boolean))
      .size;
    const avgMin =
      total > 0
        ? positions.reduce((sum, p) => sum + Number(p.min_salary || 0), 0) /
          total
        : 0;
    const avgMax =
      total > 0
        ? positions.reduce((sum, p) => sum + Number(p.max_salary || 0), 0) /
          total
        : 0;
    return { total, deptCount, avgMin, avgMax };
  }, [positions]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (pos) => {
    setEditingItem(pos);
    setForm({
      dept_id: pos.dept_id ?? "",
      title: pos.title || "",
      min_salary: pos.min_salary ?? "",
      max_salary: pos.max_salary ?? "",
      description: pos.description || "",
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
    if (!form.title.trim()) {
      toastr.warning(tr.valTitle || "សូមបញ្ចូលឈ្មោះមុខតំណែង");
      return;
    }

    const minVal = form.min_salary !== "" ? Number(form.min_salary) : null;
    const maxVal = form.max_salary !== "" ? Number(form.max_salary) : null;

    if (minVal !== null && maxVal !== null && maxVal < minVal) {
      toastr.warning(
        tr.valSalaryRange || "ប្រាក់ខែអតិបរមា ត្រូវធំជាង ឬស្មើប្រាក់ខែអប្បបរមា",
      );
      return;
    }

    setSubmitting(true);
    const payload = {
      dept_id: form.dept_id !== "" ? Number(form.dept_id) : null,
      title: form.title.trim(),
      min_salary: minVal,
      max_salary: maxVal,
      description: form.description.trim() || null,
    };

    try {
      if (editingItem) {
        const id = editingItem.position_id ?? editingItem.id;
        await updatePosition(id, payload);
        toastr.success(
          tr.msgUpdateSuccess || "កែប្រែព័ត៌មានមុខតំណែងបានជោគជ័យ!",
        );
      } else {
        await createPosition(payload);
        toastr.success(tr.msgCreateSuccess || "បង្កើតមុខតំណែងថ្មីបានជោគជ័យ!");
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
      const id = deleteTarget.position_id ?? deleteTarget.id;
      await deletePosition(id);
      toastr.success(
        (tr.msgDeleteSuccess || 'បានលុបមុខតំណែង "{name}" រួចរាល់!').replace(
          "{name}",
          deleteTarget.title,
        ),
      );
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const formatMoney = (val) => {
    if (val === null || val === undefined || val === "") return "—";
    return `$${Number(val).toLocaleString("en-US", {
      minimumFractionDigits: 2,
    })}`;
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />

      <div className="pp">
        {/* Header */}
        <div className="pp-head">
          <div className="pp-title-wrap">
            <div className="pp-icon-box">
              <Briefcase size={22} />
            </div>
            <div>
              <h1>{tr.title || "គ្រប់គ្រងមុខតំណែង (Positions)"}</h1>
              <p>
                {tr.subtitle ||
                  "កំណត់មុខតំណែង ផ្នែកការងារ និងកម្រិតប្រាក់ខែអប្បបរមា-អតិបរមា"}
              </p>
            </div>
          </div>

          <div className="pp-actions">
            <button
              type="button"
              className="pp-btn-icon"
              onClick={fetchData}
              title={tr.refresh || "ផ្ទុកទិន្នន័យឡើងវិញ"}
              aria-label={tr.refresh || "Refresh"}
            >
              <RefreshCw size={18} className={loading ? "pp-spin" : ""} />
            </button>
            <button
              type="button"
              className="pp-btn-primary"
              onClick={openCreateModal}
            >
              <Plus size={18} strokeWidth={2.5} />
              {tr.addBtn || "បន្ថែមមុខតំណែង"}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="pp-stats">
          <div className="pp-stat">
            <div>
              <div className="pp-stat-label">
                {tr.statTotal || "មុខតំណែងសរុប"}
              </div>
              <div className="pp-stat-val">{stats.total}</div>
            </div>
            <div className="pp-stat-ico">
              <Briefcase size={20} />
            </div>
          </div>

          <div className="pp-stat">
            <div>
              <div className="pp-stat-label">
                {tr.statDepts || "ផ្នែកដែលមានតំណែង"}
              </div>
              <div className="pp-stat-val">{stats.deptCount}</div>
            </div>
            <div className="pp-stat-ico">
              <Layers size={20} />
            </div>
          </div>

          <div className="pp-stat">
            <div>
              <div className="pp-stat-label">
                {tr.statAvgMin || "មធ្យមប្រាក់ខែអប្បបរមា"}
              </div>
              <div className="pp-stat-val">{formatMoney(stats.avgMin)}</div>
            </div>
            <div className="pp-stat-ico">
              <DollarSign size={20} />
            </div>
          </div>

          <div className="pp-stat">
            <div>
              <div className="pp-stat-label">
                {tr.statAvgMax || "មធ្យមប្រាក់ខែអតិបរមា"}
              </div>
              <div className="pp-stat-val">{formatMoney(stats.avgMax)}</div>
            </div>
            <div className="pp-stat-ico">
              <DollarSign size={20} />
            </div>
          </div>
        </div>

        {/* Table Card */}
        <div className="pp-card">
          <div className="pp-toolbar">
            <div className="pp-filters">
              <div className="pp-search">
                <Search size={16} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    tr.searchPlaceholder ||
                    "ស្វែងរកមុខតំណែង ផ្នែក ឬការពិពណ៌នា..."
                  }
                />
              </div>

              <select
                className="pp-filter-select"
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
            </div>

            <span className="pp-count-pill">
              {(tr.showingCount || "បង្ហាញ {count} មុខតំណែង").replace(
                "{count}",
                processedPositions.length,
              )}
            </span>
          </div>

          {loading ? (
            <div className="pp-state">
              <div className="pp-state-ico">
                <Loader2 size={24} className="pp-spin" />
              </div>
              <h3>{tr.loadingTitle || "កំពុងទាញទិន្នន័យមុខតំណែង..."}</h3>
              <p>{tr.loadingSub || "សូមរង់ចាំបន្តិច"}</p>
            </div>
          ) : processedPositions.length === 0 ? (
            <div className="pp-state">
              <div className="pp-state-ico">
                <Briefcase size={24} />
              </div>
              <h3>{tr.emptyTitle || "មិនមានទិន្នន័យមុខតំណែងទេ"}</h3>
              <p>
                {search || filterDept
                  ? tr.emptySearch || "រកមិនឃើញមុខតំណែងដែលត្រូវនឹងការស្វែងរកទេ"
                  : tr.emptyDefault ||
                    "ចុចប៊ូតុង «បន្ថែមមុខតំណែង» ខាងលើដើម្បីចាប់ផ្តើម"}
              </p>
            </div>
          ) : (
            <div className="pp-table-wrap">
              <table className="pp-table">
                <thead>
                  <tr>
                    <th>
                      <button
                        type="button"
                        className={`pp-th-sort ${sortConfig.key === "id" ? "is-active" : ""}`}
                        onClick={() => handleSort("id")}
                      >
                        <span>{tr.colId || "លេខសម្គាល់"}</span>
                        {renderSortIcon("id")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`pp-th-sort ${sortConfig.key === "title" ? "is-active" : ""}`}
                        onClick={() => handleSort("title")}
                      >
                        <span>{tr.colTitle || "មុខតំណែង"}</span>
                        {renderSortIcon("title")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`pp-th-sort ${sortConfig.key === "dept" ? "is-active" : ""}`}
                        onClick={() => handleSort("dept")}
                      >
                        <span>{tr.colDept || "ផ្នែកការងារ"}</span>
                        {renderSortIcon("dept")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`pp-th-sort ${sortConfig.key === "min_salary" ? "is-active" : ""}`}
                        onClick={() => handleSort("min_salary")}
                      >
                        <span>{tr.colMinSalary || "ប្រាក់ខែអប្បបរមា"}</span>
                        {renderSortIcon("min_salary")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`pp-th-sort ${sortConfig.key === "max_salary" ? "is-active" : ""}`}
                        onClick={() => handleSort("max_salary")}
                      >
                        <span>{tr.colMaxSalary || "ប្រាក់ខែអតិបរមា"}</span>
                        {renderSortIcon("max_salary")}
                      </button>
                    </th>
                    <th>
                      <button
                        type="button"
                        className={`pp-th-sort ${sortConfig.key === "description" ? "is-active" : ""}`}
                        onClick={() => handleSort("description")}
                      >
                        <span>{tr.colDesc || "ការពិពណ៌នា"}</span>
                        {renderSortIcon("description")}
                      </button>
                    </th>
                    <th style={{ textAlign: "right" }}>
                      {tr.colActions || "សកម្មភាព"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {processedPositions.map((pos, idx) => {
                    const id = pos.position_id ?? pos.id ?? idx + 1;
                    const deptName = getDeptName(pos);

                    return (
                      <tr key={id}>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <span className="pp-badge-id">#{id}</span>
                        </td>
                        <td
                          style={{
                            whiteSpace: "nowrap",
                            fontWeight: 600,
                            color: "var(--ink)",
                          }}
                        >
                          {pos.title}
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {deptName ? (
                            <span className="pp-dept-tag">
                              <Building2 size={12} /> {deptName}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          <span className="pp-salary-range">
                            {formatMoney(pos.min_salary)}
                          </span>
                        </td>
                        <td>
                          <span className="pp-salary-range">
                            {formatMoney(pos.max_salary)}
                          </span>
                        </td>
                        <td>
                          <div
                            className="pp-desc"
                            title={pos.description || ""}
                          >
                            {pos.description || "—"}
                          </div>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <div className="pp-row-acts">
                            <button
                              type="button"
                              className="pp-act edit"
                              onClick={() => openEditModal(pos)}
                              title={tr.editTitle || "កែប្រែ"}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="pp-act del"
                              onClick={() => setDeleteTarget(pos)}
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
          <div className="pp-backdrop" onClick={closeModal}>
            <div className="pp-modal" onClick={(e) => e.stopPropagation()}>
              <div className="pp-modal-head">
                <div className="pp-modal-title-group">
                  <div className="pp-modal-ico">
                    <Briefcase size={16} />
                  </div>
                  <div>
                    <h2>
                      {editingItem
                        ? tr.modalEditTitle || "កែប្រែមុខតំណែង"
                        : tr.modalCreateTitle || "បន្ថែមមុខតំណែងថ្មី"}
                    </h2>
                    <p>
                      {editingItem
                        ? editingItem.title
                        : tr.modalCreateSubtitle ||
                          "បំពេញព័ត៌មានមុខតំណែង និងកម្រិតប្រាក់ខែ"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="pp-close"
                  onClick={closeModal}
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="pp-modal-body">
                  <div className="pp-sec">
                    <div className="pp-sec-head">
                      <FileText size={13} />
                      <span>
                        {tr.sectionDetails || "ព័ត៌មានមុខតំណែង (Position Details)"}
                      </span>
                    </div>

                    <div className="pp-grid-2">
                      <div className="pp-field">
                        <label htmlFor="pos_title">
                          {tr.labelTitle || "ឈ្មោះមុខតំណែង"} <span>*</span>
                        </label>
                        <input
                          id="pos_title"
                          type="text"
                          className="pp-input"
                          placeholder={
                            tr.placeholderTitle || "ឧ. Senior Developer, Accountant"
                          }
                          value={form.title}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, title: e.target.value }))
                          }
                          autoFocus
                          required
                        />
                      </div>

                      <div className="pp-field">
                        <label htmlFor="pos_dept">
                          {tr.labelDept || "ផ្នែកការងារ (Department)"}
                        </label>
                        <select
                          id="pos_dept"
                          className="pp-select"
                          value={form.dept_id}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, dept_id: e.target.value }))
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

                      <div className="pp-field">
                        <label htmlFor="min_salary">
                          {tr.labelMinSalary || "ប្រាក់ខែអប្បបរមា"}
                        </label>
                        <div className="pp-input-wrap">
                          <span className="pp-input-prefix">$</span>
                          <input
                            id="min_salary"
                            type="number"
                            step="0.01"
                            min="0"
                            className="pp-input has-prefix"
                            placeholder="0.00"
                            value={form.min_salary}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                min_salary: e.target.value,
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div className="pp-field">
                        <label htmlFor="max_salary">
                          {tr.labelMaxSalary || "ប្រាក់ខែអតិបរមា"}
                        </label>
                        <div className="pp-input-wrap">
                          <span className="pp-input-prefix">$</span>
                          <input
                            id="max_salary"
                            type="number"
                            step="0.01"
                            min="0"
                            className="pp-input has-prefix"
                            placeholder="0.00"
                            value={form.max_salary}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                max_salary: e.target.value,
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div className="pp-field full">
                        <label htmlFor="pos_desc">
                          {tr.labelDesc || "ការពិពណ៌នា / ភារកិច្ច"}
                        </label>
                        <textarea
                          id="pos_desc"
                          className="pp-textarea"
                          placeholder={
                            tr.placeholderDesc ||
                            "សង្ខេបតួនាទី និងទំនួលខុសត្រូវរបស់មុខតំណែង..."
                          }
                          value={form.description}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              description: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pp-modal-foot">
                  <span className="pp-foot-note">
                    {tr.requiredNotePrefix || "សញ្ញា"}{" "}
                    <strong style={{ color: "var(--bad)" }}>*</strong>{" "}
                    {tr.requiredNoteSuffix || "តម្រូវឱ្យបំពេញជាចាំបាច់"}
                  </span>
                  <div className="pp-foot-btns">
                    <button
                      type="button"
                      className="pp-btn-cancel"
                      onClick={closeModal}
                      disabled={submitting}
                    >
                      {tr.cancelBtn || "បោះបង់"}
                    </button>
                    <button
                      type="submit"
                      className="pp-btn-primary"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={14} className="pp-spin" />
                          {tr.savingBtn || "កំពុងរក្សាទុក..."}
                        </>
                      ) : (
                        <>
                          <Check size={14} strokeWidth={2.5} />
                          {editingItem
                            ? tr.updateBtn || "រក្សាទុកការកែប្រែ"
                            : tr.createBtn || "បង្កើតមុខតំណែង"}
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
            className="pp-backdrop"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <div
              className="pp-modal"
              style={{ maxWidth: 400 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="pp-modal-head">
                <h2>{tr.deleteModalTitle || "បញ្ជាក់ការលុបមុខតំណែង"}</h2>
                <button
                  type="button"
                  className="pp-close"
                  onClick={() => !deleting && setDeleteTarget(null)}
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="pp-modal-body">
                <p style={{ margin: 0, fontSize: 13.5, color: "var(--text)" }}>
                  {tr.deleteConfirmText || "តើអ្នកពិតជាចង់លុបមុខតំណែង"}{" "}
                  <strong style={{ color: "var(--ink)" }}>
                    "{deleteTarget.title}"
                  </strong>{" "}
                  ?
                </p>
              </div>
              <div className="pp-modal-foot">
                <button
                  type="button"
                  className="pp-btn-cancel"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                >
                  {tr.cancelBtn || "បោះបង់"}
                </button>
                <button
                  type="button"
                  className="pp-btn-danger"
                  onClick={confirmDelete}
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <Loader2 size={14} className="pp-spin" />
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