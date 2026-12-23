// src/pages/suppliers/EditSupplierModal.jsx
import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  Pencil,
  Building2,
  User,
  Phone,
  Mail,
  Globe,
  MapPin,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { updateSupplier } from '../../services/supplierService';

const css = `
.es-ovl {
  --es-surface: #ffffff;
  --es-surface-2: #f7fbfa;
  --es-surface-3: #eef6f3;
  --es-ink: #0f3733;
  --es-text: #26514b;
  --es-muted: #5b7873;
  --es-teal: #1f8a7d;
  --es-teal-d: #176f65;
  --es-mint: #e4f3ee;
  --es-line: #dcebe6;
  --es-line-strong: #c8ded7;
  --es-input-bg: #ffffff;
  --es-input-border: #cfe0db;
  --es-danger: #dc2626;
  --es-danger-soft: #fef2f2;
  --es-danger-line: #fecaca;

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
  color: var(--es-ink);
  animation: es-fade 0.16s ease;
}

html.dark .es-ovl,
body.dark .es-ovl,
[data-theme="dark"] .es-ovl,
.dark .es-ovl {
  --es-surface: #11211f;
  --es-surface-2: #162926;
  --es-surface-3: #1c3330;
  --es-ink: #ecfdf5;
  --es-text: #cbd5e1;
  --es-muted: #8ca8a3;
  --es-teal: #25a999;
  --es-teal-d: #34d399;
  --es-mint: rgba(37, 169, 153, 0.16);
  --es-line: #1f3834;
  --es-line-strong: #2a4944;
  --es-input-bg: #0e1b19;
  --es-input-border: #26423e;
  --es-danger: #f87171;
  --es-danger-soft: rgba(239, 68, 68, 0.14);
  --es-danger-line: rgba(239, 68, 68, 0.35);
  color-scheme: dark;
}

.es-ovl *, .es-ovl *::before, .es-ovl *::after {
  box-sizing: border-box;
}

@keyframes es-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes es-pop {
  from { opacity: 0; transform: scale(0.96) translateY(8px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes es-spin {
  to { transform: rotate(360deg); }
}

.es-modal {
  width: 100%;
  max-width: 620px;
  max-height: 92vh;
  background: var(--es-surface);
  border: 1px solid var(--es-line);
  border-radius: 16px;
  box-shadow: 0 24px 60px -12px rgba(0, 0, 0, 0.38);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: es-pop 0.18s ease;
}

/* Header */
.es-head {
  padding: 14px 18px;
  background: linear-gradient(135deg, #25998b 0%, #176f65 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.es-head-left {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}
.es-head-ico {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.24);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.es-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.25;
}
.es-sub {
  display: block;
  margin-top: 2px;
  font-size: 11.5px;
  opacity: 0.9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.es-id-badge {
  display: inline-block;
  margin-left: 6px;
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.2);
  font-size: 10.5px;
  font-weight: 700;
}
.es-close {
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
.es-close:hover {
  background: rgba(255, 255, 255, 0.26);
}

/* Body */
.es-form {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}
.es-body {
  padding: 18px;
  overflow-y: auto;
  flex: 1;
}

.es-err {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--es-danger-soft);
  border: 1px solid var(--es-danger-line);
  color: var(--es-danger);
  padding: 10px 12px;
  border-radius: 10px;
  margin-bottom: 14px;
  font-size: 12.5px;
  font-weight: 600;
}

.es-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 13px;
}
.es-full {
  grid-column: 1 / -1;
}

.es-field label {
  display: block;
  margin-bottom: 5px;
  font-size: 12px;
  font-weight: 700;
  color: var(--es-text);
  text-align: left;
}
.es-req {
  color: var(--es-danger);
  margin-left: 2px;
}

.es-inp-wrap {
  position: relative;
}
.es-inp-ico {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--es-muted);
  pointer-events: none;
  display: grid;
  place-items: center;
}
.es-inp-ico.top {
  top: 12px;
  transform: none;
}

.es-inp,
.es-textarea {
  width: 100%;
  padding: 0 12px 0 34px;
  border-radius: 10px;
  border: 1.5px solid var(--es-input-border);
  background: var(--es-input-bg);
  color: var(--es-ink);
  font: inherit;
  font-size: 12.5px;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  text-align: left;
}
.es-inp {
  height: 38px;
}
.es-textarea {
  padding-top: 9px;
  padding-bottom: 9px;
  resize: vertical;
  min-height: 64px;
  line-height: 1.5;
}
.es-inp::placeholder,
.es-textarea::placeholder {
  color: var(--es-muted);
  opacity: 0.75;
}
.es-inp:focus,
.es-textarea:focus {
  border-color: var(--es-teal);
  box-shadow: 0 0 0 3px rgba(31, 138, 125, 0.14);
}

/* Status Toggle Card */
.es-toggle-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 13px;
  border-radius: 11px;
  background: var(--es-surface-2);
  border: 1px solid var(--es-line);
  cursor: pointer;
  user-select: none;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.es-toggle-card:hover {
  border-color: var(--es-line-strong);
  background: var(--es-surface-3);
}
.es-toggle-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--es-ink);
}
.es-toggle-desc {
  font-size: 11px;
  color: var(--es-muted);
  margin-top: 1px;
}

.es-switch {
  position: relative;
  width: 40px;
  height: 22px;
  flex-shrink: 0;
}
.es-switch input {
  opacity: 0;
  width: 0;
  height: 0;
  position: absolute;
}
.es-slider {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--es-line-strong);
  transition: background 0.18s ease;
}
.es-slider::before {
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
.es-switch input:checked + .es-slider {
  background: linear-gradient(135deg, #25998b, #176f65);
}
.es-switch input:checked + .es-slider::before {
  transform: translateX(18px);
}

/* Footer */
.es-foot {
  padding: 12px 18px;
  background: var(--es-surface-2);
  border-top: 1px solid var(--es-line);
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.es-btn {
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
.es-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.es-btn.cancel {
  background: var(--es-surface);
  color: var(--es-text);
  border: 1.5px solid var(--es-line-strong);
}
.es-btn.cancel:hover:not(:disabled) {
  background: var(--es-surface-3);
}
.es-btn.save {
  background: linear-gradient(135deg, #25998b, #176f65);
  color: #ffffff;
  box-shadow: 0 5px 14px -4px rgba(23, 111, 101, 0.42);
}
.es-btn.save:hover:not(:disabled) {
  filter: brightness(1.06);
  transform: translateY(-1px);
}

.es-spin {
  animation: es-spin 0.8s linear infinite;
}

@media (max-width: 600px) {
  .es-grid { grid-template-columns: 1fr; }
  .es-body { padding: 14px; }
  .es-head { padding: 12px 14px; }
  .es-foot { padding: 10px 14px; }
}
`;

export default function EditSupplierModal({ isOpen, supplier, onClose, onSuccess }) {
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

  useEffect(() => {
    if (!isOpen || !supplier) return;

    setForm({
      name: supplier.name || '',
      company: supplier.company || '',
      contact_name: supplier.contact_name || '',
      phone: supplier.phone || '',
      email: supplier.email || '',
      website: supplier.website || '',
      address: supplier.address || '',
      is_active: Number(supplier.is_active ?? 1) === 1 ? 1 : 0,
    });
    setErrorMsg('');
  }, [isOpen, supplier]);

  if (!isOpen || !supplier) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 1 : 0) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supplier?.id) return;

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

      await updateSupplier(supplier.id, payload);
      onSuccess?.();
      onClose?.();
    } catch (err) {
      if (err?.errors) {
        const firstErr = Object.values(err.errors)[0];
        setErrorMsg(Array.isArray(firstErr) ? firstErr[0] : String(firstErr));
      } else {
        setErrorMsg(err?.message || 'បរាជ័យក្នុងការកែប្រែព័ត៌មានអ្នកផ្គត់ផ្គង់');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="es-ovl" onClick={() => !submitting && onClose?.()}>
        <div className="es-modal" onClick={(e) => e.stopPropagation()}>
          {/* Header */}
          <div className="es-head">
            <div className="es-head-left">
              <div className="es-head-ico">
                <Pencil size={18} />
              </div>
              <div style={{ minWidth: 0 }}>
                <h3 className="es-title">កែប្រែព័ត៌មានអ្នកផ្គត់ផ្គង់</h3>
                <span className="es-sub">
                  កែប្រែ៖ <strong>{supplier.company || supplier.name}</strong>
                  <span className="es-id-badge">ID #{supplier.id}</span>
                </span>
              </div>
            </div>
            <button
              type="button"
              className="es-close"
              onClick={() => !submitting && onClose?.()}
              aria-label="Close"
            >
              <X size={17} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="es-form">
            <div className="es-body">
              {errorMsg && (
                <div className="es-err">
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="es-grid">
                {/* ឈ្មោះអ្នកផ្គត់ផ្គង់ */}
                <div className="es-field">
                  <label>
                    ឈ្មោះអ្នកផ្គត់ផ្គង់ (Supplier Name)
                    <span className="es-req">*</span>
                  </label>
                  <div className="es-inp-wrap">
                    <span className="es-inp-ico">
                      <User size={15} />
                    </span>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="ឧ. Chorn Savann"
                      className="es-inp"
                    />
                  </div>
                </div>

                {/* ឈ្មោះក្រុមហ៊ុន */}
                <div className="es-field">
                  <label>
                    ឈ្មោះក្រុមហ៊ុន (Company Name)
                    <span className="es-req">*</span>
                  </label>
                  <div className="es-inp-wrap">
                    <span className="es-inp-ico">
                      <Building2 size={15} />
                    </span>
                    <input
                      type="text"
                      name="company"
                      value={form.company}
                      onChange={handleChange}
                      required
                      placeholder="ឧ. CEO Company ERD"
                      className="es-inp"
                    />
                  </div>
                </div>

                {/* ឈ្មោះអ្នកទំនាក់ទំនង */}
                <div className="es-field">
                  <label>ឈ្មោះអ្នកទំនាក់ទំនង (Contact Person)</label>
                  <div className="es-inp-wrap">
                    <span className="es-inp-ico">
                      <User size={15} />
                    </span>
                    <input
                      type="text"
                      name="contact_name"
                      value={form.contact_name}
                      onChange={handleChange}
                      placeholder="ឧ. Savann"
                      className="es-inp"
                    />
                  </div>
                </div>

                {/* លេខទូរស័ព្ទ */}
                <div className="es-field">
                  <label>
                    លេខទូរស័ព្ទ (Phone Number)
                    <span className="es-req">*</span>
                  </label>
                  <div className="es-inp-wrap">
                    <span className="es-inp-ico">
                      <Phone size={15} />
                    </span>
                    <input
                      type="text"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      required
                      placeholder="ឧ. 098755677"
                      className="es-inp"
                    />
                  </div>
                </div>

                {/* អ៊ីមែល */}
                <div className="es-field">
                  <label>អ៊ីមែល (Email)</label>
                  <div className="es-inp-wrap">
                    <span className="es-inp-ico">
                      <Mail size={15} />
                    </span>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Savann@gmail.com"
                      className="es-inp"
                    />
                  </div>
                </div>

                {/* គេហទំព័រ (Website) */}
                <div className="es-field">
                  <label>គេហទំព័រ (Website)</label>
                  <div className="es-inp-wrap">
                    <span className="es-inp-ico">
                      <Globe size={15} />
                    </span>
                    <input
                      type="url"
                      name="website"
                      value={form.website}
                      onChange={handleChange}
                      placeholder="https://example.com"
                      className="es-inp"
                    />
                  </div>
                </div>

                {/* អាសយដ្ឋាន */}
                <div className="es-field cs-full es-full">
                  <label>អាសយដ្ឋាន (Address)</label>
                  <div className="es-inp-wrap">
                    <span className="es-inp-ico top">
                      <MapPin size={15} />
                    </span>
                    <textarea
                      name="address"
                      rows={2}
                      value={form.address}
                      onChange={handleChange}
                      placeholder="ឧ. Phnom Penh, Cambodia..."
                      className="es-textarea"
                    />
                  </div>
                </div>

                {/* Active Status Toggle */}
                <div className="es-full">
                  <label htmlFor="edit_sup_is_active" className="es-toggle-card">
                    <div>
                      <div className="es-toggle-title">
                        ដាក់ឱ្យដំណើរការ (Active Supplier)
                      </div>
                      <div className="es-toggle-desc">
                        អនុញ្ញាតឱ្យជ្រើសរើសអ្នកផ្គត់ផ្គង់នេះពេលបញ្ចូលទំនិញចូលស្តុក
                      </div>
                    </div>
                    <span className="es-switch">
                      <input
                        type="checkbox"
                        id="edit_sup_is_active"
                        name="is_active"
                        checked={Number(form.is_active) === 1}
                        onChange={handleChange}
                      />
                      <span className="es-slider" />
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="es-foot">
              <button
                type="button"
                className="es-btn cancel"
                onClick={onClose}
                disabled={submitting}
              >
                បោះបង់ (Cancel)
              </button>
              <button
                type="submit"
                className="es-btn save"
                disabled={submitting}
              >
                {submitting ? (
                  <Loader2 size={15} className="es-spin" />
                ) : (
                  <Save size={15} />
                )}
                <span>
                  {submitting
                    ? 'កំពុងរក្សាទុក...'
                    : 'រក្សាទុកការកែប្រែ (Update)'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}