// src/pages/brands/ViewBrandModal.jsx
import React, { useEffect, useState } from 'react';
import {
  X,
  Tag,
  Calendar,
  FileText,
  Pencil,
  Trash2,
  Link2,
  Hash,
  Clock,
} from 'lucide-react';

const css = `
.bv-overlay {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: bv-fade .18s ease-out;
}
.bv-overlay *, .bv-overlay *::before, .bv-overlay *::after { box-sizing: border-box; }

.bv-modal {
  width: 100%; max-width: 540px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: bv-pop .22s cubic-bezier(.2, .8, .2, 1);
}

.bv-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.bv-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.bv-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.bv-head h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0f1f1d; line-height: 1.25; }
.bv-head p {
  margin: 1px 0 0; font-size: 12px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.bv-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.bv-close:hover { background: #eef4f2; color: #0f1f1d; }
.bv-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.bv-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

/* hero card */
.bv-hero {
  display: flex; align-items: center; gap: 16px;
  padding: 14px; border-radius: 13px;
  background: #fbfdfc; border: 1px solid #e6eeec;
}
.bv-logo {
  width: 96px; height: 96px; border-radius: 12px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  background: #ffffff; border: 1px solid #dce8e5;
  overflow: hidden; padding: 8px;
  font-size: 32px; font-weight: 800; color: #0f766e;
}
.bv-logo.ph { background: #e0f4f1; border-color: #c3e8e2; }
.bv-logo img {
  width: 100%; height: 100%;
  object-fit: contain; object-position: center;
  display: block; border-radius: 6px;
}
.bv-hero-info { flex: 1; min-width: 0; }
.bv-hero-info h2 {
  margin: 0; font-size: 19px; font-weight: 800; color: #0f1f1d;
  line-height: 1.25; word-break: break-word;
}
.bv-chips {
  display: flex; flex-wrap: wrap; gap: 7px; margin-top: 9px;
}
.bv-chip {
  display: inline-flex; align-items: center; gap: 5px;
  height: 25px; padding: 0 9px; border-radius: 7px;
  background: #eef5f3; border: 1px solid #dce8e5;
  font-size: 11.5px; font-weight: 600; color: #264945;
  max-width: 100%;
}
.bv-chip svg { color: #0f766e; flex-shrink: 0; }

.bv-chip code {
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
  box-shadow: none !important;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  color: #0f1f1d !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* description box */
.bv-sec {
  padding: 14px; border: 1px solid #e6eeec; border-radius: 12px; background: #fbfdfc;
  display: flex; flex-direction: column; gap: 8px;
}
.bv-sec-title {
  margin: 0; font-size: 11.5px; font-weight: 700; color: #6a8280;
  display: flex; align-items: center; gap: 6px; letter-spacing: .2px;
}
.bv-desc {
  margin: 0; font-size: 13px; line-height: 1.6; color: #1e3532;
  white-space: pre-wrap; word-break: break-word;
}
.bv-desc.empty { color: #8aa3a0; font-style: italic; }

/* timestamps */
.bv-meta {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px;
}
.bv-meta-item {
  display: flex; align-items: center; gap: 9px;
  padding: 10px 12px; border-radius: 10px;
  background: #f6faf9; border: 1px solid #e6eeec;
}
.bv-meta-ico {
  width: 30px; height: 30px; border-radius: 8px; flex-shrink: 0;
  display: grid; place-items: center;
  background: #fff; border: 1px solid #dce8e5; color: #0f766e;
}
.bv-meta-item span { display: block; font-size: 10.5px; color: #6a8280; font-weight: 600; }
.bv-meta-item b {
  display: block; font-size: 12px; color: #0f1f1d; font-weight: 700; margin-top: 1px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

/* footer */
.bv-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
}
.bv-foot-r { display: flex; align-items: center; gap: 8px; }
.bv-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 15px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s, color .15s;
}
.bv-btn:not(.primary):not(.danger):hover { background: #f2f7f6; border-color: #bfd3ce; }
.bv-btn.danger {
  color: #b42318; border-color: #fecdca; background: #fff5f5;
}
.bv-btn.danger:hover {
  background: #fee4e2; border-color: #fda29b;
}
.bv-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.bv-btn.primary:hover {
  background: linear-gradient(135deg, #11857c, #0d6962);
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.bv-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

@keyframes bv-fade { from { opacity: 0; } }
@keyframes bv-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }

@media (max-width: 480px) {
  .bv-hero { flex-direction: column; align-items: flex-start; }
  .bv-meta { grid-template-columns: 1fr; }
  .bv-foot { flex-wrap: wrap; }
}
`;

const formatDate = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function ViewBrandModal({ isOpen, brand, onClose, onEdit, onDelete }) {
  const logo = brand?.image_url || brand?.logo_url || '';
  const [imgOk, setImgOk] = useState(Boolean(logo));

  useEffect(() => {
    setImgOk(Boolean(logo));
  }, [logo, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !brand) return null;

  const initial = String(brand.name || '?').trim().charAt(0).toUpperCase();

  return (
    <div
      className="bv-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <style>{css}</style>
      <div
        className="bv-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Brand details"
      >
        {/* Header */}
        <div className="bv-head">
          <div className="bv-head-l">
            <div className="bv-ico">
              <Tag size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>ព័ត៌មានលម្អិតម៉ាកទំនិញ</h3>
              <p>Brand Details · ID #{brand.id}</p>
            </div>
          </div>
          <button
            type="button"
            className="bv-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="bv-body">
          {/* Hero */}
          <div className="bv-hero">
            <div className={`bv-logo${!imgOk ? ' ph' : ''}`}>
              {imgOk ? (
                <img
                  src={logo}
                  alt={brand.name || ''}
                  onError={() => setImgOk(false)}
                />
              ) : (
                initial
              )}
            </div>
            <div className="bv-hero-info">
              <h2>{brand.name}</h2>
              <div className="bv-chips">
                <span className="bv-chip">
                  <Link2 size={13} />
                  <code>{brand.slug || '-'}</code>
                </span>
                <span className="bv-chip">
                  <Hash size={13} />
                  <code>{brand.id}</code>
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="bv-sec">
            <h4 className="bv-sec-title">
              <FileText size={13} /> ការពិពណ៌នា (Description)
            </h4>
            <p className={`bv-desc${!brand.description ? ' empty' : ''}`}>
              {brand.description || 'មិនមានការពិពណ៌នាសម្រាប់ម៉ាកទំនិញនេះទេ។'}
            </p>
          </div>

          {/* Timestamps */}
          <div className="bv-meta">
            <div className="bv-meta-item">
              <div className="bv-meta-ico">
                <Calendar size={14} />
              </div>
              <div style={{ minWidth: 0 }}>
                <span>ថ្ងៃបង្កើត (Created)</span>
                <b>{formatDate(brand.created_at)}</b>
              </div>
            </div>
            <div className="bv-meta-item">
              <div className="bv-meta-ico">
                <Clock size={14} />
              </div>
              <div style={{ minWidth: 0 }}>
                <span>កែប្រែចុងក្រោយ (Updated)</span>
                <b>{formatDate(brand.updated_at)}</b>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bv-foot">
          {onDelete ? (
            <button
              type="button"
              className="bv-btn danger"
              onClick={() => {
                const cur = brand;
                onClose?.();
                onDelete(cur);
              }}
            >
              <Trash2 size={15} />
              <span>លុប</span>
            </button>
          ) : (
            <span />
          )}

          <div className="bv-foot-r">
            <button type="button" className="bv-btn" onClick={onClose}>
              បិទ
            </button>
            {onEdit && (
              <button
                type="button"
                className="bv-btn primary"
                onClick={() => {
                  const cur = brand;
                  onClose?.();
                  onEdit(cur);
                }}
              >
                <Pencil size={15} />
                <span>កែប្រែម៉ាកនេះ</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}