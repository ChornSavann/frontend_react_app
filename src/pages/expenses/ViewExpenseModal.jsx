// src/pages/expenses/ViewExpenseModal.jsx
import React, { useEffect } from "react";
import {
  X,
  Wallet,
  FolderKanban,
  User,
  Calendar,
  CreditCard,
  FileText,
  Pencil,
  Trash2,
  Hash,
  DollarSign,
} from "lucide-react";

const css = `
.vex-overlay {
  position: fixed; inset: 0; z-index: 2050;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Cambria', Georgia, 'Noto Sans Khmer', serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: vex-fade .18s ease-out;
}
.vex-overlay *, .vex-overlay *::before, .vex-overlay *::after { box-sizing: border-box; }

.vex-modal {
  width: 100%; max-width: 620px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: vex-pop .22s cubic-bezier(.2, .8, .2, 1);
}

/* header */
.vex-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.vex-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.vex-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.vex-head h3 { margin: 0; font-size: 16px; font-weight: 700; color: #0f1f1d; line-height: 1.25; }
.vex-head p {
  margin: 2px 0 0; font-size: 12.5px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.vex-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.vex-close:hover { background: #eef4f2; color: #0f1f1d; }
.vex-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

/* body */
.vex-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

/* title & chips */
.vex-title-sec { display: flex; flex-direction: column; gap: 9px; }
.vex-title-sec h2 {
  margin: 0; font-size: 20px; font-weight: 700; color: #0f1f1d;
  line-height: 1.3; word-break: break-word;
}
.vex-chips { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.vex-chip {
  display: inline-flex; align-items: center; gap: 5px;
  height: 24px; padding: 0 10px; border-radius: 7px;
  background: #e0f4f1; color: #0b5e58; border: 1px solid #c3e8e2;
  font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums;
}
.vex-chip.ref {
  background: #eef5f3; color: #35504c; border-color: #dce8e4;
}

/* stats cards */
.vex-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.vex-stat {
  padding: 14px 16px; border-radius: 13px;
  background: #fbfdfc; border: 1px solid #e2ece9;
  display: flex; flex-direction: column; gap: 6px;
}
.vex-stat.bad {
  background: #fff5f5; border-color: #fecdca;
}
.vex-stat-label {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 12px; font-weight: 700; color: #6a8280;
}
.vex-stat.bad .vex-stat-label { color: #b42318; }
.vex-stat-val {
  font-size: 24px; font-weight: 800; color: #0f1f1d;
  line-height: 1.15; font-variant-numeric: tabular-nums;
}
.vex-stat.bad .vex-stat-val { color: #b42318; }
.vex-stat-val.date { font-size: 19px; font-weight: 700; }

/* info grid */
.vex-info {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.vex-full { grid-column: 1 / -1; }
.vex-box {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 14px; border-radius: 12px;
  background: #fbfdfc; border: 1px solid #e4edea;
  min-width: 0;
}
.vex-box.top { align-items: flex-start; }
.vex-box-ico {
  width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
  display: grid; place-items: center;
  background: #eef5f3; color: #0f766e; border: 1px solid #dce8e4;
}
.vex-box-body { min-width: 0; flex: 1; }
.vex-box-label {
  display: block; font-size: 12px; font-weight: 700; color: #6a8280;
  margin-bottom: 2px;
}
.vex-box-val {
  display: block; font-size: 13.5px; font-weight: 700; color: #0f1f1d;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.vex-box-val.muted { color: #8aa3a0; font-weight: 500; }
.vex-box-text {
  margin: 2px 0 0; font-size: 13.5px; line-height: 1.55;
  color: #0f1f1d; white-space: pre-wrap; word-break: break-word;
}
.vex-box-text.empty { color: #8aa3a0; font-style: italic; }

/* footer */
.vex-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
}
.vex-foot-r { display: flex; align-items: center; gap: 8px; }
.vex-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 15px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 13px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.vex-btn:not(.primary):not(.danger):hover { background: #f2f7f6; border-color: #bfd3ce; }
.vex-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.vex-btn.primary:hover {
  background: linear-gradient(135deg, #11857c, #0d6962);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.vex-btn.danger {
  color: #b42318; border-color: #fecdca; background: #fff5f5;
}
.vex-btn.danger:hover {
  background: #fee4e2; border-color: #fda29b;
}
.vex-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

@keyframes vex-fade { from { opacity: 0; } }
@keyframes vex-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }

@media (max-width: 540px) {
  .vex-stats, .vex-info { grid-template-columns: 1fr; }
  .vex-foot { flex-wrap: wrap; }
}
`;

const formatDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function InfoBox({ icon: Icon, label, value, muted }) {
  return (
    <div className="vex-box">
      <div className="vex-box-ico">
        <Icon size={17} strokeWidth={2} />
      </div>
      <div className="vex-box-body">
        <span className="vex-box-label">{label}</span>
        <span className={`vex-box-val${muted ? " muted" : ""}`}>{value}</span>
      </div>
    </div>
  );
}

export default function ViewExpenseModal({
  isOpen,
  expense,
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

  if (!isOpen || !expense) return null;

  const amount = parseFloat(expense.amount || 0) || 0;
  const typeObj = expense.expense_type || expense.expenseType || {};
  const title = expense.title || expense.name || typeObj.name || "Expense";
  const refNo =
    expense.reference_no || expense.expense_number || `#${expense.id}`;
  const note = expense.description || expense.notes;

  return (
    <div
      className="vex-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <style>{css}</style>
      <div
        className="vex-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Expense details"
      >
        {/* Header */}
        <div className="vex-head">
          <div className="vex-head-l">
            <div className="vex-ico">
              <Wallet size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>ព័ត៌មានលម្អិតការចំណាយ</h3>
              <p>
                {refNo} · ID #{expense.id}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="vex-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="vex-body">
          {/* Title & Chips */}
          <div className="vex-title-sec">
            <h2>{title}</h2>
            <div className="vex-chips">
              <span className="vex-chip ref">
                <Hash size={12} />
                <span>{refNo}</span>
              </span>
              {typeObj.name && (
                <span className="vex-chip">
                  <FolderKanban size={12} />
                  <span>{typeObj.name}</span>
                </span>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="vex-stats">
            <div className="vex-stat bad">
              <span className="vex-stat-label">
                <DollarSign size={14} />
                <span>ទឹកប្រាក់ចំណាយ</span>
              </span>
              <span className="vex-stat-val">
                -$
                {amount.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>

            <div className="vex-stat">
              <span className="vex-stat-label">
                <Calendar size={14} />
                <span>កាលបរិច្ឆេទ</span>
              </span>
              <span className="vex-stat-val date">
                {formatDate(
                  expense.expense_date || expense.date || expense.created_at,
                )}
              </span>
            </div>
          </div>

          {/* Info Cards */}
          <div className="vex-info">
            <InfoBox
              icon={FolderKanban}
              label="ប្រភេទការចំណាយ (Type)"
              value={typeObj.name || "-"}
              muted={!typeObj.name}
            />
            <InfoBox
              icon={CreditCard}
              label="វិធីទូទាត់ (Payment)"
              value={String(expense.payment_method || "cash").toUpperCase()}
            />

            <div className="vex-full">
              <InfoBox
                icon={User}
                label="អ្នកកត់ត្រា (Recorded by)"
                value={expense.user?.name || "Admin"}
              />
            </div>

            <div className="vex-full">
              <div className="vex-box top">
                <div className="vex-box-ico">
                  <FileText size={17} strokeWidth={2} />
                </div>
                <div className="vex-box-body">
                  <span className="vex-box-label">ការពិពណ៌នា / កំណត់ចំណាំ</span>
                  <p className={`vex-box-text${note ? "" : " empty"}`}>
                    {note || "គ្មានការពិពណ៌នាបន្ថែមទេ។"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="vex-foot">
          {onDelete ? (
            <button
              type="button"
              className="vex-btn danger"
              onClick={() => {
                const cur = expense;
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

          <div className="vex-foot-r">
            <button type="button" className="vex-btn" onClick={onClose}>
              បិទ
            </button>
            {onEdit && (
              <button
                type="button"
                className="vex-btn primary"
                onClick={() => {
                  const cur = expense;
                  onClose?.();
                  onEdit(cur);
                }}
              >
                <Pencil size={14} />
                <span>កែប្រែការចំណាយនេះ</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
