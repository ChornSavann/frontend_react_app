// src/pages/units/CreateUnitModal.jsx
import React, { useState, useEffect } from "react";
import {
  X,
  Save,
  Scale,
  AlertCircle,
  Loader2,
  ArrowRight,
  Layers,
} from "lucide-react";
import { createUnit } from "../../services/unitService";

const css = `
.cu-overlay {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: cu-fade .18s ease-out;
}
.cu-overlay *, .cu-overlay *::before, .cu-overlay *::after { box-sizing: border-box; }
.cu-btn:not(.primary):hover:not(:disabled) {
  background: #f2f7f6;
  border-color: #bfd3ce;
}
.cu-btn.primary {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.cu-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.cu-modal {
  width: 100%; max-width: 520px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: cu-pop .22s cubic-bezier(.2, .8, .2, 1);
}

.cu-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.cu-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.cu-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.cu-head h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0f1f1d; line-height: 1.25; }
.cu-head p { margin: 1px 0 0; font-size: 12px; color: #6a8280; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cu-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.cu-close:hover { background: #eef4f2; color: #0f1f1d; }
.cu-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.cu-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

.cu-err {
  display: flex; align-items: center; gap: 9px;
  background: #fff1f0; border: 1px solid #fecdca; color: #b42318;
  padding: 10px 13px; border-radius: 10px; font-size: 12.5px; font-weight: 600;
}

.cu-sec {
  padding: 14px; border: 1px solid #e6eeec; border-radius: 12px; background: #fbfdfc;
  display: flex; flex-direction: column; gap: 12px;
}
.cu-sec-title {
  margin: 0; font-size: 11.5px; font-weight: 700; color: #6a8280;
  display: flex; align-items: center; gap: 6px; letter-spacing: .2px;
}

.cu-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.cu-full { grid-column: 1 / -1; }

.cu-lab {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 5px; font-size: 12px; font-weight: 600; color: #1e3532;
}
.cu-lab em { color: #dc2626; font-style: normal; margin-left: 2px; }

.cu-in, .cu-sel {
  width: 100%; height: 38px; padding: 0 11px;
  border-radius: 10px; border: 1.5px solid #dce8e5;
  font-family: inherit; font-size: 13px; color: #0f1f1d;
  background: #fff; color-scheme: light; outline: none;
  transition: border-color .15s, box-shadow .15s, background .15s;
}
.cu-in::placeholder { color: #94a9a6; font-size: 12.5px; }
.cu-in:hover:not(:disabled), .cu-sel:hover:not(:disabled) { border-color: #b7cfc9; }
.cu-in:focus, .cu-sel:focus { border-color: #0f766e; box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12); }
.cu-in:disabled, .cu-sel:disabled { background: #f1f6f5; color: #8aa3a0; cursor: not-allowed; }
.cu-sel {
  padding-right: 28px; appearance: none; cursor: pointer;
  background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236a8280' stroke-width='3' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 10px center;
}
.cu-sel:disabled {
  background-color: #f1f6f5;
}

.cu-ops { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.cu-op-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 38px;
  display: flex; align-items: center; justify-content: center; gap: 6px;
  border-radius: 10px; border: 1.5px solid #dce8e5; background: #fff;
  font-size: 12.5px; font-weight: 700; color: #4b6662;
  transition: border-color .15s, background .15s, color .15s;
}
.cu-op-btn:hover:not(:disabled) { border-color: #b7cfc9; }
.cu-op-btn.on { border-color: #0f766e; background: #e0f4f1; color: #0b5e58; }
.cu-op-btn:disabled { opacity: .5; cursor: not-allowed; background: #f1f6f5; }
.cu-op-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.cu-quick { display: flex; gap: 5px; flex-wrap: wrap; margin-top: 7px; }
.cu-chip {
  all: unset; cursor: pointer; padding: 3px 9px; border-radius: 7px;
  font-size: 11px; font-weight: 600; color: #35504c; background: #eef4f2;
  transition: background .15s, color .15s;
}
.cu-chip:hover:not(:disabled) { background: #dcebe7; color: #0f1f1d; }
.cu-chip.on { background: #0f766e; color: #fff; }
.cu-chip:disabled { opacity: .45; cursor: not-allowed; }

.cu-preview {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 12px 15px; border-radius: 12px; color: #f4faf8;
  background:
    radial-gradient(180px 80px at 100% 0%, rgba(200, 241, 105, 0.2), transparent 65%),
    linear-gradient(145deg, #0f2d2e, #0a1f20);
}
.cu-flow { display: flex; align-items: center; gap: 9px; font-size: 13px; font-weight: 700; min-width: 0; }
.cu-flow b { color: #c8f169; font-weight: 800; }
.cu-flow svg { color: #7fa09b; flex-shrink: 0; }
.cu-preview-tag {
  padding: 3px 9px; border-radius: 99px; font-size: 10.5px; font-weight: 700;
  background: rgba(200, 241, 105, 0.16); color: #c8f169; white-space: nowrap; flex-shrink: 0;
}

.cu-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; justify-content: flex-end; gap: 8px;
}
.cu-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 16px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.cu-btn:hover:not(:disabled) { background: #f2f7f6; border-color: #bfd3ce; }
.cu-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.cu-btn.primary:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34); }
.cu-btn:disabled { opacity: .6; cursor: not-allowed; }
.cu-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.cu-spin { animation: cu-rot .8s linear infinite; }
@keyframes cu-rot { to { transform: rotate(360deg); } }
@keyframes cu-fade { from { opacity: 0; } }
@keyframes cu-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }

@media (max-width: 520px) {
  .cu-grid { grid-template-columns: 1fr; }
}
`;

const QUICK_VALUES = [6, 12, 24, 50, 100];

export default function CreateUnitModal({
  isOpen,
  onClose,
  onSuccess,
  existingUnits = [],
}) {
  const [form, setForm] = useState({
    name: "",
    short_name: "",
    base_unit_id: "",
    operator: "*",
    value: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (isOpen) {
      setForm({
        name: "",
        short_name: "",
        base_unit_id: "",
        operator: "*",
        value: "",
      });
      setErrorMsg("");
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !submitting) onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const isDerived = Boolean(form.base_unit_id);
  const selectedBase = existingUnits.find(
    (u) => String(u.id) === String(form.base_unit_id),
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    try {
      const payload = {
        name: form.name.trim(),
        short_name: form.short_name.trim() || form.name.trim(),
        base_unit_id: form.base_unit_id ? Number(form.base_unit_id) : null,
        operator: form.base_unit_id ? form.operator : "*",
        value:
          form.base_unit_id && form.value !== "" ? Number(form.value) : null,
      };

      await createUnit(payload);
      onSuccess?.();
      onClose?.();
    } catch (err) {
      if (err?.errors) {
        const firstErr = Object.values(err.errors)[0];
        setErrorMsg(Array.isArray(firstErr) ? firstErr[0] : String(firstErr));
      } else {
        setErrorMsg(err?.message || "បរាជ័យក្នុងការបង្កើតឯកតាទំនិញថ្មី");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const unitLabel = form.name.trim() || "ឯកតាថ្មី";
  const baseLabel = selectedBase ? selectedBase.name : "Base Unit";
  const opSym = form.operator === "/" ? "÷" : "×";
  const valShow = form.value !== "" ? form.value : "?";

  return (
    <div
      className="cu-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <style>{css}</style>
      <form
        className="cu-modal"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Create unit"
      >
        {/* Header */}
        <div className="cu-head">
          <div className="cu-head-l">
            <div className="cu-ico">
              <Scale size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>បន្ថែមឯកតាទំនិញថ្មី</h3>
              <p>ឧ. កញ្ចប់, កំប៉ុង, ដប, កេស...</p>
            </div>
          </div>
          <button
            type="button"
            className="cu-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="cu-body">
          {errorMsg && (
            <div className="cu-err" role="alert">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Basic info */}
          <div className="cu-sec">
            <h4 className="cu-sec-title">
              <Scale size={13} /> ព័ត៌មានឯកតា (Unit Info)
            </h4>
            <div className="cu-grid">
              <div>
                <label className="cu-lab" htmlFor="cu-name">
                  <span>
                    ឈ្មោះឯកតា (Unit Name)<em>*</em>
                  </span>
                </label>
                <input
                  id="cu-name"
                  className="cu-in"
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
                <label className="cu-lab" htmlFor="cu-short">
                  <span>
                    ឈ្មោះកាត់ (Short Name)<em>*</em>
                  </span>
                </label>
                <input
                  id="cu-short"
                  className="cu-in"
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
          <div className="cu-sec">
            <h4 className="cu-sec-title">
              <Layers size={13} /> ទំនាក់ទំនងឯកតា (Optional Conversion)
            </h4>
            <div className="cu-grid">
              <div className="cu-full">
                <label className="cu-lab" htmlFor="cu-base">
                  <span>ឯកតាមូលដ្ឋាន (Base Unit)</span>
                </label>
                <select
                  id="cu-base"
                  className="cu-sel"
                  name="base_unit_id"
                  value={form.base_unit_id}
                  onChange={handleChange}
                >
                  <option value="">-- គ្មាន (Base Unit ផ្ទាល់ខ្លួន) --</option>
                  {existingUnits.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} {u.short_name ? `(${u.short_name})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="cu-lab">
                  <span>សញ្ញា (Operator)</span>
                </label>
                <div className="cu-ops">
                  <button
                    type="button"
                    className={`cu-op-btn${form.operator === "*" ? " on" : ""}`}
                    disabled={!isDerived}
                    onClick={() =>
                      setForm((prev) => ({ ...prev, operator: "*" }))
                    }
                  >
                    × គុណ
                  </button>
                  <button
                    type="button"
                    className={`cu-op-btn${form.operator === "/" ? " on" : ""}`}
                    disabled={!isDerived}
                    onClick={() =>
                      setForm((prev) => ({ ...prev, operator: "/" }))
                    }
                  >
                    ÷ ចែក
                  </button>
                </div>
              </div>

              <div>
                <label className="cu-lab" htmlFor="cu-val">
                  <span>តម្លៃ (Value)</span>
                </label>
                <input
                  id="cu-val"
                  className="cu-in"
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

              <div className="cu-full" style={{ marginTop: -4 }}>
                <div className="cu-quick">
                  {QUICK_VALUES.map((n) => (
                    <button
                      type="button"
                      key={n}
                      disabled={!isDerived}
                      className={`cu-chip${String(form.value) === String(n) ? " on" : ""}`}
                      onClick={() =>
                        setForm((prev) => ({ ...prev, value: String(n) }))
                      }
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Live Preview */}
          <div className="cu-preview" aria-live="polite">
            <div className="cu-flow">
              {isDerived ? (
                <>
                  <span>1 {unitLabel}</span>
                  <ArrowRight size={15} />
                  <span>
                    <b>
                      {opSym} {valShow}
                    </b>{" "}
                    {baseLabel}
                  </span>
                </>
              ) : (
                <>
                  <span>{unitLabel}</span>
                  {form.short_name.trim() && (
                    <span style={{ color: "#9db8b4", fontWeight: 600 }}>
                      ({form.short_name.trim()})
                    </span>
                  )}
                </>
              )}
            </div>
            <span className="cu-preview-tag">
              {isDerived ? "Derived Unit" : "Base Unit"}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="cu-foot">
          <button
            type="button"
            className="cu-btn"
            onClick={onClose}
            disabled={submitting}
          >
            បោះបង់
          </button>
          <button
            type="submit"
            className="cu-btn primary"
            disabled={submitting}
          >
            {submitting ? (
              <Loader2 size={15} className="cu-spin" />
            ) : (
              <Save size={15} />
            )}
            <span>{submitting ? "កំពុងរក្សាទុក..." : "រក្សាទុក (Save)"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
