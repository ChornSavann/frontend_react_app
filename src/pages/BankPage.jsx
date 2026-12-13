import React, { useState, useEffect, useMemo } from "react";
import {
  Landmark,
  Plus,
  Search,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  RefreshCw,
  X,
  Building2,
  CreditCard,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import Layout from "../components/Layout";
import ToastrContainer, { toastr } from "../components/Toastr";
import {
  getBankAccounts,
  createBankAccount,
  updateBankAccount,
  deleteBankAccount,
} from "../services/bankService";
import { useTranslation } from "../utils/translations";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700;800&display=swap');

.bnk {
  --bg-page: #f2f7f5;
  --surface: #ffffff;
  --surface-2: #f7fbfa;
  --surface-3: #eef6f3;
  --ink: #0f3733;
  --text: #26514b;
  --muted: #5b7873;
  --teal: #1f8a7d;
  --teal-d: #176f65;
  --mint: #e4f3ee;
  --line: #dcebe6;
  --line-strong: #c8ded7;
  --input-bg: #ffffff;
  --input-border: #cfe0db;
  --danger: #de4b3f;
  --danger-soft: #fde8e6;
  --green: #15803d;
  --green-soft: #dcfce7;
  --amber: #d97706;
  --card-shadow: 0 12px 32px -14px rgba(14, 90, 81, 0.22);

  padding: 18px 22px 28px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: var(--ink);
  background: var(--bg-page);
  min-height: calc(100vh - 70px);
  font-size: 13.5px;
}

html.dark .bnk,
body.dark .bnk,
[data-theme="dark"] .bnk,
.dark .bnk {
  --bg-page: #0b1514;
  --surface: #11211f;
  --surface-2: #162926;
  --surface-3: #1c3330;
  --ink: #ecfdf5;
  --text: #cbd5e1;
  --muted: #8ca8a3;
  --teal: #25a999;
  --teal-d: #34d399;
  --mint: rgba(37, 169, 153, 0.16);
  --line: #1f3834;
  --line-strong: #2a4944;
  --input-bg: #0e1b19;
  --input-border: #26423e;
  --danger: #f87171;
  --danger-soft: rgba(239, 68, 68, 0.16);
  --green: #4ade80;
  --green-soft: rgba(34, 197, 94, 0.16);
  --amber: #fbbf24;
  --card-shadow: 0 14px 36px -12px rgba(0, 0, 0, 0.6);
  color-scheme: dark;
}

.bnk *, .bnk *::before, .bnk *::after { box-sizing: border-box; }

/* Header */
.bnk-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.bnk-title-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
}
.bnk-title-ico {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: linear-gradient(135deg, #25998b, #176f65);
  color: #fff;
  display: grid;
  place-items: center;
  box-shadow: 0 8px 18px -6px rgba(23, 111, 101, 0.45);
}
.bnk-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.25;
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
}
.bnk-sub {
  margin: 2px 0 0;
  font-size: 12.5px;
  color: var(--muted);
}

.bnk-head-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.bnk-btn {
  all: unset;
  cursor: pointer;
  height: 39px;
  padding: 0 15px;
  border-radius: 11px;
  font-weight: 700;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  transition: all 0.15s ease;
}
.bnk-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.bnk-btn.primary {
  background: linear-gradient(135deg, #25998b, #176f65);
  color: #fff;
  box-shadow: 0 6px 16px -4px rgba(23, 111, 101, 0.4);
}
.bnk-btn.primary:hover:not(:disabled) {
  filter: brightness(1.06);
  transform: translateY(-1px);
}
.bnk-btn.secondary {
  background: var(--surface);
  color: var(--ink);
  border: 1.5px solid var(--line-strong);
}
.bnk-btn.secondary:hover:not(:disabled) {
  background: var(--mint);
  border-color: var(--teal);
  color: var(--teal-d);
}
.bnk-btn.danger {
  background: var(--danger);
  color: #fff;
}

/* KPI Stats */
.bnk-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin-bottom: 18px;
}
.bnk-stat-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 15px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: var(--card-shadow);
}
.bnk-stat-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--muted);
}
.bnk-stat-val {
  font-size: 24px;
  font-weight: 800;
  color: var(--ink);
  margin-top: 3px;
  font-variant-numeric: tabular-nums;
}
.bnk-stat-badge {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
}

/* Toolbar & Table Card */
.bnk-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 18px;
  box-shadow: var(--card-shadow);
  overflow: hidden;
}
.bnk-toolbar {
  padding: 14px 16px;
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.bnk-search {
  position: relative;
  flex: 1;
  min-width: 240px;
  max-width: 380px;
}
.bnk-search svg {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted);
  pointer-events: none;
}
.bnk-search input {
  width: 100%;
  height: 38px;
  padding: 0 12px 0 36px;
  font: inherit;
  font-size: 13px;
  background: var(--input-bg);
  color: var(--ink);
  border: 1.5px solid var(--input-border);
  border-radius: 10px;
  outline: none;
}
.bnk-search input:focus {
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(31, 138, 125, 0.14);
}

.bnk-filter-pills {
  display: flex;
  align-items: center;
  gap: 6px;
}
.bnk-pill {
  all: unset;
  cursor: pointer;
  height: 34px;
  padding: 0 13px;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 700;
  color: var(--muted);
  background: var(--surface);
  border: 1.5px solid var(--line);
  transition: all 0.15s;
}
.bnk-pill:hover {
  border-color: var(--teal);
  color: var(--teal-d);
}
.bnk-pill.active {
  background: var(--teal);
  color: #fff;
  border-color: var(--teal);
}

/* Table */
.bnk-table-wrap {
  width: 100%;
  overflow-x: auto;
}
.bnk-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}
.bnk-table th {
  padding: 12px 16px;
  background: var(--surface-3);
  color: var(--text);
  font-size: 12px;
  font-weight: 800;
  border-bottom: 1px solid var(--line);
  white-space: nowrap;
}
.bnk-table td {
  padding: 13px 16px;
  border-bottom: 1px solid var(--line);
  vertical-align: middle;
}
.bnk-table tr:last-child td { border-bottom: none; }
.bnk-table tbody tr:hover { background: var(--surface-2); }

.bnk-bank-cell {
  display: flex;
  align-items: center;
  gap: 11px;
}
.bnk-bank-ava {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: var(--mint);
  color: var(--teal-d);
  font-weight: 800;
  font-size: 14px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border: 1px solid var(--line-strong);
}
.bnk-bank-name {
  font-weight: 800;
  font-size: 13.5px;
  color: var(--ink);
}
.bnk-acc-box {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--surface-2);
  border: 1px solid var(--line-strong);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink);
}
.bnk-copy-btn {
  all: unset;
  cursor: pointer;
  color: var(--muted);
  display: grid;
  place-items: center;
  padding: 2px;
  border-radius: 5px;
}
.bnk-copy-btn:hover {
  color: var(--teal-d);
  background: var(--mint);
}

.bnk-status-btn {
  all: unset;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  transition: filter 0.15s;
}
.bnk-status-btn:hover { filter: brightness(0.95); }
.bnk-status-btn.on {
  background: var(--green-soft);
  color: var(--green);
}
.bnk-status-btn.off {
  background: var(--danger-soft);
  color: var(--danger);
}

.bnk-row-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}
.bnk-ico-btn {
  all: unset;
  cursor: pointer;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  border: 1px solid var(--line-strong);
  background: var(--surface);
  color: var(--text);
  transition: all 0.15s;
}
.bnk-ico-btn:hover {
  border-color: var(--teal);
  background: var(--mint);
  color: var(--teal-d);
}
.bnk-ico-btn.del:hover {
  border-color: var(--danger);
  background: var(--danger-soft);
  color: var(--danger);
}

/* Modal */
.bnk-ovl {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(9, 30, 28, 0.62);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.bnk-modal {
  width: 100%;
  max-width: 460px;
  background: var(--surface);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 24px 55px rgba(0, 0, 0, 0.42);
  animation: bnk-pop 0.18s ease;
}
@keyframes bnk-pop {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: none; }
}
.bnk-mhead {
  padding: 14px 18px;
  background: linear-gradient(135deg, #1f8a7d, #166a60);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.bnk-mhead h3 {
  margin: 0;
  font-size: 15.5px;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 8px;
}
.bnk-mbody {
  padding: 18px;
  display: grid;
  gap: 13px;
}
.bnk-fg {
  display: grid;
  gap: 5px;
}
.bnk-fg label {
  font-size: 12px;
  font-weight: 700;
  color: var(--text);
}
.bnk-input {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  font: inherit;
  font-size: 13px;
  background: var(--input-bg);
  color: var(--ink);
  border: 1.5px solid var(--input-border);
  border-radius: 10px;
  outline: none;
}
.bnk-input:focus {
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(31, 138, 125, 0.14);
}
.bnk-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 11px;
  background: var(--surface-2);
  border: 1px solid var(--line);
}
.bnk-mfoot {
  padding: 12px 18px;
  background: var(--surface-2);
  border-top: 1px solid var(--line);
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.bnk-spin { animation: bnk-rot 0.8s linear infinite; }
@keyframes bnk-rot { to { transform: rotate(360deg); } }

@media (max-width: 768px) {
  .bnk-stats { grid-template-columns: 1fr; }
}
`;

const INITIAL_FORM = {
  name: "",
  account_number: "",
  branch: "",
  status: true,
};

const formatTemplate = (template, vars = {}) =>
  Object.entries(vars).reduce(
    (acc, [key, value]) => acc.replaceAll(`{${key}}`, String(value)),
    String(template || ""),
  );

export default function BankPage() {
  const translation = useTranslation();
  const t =
    translation?.bank ??
    translation?.t?.bank ??
    translation?.translations?.bank ??
    {};

  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [copiedId, setCopiedId] = useState(null);


  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBank, setEditingBank] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);


  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchBanks = async () => {
    try {
      setLoading(true);
      const res = await getBankAccounts();
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : [];
      setBanks(list);
    } catch (err) {
      toastr.error(t.toastError, err?.message || t.loadError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanks();
  }, []);

  const stats = useMemo(() => {
    const total = banks.length;
    const active = banks.filter((b) => Boolean(b.status)).length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [banks]);

  const filteredBanks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return banks.filter((b) => {
      const isActive = Boolean(b.status);
      if (statusFilter === "active" && !isActive) return false;
      if (statusFilter === "inactive" && isActive) return false;

      if (!q) return true;
      return (
        String(b.name || "")
          .toLowerCase()
          .includes(q) ||
        String(b.account_number || "")
          .toLowerCase()
          .includes(q) ||
        String(b.branch || "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [banks, searchQuery, statusFilter]);

  const openCreateModal = () => {
    setEditingBank(null);
    setForm(INITIAL_FORM);
    setIsFormOpen(true);
  };

  const openEditModal = (bank) => {
    setEditingBank(bank);
    setForm({
      name: bank.name || "",
      account_number: bank.account_number || "",
      branch: bank.branch || "",
      status: Boolean(bank.status),
    });
    setIsFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toastr.error(t.toastValidation, t.nameRequired);
      return;
    }

    const payload = {
      name: form.name.trim(),
      account_number: form.account_number.trim() || null,
      branch: form.branch.trim() || null,
      status: Boolean(form.status),
    };

    try {
      setSaving(true);
      if (editingBank) {
        const res = await updateBankAccount(editingBank.id, payload);
        toastr.success(t.toastSuccess, res?.message || t.updatedSuccess);
      } else {
        const res = await createBankAccount(payload);
        toastr.success(t.toastSuccess, res?.message || t.createdSuccess);
      }
      setIsFormOpen(false);
      await fetchBanks();
    } catch (err) {
      if (err?.errors) {
        const msg = Object.values(err.errors).flat().join(" | ");
        toastr.error(t.toastInvalidData, msg);
      } else {
        toastr.error(t.toastError, err?.message || t.operationFailed);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (bank) => {
    const nextStatus = !Boolean(bank.status);
    try {
      await updateBankAccount(bank.id, { status: nextStatus });
      setBanks((prev) =>
        prev.map((item) =>
          item.id === bank.id ? { ...item, status: nextStatus } : item,
        ),
      );
      toastr.success(
        t.toastUpdated,
        formatTemplate(t.statusChanged, {
          name: bank.name,
          status: nextStatus ? t.active : t.inactive,
        }),
      );
    } catch (err) {
      toastr.error(t.toastError, err?.message || t.toggleError);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setSaving(true);
      const res = await deleteBankAccount(deleteTarget.id);
      toastr.success(t.toastSuccess, res?.message || t.deletedSuccess);
      setDeleteTarget(null);
      await fetchBanks();
    } catch (err) {
      toastr.error(t.toastError, err?.message || t.deleteError);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyAccount = async (bank) => {
    if (!bank.account_number) return;
    try {
      await navigator.clipboard.writeText(bank.account_number);
      setCopiedId(bank.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toastr.info(t.copiedLabel, bank.account_number);
    }
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />

      <div className="bnk">
        {/* Header */}
        <div className="bnk-header">
          <div className="bnk-title-wrap">
            <div className="bnk-title-ico">
              <Landmark size={22} />
            </div>
            <div>
              <h1 className="bnk-title">{t.pageTitle}</h1>
              <p className="bnk-sub">{t.pageSubtitle}</p>
            </div>
          </div>

          <div className="bnk-head-actions">
            <button
              type="button"
              className="bnk-btn secondary"
              onClick={fetchBanks}
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? "bnk-spin" : ""} />
              <span>{t.refresh}</span>
            </button>
            <button
              type="button"
              className="bnk-btn primary"
              onClick={openCreateModal}
            >
              <Plus size={16} />
              <span>{t.addBank}</span>
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="bnk-stats">
          <div className="bnk-stat-card">
            <div>
              <div className="bnk-stat-label">{t.totalAccounts}</div>
              <div className="bnk-stat-val">{stats.total}</div>
            </div>
            <div
              className="bnk-stat-badge"
              style={{ background: "var(--mint)", color: "var(--teal-d)" }}
            >
              <Landmark size={20} />
            </div>
          </div>

          <div className="bnk-stat-card">
            <div>
              <div className="bnk-stat-label">{t.active}</div>
              <div className="bnk-stat-val" style={{ color: "var(--green)" }}>
                {stats.active}
              </div>
            </div>
            <div
              className="bnk-stat-badge"
              style={{ background: "var(--green-soft)", color: "var(--green)" }}
            >
              <CheckCircle2 size={20} />
            </div>
          </div>

          <div className="bnk-stat-card">
            <div>
              <div className="bnk-stat-label">{t.inactive}</div>
              <div className="bnk-stat-val" style={{ color: "var(--danger)" }}>
                {stats.inactive}
              </div>
            </div>
            <div
              className="bnk-stat-badge"
              style={{
                background: "var(--danger-soft)",
                color: "var(--danger)",
              }}
            >
              <XCircle size={20} />
            </div>
          </div>
        </div>

        {/* Table Card */}
        <div className="bnk-card">
          <div className="bnk-toolbar">
            <div className="bnk-search">
              <Search size={15} />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="bnk-filter-pills">
              <button
                type="button"
                className={`bnk-pill${statusFilter === "all" ? " active" : ""}`}
                onClick={() => setStatusFilter("all")}
              >
                {t.all} ({stats.total})
              </button>
              <button
                type="button"
                className={`bnk-pill${
                  statusFilter === "active" ? " active" : ""
                }`}
                onClick={() => setStatusFilter("active")}
              >
                {t.active} ({stats.active})
              </button>
              <button
                type="button"
                className={`bnk-pill${
                  statusFilter === "inactive" ? " active" : ""
                }`}
                onClick={() => setStatusFilter("inactive")}
              >
                {t.inactive} ({stats.inactive})
              </button>
            </div>
          </div>

          <div className="bnk-table-wrap">
            <table className="bnk-table">
              <thead>
                <tr>
                  <th style={{ width: 60 }}>{t.colIndex}</th>
                  <th>{t.colBankName}</th>
                  <th>{t.colAccountNumber}</th>
                  <th>{t.colBranch}</th>
                  <th>{t.colStatus}</th>
                  <th style={{ textAlign: "right" }}>{t.colActions}</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{
                        textAlign: "center",
                        padding: "46px 16px",
                        color: "var(--muted)",
                      }}
                    >
                      <Loader2
                        size={24}
                        className="bnk-spin"
                        style={{ margin: "0 auto 8px", display: "block" }}
                      />
                      {t.loading}
                    </td>
                  </tr>
                ) : filteredBanks.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{
                        textAlign: "center",
                        padding: "52px 16px",
                        color: "var(--muted)",
                      }}
                    >
                      <Landmark
                        size={34}
                        style={{ margin: "0 auto 8px", opacity: 0.35 }}
                      />
                      <div style={{ fontWeight: 700, fontSize: 14 }}>
                        {t.emptyTitle}
                      </div>
                      <div style={{ fontSize: 12, marginTop: 3 }}>
                        {t.emptySubtitle}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredBanks.map((bank, idx) => {
                    const isActive = Boolean(bank.status);
                    return (
                      <tr key={bank.id}>
                        <td style={{ fontWeight: 700, color: "var(--muted)" }}>
                          {idx + 1}
                        </td>
                        <td>
                          <div className="bnk-bank-cell">
                            <div className="bnk-bank-ava">
                              {(bank.name || "B").charAt(0).toUpperCase()}
                            </div>
                            <div className="bnk-bank-name">{bank.name}</div>
                          </div>
                        </td>
                        <td>
                          {bank.account_number ? (
                            <span className="bnk-acc-box">
                              <CreditCard size={13} />
                              <span>{bank.account_number}</span>
                              <button
                                type="button"
                                className="bnk-copy-btn"
                                title={t.copyTooltip}
                                onClick={() => handleCopyAccount(bank)}
                              >
                                {copiedId === bank.id ? (
                                  <Check
                                    size={13}
                                    style={{ color: "var(--green)" }}
                                  />
                                ) : (
                                  <Copy size={13} />
                                )}
                              </button>
                            </span>
                          ) : (
                            <span style={{ color: "var(--muted)" }}>—</span>
                          )}
                        </td>
                        <td>
                          {bank.branch ? (
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 6,
                                color: "var(--text)",
                                fontWeight: 600,
                              }}
                            >
                              <Building2
                                size={14}
                                style={{ color: "var(--muted)" }}
                              />
                              {bank.branch}
                            </span>
                          ) : (
                            <span style={{ color: "var(--muted)" }}>—</span>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`bnk-status-btn ${isActive ? "on" : "off"}`}
                            onClick={() => handleToggleStatus(bank)}
                            title={t.toggleTooltip}
                          >
                            {isActive ? (
                              <>
                                <CheckCircle2 size={13} /> {t.active}
                              </>
                            ) : (
                              <>
                                <XCircle size={13} /> {t.inactive}
                              </>
                            )}
                          </button>
                        </td>
                        <td>
                          <div className="bnk-row-actions">
                            <button
                              type="button"
                              className="bnk-ico-btn"
                              title={t.editTooltip}
                              onClick={() => openEditModal(bank)}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              className="bnk-ico-btn del"
                              title={t.deleteTooltip}
                              onClick={() => setDeleteTarget(bank)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add / Edit Modal */}
        {isFormOpen && (
          <div className="bnk-ovl" onClick={() => setIsFormOpen(false)}>
            <div className="bnk-modal" onClick={(e) => e.stopPropagation()}>
              <div className="bnk-mhead">
                <h3>
                  <Landmark size={18} />
                  <span>
                    {editingBank ? t.modalEditTitle : t.modalAddTitle}
                  </span>
                </h3>
                <button
                  type="button"
                  style={{ all: "unset", cursor: "pointer", color: "#fff" }}
                  onClick={() => setIsFormOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSave}>
                <div className="bnk-mbody">
                  <div className="bnk-fg">
                    <label>{t.labelBankName}</label>
                    <input
                      type="text"
                      className="bnk-input"
                      required
                      maxLength={120}
                      placeholder={t.placeholderBankName}
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                    />
                  </div>

                  <div className="bnk-fg">
                    <label>{t.labelAccountNumber}</label>
                    <input
                      type="text"
                      className="bnk-input"
                      maxLength={100}
                      placeholder={t.placeholderAccountNumber}
                      value={form.account_number}
                      onChange={(e) =>
                        setForm({ ...form, account_number: e.target.value })
                      }
                    />
                  </div>

                  <div className="bnk-fg">
                    <label>{t.labelBranch}</label>
                    <input
                      type="text"
                      className="bnk-input"
                      maxLength={120}
                      placeholder={t.placeholderBranch}
                      value={form.branch}
                      onChange={(e) =>
                        setForm({ ...form, branch: e.target.value })
                      }
                    />
                  </div>

                  <div className="bnk-switch-row">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>
                        {t.enableInPos}
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--muted)" }}>
                        {t.enableInPosHint}
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.checked })
                      }
                      style={{
                        width: 18,
                        height: 18,
                        accentColor: "#1f8a7d",
                        cursor: "pointer",
                      }}
                    />
                  </div>
                </div>

                <div className="bnk-mfoot">
                  <button
                    type="button"
                    className="bnk-btn secondary"
                    onClick={() => setIsFormOpen(false)}
                    disabled={saving}
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    className="bnk-btn primary"
                    disabled={saving}
                  >
                    {saving ? (
                      <Loader2 size={15} className="bnk-spin" />
                    ) : (
                      <CheckCircle2 size={15} />
                    )}
                    <span>{editingBank ? t.saveChanges : t.save}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteTarget && (
          <div className="bnk-ovl" onClick={() => setDeleteTarget(null)}>
            <div
              className="bnk-modal"
              style={{ maxWidth: 400 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="bnk-mhead"
                style={{
                  background: "linear-gradient(135deg, #e11d48, #be123c)",
                }}
              >
                <h3>
                  <AlertTriangle size={18} />
                  <span>{t.deleteTitle}</span>
                </h3>
                <button
                  type="button"
                  style={{ all: "unset", cursor: "pointer", color: "#fff" }}
                  onClick={() => setDeleteTarget(null)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="bnk-mbody">
                <p style={{ margin: 0, fontWeight: 600 }}>
                  {t.deleteConfirmPrefix}{" "}
                  <strong style={{ color: "var(--danger)" }}>
                    "{deleteTarget.name}"
                  </strong>
                  ?
                </p>
                <p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>
                  {t.deleteWarning}
                </p>
              </div>

              <div className="bnk-mfoot">
                <button
                  type="button"
                  className="bnk-btn secondary"
                  onClick={() => setDeleteTarget(null)}
                  disabled={saving}
                >
                  {t.cancel}
                </button>
                <button
                  type="button"
                  className="bnk-btn danger"
                  onClick={handleConfirmDelete}
                  disabled={saving}
                >
                  {saving ? (
                    <Loader2 size={15} className="bnk-spin" />
                  ) : (
                    <Trash2 size={15} />
                  )}
                  <span>{t.deleteBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
