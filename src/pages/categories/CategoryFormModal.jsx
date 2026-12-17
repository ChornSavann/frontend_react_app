// src/pages/categories/CategoryFormModal.jsx
// Shared form used by CreateCategoryModal and EditCategoryModal
import React, { useState, useEffect } from 'react';
import {
  X,
  Upload,
  Save,
  Layers,
  Pencil,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  RotateCcw,
} from 'lucide-react';
import { createCategory, updateCategory } from '../../services/categoryService';

const css = `
.cf-overlay {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: cf-fade .18s ease-out;
}
.cf-overlay *, .cf-overlay *::before, .cf-overlay *::after { box-sizing: border-box; }

.cf-modal {
  width: 100%; max-width: 540px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: cf-pop .22s cubic-bezier(.2, .8, .2, 1);
}

.cf-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.cf-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.cf-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.cf-head h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0f1f1d; line-height: 1.25; }
.cf-head p {
  margin: 1px 0 0; font-size: 12px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.cf-head p b { color: #35504c; font-weight: 700; }
.cf-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.cf-close:hover { background: #eef4f2; color: #0f1f1d; }
.cf-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.cf-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

.cf-err {
  display: flex; align-items: center; gap: 9px;
  background: #fff1f0; border: 1px solid #fecdca; color: #b42318;
  padding: 10px 13px; border-radius: 10px; font-size: 12.5px; font-weight: 600;
}

.cf-sec {
  padding: 14px; border: 1px solid #e6eeec; border-radius: 12px; background: #fbfdfc;
  display: flex; flex-direction: column; gap: 12px;
}
.cf-sec-title {
  margin: 0; font-size: 11.5px; font-weight: 700; color: #6a8280;
  display: flex; align-items: center; gap: 6px; letter-spacing: .2px;
}

.cf-lab {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 5px; font-size: 12px; font-weight: 600; color: #1e3532;
}
.cf-lab em { color: #dc2626; font-style: normal; margin-left: 2px; }

.cf-in, .cf-ta {
  width: 100%; padding: 0 11px;
  border-radius: 10px; border: 1.5px solid #dce8e5;
  font-family: inherit; font-size: 13px; color: #0f1f1d;
  background: #fff; color-scheme: light; outline: none;
  transition: border-color .15s, box-shadow .15s;
}
.cf-in { height: 38px; }
.cf-ta { padding: 9px 11px; min-height: 82px; resize: vertical; line-height: 1.5; }
.cf-in::placeholder, .cf-ta::placeholder { color: #94a9a6; font-size: 12.5px; }
.cf-in:hover, .cf-ta:hover { border-color: #b7cfc9; }
.cf-in:focus, .cf-ta:focus { border-color: #0f766e; box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12); }

/* Image Upload Dropzone */
.cf-drop {
  display: flex; align-items: center; gap: 14px;
  padding: 12px; border: 1.5px dashed #cfe0dc; border-radius: 12px; background: #fff;
  transition: border-color .15s, background .15s;
}
.cf-drop:hover { border-color: #0f766e; background: #f8fcfb; }
.cf-thumb {
  position: relative; width: 68px; height: 68px; border-radius: 12px; flex-shrink: 0;
  display: grid; place-items: center; overflow: hidden;
  font-size: 24px; font-weight: 800; color: #0f766e; background: #e0f4f1;
  border: 1px solid #d5e6e2;
}
.cf-thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background: #fff; }
.cf-drop-info { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 3px; }
.cf-drop-info b {
  font-size: 12.5px; font-weight: 700; color: #0f1f1d;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.cf-drop-info small { font-size: 11.5px; color: #6a8280; }
.cf-drop-acts { display: flex; align-items: center; gap: 7px; margin-top: 6px; flex-wrap: wrap; }
.cf-file-input { display: none; }

/* Footer */
.cf-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; justify-content: flex-end; gap: 8px;
}
.cf-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 15px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.cf-btn.sm { height: 30px; padding: 0 11px; font-size: 11.5px; border-radius: 8px; }
.cf-btn:not(.primary):hover:not(:disabled) { background: #f2f7f6; border-color: #bfd3ce; }
.cf-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.cf-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.cf-btn:disabled { opacity: .6; cursor: not-allowed; }
.cf-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.cf-spin { animation: cf-rot .8s linear infinite; }
@keyframes cf-rot { to { transform: rotate(360deg); } }
@keyframes cf-fade { from { opacity: 0; } }
@keyframes cf-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }

@media (max-width: 480px) {
  .cf-drop { flex-direction: column; align-items: flex-start; }
}
`;

export default function CategoryFormModal({
  mode = 'create',
  isOpen,
  category,
  onClose,
  onSuccess,
}) {
  const isEdit = mode === 'edit';
  const [form, setForm] = useState({ name: '', description: '' });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setImageFile(null);
    if (isEdit && category) {
      setForm({
        name: category.name || '',
        description: category.description || '',
      });
      setImagePreview(category.image_url || null);
    } else {
      setForm({ name: '', description: '' });
      setImagePreview(null);
    }
  }, [isOpen, isEdit, category]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, submitting, onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const undoImage = () => {
    setImageFile(null);
    setImagePreview(isEdit ? category?.image_url || null : null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEdit && !category?.id) return;

    setSubmitting(true);
    setErrorMsg('');
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('description', form.description || '');
      if (imageFile) fd.append('image', imageFile);

      if (isEdit) await updateCategory(category.id, fd);
      else await createCategory(fd);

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
              ? 'បរាជ័យក្នុងការកែប្រែប្រភេទទំនិញ'
              : 'បរាជ័យក្នុងការបង្កើតប្រភេទទំនិញថ្មី')
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || (isEdit && !category)) return null;

  const Icon = isEdit ? Pencil : Layers;
  const initial = (form.name || '?').trim().charAt(0).toUpperCase();

  return (
    <div
      className="cf-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <style>{css}</style>
      <form
        className="cf-modal"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? 'Edit category' : 'Create category'}
      >
        {/* Header */}
        <div className="cf-head">
          <div className="cf-head-l">
            <div className="cf-ico">
              <Icon size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>{isEdit ? 'កែប្រែប្រភេទទំនិញ' : 'បន្ថែមប្រភេទទំនិញថ្មី'}</h3>
              <p>
                {isEdit ? (
                  <>
                    កែប្រែ៖ <b>{category.name}</b> · ID #{category.id}
                  </>
                ) : (
                  'បង្កើតប្រភេទទំនិញសម្រាប់រៀបចំទំនិញក្នុងប្រព័ន្ធ'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="cf-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="cf-body">
          {errorMsg && (
            <div className="cf-err" role="alert">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Category Info */}
          <div className="cf-sec">
            <h4 className="cf-sec-title">
              <Layers size={13} /> ព័ត៌មានប្រភេទ (Category Info)
            </h4>

            <div>
              <label className="cf-lab" htmlFor="cf-name">
                <span>
                  ឈ្មោះប្រភេទទំនិញ (Category Name)<em>*</em>
                </span>
              </label>
              <input
                id="cf-name"
                className="cf-in"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                autoFocus
                placeholder="ឧ. អាហារកែច្នៃ, ភេសជ្ជៈ, គ្រឿងទេស..."
              />
            </div>

            <div>
              <label className="cf-lab" htmlFor="cf-desc">
                <span>ការពិពណ៌នា (Description)</span>
              </label>
              <textarea
                id="cf-desc"
                className="cf-ta"
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                placeholder="បញ្ចូលព័ត៌មានលម្អិតអំពីប្រភេទទំនិញនេះ..."
              />
            </div>
          </div>

          {/* Image Upload */}
          <div className="cf-sec">
            <h4 className="cf-sec-title">
              <ImageIcon size={13} /> រូបភាពប្រភេទទំនិញ (Image)
            </h4>

            <div className="cf-drop">
              <div className="cf-thumb">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : form.name.trim() ? (
                  initial
                ) : (
                  <Upload size={22} />
                )}
              </div>

              <div className="cf-drop-info">
                <b>
                  {imageFile
                    ? imageFile.name
                    : isEdit
                      ? 'ជ្រើសរើសរូបថ្មីបើចង់ប្តូរ'
                      : 'ផ្ទុករូបភាពឡើង'}
                </b>
                <small>
                  {isEdit
                    ? 'ទុកដដែលប្រសិនបើមិនចង់ប្តូររូបភាពចាស់'
                    : 'JPG, PNG, WEBP (មិនលើស 2MB)'}
                </small>
                <div className="cf-drop-acts">
                  <label className="cf-btn sm">
                    <Upload size={13} />
                    <span>ជ្រើសរើសរូបភាព</span>
                    <input
                      className="cf-file-input"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </label>

                  {imageFile && (
                    <button
                      type="button"
                      className="cf-btn sm"
                      onClick={undoImage}
                    >
                      <RotateCcw size={12} />
                      <span>មិនយក</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="cf-foot">
          <button
            type="button"
            className="cf-btn"
            onClick={onClose}
            disabled={submitting}
          >
            បោះបង់
          </button>
          <button type="submit" className="cf-btn primary" disabled={submitting}>
            {submitting ? (
              <Loader2 size={15} className="cf-spin" />
            ) : (
              <Save size={15} />
            )}
            <span>
              {submitting
                ? 'កំពុងរក្សាទុក...'
                : isEdit
                  ? 'រក្សាទុកការកែប្រែ'
                  : 'រក្សាទុកប្រភេទ'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}