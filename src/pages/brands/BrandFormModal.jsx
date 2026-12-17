// src/pages/brands/BrandFormModal.jsx
// Shared form used by CreateBrandModal and EditBrandModal
import React, { useState, useEffect } from 'react';
import {
  X,
  Upload,
  Save,
  Tag,
  Pencil,
  Sparkles,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  RotateCcw,
} from 'lucide-react';
import { createBrand, updateBrand } from '../../services/brandService';

const css = `
.bf-overlay {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: bf-fade .18s ease-out;
}
.bf-overlay *, .bf-overlay *::before, .bf-overlay *::after { box-sizing: border-box; }

.bf-modal {
  width: 100%; max-width: 540px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: bf-pop .22s cubic-bezier(.2, .8, .2, 1);
}

.bf-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.bf-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.bf-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.bf-head h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0f1f1d; line-height: 1.25; }
.bf-head p {
  margin: 1px 0 0; font-size: 12px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.bf-head p b { color: #35504c; font-weight: 700; }
.bf-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.bf-close:hover { background: #eef4f2; color: #0f1f1d; }
.bf-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.bf-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

.bf-err {
  display: flex; align-items: center; gap: 9px;
  background: #fff1f0; border: 1px solid #fecdca; color: #b42318;
  padding: 10px 13px; border-radius: 10px; font-size: 12.5px; font-weight: 600;
}

.bf-sec {
  padding: 14px; border: 1px solid #e6eeec; border-radius: 12px; background: #fbfdfc;
  display: flex; flex-direction: column; gap: 12px;
}
.bf-sec-title {
  margin: 0; font-size: 11.5px; font-weight: 700; color: #6a8280;
  display: flex; align-items: center; gap: 6px; letter-spacing: .2px;
}

.bf-lab {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 5px; font-size: 12px; font-weight: 600; color: #1e3532;
}
.bf-lab em { color: #dc2626; font-style: normal; margin-left: 2px; }

.bf-link {
  all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;
  font-size: 11.5px; font-weight: 700; color: #0f766e;
  padding: 2px 6px; border-radius: 6px; transition: background .15s;
}
.bf-link:hover { background: #e0f4f1; }

.bf-in, .bf-ta {
  width: 100%; padding: 0 11px;
  border-radius: 10px; border: 1.5px solid #dce8e5;
  font-family: inherit; font-size: 13px; color: #0f1f1d;
  background: #fff; color-scheme: light; outline: none;
  transition: border-color .15s, box-shadow .15s;
}
.bf-in { height: 38px; }
.bf-in.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12.5px;
}
.bf-ta { padding: 9px 11px; min-height: 82px; resize: vertical; line-height: 1.5; }
.bf-in::placeholder, .bf-ta::placeholder { color: #94a9a6; font-size: 12.5px; }
.bf-in:hover, .bf-ta:hover { border-color: #b7cfc9; }
.bf-in:focus, .bf-ta:focus { border-color: #0f766e; box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12); }

.bf-hint { margin-top: 5px; font-size: 11px; color: #6a8280; }

/* Logo Upload Dropzone */
.bf-drop {
  display: flex; align-items: center; gap: 14px;
  padding: 12px; border: 1.5px dashed #cfe0dc; border-radius: 12px; background: #fff;
  transition: border-color .15s, background .15s;
}
.bf-drop:hover { border-color: #0f766e; background: #f8fcfb; }
.bf-thumb {
  position: relative; width: 68px; height: 68px; border-radius: 12px; flex-shrink: 0;
  display: grid; place-items: center; overflow: hidden;
  font-size: 24px; font-weight: 800; color: #0f766e; background: #fff;
  border: 1px solid #d5e6e2;
}
.bf-thumb.ph { background: #e0f4f1; }
.bf-thumb img {
  max-width: 100%; max-height: 100%; width: auto; height: auto;
  object-fit: contain; padding: 6px; display: block;
}
.bf-drop-info { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 3px; }
.bf-drop-info b {
  font-size: 12.5px; font-weight: 700; color: #0f1f1d;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.bf-drop-info small { font-size: 11.5px; color: #6a8280; }
.bf-drop-acts { display: flex; align-items: center; gap: 7px; margin-top: 6px; flex-wrap: wrap; }
.bf-file-input { display: none; }

/* Footer */
.bf-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; justify-content: flex-end; gap: 8px;
}
.bf-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 15px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.bf-btn.sm { height: 30px; padding: 0 11px; font-size: 11.5px; border-radius: 8px; }
.bf-btn:not(.primary):hover:not(:disabled) { background: #f2f7f6; border-color: #bfd3ce; }
.bf-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.bf-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.bf-btn:disabled { opacity: .6; cursor: not-allowed; }
.bf-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.bf-spin { animation: bf-rot .8s linear infinite; }
@keyframes bf-rot { to { transform: rotate(360deg); } }
@keyframes bf-fade { from { opacity: 0; } }
@keyframes bf-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }

@media (max-width: 480px) {
  .bf-drop { flex-direction: column; align-items: flex-start; }
}
`;

const makeSlug = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-\u1780-\u17FF]+/g, '')
    .replace(/\-\-+/g, '-');

export default function BrandFormModal({
  mode = 'create',
  isOpen,
  brand,
  onClose,
  onSuccess,
}) {
  const isEdit = mode === 'edit';
  const [form, setForm] = useState({ name: '', slug: '', description: '' });
  const [slugTouched, setSlugTouched] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setLogoFile(null);
    if (isEdit && brand) {
      setForm({
        name: brand.name || '',
        slug: brand.slug || makeSlug(brand.name || ''),
        description: brand.description || '',
      });
      setLogoPreview(brand.image_url || brand.logo_url || null);
      setSlugTouched(true);
    } else {
      setForm({ name: '', slug: '', description: '' });
      setLogoPreview(null);
      setSlugTouched(false);
    }
  }, [isOpen, isEdit, brand]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, submitting, onClose]);

  const handleNameChange = (e) => {
    const name = e.target.value;
    setForm((prev) => ({
      ...prev,
      name,
      slug: slugTouched ? prev.slug : makeSlug(name),
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'slug') setSlugTouched(true);
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const regenerate = () => {
    setForm((prev) => ({ ...prev, slug: makeSlug(prev.name) }));
    setSlugTouched(false);
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const undoLogo = () => {
    setLogoFile(null);
    setLogoPreview(isEdit ? brand?.image_url || brand?.logo_url || null : null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEdit && !brand?.id) return;

    setSubmitting(true);
    setErrorMsg('');
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('slug', form.slug.trim() || makeSlug(form.name));
      fd.append('description', form.description || '');
      if (logoFile) {
        fd.append('logo', logoFile);
        fd.append('image', logoFile);
      }

      if (isEdit) await updateBrand(brand.id, fd);
      else await createBrand(fd);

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
              ? 'បរាជ័យក្នុងការកែប្រែម៉ាកទំនិញ'
              : 'បរាជ័យក្នុងការបង្កើតម៉ាកទំនិញថ្មី')
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || (isEdit && !brand)) return null;

  const Icon = isEdit ? Pencil : Tag;
  const initial = (form.name || '?').trim().charAt(0).toUpperCase();

  return (
    <div
      className="bf-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <style>{css}</style>
      <form
        className="bf-modal"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? 'Edit brand' : 'Create brand'}
      >
        {/* Header */}
        <div className="bf-head">
          <div className="bf-head-l">
            <div className="bf-ico">
              <Icon size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>{isEdit ? 'កែប្រែម៉ាកទំនិញ' : 'បន្ថែមម៉ាកទំនិញថ្មី'}</h3>
              <p>
                {isEdit ? (
                  <>
                    កែប្រែ៖ <b>{brand.name}</b> · ID #{brand.id}
                  </>
                ) : (
                  'បង្កើតម៉ាកសញ្ញាទំនិញសម្រាប់ប្រព័ន្ធ POS & Inventory'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="bf-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="bf-body">
          {errorMsg && (
            <div className="bf-err" role="alert">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Brand Info */}
          <div className="bf-sec">
            <h4 className="bf-sec-title">
              <Tag size={13} /> ព័ត៌មានម៉ាក (Brand Info)
            </h4>

            <div>
              <label className="bf-lab" htmlFor="bf-name">
                <span>
                  ឈ្មោះម៉ាកទំនិញ (Brand Name)<em>*</em>
                </span>
              </label>
              <input
                id="bf-name"
                className="bf-in"
                type="text"
                name="name"
                value={form.name}
                onChange={handleNameChange}
                required
                autoFocus
                placeholder="ឧ. Exprez, Coca-Cola, Vital..."
              />
            </div>

            <div>
              <div className="bf-lab">
                <label htmlFor="bf-slug">Slug</label>
                <button type="button" className="bf-link" onClick={regenerate}>
                  <Sparkles size={12} /> បង្កើតពីឈ្មោះ
                </button>
              </div>
              <input
                id="bf-slug"
                className="bf-in mono"
                type="text"
                name="slug"
                value={form.slug}
                onChange={handleChange}
                placeholder="exprez"
              />
              {!isEdit && !slugTouched && (
                <div className="bf-hint">Slug ត្រូវបានបង្កើតស្វ័យប្រវត្តិពីឈ្មោះ</div>
              )}
            </div>

            <div>
              <label className="bf-lab" htmlFor="bf-desc">
                <span>ការពិពណ៌នា (Description)</span>
              </label>
              <textarea
                id="bf-desc"
                className="bf-ta"
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                placeholder="ឧ. Brand of product Exprez made in Cambodia..."
              />
            </div>
          </div>

          {/* Logo Upload */}
          <div className="bf-sec">
            <h4 className="bf-sec-title">
              <ImageIcon size={13} /> រូបសញ្ញាម៉ាក (Logo)
            </h4>

            <div className="bf-drop">
              <div className={`bf-thumb${!logoPreview ? ' ph' : ''}`}>
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo preview"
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

              <div className="bf-drop-info">
                <b>
                  {logoFile
                    ? logoFile.name
                    : isEdit
                      ? 'ជ្រើសរើសរូបថ្មីបើចង់ប្តូរ'
                      : 'ផ្ទុករូបសញ្ញាឡើង'}
                </b>
                <small>
                  {isEdit
                    ? 'ទុកដដែលប្រសិនបើមិនចង់ប្តូររូបសញ្ញាចាស់'
                    : 'JPG, PNG, WEBP (មិនលើស 2MB)'}
                </small>
                <div className="bf-drop-acts">
                  <label className="bf-btn sm">
                    <Upload size={13} />
                    <span>ជ្រើសរើសរូបភាព</span>
                    <input
                      className="bf-file-input"
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                    />
                  </label>

                  {logoFile && (
                    <button
                      type="button"
                      className="bf-btn sm"
                      onClick={undoLogo}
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
        <div className="bf-foot">
          <button
            type="button"
            className="bf-btn"
            onClick={onClose}
            disabled={submitting}
          >
            បោះបង់
          </button>
          <button type="submit" className="bf-btn primary" disabled={submitting}>
            {submitting ? (
              <Loader2 size={15} className="bf-spin" />
            ) : (
              <Save size={15} />
            )}
            <span>
              {submitting
                ? 'កំពុងរក្សាទុក...'
                : isEdit
                  ? 'រក្សាទុកការកែប្រែ'
                  : 'រក្សាទុកម៉ាក'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}