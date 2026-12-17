// src/pages/expenses/ViewExpenseTypeModal.jsx
import React, { useEffect } from "react";
import {
  X,
  FolderKanban,
  FileText,
  Calendar,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
  Hash,
  Wallet,
} from "lucide-react";

const css = `
.vet-overlay {
  position: fixed; inset: 0; z-index: 2050;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Cambria', Georgia, 'Noto Sans Khmer', serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: vet-fade .18s ease-out;
}
.vet-overlay *, .vet-overlay *::before, .vet-overlay *::after { box-sizing: border-box; }

.vet-modal {
  width: 100%; max-width: 540px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: vet-pop .22s cubic-bezier(.2, .8, .2, 1);
}

/* header */
.vet-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.vet-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.vet-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.vet-head h3 { margin: 0; font-size: 16px; font-weight: 700; color: #0f1f1d; line-height: 1.25; }
.vet-head p {
  margin: 2px 0 0; font-size: 12.5px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.vet-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.vet-close:hover { background: #eef4f2; color: #0f1f1d; }
.vet-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

/* body */
.vet-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

/* hero banner */
.vet-hero {
  display: flex; align-items: center; gap: 15px;
  padding: 14px 16px; border-radius: 14px;
  background: #fbfdfc; border: 1px solid #e2ece9;
}
.vet-badge-ico {
  width: 64px; height: 64px; border-radius: 16px; flex-shrink: 0;
  display: grid; place-items: center;
  background: #e3eeff; color: #2563eb;
  border: 1px solid #c7dcff;
}
.vet-hero-info { flex: 1; min-width: 0; }
.vet-title-row {
  display: flex; align-items: center; gap: 9px; flex-wrap: wrap;
}
.vet-hero-info h2 {
  margin: 0; font-size: 20px; font-weight: 700; color: #0f1f1d;
  line-height: 1.25; word-break: break-word;
}
.vet-status {
  display: inline-flex; align-items: center; gap: 5px;
  height: 24px; padding: 0 10px; border-radius: 99px;
  font-size: 12px; font-weight: 700; white-space: nowrap;
}
.vet-status.on {
  background: #e7f8ee; color: #15803d; border: 1px solid #cdeed9;
}
.vet-status.off {
  background: #f1f5f4; color: #5f7773; border: 1px solid #dce6e3;
}
.vet-chips {
  display: flex; align-items: center; gap: 7px; flex-wrap: wrap;
  margin-top: 9px;
}
.vet-chip {
  display: inline-flex; align-items: center; gap: 5px;
  height: 24px; padding: 0 10px; border-radius: 7px;
  background: #e0f4f1; color: #0b5e58; border: 1px solid #c3e8e2;
  font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums;
}
.vet-chip.id {
  background: #eef5f3; color: #35504c; border-color: #dce8e4;
}

/* description box */
.vet-box {
  display: flex; align-items: flex-start; gap: 12px;
  padding: 14px; border-radius: 13px;
  background: #fbfdfc; border: 1px solid #e4edea;
}
.vet-box-ico {
  width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
  display: grid; place-items: center;
  background: #eef5f3; color: #0f766e; border: 1px solid #dce8e4;
}
.vet-box-body { min-width: 0; flex: 1; }
.vet-box-label {
  display: block; font-size: 12px; font-weight: 700; color: #6a8280;
  margin-bottom: 4px;
}
.vet-box-text {
  margin: 0; font-size: 13.5px; line-height: 1.55;
  color: #0f1f1d; white-space: pre-wrap; word-break: break-word;
}
.vet-box-text.empty {
  color: #8aa3a0; font-style: italic;
}

/* timestamps */
.vet-meta {
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: 8px 16px;
  padding: 11px 14px; border-radius: 11px;
  background: #f4f9f7; border: 1px solid #e2ece9;
  font-size: 12.5px; color: #5b7873;
}
.vet-meta-item { display: inline-flex; align-items: center; gap: 6px; }
.vet-meta-item b { color: #0f1f1d; font-weight: 700; }

/* footer */
.vet-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
}
.vet-foot-r { display: flex; align-items: center; gap: 8px; }
.vet-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 15px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 13px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.vet-btn:not(.primary):not(.danger):hover { background: #f2f7f6; border-color: #bfd3ce; }
.vet-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.vet-btn.primary:hover {
  background: linear-gradient(135deg, #11857c, #0d6962);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.vet-btn.danger {
  color: #b42318; border-color: #fecdca; background: #fff5f5;
}
.vet-btn.danger:hover {
  background: #fee4e2; border-color: #fda29b;
}
.vet-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

@keyframes vet-fade { from { opacity: 0; } }
@keyframes vet-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }

@media (max-width: 520px) {
  .vet-hero { flex-direction: column; align-items: flex-start; }
  .vet-foot { flex-wrap: wrap; }
}
`;

const formatDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function ViewExpenseTypeModal({
  isOpen,
  expenseType,
  onClose,
  onEdit,
  onDelete,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !expenseType) return null;

  const active = Number(expenseType.is_active ?? 1) === 1;
  const hasCount =
    expenseType.expenses_count !== undefined &&
    expenseType.expenses_count !== null;

  return (
    <div
      className="vet-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <style>{css}</style>
      <div
        className="vet-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Expense type details"
      >
        {/* Header */}
        <div className="vet-head">
          <div className="vet-head-l">
            <div className="vet-ico">
              <FolderKanban size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>ព័ត៌មានលម្អិតប្រភេទការចំណាយ</h3>
              <p>Expense Type Details </p>
            </div>
          </div>
          <button
            type="button"
            className="vet-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="vet-body">
          {/* Hero */}
          <div className="vet-hero">
            <div className="vet-badge-ico">
              <FolderKanban size={28} strokeWidth={2} />
            </div>
            <div className="vet-hero-info">
              <div className="vet-title-row">
                <h2>{expenseType.name}</h2>
                {active ? (
                  <span className="vet-status on">
                    <CheckCircle2 size={13} />
                    <span>Active</span>
                  </span>
                ) : (
                  <span className="vet-status off">
                    <XCircle size={13} />
                    <span>Inactive</span>
                  </span>
                )}
              </div>
              {/* <div className="vet-chips">
                <span className="vet-chip id">
                  <Hash size={12} />
                  <span>{expenseType.id}</span>
                </span>
                {hasCount && (
                  <span className="vet-chip">
                    <Wallet size={12} />
                    <span>{expenseType.expenses_count} expenses</span>
                  </span>
                )}
              </div> */}
            </div>
          </div>

          {/* Description */}
          <div className="vet-box">
            <div className="vet-box-ico">
              <FileText size={17} strokeWidth={2} />
            </div>
            <div className="vet-box-body">
              <span className="vet-box-label">ការពិពណ៌នា (Description)</span>
              <p
                className={`vet-box-text${expenseType.description ? "" : " empty"}`}
              >
                {expenseType.description || "មិនមានការពិពណ៌នាទេ។"}
              </p>
            </div>
          </div>

          {/* Timestamps */}
          <div className="vet-meta">
            <span className="vet-meta-item">
              <Calendar size={13} />
              <span>
                ថ្ងៃបង្កើត៖ <b>{formatDate(expenseType.created_at)}</b>
              </span>
            </span>
            <span className="vet-meta-item">
              <Calendar size={13} />
              <span>
                កែប្រែ៖ <b>{formatDate(expenseType.updated_at)}</b>
              </span>
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="vet-foot">
          {onDelete ? (
            <button
              type="button"
              className="vet-btn danger"
              onClick={() => {
                const cur = expenseType;
                onClose?.();
                onDelete(cur);
              }}
            >
              <Trash2 size={14} />
              <span>លុប</span>
            </button>
          ) : (
            <div />
          )}

          <div className="vet-foot-r">
            <button type="button" className="vet-btn" onClick={onClose}>
              បិទ
            </button>
            {onEdit && (
              <button
                type="button"
                className="vet-btn primary"
                onClick={() => {
                  const cur = expenseType;
                  onClose?.();
                  onEdit(cur);
                }}
              >
                <Pencil size={14} />
                <span>កែប្រែ</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
