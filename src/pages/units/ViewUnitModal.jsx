// src/pages/units/ViewUnitModal.jsx
import React, { useEffect } from 'react';
import {
  X,
  Scale,
  Calendar,
  Pencil,
  Trash2,
  ArrowRight,
  Layers,
  Clock,
} from 'lucide-react';

const css = `
.vu-overlay {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: vu-fade .18s ease-out;
}
.vu-overlay *, .vu-overlay *::before, .vu-overlay *::after { box-sizing: border-box; }

.vu-modal {
  width: 100%; max-width: 490px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: vu-pop .22s cubic-bezier(.2, .8, .2, 1);
}

.vu-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.vu-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.vu-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.vu-head h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0f1f1d; line-height: 1.25; }
.vu-head p { margin: 1px 0 0; font-size: 12px; color: #6a8280; }
.vu-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.vu-close:hover { background: #eef4f2; color: #0f1f1d; }
.vu-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.vu-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

/* Dark Hero Summary Card */
.vu-hero {
  display: flex; align-items: center; gap: 13px;
  padding: 15px 16px; border-radius: 13px; color: #f4faf8;
  background:
    radial-gradient(200px 90px at 100% 0%, rgba(200, 241, 105, 0.2), transparent 65%),
    linear-gradient(145deg, #0f2d2e, #0a1f20);
}
.vu-av {
  width: 46px; height: 46px; border-radius: 12px; flex-shrink: 0;
  display: grid; place-items: center; font-weight: 800; font-size: 16px;
  background: #c8f169; color: #0c2526;
}
.vu-hero-info { min-width: 0; flex: 1; }
.vu-hero-info h2 {
  margin: 0; font-size: 18px; font-weight: 800; color: #f4faf8;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.25;
}
.vu-hero-sub {
  margin-top: 3px; font-size: 12px; color: #9db8b4;
  display: flex; align-items: center; gap: 7px; flex-wrap: wrap;
}
.vu-short-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: #f4faf8; font-weight: 700;
}
.vu-badge {
  padding: 3px 9px; border-radius: 99px; font-size: 10.5px; font-weight: 700;
  background: rgba(200, 241, 105, 0.16); color: #c8f169; white-space: nowrap; flex-shrink: 0;
}

/* Info Grid */
.vu-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.vu-box {
  padding: 12px 14px; border: 1px solid #e6eeec; border-radius: 12px; background: #fbfdfc;
}
.vu-lab {
  font-size: 11px; font-weight: 600; color: #6a8280; margin-bottom: 4px;
  display: flex; align-items: center; gap: 5px;
}
.vu-val { font-size: 14.5px; font-weight: 800; color: #0f1f1d; font-variant-numeric: tabular-nums; }
.vu-val.muted { color: #6a8280; font-weight: 600; font-size: 13px; }

/* Conversion Banner */
.vu-conv {
  display: flex; align-items: center; justify-content: center; gap: 9px;
  padding: 10px 14px; border-radius: 10px;
  background: #f0f9f7; border: 1px solid #d1ebe6;
  font-size: 12.5px; font-weight: 700; color: #0b5e58;
}
.vu-conv svg { color: #0f766e; flex-shrink: 0; }

/* Timestamps */
.vu-meta {
  display: flex; flex-direction: column; gap: 7px;
  padding: 11px 14px; border: 1px solid #e6eeec; border-radius: 11px;
  background: #f8fbfa; font-size: 12px; color: #6a8280;
}
.vu-meta-row {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
}
.vu-meta-l { display: inline-flex; align-items: center; gap: 6px; }
.vu-meta strong { color: #26423f; font-weight: 700; }

/* Footer */
.vu-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
}
.vu-foot-r { display: flex; gap: 8px; }
.vu-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 36px; padding: 0 14px;
  display: inline-flex; align-items: center; gap: 6px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.vu-btn:not(.primary):not(.danger):hover { background: #f2f7f6; border-color: #bfd3ce; }
.vu-btn.danger {
  color: #b91c1c; background: #fef2f2; border-color: #fecaca;
}
.vu-btn.danger:hover {
  background: #fee2e2; border-color: #fca5a5;
}
.vu-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.vu-btn.primary:hover {
  background: linear-gradient(135deg, #11857c, #0d6962);
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.vu-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

@keyframes vu-fade { from { opacity: 0; } }
@keyframes vu-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }

@media (max-width: 480px) {
  .vu-grid { grid-template-columns: 1fr; }
}
`;

const opSymbol = (op) => ({ '*': '×', '/': '÷', '+': '+', '-': '−' })[op] ?? op ?? '×';

export default function ViewUnitModal({
  isOpen,
  unit,
  onClose,
  onEdit,
  onDelete,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !unit) return null;

  const isDerived = Boolean(unit.base_unit_id);
  const initials = String(unit.short_name || unit.name || 'U')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleString('km-KH', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div
      className="vu-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <style>{css}</style>
      <div
        className="vu-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Unit details"
      >
        {/* Header */}
        <div className="vu-head">
          <div className="vu-head-l">
            <div className="vu-ico">
              <Scale size={18} strokeWidth={2.2} />
            </div>
            <div>
              <h3>ព័ត៌មានលម្អិតឯកតាទំនិញ</h3>
              <p>លេខសម្គាល់ ID: #{unit.id}</p>
            </div>
          </div>
          <button
            type="button"
            className="vu-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="vu-body">
          {/* Hero Summary */}
          <div className="vu-hero">
            <div className="vu-av">{initials}</div>
            <div className="vu-hero-info">
              <h2>{unit.name}</h2>
              <div className="vu-hero-sub">
                <span>ឈ្មោះកាត់៖</span>
                <span className="vu-short-mono">{unit.short_name || '-'}</span>
              </div>
            </div>
            <span className="vu-badge">
              {isDerived ? 'Derived Unit' : 'Base Unit'}
            </span>
          </div>

          {/* Info Grid */}
          <div className="vu-grid">
            <div className="vu-box">
              <div className="vu-lab">
                <Layers size={12} /> ឯកតាមូលដ្ឋាន (Base Unit)
              </div>
              <div className={`vu-val${isDerived ? '' : ' muted'}`}>
                {isDerived ? `#${unit.base_unit_id}` : 'គ្មាន (Base)'}
              </div>
            </div>

            <div className="vu-box">
              <div className="vu-lab">
                <Scale size={12} /> ប្រតិបត្តិការ (Operator & Value)
              </div>
              <div className={`vu-val${isDerived ? '' : ' muted'}`}>
                {isDerived ? `${opSymbol(unit.operator || '*')} ${unit.value || 1}` : '-'}
              </div>
            </div>
          </div>

          {/* Conversion Summary */}
          {isDerived && (
            <div className="vu-conv">
              <span>1 {unit.name}</span>
              <ArrowRight size={14} />
              <span>
                {opSymbol(unit.operator || '*')} {unit.value || 1} (Base #{unit.base_unit_id})
              </span>
            </div>
          )}

          {/* Timestamps */}
          <div className="vu-meta">
            <div className="vu-meta-row">
              <span className="vu-meta-l">
                <Calendar size={13} /> ថ្ងៃបង្កើត
              </span>
              <strong>{formatDate(unit.created_at)}</strong>
            </div>
            <div className="vu-meta-row">
              <span className="vu-meta-l">
                <Clock size={13} /> កែប្រែចុងក្រោយ
              </span>
              <strong>{formatDate(unit.updated_at)}</strong>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="vu-foot">
          {onDelete ? (
            <button
              type="button"
              className="vu-btn danger"
              onClick={() => {
                const current = unit;
                onClose?.();
                onDelete(current);
              }}
            >
              <Trash2 size={14} />
              <span>លុប</span>
            </button>
          ) : (
            <div />
          )}

          <div className="vu-foot-r">
            <button type="button" className="vu-btn" onClick={onClose}>
              បិទ
            </button>

            {onEdit && (
              <button
                type="button"
                className="vu-btn primary"
                onClick={() => {
                  const current = unit;
                  onClose?.();
                  onEdit(current);
                }}
              >
                <Pencil size={14} />
                <span>កែប្រែ (Edit)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}