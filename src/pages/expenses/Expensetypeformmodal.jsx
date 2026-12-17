// src/pages/expenses/ExpenseTypeFormModal.jsx
// Shared form used by CreateExpenseTypeModal and EditExpenseTypeModal
import React, { useState, useEffect } from "react";
import {
  X,
  Save,
  FolderPlus,
  FolderKanban,
  FileText,
  Pencil,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  createExpenseType,
  updateExpenseType,
} from "../../services/expenseService";

const css = `
.etf-overlay {
  position: fixed; inset: 0; z-index: 2100;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Cambria', Georgia, 'Noto Sans Khmer', serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: etf-fade .18s ease-out;
}
.etf-overlay *, .etf-overlay *::before, .etf-overlay *::after { box-sizing: border-box; }

.etf-modal {
  width: 100%; max-width: 540px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: etf-pop .22s cubic-bezier(.2, .8, .2, 1);
}

/* header */
.etf-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.etf-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.etf-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.etf-head h3 { margin: 0; font-size: 16px; font-weight: 700; color: #0f1f1d; line-height: 1.25; }
.etf-head p {
  margin: 2px 0 0; font-size: 12.5px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.etf-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.etf-close:hover { background: #eef4f2; color: #0f1f1d; }
.etf-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

/* body */
.etf-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

.etf-err {
  display: flex; align-items: flex-start; gap: 9px;
  padding: 10px 13px; border-radius: 10px;
  background: #fff5f5; border: 1px solid #fecdca;
  color: #b42318; font-size: 13px; font-weight: 600; line-height: 1.45;
}
.etf-err svg { flex-shrink: 0; margin-top: 2px; }

.etf-sec {
  padding: 14px;
  border-radius: 13px;
  background: #fbfdfc;
  border: 1px solid #e4edea;
  display: flex; flex-direction: column; gap: 13px;
}
.etf-sec-title {
  margin: 0; font-size: 12.5px; font-weight: 700; color: #264945;
  display: inline-flex; align-items: center; gap: 7px;
}

.etf-field { display: flex; flex-direction: column; gap: 6px; }
.etf-label {
  font-size: 12.5px; font-weight: 700; color: #264945;
  display: inline-flex; align-items: center; gap: 4px;
}
.etf-label .req { color: #d92d20; }

.etf-input-wrap { position: relative; display: flex; align-items: center; }
.etf-input-wrap.area { align-items: flex-start; }
.etf-lead {
  position: absolute; left: 11px; color: #7c9793; pointer-events: none;
  display: grid; place-items: center;
}
.etf-input-wrap.area .etf-lead { top: 11px; }

.etf-input, .etf-textarea {
  width: 100%; padding: 0 12px 0 36px;
  border-radius: 10px; border: 1px solid #d5e2df;
  background: #fff; color: #0f1f1d;
  font: inherit; font-size: 13.5px; font-weight: 500;
  outline: none; color-scheme: light;
  transition: border-color .15s, box-shadow .15s, background .15s;
}
.etf-input { height: 39px; }
.etf-textarea {
  padding: 10px 12px 10px 36px;
  min-height: 86px;
  resize: vertical;
  line-height: 1.5;
}
.etf-input::placeholder, .etf-textarea::placeholder { color: #90a8a4; }
.etf-input:hover, .etf-textarea:hover { border-color: #b7ccc7; }
.etf-input:focus, .etf-textarea:focus {
  border-color: #0f766e;
  box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12);
}

/* switch card */
.etf-switch {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 14px; border-radius: 12px;
  background: #f4faf8; border: 1px solid #d5e6e2;
  cursor: pointer; user-select: none;
  transition: border-color .15s, background .15s;
}
.etf-switch:hover { border-color: #b7d7d0; background: #eef7f5; }
.etf-switch input {
  position: absolute; opacity: 0; pointer-events: none;
}
.etf-track {
  position: relative; width: 42px; height: 24px; border-radius: 99px;
  background: #cbd8d5; flex-shrink: 0;
  transition: background .18s ease;
}
.etf-track::after {
  content: ''; position: absolute; top: 3px; left: 3px;
  width: 18px; height: 18px; border-radius: 50%;
  background: #fff; box-shadow: 0 1px 3px rgba(10, 31, 32, 0.22);
  transition: transform .18s cubic-bezier(.2, .8, .2, 1);
}
.etf-switch input:checked + .etf-track { background: #0f766e; }
.etf-switch input:checked + .etf-track::after { transform: translateX(18px); }
.etf-switch input:focus-visible + .etf-track {
  outline: 2px solid #0f766e; outline-offset: 2px;
}
.etf-sw-text { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.etf-sw-text b { font-size: 13px; font-weight: 700; color: #0f1f1d; }
.etf-sw-text small { font-size: 12px; color: #5b7873; line-height: 1.35; }

/* footer */
.etf-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; align-items: center; justify-content: flex-end; gap: 8px;
}
.etf-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 15px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 13px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.etf-btn:not(.primary):hover:not(:disabled) { background: #f2f7f6; border-color: #bfd3ce; }
.etf-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.etf-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.etf-btn:disabled { opacity: .6; cursor: not-allowed; }
.etf-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }
.etf-spin { animation: etf-rot .8s linear infinite; }

@keyframes etf-fade { from { opacity: 0; } }
@keyframes etf-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }
@keyframes etf-rot { to { transform: rotate(360deg); } }

@media (max-width: 520px) {
  .etf-body { padding: 14px; }
  .etf-head, .etf-foot { padding: 12px 14px; }
}
`;

export default function ExpenseTypeFormModal({
  mode = "create",
  isOpen,
  expenseType,
  onClose,
  onSuccess,
}) {
  const isEdit = mode === "edit";
  const [form, setForm] = useState({ name: "", description: "", is_active: 1 });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg("");
    if (isEdit && expenseType) {
      setForm({
        name: expenseType.name || "",
        description: expenseType.description || "",
        is_active: Number(expenseType.is_active ?? 1) === 1 ? 1 : 0,
      });
    } else {
      setForm({ name: "", description: "", is_active: 1 });
    }
  }, [isOpen, isEdit, expenseType]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !submitting) onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, submitting, onClose]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({
      ...p,
      [name]: type === "checkbox" ? (checked ? 1 : 0) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEdit && !expenseType?.id) return;
    setSubmitting(true);
    setErrorMsg("");
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description || null,
        is_active: form.is_active ? 1 : 0,
      };
      if (isEdit) await updateExpenseType(expenseType.id, payload);
      else await createExpenseType(payload);
      onSuccess?.();
      onClose?.();
    } catch (err) {
      if (err?.errors) {
        const first = Object.values(err.errors)[0];
        setErrorMsg(Array.isArray(first) ? first[0] : String(first));
      } else {
        setErrorMsg(
          err?.message ||
            (isEdit
              ? "បរាជ័យក្នុងការកែប្រែប្រភេទការចំណាយ"
              : "បរាជ័យក្នុងការបង្កើតប្រភេទការចំណាយ"),
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || (isEdit && !expenseType)) return null;
  const Icon = isEdit ? Pencil : FolderPlus;

  return (
    <div
      className="etf-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <style>{css}</style>
      <form
        className="etf-modal"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? "Edit expense type" : "Create expense type"}
      >
        {/* Header */}
        <div className="etf-head">
          <div className="etf-head-l">
            <div className="etf-ico">
              <Icon size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>
                {isEdit ? "កែប្រែប្រភេទការចំណាយ" : "បន្ថែមប្រភេទការចំណាយ"}
              </h3>
              <p>
                {isEdit
                  ? `${expenseType.name} · ID #${expenseType.id}`
                  : "Create Expense Type · ឧ. ថ្លៃទឹកភ្លើង, ថ្លៃជួលហាង, ប្រាក់ខែបុគ្គលិក..."}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="etf-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="etf-body">
          {errorMsg && (
            <div className="etf-err" role="alert">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          <section className="etf-sec">
            <h4 className="etf-sec-title">
              <FolderKanban size={14} color="#0f766e" />
              <span>ព័ត៌មានប្រភេទ (Type Information)</span>
            </h4>

            <div className="etf-field">
              <label className="etf-label" htmlFor="etf-name">
                ឈ្មោះប្រភេទការចំណាយ (Type Name) <span className="req">*</span>
              </label>
              <div className="etf-input-wrap">
                <span className="etf-lead">
                  <FolderKanban size={15} />
                </span>
                <input
                  id="etf-name"
                  className="etf-input"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="ឧ. ថ្លៃទឹកភ្លើង និងអ៊ីនធឺណិត"
                  autoFocus
                />
              </div>
            </div>

            <div className="etf-field">
              <label className="etf-label" htmlFor="etf-desc">
                ការពិពណ៌នា (Description)
              </label>
              <div className="etf-input-wrap area">
                <span className="etf-lead">
                  <FileText size={15} />
                </span>
                <textarea
                  id="etf-desc"
                  className="etf-textarea"
                  name="description"
                  rows={3}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="បញ្ចូលព័ត៌មានលម្អិតអំពីប្រភេទការចំណាយនេះ..."
                />
              </div>
            </div>
          </section>

          <label className="etf-switch">
            <input
              type="checkbox"
              name="is_active"
              checked={Number(form.is_active) === 1}
              onChange={handleChange}
            />
            <span className="etf-track" />
            <span className="etf-sw-text">
              <b>ដាក់ឱ្យដំណើរការ (Active)</b>
              <small>អាចជ្រើសរើសប្រភេទនេះពេលកត់ត្រាការចំណាយ</small>
            </span>
          </label>
        </div>

        {/* Footer */}
        <div className="etf-foot">
          <button
            type="button"
            className="etf-btn"
            onClick={onClose}
            disabled={submitting}
          >
            បោះបង់
          </button>
          <button
            type="submit"
            className="etf-btn primary"
            disabled={submitting}
          >
            {submitting ? (
              <Loader2 size={15} className="etf-spin" />
            ) : (
              <Save size={15} />
            )}
            <span>
              {submitting
                ? "កំពុងរក្សាទុក..."
                : isEdit
                  ? "រក្សាទុកការកែប្រែ"
                  : "រក្សាទុក"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
