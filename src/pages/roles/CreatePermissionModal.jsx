// src/pages/roles/CreatePermissionModal.jsx
import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  Lock,
  FileText,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { createPermission } from '../../services/rolePermissionService';

const css = `
.cp-overlay {
  position: fixed; inset: 0; z-index: 2100;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: cp-fade .18s ease-out;
}
.cp-overlay *, .cp-overlay *::before, .cp-overlay *::after { box-sizing: border-box; }

.cp-modal {
  width: 100%; max-width: 520px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: cp-pop .22s cubic-bezier(.2, .8, .2, 1);
}

/* header */
.cp-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.cp-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.cp-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.cp-head h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0f1f1d; line-height: 1.25; }
.cp-head p {
  margin: 1px 0 0; font-size: 12px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.cp-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.cp-close:hover { background: #eef4f2; color: #0f1f1d; }
.cp-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

/* body */
.cp-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

.cp-err {
  display: flex; align-items: flex-start; gap: 9px;
  padding: 10px 13px; border-radius: 10px;
  background: #fff5f5; border: 1px solid #fecdca;
  color: #b42318; font-size: 12.5px; font-weight: 600; line-height: 1.45;
}
.cp-err svg { flex-shrink: 0; margin-top: 1px; }

.cp-field { display: flex; flex-direction: column; gap: 6px; }
.cp-label {
  font-size: 12px; font-weight: 700; color: #264945;
  display: inline-flex; align-items: center; gap: 4px;
}
.cp-label .req { color: #d92d20; }

.cp-input-wrap { position: relative; display: flex; align-items: center; }
.cp-input-wrap.area { align-items: flex-start; }
.cp-lead {
  position: absolute; left: 11px; color: #7c9793; pointer-events: none;
  display: grid; place-items: center;
}
.cp-input-wrap.area .cp-lead { top: 11px; }

.cp-input, .cp-textarea {
  width: 100%; padding: 0 12px 0 36px;
  border-radius: 10px; border: 1px solid #d5e2df;
  background: #f9fcfb; color: #0f1f1d;
  font: inherit; font-size: 13px; font-weight: 500;
  outline: none; color-scheme: light;
  transition: border-color .15s, box-shadow .15s, background .15s;
}
.cp-input { height: 39px; }
.cp-textarea {
  padding: 10px 12px 10px 36px;
  min-height: 86px;
  resize: vertical;
  line-height: 1.5;
}
.cp-input::placeholder, .cp-textarea::placeholder { color: #90a8a4; }
.cp-input:hover, .cp-textarea:hover { border-color: #b7ccc7; }
.cp-input:focus, .cp-textarea:focus {
  background: #fff; border-color: #0f766e;
  box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12);
}

.cp-hint {
  font-size: 11.5px; color: #6a8280; margin-top: -1px;
}
.cp-hint code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px; color: #0f766e;
  background: #e6f5f2; padding: 1px 5px; border-radius: 5px;
}

/* footer */
.cp-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; align-items: center; justify-content: flex-end; gap: 8px;
}
.cp-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 15px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.cp-btn:not(.primary):hover:not(:disabled) { background: #f2f7f6; border-color: #bfd3ce; }
.cp-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.cp-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.cp-btn:disabled { opacity: .6; cursor: not-allowed; }
.cp-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }
.cp-spin { animation: cp-rot .8s linear infinite; }

@keyframes cp-fade { from { opacity: 0; } }
@keyframes cp-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }
@keyframes cp-rot { to { transform: rotate(360deg); } }

@media (max-width: 520px) {
  .cp-body { padding: 14px; }
  .cp-head, .cp-foot { padding: 12px 14px; }
}
`;

export default function CreatePermissionModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm({ name: '', description: '' });
      setErrorMsg('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, submitting, onClose]);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      await createPermission({
        name: form.name.trim(),
        description: form.description.trim(),
      });
      onSuccess?.();
      onClose?.();
    } catch (err) {
      if (err?.errors) {
        const first = Object.values(err.errors)[0];
        setErrorMsg(Array.isArray(first) ? first[0] : String(first));
      } else {
        setErrorMsg(err?.message || 'បរាជ័យក្នុងការបង្កើត Permission ថ្មី');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="cp-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <style>{css}</style>
      <form
        className="cp-modal"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Create permission"
      >
        {/* Header */}
        <div className="cp-head">
          <div className="cp-head-l">
            <div className="cp-ico">
              <Lock size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>បង្កើតសិទ្ធិថ្មី</h3>
              <p>Create Permission · បន្ថែមសិទ្ធិសម្រាប់គ្រប់គ្រងមុខងារប្រព័ន្ធ</p>
            </div>
          </div>
          <button
            type="button"
            className="cp-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="cp-body">
          {errorMsg && (
            <div className="cp-err" role="alert">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="cp-field">
            <label className="cp-label" htmlFor="cp-name">
              ឈ្មោះសិទ្ធិ (Permission Name) <span className="req">*</span>
            </label>
            <div className="cp-input-wrap">
              <span className="cp-lead">
                <Lock size={15} />
              </span>
              <input
                id="cp-name"
                className="cp-input"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="ឧ. create-product, view-reports..."
                autoFocus
              />
            </div>
            <span className="cp-hint">
              គួរប្រើទម្រង់ <code>action-module</code> ដើម្បីឱ្យប្រព័ន្ធដាក់ក្រុមស្វ័យប្រវត្តិ
            </span>
          </div>

          <div className="cp-field">
            <label className="cp-label" htmlFor="cp-desc">
              បរិយាយ (Description)
            </label>
            <div className="cp-input-wrap area">
              <span className="cp-lead">
                <FileText size={15} />
              </span>
              <textarea
                id="cp-desc"
                className="cp-textarea"
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                placeholder="ពណ៌នាពីសិទ្ធិនេះ..."
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="cp-foot">
          <button
            type="button"
            className="cp-btn"
            onClick={onClose}
            disabled={submitting}
          >
            បោះបង់
          </button>
          <button
            type="submit"
            className="cp-btn primary"
            disabled={submitting}
          >
            {submitting ? (
              <Loader2 size={15} className="cp-spin" />
            ) : (
              <Save size={15} />
            )}
            <span>{submitting ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}