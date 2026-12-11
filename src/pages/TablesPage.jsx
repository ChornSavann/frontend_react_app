// src/pages/TablesPage.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Utensils,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  Users,
  MapPin,
  ClipboardList,
  Lock,
  Sparkles,
  CalendarClock,
} from 'lucide-react';
import Layout from '../components/Layout';
import ToastrContainer, { toastr, sweetConfirm } from '../components/Toastr';
import {
  listTables,
  createTable,
  updateTable,
  deleteTable,
} from '../services/tableService';
import { useTranslation } from '../utils/translations';

const TABLES_STORAGE_KEY = 'pos_web_tables_v1';

const DEFAULT_TABLES = [
  { id: 1, name: 'Table 01', zone: 'Main', capacity: 4, status: 'available', is_active: true },
  { id: 2, name: 'Table 02', zone: 'Main', capacity: 4, status: 'available', is_active: true },
  { id: 3, name: 'Table 03', zone: 'Main', capacity: 6, status: 'occupied', is_active: true },
  { id: 4, name: 'Table 04', zone: 'Main', capacity: 4, status: 'available', is_active: true },
  { id: 5, name: 'VIP 01', zone: 'VIP', capacity: 8, status: 'reserved', is_active: true },
  { id: 6, name: 'VIP 02', zone: 'VIP', capacity: 10, status: 'available', is_active: true },
];

const extractList = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  return [];
};

const loadLocalTables = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(TABLES_STORAGE_KEY) || 'null');
    if (Array.isArray(raw) && raw.length > 0) return raw;
    return DEFAULT_TABLES;
  } catch {
    return DEFAULT_TABLES;
  }
};

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.tbp {
  --bg-page: transparent;
  --surface: #ffffff;
  --surface-2: #f4faf8;
  --surface-3: #eaf4f0;
  --ink: #0f3733;
  --text: #23524c;
  --muted: #5f7f79;
  --line: #e0ece8;
  --line-hover: #c3d8d3;
  --teal: #1f8a7d;
  --teal-d: #15695f;
  --mint: #e4f3ed;
  --shadow: 0 12px 26px -22px rgba(14,90,81,.45);
  --shadow-hover: 0 16px 30px -18px rgba(15,55,51,.28);
  padding: 16px 20px 32px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: var(--ink);
  background: var(--bg-page);
  text-align: left;
  font-size: 13px;
  line-height: 1.5;
  min-height: calc(100vh - 72px);
}

html.dark .tbp, body.dark .tbp, [data-theme="dark"] .tbp, .dark .tbp {
  --bg-page: #0b1514;
  --surface: #11211f;
  --surface-2: #162a27;
  --surface-3: #1c3430;
  --ink: #ecfdf5;
  --text: #c4e3db;
  --muted: #8ca8a3;
  --line: #1f3834;
  --line-hover: #2b4d47;
  --teal: #2dd4bf;
  --teal-d: #5eead4;
  --mint: rgba(45, 212, 191, 0.14);
  --shadow: 0 14px 28px -22px rgba(0,0,0,.75);
  --shadow-hover: 0 18px 32px -18px rgba(0,0,0,.85);
  color-scheme: dark;
}

.tbp *, .tbp *::before, .tbp *::after { box-sizing: border-box; }
.tbp h2, .tbp h3, .tbp h4, .tbp p { margin: 0; font-family: inherit; }
.tbp button:focus-visible, .tbp input:focus-visible, .tbp select:focus-visible {
  outline: 2px solid var(--teal);
  outline-offset: 2px;
}

/* Header */
.tbp-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
  padding: 12px 16px;
  border-radius: 16px;
  background: linear-gradient(135deg, var(--surface) 0%, var(--surface-2) 100%);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
}
.tbp-head-l { display: flex; align-items: center; gap: 12px; }
.tbp-head-ico {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  display: grid;
  place-items: center;
  color: #fff;
  flex-shrink: 0;
  background: linear-gradient(145deg, #259c8e, #14685e);
  box-shadow: 0 8px 16px -8px rgba(20, 104, 94, 0.65);
}
.tbp-top h2 {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.2px;
  color: var(--ink) !important;
}
.tbp-top p {
  margin-top: 2px;
  color: var(--muted) !important;
  font-size: 12px;
}

.tbp-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.tbp-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 36px;
  padding: 0 13px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text);
  background: var(--surface);
  border: 1.2px solid var(--line-hover);
  transition: all 0.15s;
}
.tbp-btn.sm {
  height: 30px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: 11.5px;
  gap: 5px;
}
.tbp-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  background: var(--mint);
  border-color: var(--teal);
  color: var(--teal-d);
}
.tbp-btn.primary {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(135deg, #259c8e, #14685e);
  box-shadow: 0 6px 16px -6px rgba(20, 104, 94, 0.55);
}
.tbp-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #28a899, #177368);
}
.tbp-btn:disabled { opacity: 0.48; cursor: not-allowed; }
.tbp-spin { animation: tbp-rot 0.8s linear infinite; }

/* Stats */
.tbp-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 11px;
  margin-bottom: 14px;
}
.tbp-stat {
  padding: 12px 14px;
  border-radius: 15px;
  background: var(--surface);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.tbp-stat small {
  display: block;
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
}
.tbp-stat strong {
  display: block;
  margin-top: 2px;
  font-size: 19px;
  font-weight: 800;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}
.tbp-stat-ico {
  width: 36px;
  height: 36px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  background: var(--mint);
  color: var(--teal-d);
  flex-shrink: 0;
}
.tbp-stat.avail strong { color: #16a34a; }
.tbp-stat.avail .tbp-stat-ico { background: rgba(22, 163, 74, 0.14); color: #16a34a; }
.tbp-stat.occ strong { color: #e11d48; }
.tbp-stat.occ .tbp-stat-ico { background: rgba(225, 29, 72, 0.14); color: #e11d48; }
.tbp-stat.res strong { color: #d97706; }
.tbp-stat.res .tbp-stat-ico { background: rgba(217, 119, 6, 0.15); color: #d97706; }

html.dark .tbp-stat.avail strong, .dark .tbp-stat.avail strong,
html.dark .tbp-stat.avail .tbp-stat-ico, .dark .tbp-stat.avail .tbp-stat-ico { color: #4ade80; }
html.dark .tbp-stat.occ strong, .dark .tbp-stat.occ strong,
html.dark .tbp-stat.occ .tbp-stat-ico, .dark .tbp-stat.occ .tbp-stat-ico { color: #fb7185; }
html.dark .tbp-stat.res strong, .dark .tbp-stat.res strong,
html.dark .tbp-stat.res .tbp-stat-ico, .dark .tbp-stat.res .tbp-stat-ico { color: #fbbf24; }

/* Main Card & Toolbar */
.tbp-card {
  padding: 15px 17px;
  border-radius: 16px;
  background: var(--surface);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
}
.tbp-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
}
.tbp-search {
  position: relative;
  flex: 1;
  min-width: 200px;
  max-width: 310px;
  display: flex;
  align-items: center;
}
.tbp-search > svg {
  position: absolute;
  left: 11px;
  color: var(--muted);
  pointer-events: none;
}
.tbp-search input {
  width: 100%;
  height: 35px;
  padding: 0 12px 0 34px;
  border-radius: 10px;
  border: 1.2px solid var(--line-hover);
  background: var(--surface-2);
  color: var(--ink);
  font-family: inherit;
  font-size: 12.5px;
}
.tbp-search input:focus {
  outline: none;
  background: var(--surface);
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(31, 138, 125, 0.14);
}

.tbp-filters {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.tbp-ftab {
  all: unset;
  cursor: pointer;
  height: 31px;
  padding: 0 11px;
  border-radius: 9px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--muted);
  background: var(--surface-2);
  border: 1.2px solid var(--line);
  transition: all 0.14s;
}
.tbp-ftab:hover { color: var(--ink); border-color: var(--line-hover); }
.tbp-ftab.on {
  background: linear-gradient(135deg, #259c8e, #14685e);
  color: #fff;
  border-color: transparent;
}

/* Table Grid Cards */
.tbp-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(215px, 1fr));
  gap: 11px;
}
.tbp-item {
  padding: 13px 14px;
  border-radius: 14px;
  background: var(--surface-2);
  border: 1.4px solid var(--line);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  transition: all 0.15s ease;
}
.tbp-item:hover {
  border-color: var(--teal);
  background: var(--surface);
  transform: translateY(-2px);
  box-shadow: var(--shadow-hover);
}
.tbp-item.st-occupied {
  border-color: rgba(225, 29, 72, 0.35);
}
.tbp-item.st-reserved {
  border-color: rgba(217, 119, 6, 0.38);
}

.tbp-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.tbp-item-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}
.tbp-tbl-badge {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: var(--mint);
  color: var(--teal-d);
  flex-shrink: 0;
}
.tbp-item.st-occupied .tbp-tbl-badge {
  background: rgba(225, 29, 72, 0.13);
  color: #e11d48;
}
.tbp-item.st-reserved .tbp-tbl-badge {
  background: rgba(217, 119, 6, 0.15);
  color: #d97706;
}
.tbp-item-title {
  font-size: 14px;
  font-weight: 800;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tbp-status {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  flex-shrink: 0;
}
.tbp-status.available {
  background: rgba(22, 163, 74, 0.14);
  color: #16a34a;
}
.tbp-status.occupied {
  background: rgba(225, 29, 72, 0.14);
  color: #e11d48;
}
.tbp-status.reserved {
  background: rgba(217, 119, 6, 0.15);
  color: #d97706;
}
.tbp-status.inactive {
  background: var(--surface-3);
  color: var(--muted);
}
html.dark .tbp-status.available, .dark .tbp-status.available { color: #4ade80; }
html.dark .tbp-status.occupied, .dark .tbp-status.occupied { color: #fb7185; }
html.dark .tbp-status.reserved, .dark .tbp-status.reserved { color: #fbbf24; }

.tbp-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
  color: var(--muted);
  font-weight: 600;
  padding: 6px 9px;
  border-radius: 9px;
  background: var(--surface);
  border: 1px solid var(--line);
}
.tbp-meta span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.tbp-item-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding-top: 8px;
  border-top: 1px solid var(--line);
}
.tbp-ico-btn {
  all: unset;
  cursor: pointer;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  color: var(--muted);
  background: var(--surface);
  border: 1.2px solid var(--line);
  transition: all 0.13s;
}
.tbp-ico-btn:hover { color: var(--ink); border-color: var(--line-hover); background: var(--surface-3); }
.tbp-ico-btn.del:hover {
  color: #e11d48;
  border-color: rgba(225, 29, 72, 0.35);
  background: rgba(225, 29, 72, 0.08);
}

/* Modal */
.tbp-backdrop {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(15, 55, 51, 0.5);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 16px;
}
.tbp-modal {
  width: 100%;
  max-width: 420px;
  padding: 18px 20px;
  border-radius: 18px;
  background: var(--surface);
  border: 1px solid var(--line);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
}
.tbp-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--line);
}
.tbp-modal-head h3 {
  font-size: 14.5px;
  font-weight: 800;
  color: var(--ink);
}
.tbp-fg {
  margin-bottom: 11px;
}
.tbp-fg label {
  display: block;
  font-size: 11.5px;
  font-weight: 700;
  margin-bottom: 4px;
  color: var(--text);
}
.tbp-in, .tbp-sel {
  width: 100%;
  height: 36px;
  padding: 0 11px;
  border-radius: 10px;
  border: 1.2px solid var(--line-hover);
  background: var(--surface-2);
  color: var(--ink);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
}
.tbp-in:focus, .tbp-sel:focus {
  outline: none;
  background: var(--surface);
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(31, 138, 125, 0.14);
}
.tbp-row2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}
.tbp-chk-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 14px;
  cursor: pointer;
}

.tbp-empty {
  grid-column: 1 / -1;
  padding: 36px 16px;
  text-align: center;
  color: var(--muted);
  border: 1.2px dashed var(--line-hover);
  border-radius: 14px;
  background: var(--surface-2);
}

@keyframes tbp-rot { to { transform: rotate(360deg); } }
@media (max-width: 900px) {
  .tbp-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .tbp { padding: 12px 10px 24px; }
  .tbp-stats { grid-template-columns: 1fr; }
  .tbp-row2 { grid-template-columns: 1fr; }
}
`;

const emptyForm = {
  name: '',
  zone: 'Main',
  capacity: 4,
  status: 'available',
  is_active: true,
};

export default function TablesPage() {
  const { lang } = useTranslation();
  const isKm = lang === 'km' || lang === 'kh';
  const navigate = useNavigate();

  const [tables, setTables] = useState(() => loadLocalTables());
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const persistLocal = (list) => {
    try {
      localStorage.setItem(TABLES_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // ignore storage quota errors
    }
  };

  const fetchTables = async () => {
    try {
      setLoading(true);
      const res = await listTables();
      const list = extractList(res);
      if (list.length > 0) {
        setTables(list);
        persistLocal(list);
      }
    } catch (err) {
      console.warn('Could not load tables from API, using saved list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(() => {
    const total = tables.length;
    const available = tables.filter((t) => t.status === 'available').length;
    const occupied = tables.filter((t) => t.status === 'occupied').length;
    const reserved = tables.filter((t) => t.status === 'reserved').length;
    return { total, available, occupied, reserved };
  }, [tables]);

  const filteredTables = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tables.filter((t) => {
      const matchStatus = statusFilter === 'all' || t.status === statusFilter;
      const matchSearch =
        !q ||
        String(t.name || '').toLowerCase().includes(q) ||
        String(t.zone || '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [tables, search, statusFilter]);

  const openCreateModal = () => {
    setEditingTable(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (tb) => {
    setEditingTable(tb);
    setForm({
      name: tb.name || '',
      zone: tb.zone || 'Main',
      capacity: tb.capacity ?? 4,
      status: tb.status || 'available',
      is_active: tb.is_active !== false,
    });
    setModalOpen(true);
  };

  const handleSaveTable = async (e) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    if (!cleanName) return;

    const payload = {
      name: cleanName,
      zone: (form.zone || 'Main').trim(),
      capacity: Math.max(1, Number(form.capacity) || 4),
      status: form.status || 'available',
      is_active: Boolean(form.is_active),
    };

    setSaving(true);
    try {
      if (editingTable) {
        let updatedRow = { ...editingTable, ...payload };
        try {
          const res = await updateTable(editingTable.id, payload);
          updatedRow = res?.data || res || updatedRow;
        } catch (apiErr) {
          console.warn('Update table API fallback:', apiErr);
        }
        const next = tables.map((t) =>
          String(t.id) === String(editingTable.id) ? updatedRow : t
        );
        setTables(next);
        persistLocal(next);
        toastr.success(
          isKm ? 'បានកែប្រែតុ' : 'Table Updated',
          isKm ? `តុ "${cleanName}" ត្រូវបានកែប្រែ` : `Table "${cleanName}" updated`
        );
      } else {
        let createdRow = { id: Date.now(), ...payload };
        try {
          const res = await createTable(payload);
          createdRow = res?.data || res || createdRow;
        } catch (apiErr) {
          console.warn('Create table API fallback:', apiErr);
        }
        const next = [...tables, createdRow];
        setTables(next);
        persistLocal(next);
        toastr.success(
          isKm ? 'បានបង្កើតតុថ្មី' : 'Table Created',
          isKm ? `តុ "${cleanName}" ត្រូវបានបង្កើត` : `Table "${cleanName}" created`
        );
      }
      setModalOpen(false);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        (isKm ? 'មិនអាចរក្សាទុកតុបានទេ' : 'Failed to save table');
      toastr.error(isKm ? 'បរាជ័យ' : 'Error', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTable = async (tb) => {
    const ok = await sweetConfirm({
      title: isKm ? 'លុបតុនេះ?' : 'Delete this table?',
      text: isKm
        ? `តុ "${tb.name}" នឹងត្រូវលុបចេញពីបញ្ជី`
        : `Table "${tb.name}" will be removed`,
      confirmText: isKm ? 'លុប' : 'Delete',
      cancelText: isKm ? 'បោះបង់' : 'Cancel',
      type: 'danger',
    });
    if (!ok) return;

    try {
      await deleteTable(tb.id);
    } catch (apiErr) {
      console.warn('Delete table API fallback:', apiErr);
    }
    const next = tables.filter((t) => String(t.id) !== String(tb.id));
    setTables(next);
    persistLocal(next);
    toastr.info(
      isKm ? 'បានលុបតុ' : 'Table Deleted',
      isKm ? `តុ "${tb.name}" ត្រូវបានលុប` : `Table "${tb.name}" removed`
    );
  };

  const handleUseInOrderForm = (tb) => {
    navigate('/order-form', { state: { selectedTable: tb.name } });
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="tbp">
        <div className="tbp-top">
          <div className="tbp-head-l">
            <div className="tbp-head-ico">
              <Utensils size={20} />
            </div>
            <div>
              <h2>{isKm ? 'គ្រប់គ្រងតុ (Management Table)' : 'Management Table'}</h2>
              <p>
                {isKm
                  ? 'បង្កើត កែប្រែ និងតាមដានស្ថានភាពតុសម្រាប់ Order និង POS'
                  : 'Create, manage, and track table availability for orders and POS'}
              </p>
            </div>
          </div>

          <div className="tbp-actions">
            <button
              type="button"
              className="tbp-btn"
              onClick={fetchTables}
              disabled={loading}
            >
              <RefreshCw size={14} className={loading ? 'tbp-spin' : ''} />
              {isKm ? 'ផ្ទុកឡើងវិញ' : 'Reload'}
            </button>
            <button
              type="button"
              className="tbp-btn primary"
              onClick={openCreateModal}
            >
              <Plus size={14} />
              {isKm ? 'បង្កើតតុថ្មី' : 'Add Table'}
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="tbp-stats">
          <div className="tbp-stat">
            <div>
              <small>{isKm ? 'តុសរុប' : 'Total Tables'}</small>
              <strong>{stats.total}</strong>
            </div>
            <span className="tbp-stat-ico">
              <Utensils size={17} />
            </span>
          </div>
          <div className="tbp-stat avail">
            <div>
              <small>{isKm ? 'តុទំនេរ (Available)' : 'Available'}</small>
              <strong>{stats.available}</strong>
            </div>
            <span className="tbp-stat-ico">
              <Sparkles size={17} />
            </span>
          </div>
          <div className="tbp-stat occ">
            <div>
              <small>{isKm ? 'កំពុងប្រើ (Occupied)' : 'Occupied'}</small>
              <strong>{stats.occupied}</strong>
            </div>
            <span className="tbp-stat-ico">
              <Lock size={17} />
            </span>
          </div>
          <div className="tbp-stat res">
            <div>
              <small>{isKm ? 'បានកក់ (Reserved)' : 'Reserved'}</small>
              <strong>{stats.reserved}</strong>
            </div>
            <span className="tbp-stat-ico">
              <CalendarClock size={17} />
            </span>
          </div>
        </div>

        {/* Main Card */}
        <section className="tbp-card">
          <div className="tbp-toolbar">
            <div className="tbp-search">
              <Search size={14} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isKm ? 'ស្វែងរកឈ្មោះតុ ឬ Zone...' : 'Search table name or zone...'
                }
              />
            </div>

            <div className="tbp-filters" role="tablist">
              {[
                { key: 'all', label: isKm ? 'ទាំងអស់' : 'All' },
                { key: 'available', label: isKm ? 'ទំនេរ' : 'Available' },
                { key: 'occupied', label: isKm ? 'កំពុងប្រើ' : 'Occupied' },
                { key: 'reserved', label: isKm ? 'បានកក់' : 'Reserved' },
              ].map((f) => (
                <button
                  type="button"
                  key={f.key}
                  className={`tbp-ftab${statusFilter === f.key ? ' on' : ''}`}
                  onClick={() => setStatusFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="tbp-grid">
            {filteredTables.length === 0 ? (
              <div className="tbp-empty">
                {loading
                  ? isKm ? 'កំពុងទាញយកបញ្ជីតុ...' : 'Loading tables...'
                  : isKm ? 'មិនមានតុត្រូវនឹងលក្ខខណ្ឌស្វែងរកទេ' : 'No tables found'}
              </div>
            ) : (
              filteredTables.map((tb) => {
                const st = tb.status || 'available';
                const isLocked = st === 'occupied' || st === 'reserved';
                return (
                  <div className={`tbp-item st-${st}`} key={tb.id ?? tb.name}>
                    <div>
                      <div className="tbp-item-top">
                        <div className="tbp-item-brand">
                          <span className="tbp-tbl-badge">
                            {isLocked ? <Lock size={15} /> : <Utensils size={15} />}
                          </span>
                          <span className="tbp-item-title" title={tb.name}>
                            {tb.name}
                          </span>
                        </div>
                        <span className={`tbp-status ${st}`}>{st}</span>
                      </div>

                      <div className="tbp-meta" style={{ marginTop: '10px' }}>
                        <span>
                          <MapPin size={12} /> {tb.zone || 'Main'}
                        </span>
                        <span>
                          <Users size={12} /> {tb.capacity ?? 4}{' '}
                          {isKm ? 'កៅអី' : 'seats'}
                        </span>
                      </div>
                    </div>

                    <div className="tbp-item-foot">
                      <button
                        type="button"
                        className="tbp-btn sm primary"
                        disabled={isLocked}
                        onClick={() => handleUseInOrderForm(tb)}
                        title={
                          isLocked
                            ? isKm ? 'តុកំពុងជាប់រវល់' : 'Table is busy'
                            : isKm ? 'កត់ Order សម្រាប់តុនេះ' : 'Order for this table'
                        }
                      >
                        <ClipboardList size={12} />{' '}
                        {isKm ? 'កត់ Order' : 'Order'}
                      </button>

                      <div style={{ display: 'flex', gap: '5px' }}>
                        <button
                          type="button"
                          className="tbp-ico-btn"
                          onClick={() => openEditModal(tb)}
                          title={isKm ? 'កែប្រែ' : 'Edit'}
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          type="button"
                          className="tbp-ico-btn del"
                          onClick={() => handleDeleteTable(tb)}
                          title={isKm ? 'លុប' : 'Delete'}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Create / Edit Modal */}
        {modalOpen && (
          <div className="tbp-backdrop" onClick={() => setModalOpen(false)}>
            <div className="tbp-modal" onClick={(e) => e.stopPropagation()}>
              <div className="tbp-modal-head">
                <h3>
                  {editingTable
                    ? isKm ? 'កែប្រែព័ត៌មានតុ' : 'Edit Table'
                    : isKm ? 'បង្កើតតុថ្មី' : 'Create New Table'}
                </h3>
                <button
                  type="button"
                  className="tbp-ico-btn"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close"
                >
                  <X size={14} />
                </button>
              </div>

              <form onSubmit={handleSaveTable}>
                <div className="tbp-fg">
                  <label>{isKm ? 'ឈ្មោះតុ' : 'Table Name'}</label>
                  <input
                    type="text"
                    className="tbp-in"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={isKm ? 'ឧ. Table 09, VIP 03...' : 'e.g. Table 09, VIP 03...'}
                  />
                </div>

                <div className="tbp-row2">
                  <div className="tbp-fg">
                    <label>{isKm ? 'Zone / ផ្នែក' : 'Zone'}</label>
                    <input
                      type="text"
                      className="tbp-in"
                      value={form.zone}
                      onChange={(e) => setForm({ ...form, zone: e.target.value })}
                      placeholder="Main / VIP / Outdoor"
                    />
                  </div>

                  <div className="tbp-fg">
                    <label>{isKm ? 'ចំនួនកៅអី' : 'Capacity'}</label>
                    <input
                      type="number"
                      min="1"
                      max="200"
                      className="tbp-in"
                      value={form.capacity}
                      onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                    />
                  </div>
                </div>

                <div className="tbp-fg">
                  <label>{isKm ? 'ស្ថានភាពតុ' : 'Status'}</label>
                  <select
                    className="tbp-sel"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="available">{isKm ? 'ទំនេរ (Available)' : 'Available'}</option>
                    <option value="occupied">{isKm ? 'កំពុងប្រើ (Occupied)' : 'Occupied'}</option>
                    <option value="reserved">{isKm ? 'បានកក់ (Reserved)' : 'Reserved'}</option>
                    <option value="inactive">{isKm ? 'ផ្អាក (Inactive)' : 'Inactive'}</option>
                  </select>
                </div>

                <label className="tbp-chk-row">
                  <input
                    type="checkbox"
                    checked={Boolean(form.is_active)}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  />
                  <span>{isKm ? 'បើកដំណើរការតុនេះ (Active)' : 'Active Table'}</span>
                </label>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button
                    type="button"
                    className="tbp-btn sm"
                    onClick={() => setModalOpen(false)}
                  >
                    {isKm ? 'បោះបង់' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="tbp-btn sm primary"
                    disabled={saving}
                  >
                    <CheckCircle2 size={13} />
                    {saving
                      ? isKm ? 'កំពុងរក្សាទុក...' : 'Saving...'
                      : isKm ? 'រក្សាទុក' : 'Save Table'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}