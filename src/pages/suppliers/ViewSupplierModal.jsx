// src/pages/suppliers/ViewSupplierModal.jsx
import React from "react";
import {
  X,
  Building2,
  User,
  Phone,
  Mail,
  Globe,
  MapPin,
  Calendar,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
  Eye,
  ExternalLink,
} from "lucide-react";

const css = `
.vs-ovl {
  --vs-surface: #ffffff;
  --vs-surface-2: #f7fbfa;
  --vs-surface-3: #eef6f3;
  --vs-ink: #0f3733;
  --vs-text: #26514b;
  --vs-muted: #5b7873;
  --vs-teal: #1f8a7d;
  --vs-teal-d: #176f65;
  --vs-mint: #e4f3ee;
  --vs-line: #dcebe6;
  --vs-line-strong: #c8ded7;
  --vs-danger: #dc2626;
  --vs-danger-soft: #fef2f2;
  --vs-danger-line: #fecaca;
  --vs-green: #15803d;
  --vs-green-soft: #dcfce7;
  --vs-green-line: #bbf7d0;
  --vs-sky: #0284c7;
  --vs-amber: #b45309;

  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(9, 30, 28, 0.6);
  backdrop-filter: blur(5px);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: var(--vs-ink);
  animation: vs-fade 0.16s ease;
}

html.dark .vs-ovl,
body.dark .vs-ovl,
[data-theme="dark"] .vs-ovl,
.dark .vs-ovl {
  --vs-surface: #11211f;
  --vs-surface-2: #162926;
  --vs-surface-3: #1c3330;
  --vs-ink: #ecfdf5;
  --vs-text: #cbd5e1;
  --vs-muted: #8ca8a3;
  --vs-teal: #25a999;
  --vs-teal-d: #34d399;
  --vs-mint: rgba(37, 169, 153, 0.16);
  --vs-line: #1f3834;
  --vs-line-strong: #2a4944;
  --vs-danger: #f87171;
  --vs-danger-soft: rgba(239, 68, 68, 0.14);
  --vs-danger-line: rgba(239, 68, 68, 0.35);
  --vs-green: #4ade80;
  --vs-green-soft: rgba(34, 197, 94, 0.15);
  --vs-green-line: rgba(34, 197, 94, 0.3);
  --vs-sky: #38bdf8;
  --vs-amber: #fbbf24;
  color-scheme: dark;
}

.vs-ovl *, .vs-ovl *::before, .vs-ovl *::after {
  box-sizing: border-box;
}

@keyframes vs-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes vs-pop {
  from { opacity: 0; transform: scale(0.96) translateY(8px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

.vs-modal {
  width: 100%;
  max-width: 580px;
  max-height: 92vh;
  background: var(--vs-surface);
  border: 1px solid var(--vs-line);
  border-radius: 16px;
  box-shadow: 0 24px 60px -12px rgba(0, 0, 0, 0.38);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: vs-pop 0.18s ease;
}

/* Header */
.vs-head {
  padding: 14px 18px;
  background: linear-gradient(135deg, #25998b 0%, #176f65 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.vs-head-left {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}
.vs-head-ico {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.24);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.vs-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.25;
}
.vs-sub {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
  font-size: 11.5px;
  opacity: 0.9;
}
.vs-id-badge {
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.2);
  font-size: 10.5px;
  font-weight: 700;
}
.vs-close {
  all: unset;
  cursor: pointer;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  display: grid;
  place-items: center;
  transition: background 0.15s ease;
  flex-shrink: 0;
}
.vs-close:hover {
  background: rgba(255, 255, 255, 0.26);
}

/* Body */
.vs-body {
  padding: 18px;
  overflow-y: auto;
  flex: 1;
}

/* Banner */
.vs-banner {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  margin-bottom: 14px;
  border-radius: 13px;
  background: var(--vs-surface-2);
  border: 1px solid var(--vs-line);
}
.vs-avatar {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: linear-gradient(135deg, #25998b, #176f65);
  color: #ffffff;
  display: grid;
  place-items: center;
  font-size: 22px;
  font-weight: 800;
  box-shadow: 0 8px 18px -6px rgba(23, 111, 101, 0.45);
  flex-shrink: 0;
}
.vs-banner-info {
  flex: 1;
  min-width: 0;
}
.vs-banner-top {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.vs-company {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
  color: var(--vs-ink);
  word-break: break-word;
}
.vs-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}
.vs-status.active {
  background: var(--vs-green-soft);
  color: var(--vs-green);
  border: 1px solid var(--vs-green-line);
}
.vs-status.inactive {
  background: var(--vs-surface-3);
  color: var(--vs-muted);
  border: 1px solid var(--vs-line-strong);
}
.vs-name-sub {
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--vs-muted);
}
.vs-name-sub strong {
  color: var(--vs-text);
}

/* Info Grid */
.vs-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 11px;
  margin-bottom: 13px;
}
.vs-full {
  grid-column: 1 / -1;
}
.vs-box {
  background: var(--vs-surface-2);
  border: 1px solid var(--vs-line);
  border-radius: 11px;
  padding: 10px 13px;
}
.vs-label {
  font-size: 11px;
  color: var(--vs-muted);
  font-weight: 700;
  margin-bottom: 3px;
  display: flex;
  align-items: center;
  gap: 5px;
}
.vs-val {
  font-size: 13px;
  font-weight: 700;
  color: var(--vs-ink);
  word-break: break-word;
  line-height: 1.45;
}
.vs-val.teal {
  color: var(--vs-teal-d);
}
.vs-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  font-weight: 700;
  color: var(--vs-sky);
  text-decoration: none;
  word-break: break-all;
}
.vs-link:hover {
  text-decoration: underline;
}

/* Timestamps */
.vs-meta {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 9px 12px;
  background: var(--vs-surface-2);
  border: 1px solid var(--vs-line);
  border-radius: 10px;
  font-size: 11.5px;
  color: var(--vs-muted);
}
.vs-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.vs-meta-item strong {
  color: var(--vs-text);
}

/* Footer */
.vs-foot {
  padding: 12px 18px;
  background: var(--vs-surface-2);
  border-top: 1px solid var(--vs-line);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.vs-foot-right {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.vs-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 36px;
  padding: 0 15px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.15s ease;
}
.vs-btn.close {
  background: var(--vs-surface);
  color: var(--vs-text);
  border: 1.5px solid var(--vs-line-strong);
}
.vs-btn.close:hover {
  background: var(--vs-surface-3);
}
.vs-btn.delete {
  background: var(--vs-danger-soft);
  color: var(--vs-danger);
  border: 1px solid var(--vs-danger-line);
}
.vs-btn.delete:hover {
  background: var(--vs-danger);
  color: #ffffff;
}
.vs-btn.edit {
  background: linear-gradient(135deg, #25998b, #176f65);
  color: #ffffff;
  box-shadow: 0 5px 14px -4px rgba(23, 111, 101, 0.42);
}
.vs-btn.edit:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
}

@media (max-width: 560px) {
  .vs-grid { grid-template-columns: 1fr; }
  .vs-body { padding: 14px; }
  .vs-head { padding: 12px 14px; }
  .vs-foot { padding: 10px 14px; }
}
`;

export default function ViewSupplierModal({
  isOpen,
  supplier,
  onClose,
  onEdit,
  onDelete,
}) {
  if (!isOpen || !supplier) return null;

  const isActive = Number(supplier.is_active ?? 1) === 1;
  const initial = (supplier.company || supplier.name || "S")
    .trim()
    .charAt(0)
    .toUpperCase();

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleString("km-KH", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      <style>{css}</style>
      <div className="vs-ovl" onClick={onClose}>
        <div className="vs-modal" onClick={(e) => e.stopPropagation()}>
          {/* 1. Header */}
          <div className="vs-head">
            <div className="vs-head-left">
              <div className="vs-head-ico">
                <Eye size={19} />
              </div>
              <div style={{ minWidth: 0 }}>
                <h3 className="vs-title">ព័ត៌មានលម្អិតអ្នកផ្គត់ផ្គង់</h3>
                <span className="vs-sub">Supplier Details</span>
              </div>
            </div>
            <button
              type="button"
              className="vs-close"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={17} />
            </button>
          </div>

          {/* 2. Body */}
          <div className="vs-body">
            {/* Banner */}
            <div className="vs-banner">
              <div className="vs-avatar">{initial}</div>
              <div className="vs-banner-info">
                <div className="vs-banner-top">
                  <h2 className="vs-company">
                    {supplier.company || supplier.name}
                  </h2>
                  {isActive ? (
                    <span className="vs-status active">
                      <CheckCircle2 size={12} /> Active
                    </span>
                  ) : (
                    <span className="vs-status inactive">
                      <XCircle size={12} /> Inactive
                    </span>
                  )}
                </div>
                <div className="vs-name-sub">
                  ឈ្មោះអ្នកផ្គត់ផ្គង់៖ <strong>{supplier.name || "-"}</strong>
                </div>
              </div>
            </div>

            {/* Info Grid */}
            <div className="vs-grid">
              <div className="vs-box">
                <div className="vs-label">
                  <Building2 size={13} color="var(--vs-teal-d)" />
                  <span>ក្រុមហ៊ុន (Company)</span>
                </div>
                <div className="vs-val">{supplier.company || "-"}</div>
              </div>

              <div className="vs-box">
                <div className="vs-label">
                  <User size={13} color="var(--vs-sky)" />
                  <span>អ្នកទំនាក់ទំនង (Contact Name)</span>
                </div>
                <div className="vs-val">
                  {supplier.contact_name || supplier.name || "-"}
                </div>
              </div>

              <div className="vs-box">
                <div className="vs-label">
                  <Phone size={13} color="var(--vs-teal-d)" />
                  <span>លេខទូរស័ព្ទ (Phone)</span>
                </div>
                <div className="vs-val teal">{supplier.phone || "-"}</div>
              </div>

              <div className="vs-box">
                <div className="vs-label">
                  <Mail size={13} color="var(--vs-sky)" />
                  <span>អ៊ីមែល (Email)</span>
                </div>
                <div className="vs-val">{supplier.email || "-"}</div>
              </div>

              <div className="vs-box vs-full">
                <div className="vs-label">
                  <Globe size={13} color="var(--vs-sky)" />
                  <span>គេហទំព័រ (Website)</span>
                </div>
                {supplier.website ? (
                  <a
                    href={supplier.website}
                    target="_blank"
                    rel="noreferrer"
                    className="vs-link"
                  >
                    <span>{supplier.website}</span>
                    <ExternalLink size={12} />
                  </a>
                ) : (
                  <div className="vs-val">-</div>
                )}
              </div>

              <div className="vs-box vs-full">
                <div className="vs-label">
                  <MapPin size={13} color="var(--vs-amber)" />
                  <span>អាសយដ្ឋាន (Address)</span>
                </div>
                <div className="vs-val">
                  {supplier.address || "មិនមានបញ្ជាក់អាសយដ្ឋាន"}
                </div>
              </div>
            </div>

            {/* Timestamps */}
            <div className="vs-meta">
              <div className="vs-meta-item">
                <Calendar size={13} />
                <span>
                  ថ្ងៃបង្កើត៖ <strong>{formatDate(supplier.created_at)}</strong>
                </span>
              </div>
              <div className="vs-meta-item">
                <Calendar size={13} />
                <span>
                  កែប្រែចុងក្រោយ៖{" "}
                  <strong>{formatDate(supplier.updated_at)}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* 3. Footer */}
          <div className="vs-foot">
            {onDelete ? (
              <button
                type="button"
                className="vs-btn delete"
                onClick={() => {
                  const current = supplier;
                  onClose?.();
                  onDelete(current);
                }}
              >
                <Trash2 size={14} />
                <span>លុប (Delete)</span>
              </button>
            ) : (
              <div />
            )}

            <div className="vs-foot-right">
              <button type="button" className="vs-btn close" onClick={onClose}>
                បិទ (Close)
              </button>

              {onEdit && (
                <button
                  type="button"
                  className="vs-btn edit"
                  onClick={() => {
                    const current = supplier;
                    onClose?.();
                    onEdit(current);
                  }}
                >
                  <Pencil size={14} />
                  <span>កែប្រែ (Edit Supplier)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
