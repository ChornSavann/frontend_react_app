// src/pages/categories/ViewCategoryModal.jsx
import React, { useEffect } from "react";
import {
  X,
  Layers,
  Calendar,
  Clock,
  FileText,
  Pencil,
  Trash2,
  Hash,
  Package,
} from "lucide-react";

const css = `
.vc-overlay {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: vc-fade .18s ease-out;
}
.vc-overlay *, .vc-overlay *::before, .vc-overlay *::after { box-sizing: border-box; }

.vc-modal {
  width: 100%; max-width: 500px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: vc-pop .22s cubic-bezier(.2, .8, .2, 1);
}

.vc-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.vc-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.vc-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.vc-head h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0f1f1d; line-height: 1.25; }
.vc-head p { margin: 1px 0 0; font-size: 12px; color: #6a8280; }
.vc-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.vc-close:hover { background: #eef4f2; color: #0f1f1d; }
.vc-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.vc-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

/* Dark Hero Card */
.vc-hero {
  display: flex; align-items: center; gap: 14px;
  padding: 15px 16px; border-radius: 13px; color: #f4faf8;
  background:
    radial-gradient(200px 90px at 100% 0%, rgba(200, 241, 105, 0.2), transparent 65%),
    linear-gradient(145deg, #0f2d2e, #0a1f20);
}
.vc-img {
  position: relative; width: 64px; height: 64px; border-radius: 13px; flex-shrink: 0;
  display: grid; place-items: center; overflow: hidden;
  font-size: 24px; font-weight: 800; background: #c8f169; color: #0c2526;
  border: 2px solid rgba(255, 255, 255, 0.16);
}
.vc-img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background: #fff; }
.vc-hero-info { min-width: 0; flex: 1; }
.vc-hero-info h2 {
  margin: 0; font-size: 18px; font-weight: 800; color: #f4faf8;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.25;
}
.vc-chips { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; margin-top: 8px; }
.vc-chip {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 3px 9px; border-radius: 99px; font-size: 11px; font-weight: 700;
  background: rgba(255, 255, 255, 0.12); color: #e6f2ef;
}
.vc-chip.accent { background: rgba(200, 241, 105, 0.18); color: #c8f169; }

/* Description Box */
.vc-desc-box {
  padding: 13px 14px; border: 1px solid #e6eeec; border-radius: 12px; background: #fbfdfc;
  display: flex; flex-direction: column; gap: 6px;
}
.vc-lab {
  font-size: 11.5px; font-weight: 700; color: #6a8280;
  display: flex; align-items: center; gap: 6px;
}
.vc-desc-text {
  margin: 0; font-size: 13px; line-height: 1.6; color: #0f1f1d;
  white-space: pre-wrap; word-break: break-word;
}
.vc-desc-text.empty { color: #8aa3a0; font-style: italic; }

/* Timestamps */
.vc-meta {
  display: flex; flex-direction: column; gap: 7px;
  padding: 11px 14px; border: 1px solid #e6eeec; border-radius: 11px;
  background: #f8fbfa; font-size: 12px; color: #6a8280;
}
.vc-meta-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.vc-meta-l { display: inline-flex; align-items: center; gap: 6px; }
.vc-meta strong { color: #26423f; font-weight: 700; }

/* Footer */
.vc-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
}
.vc-foot-r { display: flex; gap: 8px; }
.vc-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 36px; padding: 0 14px;
  display: inline-flex; align-items: center; gap: 6px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.vc-btn:not(.primary):not(.danger):hover { background: #f2f7f6; border-color: #bfd3ce; }
.vc-btn.danger { color: #b91c1c; background: #fef2f2; border-color: #fecaca; }
.vc-btn.danger:hover { background: #fee2e2; border-color: #fca5a5; }
.vc-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.vc-btn.primary:hover {
  background: linear-gradient(135deg, #11857c, #0d6962);
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.vc-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

@keyframes vc-fade { from { opacity: 0; } }
@keyframes vc-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }
`;

const formatDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function ViewCategoryModal({
  isOpen,
  category,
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

  if (!isOpen || !category) return null;

  const hasCount =
    category.products_count !== undefined && category.products_count !== null;
  const initial = String(category.name || "?")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div
      className="vc-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <style>{css}</style>
      <div
        className="vc-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Category details"
      >
        {/* Header */}
        <div className="vc-head">
          <div className="vc-head-l">
            <div className="vc-ico">
              <Layers size={18} strokeWidth={2.2} />
            </div>
            <div>
              <h3>ព័ត៌មានលម្អិតប្រភេទទំនិញ</h3>
              <p>លេខសម្គាល់ ID: #{category.id}</p>
            </div>
          </div>
          <button
            type="button"
            className="vc-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="vc-body">
          {/* Dark Hero Card */}
          <div className="vc-hero">
            <div className="vc-img">
              {initial}
              {category.image_url && (
                <img
                  src={category.image_url}
                  alt={category.name}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
            </div>
            <div className="vc-hero-info">
              <h2>{category.name}</h2>
              <div className="vc-chips">
                <span className="vc-chip">
                  <Hash size={12} /> {category.id}
                </span>
                {hasCount && (
                  <span className="vc-chip accent">
                    <Package size={12} /> {category.products_count} products
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="vc-desc-box">
            <div className="vc-lab">
              <FileText size={13} /> ការពិពណ៌នា (Description)
            </div>
            <p
              className={`vc-desc-text${category.description ? "" : " empty"}`}
            >
              {category.description ||
                "មិនមានការពិពណ៌នាសម្រាប់ប្រភេទទំនិញនេះទេ។"}
            </p>
          </div>

          {/* Timestamps */}
          <div className="vc-meta">
            <div className="vc-meta-row">
              <span className="vc-meta-l">
                <Calendar size={13} /> ថ្ងៃបង្កើត
              </span>
              <strong>{formatDate(category.created_at)}</strong>
            </div>
            <div className="vc-meta-row">
              <span className="vc-meta-l">
                <Clock size={13} /> កែប្រែចុងក្រោយ
              </span>
              <strong>{formatDate(category.updated_at)}</strong>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="vc-foot">
          {onDelete ? (
            <button
              type="button"
              className="vc-btn danger"
              onClick={() => {
                const cur = category;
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

          <div className="vc-foot-r">
            <button type="button" className="vc-btn" onClick={onClose}>
              បិទ
            </button>
            {onEdit && (
              <button
                type="button"
                className="vc-btn primary"
                onClick={() => {
                  const cur = category;
                  onClose?.();
                  onEdit(cur);
                }}
              >
                <Pencil size={14} />
                <span>កែប្រែប្រភេទនេះ</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
