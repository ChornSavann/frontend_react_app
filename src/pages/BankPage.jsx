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
  QrCode,
  Star,
  Eye,
  ShieldCheck,
  Monitor,
  Receipt,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import Layout from "../components/Layout";
import ToastrContainer, { toastr } from "../components/Toastr";
import { resolveImageUrl } from "../services/api";
import {
  getBankAccounts,
  updateBankAccount,
  deleteBankAccount,
} from "../services/bankService";
import { listStores } from "../services/storeService";
import CreateBankModal from "./bank/CreateBankModal";
import EditBankModal from "./bank/EditBankModal";
import ViewBankModal from "./bank/ViewBankModal";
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
  --amber: #b45309;
  --amber-soft: #fef3c7;
  --sky: #0284c7;
  --sky-soft: #e0f2fe;
  --card-shadow: 0 8px 22px -14px rgba(14, 90, 81, 0.2);

  padding: 12px 16px 24px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: var(--ink);
  background: var(--bg-page);
  min-height: calc(100vh - 70px);
  font-size: 12.5px;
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
  --amber-soft: rgba(245, 158, 11, 0.16);
  --sky: #38bdf8;
  --sky-soft: rgba(14, 165, 233, 0.16);
  --card-shadow: 0 14px 32px -14px rgba(0, 0, 0, 0.6);
  color-scheme: dark;
}

.bnk *, .bnk *::before, .bnk *::after { box-sizing: border-box; }

/* Header */
.bnk-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.bnk-title-wrap { display: flex; align-items: center; gap: 10px; }
.bnk-title-ico {
  width: 38px; height: 38px; border-radius: 10px;
  background: linear-gradient(135deg, #25998b, #176f65);
  color: #fff; display: grid; place-items: center;
  box-shadow: 0 6px 14px -5px rgba(23, 111, 101, 0.45);
}
.bnk-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.015em;
  line-height: 1.2;
  color: var(--ink);
}
.bnk-sub {
  margin: 2px 0 0;
  font-size: 11.5px;
  font-weight: 400;
  color: var(--muted);
}

.bnk-head-actions { display: flex; align-items: center; gap: 7px; }
.bnk-btn {
  all: unset; box-sizing: border-box; cursor: pointer;
  height: 32px; padding: 0 12px; border-radius: 9px;
  font-weight: 700; font-size: 12px;
  display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  transition: all 0.15s ease;
}
.bnk-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.bnk-btn.primary {
  background: linear-gradient(135deg, #25998b, #176f65);
  color: #fff;
  box-shadow: 0 5px 12px -4px rgba(23, 111, 101, 0.38);
}
.bnk-btn.primary:hover:not(:disabled) { filter: brightness(1.06); transform: translateY(-1px); }
.bnk-btn.secondary {
  background: var(--surface); color: var(--ink);
  border: 1.5px solid var(--line-strong);
}
.bnk-btn.secondary:hover:not(:disabled) { background: var(--mint); border-color: var(--teal); color: var(--teal-d); }
.bnk-btn.danger { background: var(--danger); color: #fff; }
.bnk-btn.danger:hover:not(:disabled) { filter: brightness(1.06); }

/* KPI Stats */
.bnk-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 12px;
}
.bnk-stat-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 10px 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: var(--card-shadow);
}
.bnk-stat-label { font-size: 11px; font-weight: 700; color: var(--muted); }
.bnk-stat-val { font-size: 19px; font-weight: 800; color: var(--ink); margin-top: 1px; font-variant-numeric: tabular-nums; }
.bnk-stat-badge { width: 32px; height: 32px; border-radius: 9px; display: grid; place-items: center; }

/* Toolbar & Table Card */
.bnk-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: var(--card-shadow);
  overflow: hidden;
}
.bnk-toolbar {
  padding: 9px 12px;
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.bnk-search { position: relative; flex: 1; min-width: 200px; max-width: 310px; }
.bnk-search svg {
  position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
  color: var(--muted); pointer-events: none;
}
.bnk-search input {
  width: 100%; height: 32px; padding: 0 10px 0 31px;
  font: inherit; font-size: 12px;
  background: var(--input-bg); color: var(--ink);
  border: 1.5px solid var(--input-border); border-radius: 8px; outline: none;
}
.bnk-search input:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31, 138, 125, 0.14); }

.bnk-filter-pills { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.bnk-pill {
  all: unset; cursor: pointer; height: 28px; padding: 0 10px; border-radius: 7px;
  font-size: 11px; font-weight: 700; color: var(--muted);
  background: var(--surface); border: 1.5px solid var(--line); transition: all 0.15s;
}
.bnk-pill:hover { border-color: var(--teal); color: var(--teal-d); }
.bnk-pill.active { background: var(--teal); color: #fff; border-color: var(--teal); }

/* Table */
.bnk-table-wrap { width: 100%; overflow-x: auto; }
.bnk-table { width: 100%; min-width: 920px; border-collapse: collapse; text-align: left; }
.bnk-table th {
  padding: 8px 11px; background: var(--surface-3); color: var(--text);
  font-size: 11px; font-weight: 800; border-bottom: 1px solid var(--line); white-space: nowrap;
  user-select: none;
}
.bnk-sort-btn {
  all: unset;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: inherit;
  font: inherit;
}
.bnk-sort-btn:hover { color: var(--teal-d); }
.bnk-sort-ico { opacity: 0.5; display: inline-flex; }
.bnk-sort-btn.sorted .bnk-sort-ico { opacity: 1; color: var(--teal-d); }

.bnk-table td {
  padding: 8px 11px; border-bottom: 1px solid var(--line); vertical-align: middle;
}
.bnk-table tr:last-child td { border-bottom: none; }
.bnk-table tbody tr:hover { background: var(--surface-2); }

.bnk-bank-cell { display: flex; align-items: center; gap: 8px; }
.bnk-bank-ava {
  width: 32px; height: 32px; border-radius: 8px;
  background: var(--mint); color: var(--teal-d);
  font-weight: 800; font-size: 12.5px;
  display: grid; place-items: center; flex-shrink: 0;
  border: 1px solid var(--line-strong); overflow: hidden;
}
.bnk-bank-ava img { width: 100%; height: 100%; object-fit: cover; display: block; }
.bnk-bank-name-row { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.bnk-bank-name { font-weight: 800; font-size: 12.5px; color: var(--ink); line-height: 1.2; }
.bnk-account-holder { font-size: 10.5px; color: var(--muted); margin-top: 1px; line-height: 1.2; }

.bnk-qr-thumb {
  all: unset;
  cursor: pointer;
  width: 34px;
  height: 34px;
  border-radius: 7px;
  background: #fff;
  border: 1px solid var(--line-strong);
  display: inline-grid;
  place-items: center;
  overflow: hidden;
  padding: 2px;
  transition: transform 0.14s ease, border-color 0.14s ease;
}
.bnk-qr-thumb:hover { transform: scale(1.08); border-color: var(--teal); }
.bnk-qr-thumb img { width: 100%; height: 100%; object-fit: contain; display: block; }

.bnk-default-badge {
  display: inline-flex; align-items: center; gap: 2px;
  padding: 1px 5px; border-radius: 999px;
  background: var(--amber-soft); color: var(--amber);
  font-size: 9.5px; font-weight: 800;
}

.bnk-tag {
  display: inline-flex; align-items: center; gap: 3px;
  padding: 1.5px 6.5px; border-radius: 5px;
  font-size: 10.5px; font-weight: 700;
  line-height: 1.35;
}
.bnk-tag.cur { background: var(--sky-soft); color: var(--sky); }
.bnk-tag.type { background: var(--mint); color: var(--teal-d); }
.bnk-tag.on-pos { background: var(--green-soft); color: var(--green); }
.bnk-tag.ref { background: var(--amber-soft); color: var(--amber); }

.bnk-acc-box {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 2px 7px; border-radius: 6px;
  background: var(--surface-2); border: 1px solid var(--line-strong);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px; font-weight: 700; color: var(--ink);
}
.bnk-copy-btn {
  all: unset; cursor: pointer; color: var(--muted);
  display: grid; place-items: center; padding: 1.5px; border-radius: 4px;
}
.bnk-copy-btn:hover { color: var(--teal-d); background: var(--mint); }
.bnk-bakong-sub {
  font-size: 10px; color: var(--muted); margin-top: 2px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.bnk-flags { display: flex; flex-wrap: wrap; align-items: center; gap: 3.5px; }

.bnk-status-btn {
  all: unset; cursor: pointer;
  display: inline-flex; align-items: center; gap: 4px;
  padding: 2.5px 8.5px; border-radius: 999px;
  font-size: 10.5px; font-weight: 700; transition: filter 0.15s;
}
.bnk-status-btn:hover { filter: brightness(0.95); }
.bnk-status-btn.on { background: var(--green-soft); color: var(--green); }
.bnk-status-btn.off { background: var(--danger-soft); color: var(--danger); }

.bnk-row-actions { display: flex; align-items: center; justify-content: flex-end; gap: 4px; }
.bnk-ico-btn {
  all: unset; cursor: pointer; width: 27px; height: 27px; border-radius: 7px;
  display: grid; place-items: center;
  border: 1px solid var(--line-strong); background: var(--surface); color: var(--text);
  transition: all 0.15s;
}
.bnk-ico-btn:hover { border-color: var(--teal); background: var(--mint); color: var(--teal-d); }
.bnk-ico-btn.del:hover { border-color: var(--danger); background: var(--danger-soft); color: var(--danger); }

/* Shared Modal Styles */
.bnk-ovl {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(9, 30, 28, 0.62); backdrop-filter: blur(5px);
  display: flex; align-items: center; justify-content: center; padding: 16px;
}
.bnk-modal {
  width: 100%; max-width: 600px; max-height: 92vh;
  background: var(--surface); color: var(--ink);
  border: 1px solid var(--line); border-radius: 15px;
  overflow: hidden; display: flex; flex-direction: column;
  box-shadow: 0 24px 55px rgba(0, 0, 0, 0.42);
  animation: bnk-pop 0.18s ease;
}
@keyframes bnk-pop {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: none; }
}
.bnk-mhead {
  padding: 12px 16px;
  background: linear-gradient(135deg, #1f8a7d, #166a60);
  color: #fff; display: flex; align-items: center; justify-content: space-between;
}
.bnk-mhead h3 { margin: 0; font-size: 14.5px; font-weight: 800; display: flex; align-items: center; gap: 7px; }
.bnk-form { display: flex; flex-direction: column; flex: 1; min-height: 0; }
.bnk-mbody { padding: 14px 16px; overflow-y: auto; flex: 1; display: grid; gap: 11px; }
.bnk-section-title {
  font-size: 10.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em;
  color: var(--teal-d); padding-bottom: 4px; border-bottom: 1px solid var(--line);
}
.bnk-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.bnk-fg { display: grid; gap: 4px; }
.bnk-fg label { font-size: 11px; font-weight: 700; color: var(--text); }
.bnk-input, .bnk-select {
  width: 100%; height: 35px; padding: 0 10px;
  font: inherit; font-size: 12px;
  background: var(--input-bg); color: var(--ink);
  border: 1.5px solid var(--input-border); border-radius: 8px; outline: none;
}
.bnk-input:focus, .bnk-select:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31, 138, 125, 0.14); }
.bnk-upload-box {
  border: 1.5px dashed var(--line-strong); border-radius: 10px; padding: 8px 10px;
  background: var(--surface-2); display: flex; align-items: center; gap: 10px;
}
.bnk-upload-prev {
  width: 44px; height: 44px; border-radius: 9px; background: var(--surface);
  border: 1px solid var(--line); display: grid; place-items: center; overflow: hidden; flex-shrink: 0; color: var(--muted);
}
.bnk-upload-prev img { width: 100%; height: 100%; object-fit: cover; }
.bnk-upload-actions { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.bnk-upload-btns { display: flex; align-items: center; gap: 5px; }
.bnk-mini-btn {
  all: unset; cursor: pointer; font-size: 10.5px; font-weight: 700; padding: 3px 8px; border-radius: 6px;
  background: var(--mint); color: var(--teal-d); display: inline-flex; align-items: center; gap: 4px;
}
.bnk-mini-btn.del { background: var(--danger-soft); color: var(--danger); }
.bnk-toggles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
.bnk-switch-row {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 7px 10px; border-radius: 9px; background: var(--surface-2); border: 1px solid var(--line); cursor: pointer;
}
.bnk-switch-row input { width: 15px; height: 15px; accent-color: #1f8a7d; cursor: pointer; flex-shrink: 0; }
.bnk-mfoot {
  padding: 10px 16px; background: var(--surface-2); border-top: 1px solid var(--line);
  display: flex; justify-content: flex-end; gap: 7px;
}
.bnk-detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
.bnk-detail-box { background: var(--surface-2); border: 1px solid var(--line); border-radius: 9px; padding: 8px 10px; }
.bnk-detail-label { font-size: 10.5px; color: var(--muted); font-weight: 700; }
.bnk-detail-val { font-size: 12px; color: var(--ink); font-weight: 700; margin-top: 2px; word-break: break-word; }

.bnk-spin { animation: bnk-rot 0.8s linear infinite; }
@keyframes bnk-rot { to { transform: rotate(360deg); } }

@media (max-width: 900px) { .bnk-stats { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .bnk-stats, .bnk-grid-2, .bnk-toggles, .bnk-detail-grid { grid-template-columns: 1fr; } }
`;

const formatTemplate = (template, vars = {}) =>
  Object.entries(vars).reduce(
    (acc, [key, value]) => acc.replaceAll(`{${key}}`, String(value)),
    String(template || ""),
  );

const withCacheBust = (url, version) => {
  if (!url || /^(blob:|data:)/i.test(url)) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}v=${encodeURIComponent(version)}`;
};

export default function BankPage() {
  const translation = useTranslation();
  const t =
    translation?.bank ??
    translation?.t?.bank ??
    translation?.translations?.bank ??
    {};

  const paymentTypeLabels = useMemo(
    () => ({
      khqr: t.paymentKhqr || "KHQR / Bakong",
      transfer: t.paymentTransfer || "Bank Transfer",
      ewallet: t.paymentEwallet || "E-Wallet",
      card: t.paymentCard || "Card / POS",
    }),
    [t],
  );

  const [banks, setBanks] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [assetVersion, setAssetVersion] = useState(() => Date.now());

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("sort_order");
  const [sortDir, setSortDir] = useState("asc");
  const [copiedId, setCopiedId] = useState(null);
  const [brokenLogos, setBrokenLogos] = useState({});
  const [brokenQrs, setBrokenQrs] = useState({});

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingBank, setEditingBank] = useState(null);
  const [viewingBank, setViewingBank] = useState(null);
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
      setAssetVersion(Date.now());
      setBrokenLogos({});
      setBrokenQrs({});
    } catch (err) {
      toastr.error(
        t.toastError || "Error",
        err?.message || t.loadError || "Failed to load bank accounts",
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchStores = async () => {
    try {
      const res = await listStores();
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : [];
      setStores(list);
    } catch (err) {
      setStores([]);
      toastr.error(
        t.toastError || "Error",
        err?.message || t.storesLoadError || "Failed to load stores/branches",
      );
    }
  };

  useEffect(() => {
    fetchBanks();
    fetchStores();
  }, []);

  const stats = useMemo(() => {
    const total = banks.length;
    const active = banks.filter((b) => Boolean(b.status)).length;
    const inactive = total - active;
    const khqrReady = banks.filter((b) =>
      Boolean(b.qr_image_url || b.qr_image || b.bakong_id),
    ).length;
    return { total, active, inactive, khqrReady };
  }, [banks]);

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(key);
      setSortDir("asc");
    }
  };

  const filteredAndSortedBanks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = banks.filter((b) => {
      const isActive = Boolean(b.status);
      if (statusFilter === "active" && !isActive) return false;
      if (statusFilter === "inactive" && isActive) return false;
      if (
        statusFilter === "khqr" &&
        !b.qr_image_url &&
        !b.qr_image &&
        !b.bakong_id
      )
        return false;

      if (!q) return true;
      return (
        String(b.name || "").toLowerCase().includes(q) ||
        String(b.account_name || "").toLowerCase().includes(q) ||
        String(b.account_number || "").toLowerCase().includes(q) ||
        String(b.bakong_id || "").toLowerCase().includes(q) ||
        String(b.branch_info?.name || b.branch || "")
          .toLowerCase()
          .includes(q)
      );
    });

    const dir = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sortBy === "sort_order") {
        const diff =
          Number(a.sort_order ?? a.id ?? 0) - Number(b.sort_order ?? b.id ?? 0);
        return diff !== 0 ? diff * dir : (a.id - b.id) * dir;
      }
      if (sortBy === "status") {
        return (Number(Boolean(a.status)) - Number(Boolean(b.status))) * dir;
      }
      const valA =
        sortBy === "branch"
          ? a.branch_info?.name || a.branch || ""
          : sortBy === "currency"
            ? `${a.currency || ""} ${a.payment_type || ""}`
            : a[sortBy] || "";
      const valB =
        sortBy === "branch"
          ? b.branch_info?.name || b.branch || ""
          : sortBy === "currency"
            ? `${b.currency || ""} ${b.payment_type || ""}`
            : b[sortBy] || "";
      return (
        String(valA).localeCompare(String(valB), undefined, {
          numeric: true,
          sensitivity: "base",
        }) * dir
      );
    });
  }, [banks, searchQuery, statusFilter, sortBy, sortDir]);

  const renderSortIcon = (key) => {
    if (sortBy !== key) return <ArrowUpDown size={11} className="bnk-sort-ico" />;
    return sortDir === "asc" ? (
      <ArrowUp size={11} className="bnk-sort-ico" />
    ) : (
      <ArrowDown size={11} className="bnk-sort-ico" />
    );
  };

  const handleToggleStatus = async (bank) => {
    const nextStatus = !Boolean(bank.status);
    try {
      await updateBankAccount(bank.id, { status: nextStatus ? 1 : 0 });
      setBanks((prev) =>
        prev.map((item) =>
          item.id === bank.id ? { ...item, status: nextStatus } : item,
        ),
      );
      toastr.success(
        t.toastUpdated || "Updated",
        formatTemplate(t.statusChanged || "{name} set to {status}", {
          name: bank.name,
          status: nextStatus ? t.active || "Active" : t.inactive || "Inactive",
        }),
      );
    } catch (err) {
      toastr.error(
        t.toastError || "Error",
        err?.message || t.toggleError || "Unable to update status",
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      const res = await deleteBankAccount(deleteTarget.id);
      toastr.success(
        t.toastSuccess || "Success",
        res?.message || t.deletedSuccess || "Bank account deleted",
      );
      setDeleteTarget(null);
      await fetchBanks();
    } catch (err) {
      toastr.error(
        t.toastError || "Error",
        err?.message || t.deleteError || "Failed to delete bank account",
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleCopyAccount = async (bank) => {
    if (!bank.account_number) return;
    try {
      await navigator.clipboard.writeText(bank.account_number);
      setCopiedId(bank.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toastr.info(t.copiedLabel || "Account Number", bank.account_number);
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
              <Landmark size={18} />
            </div>
            <div>
              <h1 className="bnk-title">{t.pageTitle || "Bank Accounts"}</h1>
              <p className="bnk-sub">
                {t.pageSubtitle ||
                  "Manage bank accounts and KHQR / transfer methods for POS checkout"}
              </p>
            </div>
          </div>

          <div className="bnk-head-actions">
            <button
              type="button"
              className="bnk-btn secondary"
              onClick={fetchBanks}
              disabled={loading}
            >
              <RefreshCw size={13} className={loading ? "bnk-spin" : ""} />
              <span>{t.refresh || "Refresh"}</span>
            </button>
            <button
              type="button"
              className="bnk-btn primary"
              onClick={() => setIsCreateOpen(true)}
            >
              <Plus size={14} />
              <span>{t.addBank || "Add Bank"}</span>
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="bnk-stats">
          <div className="bnk-stat-card">
            <div>
              <div className="bnk-stat-label">
                {t.totalAccounts || "Total Accounts"}
              </div>
              <div className="bnk-stat-val">{stats.total}</div>
            </div>
            <div
              className="bnk-stat-badge"
              style={{ background: "var(--mint)", color: "var(--teal-d)" }}
            >
              <Landmark size={16} />
            </div>
          </div>

          <div className="bnk-stat-card">
            <div>
              <div className="bnk-stat-label">{t.active || "Active"}</div>
              <div className="bnk-stat-val" style={{ color: "var(--green)" }}>
                {stats.active}
              </div>
            </div>
            <div
              className="bnk-stat-badge"
              style={{ background: "var(--green-soft)", color: "var(--green)" }}
            >
              <CheckCircle2 size={16} />
            </div>
          </div>

          <div className="bnk-stat-card">
            <div>
              <div className="bnk-stat-label">{t.inactive || "Inactive"}</div>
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
              <XCircle size={16} />
            </div>
          </div>

          <div className="bnk-stat-card">
            <div>
              <div className="bnk-stat-label">{t.khqrReady || "KHQR Ready"}</div>
              <div className="bnk-stat-val" style={{ color: "var(--sky)" }}>
                {stats.khqrReady}
              </div>
            </div>
            <div
              className="bnk-stat-badge"
              style={{ background: "var(--sky-soft)", color: "var(--sky)" }}
            >
              <QrCode size={16} />
            </div>
          </div>
        </div>

        {/* Table Card */}
        <div className="bnk-card">
          <div className="bnk-toolbar">
            <div className="bnk-search">
              <Search size={13} />
              <input
                type="text"
                placeholder={
                  t.searchPlaceholder ||
                  "Search bank name, account number, or branch..."
                }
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
                {t.all || "All"} ({stats.total})
              </button>
              <button
                type="button"
                className={`bnk-pill${statusFilter === "active" ? " active" : ""}`}
                onClick={() => setStatusFilter("active")}
              >
                {t.active || "Active"} ({stats.active})
              </button>
              <button
                type="button"
                className={`bnk-pill${statusFilter === "inactive" ? " active" : ""}`}
                onClick={() => setStatusFilter("inactive")}
              >
                {t.inactive || "Inactive"} ({stats.inactive})
              </button>
              <button
                type="button"
                className={`bnk-pill${statusFilter === "khqr" ? " active" : ""}`}
                onClick={() => setStatusFilter("khqr")}
              >
                {t.tagQr || "QR"} ({stats.khqrReady})
              </button>
            </div>
          </div>

          <div className="bnk-table-wrap">
            <table className="bnk-table">
              <thead>
                <tr>
                  <th style={{ width: 52 }}>
                    <button
                      type="button"
                      className={`bnk-sort-btn${sortBy === "sort_order" ? " sorted" : ""}`}
                      onClick={() => handleSort("sort_order")}
                    >
                      <span>{t.colIndex || "#"}</span>
                      {renderSortIcon("sort_order")}
                    </button>
                  </th>
                  <th>
                    <button
                      type="button"
                      className={`bnk-sort-btn${sortBy === "name" ? " sorted" : ""}`}
                      onClick={() => handleSort("name")}
                    >
                      <span>{t.colBankName || "Bank Name"}</span>
                      {renderSortIcon("name")}
                    </button>
                  </th>
                  <th style={{ width: 60, textAlign: "center" }}>
                    {t.colQr || "QR"}
                  </th>
                  <th>
                    <button
                      type="button"
                      className={`bnk-sort-btn${sortBy === "account_number" ? " sorted" : ""}`}
                      onClick={() => handleSort("account_number")}
                    >
                      <span>{t.colAccountNumber || "Account Number"}</span>
                      {renderSortIcon("account_number")}
                    </button>
                  </th>
                  <th>
                    <button
                      type="button"
                      className={`bnk-sort-btn${sortBy === "currency" ? " sorted" : ""}`}
                      onClick={() => handleSort("currency")}
                    >
                      <span>{t.colCurrencyType || "Currency / Type"}</span>
                      {renderSortIcon("currency")}
                    </button>
                  </th>
                  <th>
                    <button
                      type="button"
                      className={`bnk-sort-btn${sortBy === "branch" ? " sorted" : ""}`}
                      onClick={() => handleSort("branch")}
                    >
                      <span>{t.colBranch || "Branch"}</span>
                      {renderSortIcon("branch")}
                    </button>
                  </th>
                  <th>{t.colCheckoutRules || "Checkout Rules"}</th>
                  <th>
                    <button
                      type="button"
                      className={`bnk-sort-btn${sortBy === "status" ? " sorted" : ""}`}
                      onClick={() => handleSort("status")}
                    >
                      <span>{t.colStatus || "Status"}</span>
                      {renderSortIcon("status")}
                    </button>
                  </th>
                  <th style={{ textAlign: "right" }}>
                    {t.colActions || "Actions"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={9}
                      style={{
                        textAlign: "center",
                        padding: "36px 14px",
                        color: "var(--muted)",
                      }}
                    >
                      <Loader2
                        size={20}
                        className="bnk-spin"
                        style={{ margin: "0 auto 6px", display: "block" }}
                      />
                      {t.loading || "Loading bank accounts..."}
                    </td>
                  </tr>
                ) : filteredAndSortedBanks.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      style={{
                        textAlign: "center",
                        padding: "40px 14px",
                        color: "var(--muted)",
                      }}
                    >
                      <Landmark
                        size={28}
                        style={{ margin: "0 auto 6px", opacity: 0.35 }}
                      />
                      <div style={{ fontWeight: 700, fontSize: 13 }}>
                        {t.emptyTitle || "No bank accounts found"}
                      </div>
                      <div style={{ fontSize: 11.5, marginTop: 2 }}>
                        {t.emptySubtitle ||
                          'Click "Add Bank" to create your first account'}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredAndSortedBanks.map((bank, idx) => {
                    const isActive = Boolean(bank.status);
                    const ver = bank.updated_at || assetVersion;
                    const logoSrc = withCacheBust(
                      resolveImageUrl(bank.logo_url || bank.logo),
                      ver,
                    );
                    const qrSrc = withCacheBust(
                      resolveImageUrl(bank.qr_image_url || bank.qr_image),
                      ver,
                    );

                    return (
                      <tr key={bank.id}>
                        <td style={{ fontWeight: 700, color: "var(--muted)" }}>
                          {idx + 1}
                        </td>
                        <td>
                          <div className="bnk-bank-cell">
                            <div className="bnk-bank-ava">
                              {logoSrc && !brokenLogos[bank.id] ? (
                                <img
                                  src={logoSrc}
                                  alt={bank.name}
                                  onError={() =>
                                    setBrokenLogos((prev) => ({
                                      ...prev,
                                      [bank.id]: true,
                                    }))
                                  }
                                />
                              ) : (
                                (bank.name || "B").charAt(0).toUpperCase()
                              )}
                            </div>
                            <div>
                              <div className="bnk-bank-name-row">
                                <span className="bnk-bank-name">
                                  {bank.name}
                                </span>
                                {bank.is_default && (
                                  <span className="bnk-default-badge">
                                    <Star size={9} fill="currentColor" />{" "}
                                    {t.defaultBadge || "Default"}
                                  </span>
                                )}
                              </div>
                              {bank.account_name && (
                                <div className="bnk-account-holder">
                                  {bank.account_name}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td style={{ textAlign: "center" }}>
                          {qrSrc && !brokenQrs[bank.id] ? (
                            <button
                              type="button"
                              className="bnk-qr-thumb"
                              title={t.viewTooltip || "View / QR Preview"}
                              onClick={() =>
                                setViewingBank({
                                  ...bank,
                                  qr_image_url: qrSrc,
                                  logo_url: logoSrc,
                                })
                              }
                            >
                              <img
                                src={qrSrc}
                                alt={`${bank.name} QR`}
                                onError={() =>
                                  setBrokenQrs((prev) => ({
                                    ...prev,
                                    [bank.id]: true,
                                  }))
                                }
                              />
                            </button>
                          ) : (
                            <span style={{ color: "var(--muted)" }}>—</span>
                          )}
                        </td>
                        <td>
                          {bank.account_number ? (
                            <span className="bnk-acc-box">
                              <CreditCard size={11} />
                              <span>{bank.account_number}</span>
                              <button
                                type="button"
                                className="bnk-copy-btn"
                                title={t.copyTooltip || "Copy account number"}
                                onClick={() => handleCopyAccount(bank)}
                              >
                                {copiedId === bank.id ? (
                                  <Check
                                    size={11}
                                    style={{ color: "var(--green)" }}
                                  />
                                ) : (
                                  <Copy size={11} />
                                )}
                              </button>
                            </span>
                          ) : (
                            <span style={{ color: "var(--muted)" }}>—</span>
                          )}
                          {bank.bakong_id && (
                            <div className="bnk-bakong-sub">
                              {t.tagQr || "QR"}: {bank.bakong_id}
                            </div>
                          )}
                        </td>
                        <td>
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 3,
                              alignItems: "flex-start",
                            }}
                          >
                            <span className="bnk-tag cur">
                              {bank.currency || "USD"}
                            </span>
                            <span className="bnk-tag type">
                              {paymentTypeLabels[bank.payment_type] ||
                                bank.payment_type ||
                                paymentTypeLabels.khqr}
                            </span>
                          </div>
                        </td>
                        <td>
                          {bank.branch_info?.name || bank.branch ? (
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4,
                                color: "var(--text)",
                                fontWeight: 600,
                                fontSize: 12,
                              }}
                            >
                              <Building2
                                size={12}
                                style={{ color: "var(--muted)" }}
                              />
                              {bank.branch_info?.name || bank.branch}
                            </span>
                          ) : (
                            <span style={{ color: "var(--muted)" }}>—</span>
                          )}
                        </td>
                        <td>
                          <div className="bnk-flags">
                            {bank.show_on_pos !== false && (
                              <span className="bnk-tag on-pos">
                                <Monitor size={9.5} /> {t.tagPos || "POS"}
                              </span>
                            )}
                            {bank.show_on_receipt !== false && (
                              <span className="bnk-tag type">
                                <Receipt size={9.5} />{" "}
                                {t.tagReceipt || "Receipt"}
                              </span>
                            )}
                            {bank.require_reference && (
                              <span className="bnk-tag ref">
                                <ShieldCheck size={9.5} /> {t.tagRef || "Ref"}
                              </span>
                            )}
                            {qrSrc && (
                              <span className="bnk-tag cur">
                                <QrCode size={9.5} /> {t.tagQr || "QR"}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`bnk-status-btn ${isActive ? "on" : "off"}`}
                            onClick={() => handleToggleStatus(bank)}
                            title={t.toggleTooltip || "Click to toggle status"}
                          >
                            {isActive ? (
                              <>
                                <CheckCircle2 size={11} />{" "}
                                {t.active || "Active"}
                              </>
                            ) : (
                              <>
                                <XCircle size={11} /> {t.inactive || "Inactive"}
                              </>
                            )}
                          </button>
                        </td>
                        <td>
                          <div className="bnk-row-actions">
                            <button
                              type="button"
                              className="bnk-ico-btn"
                              title={t.viewTooltip || "View / QR Preview"}
                              onClick={() =>
                                setViewingBank({
                                  ...bank,
                                  qr_image_url: qrSrc,
                                  logo_url: logoSrc,
                                })
                              }
                            >
                              <Eye size={13} />
                            </button>
                            <button
                              type="button"
                              className="bnk-ico-btn"
                              title={t.editTooltip || "Edit"}
                              onClick={() => setEditingBank(bank)}
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              type="button"
                              className="bnk-ico-btn del"
                              title={t.deleteTooltip || "Delete"}
                              onClick={() => setDeleteTarget(bank)}
                            >
                              <Trash2 size={13} />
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

        {/* Modular Modals */}
        <CreateBankModal
          isOpen={isCreateOpen}
          stores={stores}
          onClose={() => setIsCreateOpen(false)}
          onSuccess={fetchBanks}
        />

        <EditBankModal
          isOpen={Boolean(editingBank)}
          bank={editingBank}
          stores={stores}
          onClose={() => setEditingBank(null)}
          onSuccess={fetchBanks}
        />

        <ViewBankModal
          isOpen={Boolean(viewingBank)}
          bank={viewingBank}
          onClose={() => setViewingBank(null)}
          onEdit={(b) => setEditingBank(b)}
        />

        {/* Delete Confirmation Modal */}
        {deleteTarget && (
          <div className="bnk-ovl" onClick={() => setDeleteTarget(null)}>
            <div
              className="bnk-modal"
              style={{ maxWidth: 390 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="bnk-mhead"
                style={{
                  background: "linear-gradient(135deg, #e11d48, #be123c)",
                }}
              >
                <h3>
                  <AlertTriangle size={16} />
                  <span>{t.deleteTitle || "Confirm Delete"}</span>
                </h3>
                <button
                  type="button"
                  style={{ all: "unset", cursor: "pointer", color: "#fff" }}
                  onClick={() => setDeleteTarget(null)}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="bnk-mbody">
                <p style={{ margin: 0, fontWeight: 600 }}>
                  {t.deleteConfirmPrefix || "Are you sure you want to delete"}{" "}
                  <strong style={{ color: "var(--danger)" }}>
                    "{deleteTarget.name}"
                  </strong>
                  ?
                </p>
                <p style={{ margin: 0, fontSize: 11.5, color: "var(--muted)" }}>
                  {t.deleteWarning || "This action cannot be undone."}
                </p>
              </div>

              <div className="bnk-mfoot">
                <button
                  type="button"
                  className="bnk-btn secondary"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                >
                  {t.cancel || "Cancel"}
                </button>
                <button
                  type="button"
                  className="bnk-btn danger"
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                >
                  {deleting ? (
                    <Loader2 size={13} className="bnk-spin" />
                  ) : (
                    <Trash2 size={13} />
                  )}
                  <span>{t.deleteBtn || "Delete"}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}