// src/pages/suppliers/CreateSupplierModal.jsx
import React, { useState } from 'react';
import {
  X,
  Save,
  Building2,
  User,
  Phone,
  Mail,
  Globe,
  MapPin,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { createSupplier } from '../../services/supplierService';

const css = `
.cs-ovl {
  --cs-surface: #ffffff;
  --cs-surface-2: #f7fbfa;
  --cs-surface-3: #eef6f3;
  --cs-ink: #0f3733;
  --cs-text: #26514b;
  --cs-muted: #5b7873;
  --cs-teal: #1f8a7d;
  --cs-teal-d: #176f65;
  --cs-mint: #e4f3ee;
  --cs-line: #dcebe6;
  --cs-line-strong: #c8ded7;
  --cs-input-bg: #ffffff;
  --cs-input-border: #cfe0db;
  --cs-danger: #dc2626;
  --cs-danger-soft: #fef2f2;
  --cs-danger-line: #fecaca;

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
  color: var(--cs-ink);
  animation: cs-fade 0.16s ease;
}

html.dark .cs-ovl,
body.dark .cs-ovl,
[data-theme="dark"] .cs-ovl,
.dark .cs-ovl {
  --cs-surface: #11211f;
  --cs-surface-2: #162926;
  --cs-surface-3: #1c3330;
  --cs-ink: #ecfdf5;
  --cs-text: #cbd5e1;
  --cs-muted: #8ca8a3;
  --cs-teal: #25a999;
  --cs-teal-d: #34d399;
  --cs-mint: rgba(37, 169, 153, 0.16);
  --cs-line: #1f3834;
  --cs-line-strong: #2a4944;
  --cs-input-bg: #0e1b19;
  --cs-input-border: #26423e;
  --cs-danger: #f87171;
  --cs-danger-soft: rgba(239, 68, 68, 0.14);
  --cs-danger-line: rgba(239, 68, 68, 0.35);
  color-scheme: dark;
}

.cs-ovl *, .cs-ovl *::before, .cs-ovl *::after {
  box-sizing: border-box;
}

@keyframes cs-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes cs-pop {
  from { opacity: 0; transform: scale(0.96) translateY(8px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes cs-spin {
  to { transform: rotate(360deg); }
}

.cs-modal {
  width: 100%;
  max-width: 620px;
  max-height: 92vh;
  background: var(--cs-surface);
  border: 1px solid var(--cs-line);
  border-radius: 16px;
  box-shadow: 0 24px 60px -12px rgba(0, 0, 0, 0.38);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: cs-pop 0.18s ease;
}

/* Header */
.cs-head {
  padding: 14px 18px;
  background: linear-gradient(135deg, #25998b 0%, #176f65 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.cs-head-left {
  display: flex;
  align-items: center;
  gap: 11px;
}
.cs-head-ico {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.24);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.cs-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.25;
}
.cs-sub {
  display: block;
  margin-top: 2px;
  font-size: 11.5px;
  opacity: 0.88;
}
.cs-close {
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
.cs-close:hover {
  background: rgba(255, 255, 255, 0.26);
}

/* Body */
.cs-form {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}
.cs-body {
  padding: 18px;
  overflow-y: auto;
  flex: 1;
}

.cs-err {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--cs-danger-soft);
  border: 1px solid var(--cs-danger-line);
  color: var(--cs-danger);
  padding: 10px 12px;
  border-radius: 10px;
  margin-bottom: 14px;
  font-size: 12.5px;
  font-weight: 600;
}

.cs-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 13px;
}
.cs-full {
  grid-column: 1 / -1;
}

.cs-field label {
  display: block;
  margin-bottom: 5px;
  font-size: 12px;
  font-weight: 700;
  color: var(--cs-text);
  text-align: left;
}
.cs-req {
  color: var(--cs-danger);
  margin-left: 2px;
}

.cs-inp-wrap {
  position: relative;
}
.cs-inp-ico {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--cs-muted);
  pointer-events: none;
  display: grid;
  place-items: center;
}
.cs-inp-ico.top {
  top: 12px;
  transform: none;
}

.cs-inp,
.cs-textarea {
  width: 100%;
  padding: 0 12px 0 34px;
  border-radius: 10px;
  border: 1.5px solid var(--cs-input-border);
  background: var(--cs-input-bg);
  color: var(--cs-ink);
  font: inherit;
  font-size: 12.5px;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  text-align: left;
}
.cs-inp {
  height: 38px;
}
.cs-textarea {
  padding-top: 9px;
  padding-bottom: 9px;
  resize: vertical;
  min-height: 64px;
  line-height: 1.5;
}
.cs-inp::placeholder,
.cs-textarea::placeholder {
  color: var(--cs-muted);
  opacity: 0.75;
}
.cs-inp:focus,
.cs-textarea:focus {
  border-color: var(--cs-teal);
  box-shadow: 0 0 0 3px rgba(31, 138, 125, 0.14);
}

/* Status Toggle Card */
.cs-toggle-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 13px;
  border-radius: 11px;
  background: var(--cs-surface-2);
  border: 1px solid var(--cs-line);
  cursor: pointer;
  user-select: none;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.cs-toggle-card:hover {
  border-color: var(--cs-line-strong);
  background: var(--cs-surface-3);
}
.cs-toggle-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--cs-ink);
}
.cs-toggle-desc {
  font-size: 11px;
  color: var(--cs-muted);
  margin-top: 1px;
}

.cs-switch {
  position: relative;
  width: 40px;
  height: 22px;
  flex-shrink: 0;
}
.cs-switch input {
  opacity: 0;
  width: 0;
  height: 0;
  position: absolute;
}
.cs-slider {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--cs-line-strong);
  transition: background 0.18s ease;
}
.cs-slider::before {
  content: '';
  position: absolute;
  width: 16px;
  height: 16px;
  left: 3px;
  top: 3px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22);
  transition: transform 0.18s ease;
}
.cs-switch input:checked + .cs-slider {
  background: linear-gradient(135deg, #25998b, #176f65);
}
.cs-switch input:checked + .cs-slider::before {
  transform: translateX(18px);
}

/* Footer */
.cs-foot {
  padding: 12px 18px;
  background: var(--cs-surface-2);
  border-top: 1px solid var(--cs-line);
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.cs-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 36px;
  padding: 0 16px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  transition: all 0.15s ease;
}
.cs-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.cs-btn.cancel {
  background: var(--cs-surface);
  color: var(--cs-text);
  border: 1.5px solid var(--cs-line-strong);
}
.cs-btn.cancel:hover:not(:disabled) {
  background: var(--cs-surface-3);
}
.cs-btn.save {
  background: linear-gradient(135deg, #25998b, #176f65);
  color: #ffffff;
  box-shadow: 0 5px 14px -4px rgba(23, 111, 101, 0.42);
}
.cs-btn.save:hover:not(:disabled) {
  filter: brightness(1.06);
  transform: translateY(-1px);
}

.cs-spin {
  animation: cs-spin 0.8s linear infinite;
}

@media (max-width: 600px) {
  .cs-grid { grid-template-columns: 1fr; }
  .cs-body { padding: 14px; }
  .cs-head { padding: 12px 14px; }
  .cs-foot { padding: 10px 14px; }
}
`;

export default function CreateSupplierModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = useState({
    name: '',
    company: '',
    contact_name: '',
    phone: '',
    email: '',
    website: '',
    address: '',
    is_active: 1,
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 1 : 0) : value,
    }));
  };

  const resetForm = () => {
    setForm({
      name: '',
      company: '',
      contact_name: '',
      phone: '',
      email: '',
      website: '',
      address: '',
      is_active: 1,
    });
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      const payload = {
        name: form.name.trim(),
        company: form.company.trim() || null,
        contact_name: form.contact_name.trim() || form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        website: form.website.trim() || null,
        address: form.address.trim() || null,
        is_active: form.is_active ? 1 : 0,
      };

      await createSupplier(payload);
      resetForm();
      onSuccess?.();
      onClose?.();
    } catch (err) {
      if (err?.errors) {
        const firstErr = Object.values(err.errors)[0];
        setErrorMsg(Array.isArray(firstErr) ? firstErr[0] : String(firstErr));
      } else {
        setErrorMsg(err?.message || 'បរាជ័យក្នុងការបង្កើតអ្នកផ្គត់ផ្គង់ថ្មី');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="cs-ovl" onClick={() => !submitting && onClose?.()}>
        <div className="cs-modal" onClick={(e) => e.stopPropagation()}>
          {/* Header */}
          <div className="cs-head">
            <div className="cs-head-left">
              <div className="cs-head-ico">
                <Building2 size={20} />
              </div>
              <div>
                <h3 className="cs-title">បន្ថែមអ្នកផ្គត់ផ្គង់ថ្មី</h3>
                <span className="cs-sub">
                  បំពេញព័ត៌មានក្រុមហ៊ុន ឬអ្នកផ្គត់ផ្គង់ទំនិញចូលស្តុក
                </span>
              </div>
            </div>
            <button
              type="button"
              className="cs-close"
              onClick={() => !submitting && onClose?.()}
              aria-label="Close"
            >
              <X size={17} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="cs-form">
            <div className="cs-body">
              {errorMsg && (
                <div className="cs-err">
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="cs-grid">
                {/* ឈ្មោះអ្នកផ្គត់ផ្គង់ */}
                <div className="cs-field">
                  <label>
                    ឈ្មោះអ្នកផ្គត់ផ្គង់ (Supplier Name)
                    <span className="cs-req">*</span>
                  </label>
                  <div className="cs-inp-wrap">
                    <span className="cs-inp-ico">
                      <User size={15} />
                    </span>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="ឧ. Chorn Savann"
                      className="cs-inp"
                    />
                  </div>
                </div>

                {/* ឈ្មោះក្រុមហ៊ុន */}
                <div className="cs-field">
                  <label>
                    ឈ្មោះក្រុមហ៊ុន (Company Name)
                    <span className="cs-req">*</span>
                  </label>
                  <div className="cs-inp-wrap">
                    <span className="cs-inp-ico">
                      <Building2 size={15} />
                    </span>
                    <input
                      type="text"
                      name="company"
                      value={form.company}
                      onChange={handleChange}
                      required
                      placeholder="ឧ. CEO Company ERD"
                      className="cs-inp"
                    />
                  </div>
                </div>

                {/* ឈ្មោះអ្នកទំនាក់ទំនង */}
                <div className="cs-field">
                  <label>ឈ្មោះអ្នកទំនាក់ទំនង (Contact Person)</label>
                  <div className="cs-inp-wrap">
                    <span className="cs-inp-ico">
                      <User size={15} />
                    </span>
                    <input
                      type="text"
                      name="contact_name"
                      value={form.contact_name}
                      onChange={handleChange}
                      placeholder="ឧ. Savann"
                      className="cs-inp"
                    />
                  </div>
                </div>

                {/* លេខទូរស័ព្ទ */}
                <div className="cs-field">
                  <label>
                    លេខទូរស័ព្ទ (Phone Number)
                    <span className="cs-req">*</span>
                  </label>
                  <div className="cs-inp-wrap">
                    <span className="cs-inp-ico">
                      <Phone size={15} />
                    </span>
                    <input
                      type="text"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      required
                      placeholder="ឧ. 098755677"
                      className="cs-inp"
                    />
                  </div>
                </div>

                {/* អ៊ីមែល */}
                <div className="cs-field">
                  <label>អ៊ីមែល (Email)</label>
                  <div className="cs-inp-wrap">
                    <span className="cs-inp-ico">
                      <Mail size={15} />
                    </span>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Savann@gmail.com"
                      className="cs-inp"
                    />
                  </div>
                </div>

                {/* គេហទំព័រ (Website) */}
                <div className="cs-field">
                  <label>គេហទំព័រ (Website)</label>
                  <div className="cs-inp-wrap">
                    <span className="cs-inp-ico">
                      <Globe size={15} />
                    </span>
                    <input
                      type="url"
                      name="website"
                      value={form.website}
                      onChange={handleChange}
                      placeholder="https://example.com"
                      className="cs-inp"
                    />
                  </div>
                </div>

                {/* អាសយដ្ឋាន */}
                <div className="cs-field cs-full">
                  <label>អាសយដ្ឋាន (Address)</label>
                  <div className="cs-inp-wrap">
                    <span className="cs-inp-ico top">
                      <MapPin size={15} />
                    </span>
                    <textarea
                      name="address"
                      rows={2}
                      value={form.address}
                      onChange={handleChange}
                      placeholder="ឧ. Phnom Penh, Cambodia..."
                      className="cs-textarea"
                    />
                  </div>
                </div>

                {/* Active Status Toggle */}
                <div className="cs-full">
                  <label htmlFor="sup_is_active" className="cs-toggle-card">
                    <div>
                      <div className="cs-toggle-title">
                        ដាក់ឱ្យដំណើរការ (Active Supplier)
                      </div>
                      <div className="cs-toggle-desc">
                        អនុញ្ញាតឱ្យជ្រើសរើសអ្នកផ្គត់ផ្គង់នេះពេលបញ្ចូលទំនិញចូលស្តុក
                      </div>
                    </div>
                    <span className="cs-switch">
                      <input
                        type="checkbox"
                        id="sup_is_active"
                        name="is_active"
                        checked={Number(form.is_active) === 1}
                        onChange={handleChange}
                      />
                      <span className="cs-slider" />
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="cs-foot">
              <button
                type="button"
                className="cs-btn cancel"
                onClick={onClose}
                disabled={submitting}
              >
                បោះបង់ (Cancel)
              </button>
              <button
                type="submit"
                className="cs-btn save"
                disabled={submitting}
              >
                {submitting ? (
                  <Loader2 size={15} className="cs-spin" />
                ) : (
                  <Save size={15} />
                )}
                <span>
                  {submitting
                    ? 'កំពុងរក្សាទុក...'
                    : 'រក្សាទុកអ្នកផ្គត់ផ្គង់ (Save)'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}