// src/pages/units/EditUnitModal.jsx
import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  Pencil,
  Scale,
  Layers,
  AlertCircle,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { updateUnit } from '../../services/unitService';

const css = `
.eu-overlay {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: eu-fade .18s ease-out;
}
.eu-overlay *, .eu-overlay *::before, .eu-overlay *::after { box-sizing: border-box; }

.eu-modal {
  width: 100%; max-width: 520px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: eu-pop .22s cubic-bezier(.2, .8, .2, 1);
}

.eu-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.eu-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.eu-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.eu-head h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0f1f1d; line-height: 1.25; }
.eu-head p { margin: 1px 0 0; font-size: 12px; color: #6a8280; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.eu-head p b { color: #35504c; font-weight: 700; }
.eu-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.eu-close:hover { background: #eef4f2; color: #0f1f1d; }
.eu-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.eu-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

.eu-err {
  display: flex; align-items: center; gap: 9px;
  background: #fff1f0; border: 1px solid #fecdca; color: #b42318;
  padding: 10px 13px; border-radius: 10px; font-size: 12.5px; font-weight: 600;
}

.eu-sec {
  padding: 14px; border: 1px solid #e6eeec; border-radius: 12px; background: #fbfdfc;
  display: flex; flex-direction: column; gap: 12px;
}
.eu-sec-title {
  margin: 0; font-size: 11.5px; font-weight: 700; color: #6a8280;
  display: flex; align-items: center; gap: 6px; letter-spacing: .2px;
}

.eu-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.eu-full { grid-column: 1 / -1; }

.eu-lab {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 5px; font-size: 12px; font-weight: 600; color: #1e3532;
}
.eu-lab em { color: #dc2626; font-style: normal; margin-left: 2px; }

.eu-in, .eu-sel {
  width: 100%; height: 38px; padding: 0 11px;
  border-radius: 10px; border: 1.5px solid #dce8e5;
  font-family: inherit; font-size: 13px; color: #0f1f1d;
  background: #fff; color-scheme: light; outline: none;
  transition: border-color .15s, box-shadow .15s, background .15s;
}
.eu-in::placeholder { color: #94a9a6; font-size: 12.5px; }
.eu-in:hover:not(:disabled), .eu-sel:hover:not(:disabled) { border-color: #b7cfc9; }
.eu-in:focus, .eu-sel:focus { border-color: #0f766e; box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12); }
.eu-in:disabled, .eu-sel:disabled { background: #f1f6f5; color: #8aa3a0; cursor: not-allowed; }
.eu-sel {
  padding-right: 28px; appearance: none; cursor: pointer;
  background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236a8280' stroke-width='3' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 10px center;
}
.eu-sel:disabled { background-color: #f1f6f5; }

.eu-ops { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.eu-op-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 38px;
  display: flex; align-items: center; justify-content: center; gap: 6px;
  border-radius: 10px; border: 1.5px solid #dce8e5; background: #fff;
  font-size: 12.5px; font-weight: 700; color: #4b6662;
  transition: border-color .15s, background .15s, color .15s;
}
.eu-op-btn:not(.on):hover:not(:disabled) { border-color: #b7cfc9; }
.eu-op-btn.on { border-color: #0f766e; background: #e0f4f1; color: #0b5e58; }
.eu-op-btn:disabled { opacity: .5; cursor: not-allowed; background: #f1f6f5; }
.eu-op-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.eu-quick { display: flex; gap: 5px; flex-wrap: wrap; margin-top: 7px; }
.eu-chip {
  all: unset; cursor: pointer; padding: 3px 9px; border-radius: 7px;
  font-size: 11px; font-weight: 600; color: #35504c; background: #eef4f2;
  transition: background .15s, color .15s;
}
.eu-chip:not(.on):hover:not(:disabled) { background: #dcebe7; color: #0f1f1d; }
.eu-chip.on { background: #0f766e; color: #fff; }
.eu-chip:disabled { opacity: .45; cursor: not-allowed; }

.eu-preview {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 12px 15px; border-radius: 12px; color: #f4faf8;
  background:
    radial-gradient(180px 80px at 100% 0%, rgba(200, 241, 105, 0.2), transparent 65%),
    linear-gradient(145deg, #0f2d2e, #0a1f20);
}
.eu-flow { display: flex; align-items: center; gap: 9px; font-size: 13px; font-weight: 700; min-width: 0; }
.eu-flow b { color: #c8f169; font-weight: 800; }
.eu-flow svg { color: #7fa09b; flex-shrink: 0; }
.eu-preview-tag {
  padding: 3px 9px; border-radius: 99px; font-size: 10.5px; font-weight: 700;
  background: rgba(200, 241, 105, 0.16); color: #c8f169; white-space: nowrap; flex-shrink: 0;
}

.eu-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; justify-content: flex-end; gap: 8px;
}
.eu-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 16px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.eu-btn:not(.primary):hover:not(:disabled) { background: #f2f7f6; border-color: #bfd3ce; }
.eu-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.eu-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.eu-btn:disabled { opacity: .6; cursor: not-allowed; }
.eu-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.eu-spin { animation: eu-rot .8s linear infinite; }
@keyframes eu-rot { to { transform: rotate(360deg); } }
@keyframes eu-fade { from { opacity: 0; } }
@keyframes eu-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }

@media (max-width: 520px) {
  .eu-grid { grid-template-columns: 1fr; }
}
`;

const QUICK_VALUES = [6, 12, 24, 50, 100];

export default function EditUnitModal({ isOpen, unit, onClose, onSuccess, existingUnits = [] }) {
  const [form, setForm] = useState({
    name: '',
    short_name: '',
    base_unit_id: '',
    operator: '*',
    value: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen || !unit) return;
    setForm({
      name: unit.name || '',
      short_name: unit.short_name || '',
      base_unit_id: unit.base_unit_id ? String(unit.base_unit_id) : '',
      operator: unit.operator || '*',
      value: unit.value ?? '',
    });
    setErrorMsg('');
  }, [isOpen, unit]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, submitting, onClose]);

  if (!isOpen || !unit) return null;

  const isDerived = Boolean(form.base_unit_id);
  const availableBases = existingUnits.filter((u) => u.id !== unit.id);
  const selectedBase = availableBases.find((u) => String(u.id) === String(form.base_unit_id));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!unit?.id) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const payload = {
        name: form.name.trim(),
        short_name: form.short_name.trim() || form.name.trim(),
        base_unit_id: form.base_unit_id ? Number(form.base_unit_id) : null,
        operator: form.base_unit_id ? form.operator : '*',
        value: form.base_unit_id && form.value !== '' ? Number(form.value) : null,
      };

      await updateUnit(unit.id, payload);
      onSuccess?.();
      onClose?.();
    } catch (err) {
      if (err?.errors) {
        const firstErr = Object.values(err.errors)[0];
        setErrorMsg(Array.isArray(firstErr) ? firstErr[0] : String(firstErr));
      } else {
        setErrorMsg(err?.message || 'បរាជ័យក្នុងការកែប្រែឯកតាទំនិញ');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const unitLabel = form.name.trim() || unit.name || 'ឯកតា';
  const baseLabel = selectedBase ? selectedBase.name : 'Base Unit';
  const opSym = form.operator === '/' ? '÷' : '×';
  const valShow = form.value !== '' ? form.value : '?';

  return (
    <div
      className="eu-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <style>{css}</style>
      <form
        className="eu-modal"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Edit unit"
      >
        {/* Header */}
        <div className="eu-head">
          <div className="eu-head-l">
            <div className="eu-ico">
              <Pencil size={17} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>កែប្រែឯកតាទំនិញ</h3>
              <p>
                កែប្រែ៖ <b>{unit.name}</b> (ID: #{unit.id})
              </p>
            </div>
          </div>
          <button
            type="button"
            className="eu-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="eu-body">
          {errorMsg && (
            <div className="eu-err" role="alert">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Basic info */}
          <div className="eu-sec">
            <h4 className="eu-sec-title">
              <Scale size={13} /> ព័ត៌មានឯកតា (Unit Info)
            </h4>
            <div className="eu-grid">
              <div>
                <label className="eu-lab" htmlFor="eu-name">
                  <span>ឈ្មោះឯកតា (Unit Name)<em>*</em></span>
                </label>
                <input
                  id="eu-name"
                  className="eu-in"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  autoFocus
                  placeholder="ឧ. កញ្ចប់, កំប៉ុង, កេស"
                />
              </div>

              <div>
                <label className="eu-lab" htmlFor="eu-short">
                  <span>ឈ្មោះកាត់ (Short Name)<em>*</em></span>
                </label>
                <input
                  id="eu-short"
                  className="eu-in"
                  type="text"
                  name="short_name"
                  value={form.short_name}
                  onChange={handleChange}
                  required
                  placeholder="ឧ. pcs, box, kg"
                />
              </div>
            </div>
          </div>

          {/* Conversion */}
          <div className="eu-sec">
            <h4 className="eu-sec-title">
              <Layers size={13} /> ទំនាក់ទំនងឯកតា (Optional Conversion)
            </h4>
            <div className="eu-grid">
              <div className="eu-full">
                <label className="eu-lab" htmlFor="eu-base">
                  <span>ឯកតាមូលដ្ឋាន (Base Unit)</span>
                </label>
                <select
                  id="eu-base"
                  className="eu-sel"
                  name="base_unit_id"
                  value={form.base_unit_id}
                  onChange={handleChange}
                >
                  <option value="">-- គ្មាន (Base Unit ផ្ទាល់ខ្លួន) --</option>
                  {availableBases.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} {u.short_name ? `(${u.short_name})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="eu-lab">
                  <span>សញ្ញា (Operator)</span>
                </label>
                <div className="eu-ops">
                  <button
                    type="button"
                    className={`eu-op-btn${form.operator === '*' ? ' on' : ''}`}
                    disabled={!isDerived}
                    onClick={() => setForm((prev) => ({ ...prev, operator: '*' }))}
                  >
                    × គុណ
                  </button>
                  <button
                    type="button"
                    className={`eu-op-btn${form.operator === '/' ? ' on' : ''}`}
                    disabled={!isDerived}
                    onClick={() => setForm((prev) => ({ ...prev, operator: '/' }))}
                  >
                    ÷ ចែក
                  </button>
                </div>
              </div>

              <div>
                <label className="eu-lab" htmlFor="eu-val">
                  <span>តម្លៃ (Value)</span>
                </label>
                <input
                  id="eu-val"
                  className="eu-in"
                  type="number"
                  step="0.01"
                  min="0"
                  name="value"
                  value={form.value}
                  onChange={handleChange}
                  disabled={!isDerived}
                  placeholder="ឧ. 24"
                  style={{ fontWeight: 700 }}
                />
              </div>

              <div className="eu-full" style={{ marginTop: -4 }}>
                <div className="eu-quick">
                  {QUICK_VALUES.map((n) => (
                    <button
                      type="button"
                      key={n}
                      disabled={!isDerived}
                      className={`eu-chip${String(form.value) === String(n) ? ' on' : ''}`}
                      onClick={() => setForm((prev) => ({ ...prev, value: String(n) }))}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Live Preview */}
          <div className="eu-preview" aria-live="polite">
            <div className="eu-flow">
              {isDerived ? (
                <>
                  <span>1 {unitLabel}</span>
                  <ArrowRight size={15} />
                  <span>
                    <b>{opSym} {valShow}</b> {baseLabel}
                  </span>
                </>
              ) : (
                <>
                  <span>{unitLabel}</span>
                  {form.short_name.trim() && (
                    <span style={{ color: '#9db8b4', fontWeight: 600 }}>
                      ({form.short_name.trim()})
                    </span>
                  )}
                </>
              )}
            </div>
            <span className="eu-preview-tag">
              {isDerived ? 'Derived Unit' : 'Base Unit'}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="eu-foot">
          <button type="button" className="eu-btn" onClick={onClose} disabled={submitting}>
            បោះបង់
          </button>
          <button type="submit" className="eu-btn primary" disabled={submitting}>
            {submitting ? <Loader2 size={15} className="eu-spin" /> : <Save size={15} />}
            <span>{submitting ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកការកែប្រែ (Update)'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}