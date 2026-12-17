// src/pages/roles/ViewRoleModal.jsx
import React, { useEffect, useMemo } from 'react';
import {
  X,
  ShieldCheck,
  Calendar,
  Pencil,
  Trash2,
  Hash,
  Lock,
  Check,
} from 'lucide-react';
import { groupPermissions } from './Roleformmodal';

const css = `
.vr-overlay {
  position: fixed; inset: 0; z-index: 2050;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Cambria', Georgia, 'Noto Sans Khmer', serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: vr-fade .18s ease-out;
}
.vr-overlay *, .vr-overlay *::before, .vr-overlay *::after { box-sizing: border-box; }

.vr-modal {
  width: 100%; max-width: 640px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: vr-pop .22s cubic-bezier(.2, .8, .2, 1);
}

/* header */
.vr-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.vr-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.vr-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.vr-head h3 { margin: 0; font-size: 16px; font-weight: 700; color: #0f1f1d; line-height: 1.25; }
.vr-head p {
  margin: 2px 0 0; font-size: 12.5px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.vr-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.vr-close:hover { background: #eef4f2; color: #0f1f1d; }
.vr-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

/* body */
.vr-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

/* hero banner */
.vr-hero {
  display: flex; align-items: center; gap: 15px;
  padding: 14px 16px; border-radius: 14px;
  background: #fbfdfc; border: 1px solid #e2ece9;
}
.vr-badge-ico {
  width: 64px; height: 64px; border-radius: 16px; flex-shrink: 0;
  display: grid; place-items: center;
  background: #e7f8ee; color: #15803d;
  border: 1px solid #cdeed9;
}
.vr-hero-info { flex: 1; min-width: 0; }
.vr-hero-info h2 {
  margin: 0; font-size: 20px; font-weight: 700; color: #0f1f1d;
  line-height: 1.25; word-break: break-word;
}
.vr-chips {
  display: flex; align-items: center; gap: 7px; flex-wrap: wrap;
  margin-top: 8px;
}
.vr-chip {
  display: inline-flex; align-items: center; gap: 5px;
  height: 24px; padding: 0 10px; border-radius: 7px;
  background: #e0f4f1; color: #0b5e58; border: 1px solid #c3e8e2;
  font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums;
}
.vr-chip.id {
  background: #eef5f3; color: #35504c; border-color: #dce8e4;
}

/* permissions section */
.vr-sec {
  padding: 14px;
  border-radius: 13px;
  background: #fbfdfc;
  border: 1px solid #e4edea;
}
.vr-sec-head {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 10px;
}
.vr-sec-title {
  margin: 0; font-size: 13px; font-weight: 700; color: #264945;
  display: inline-flex; align-items: center; gap: 7px;
}
.vr-groups {
  display: flex; flex-direction: column; gap: 10px;
  max-height: 290px;
  overflow-y: auto;
  padding-right: 3px;
}
.vr-group {
  background: #fff;
  border: 1px solid #e3ece9;
  border-radius: 11px;
  padding: 10px 12px;
}
.vr-ghead {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 8px;
}
.vr-ghead b {
  display: inline-flex; align-items: center; gap: 7px;
  font-size: 13px; font-weight: 700; color: #0f1f1d;
  text-transform: capitalize;
}
.vr-ghead em {
  font-style: normal; font-size: 11.5px; font-weight: 700;
  padding: 1px 7px; border-radius: 99px;
  background: #eef5f3; color: #5b7873;
  font-variant-numeric: tabular-nums;
}
.vr-pills {
  display: flex; flex-wrap: wrap; gap: 6px;
}
.vr-tag {
  display: inline-flex; align-items: center; gap: 5px;
  height: 27px; padding: 0 10px; border-radius: 7px;
  background: #e9f5f2; border: 1px solid #cde6e0;
  color: #0b5e58;
  font-size: 12.5px; font-weight: 700;
}
.vr-tag svg { color: #0f766e; flex-shrink: 0; }
.vr-empty {
  padding: 24px 16px; text-align: center;
  color: #6a8280; font-size: 13px;
  background: #fff; border: 1px dashed #d5e2df; border-radius: 11px;
}

/* timestamps */
.vr-meta {
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: 8px 16px;
  padding: 11px 14px; border-radius: 11px;
  background: #f4f9f7; border: 1px solid #e2ece9;
  font-size: 12.5px; color: #5b7873;
}
.vr-meta-item { display: inline-flex; align-items: center; gap: 6px; }
.vr-meta-item b { color: #0f1f1d; font-weight: 700; }

/* footer */
.vr-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
}
.vr-foot-r { display: flex; align-items: center; gap: 8px; }
.vr-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 15px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 13px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.vr-btn:not(.primary):not(.danger):hover { background: #f2f7f6; border-color: #bfd3ce; }
.vr-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.vr-btn.primary:hover {
  background: linear-gradient(135deg, #11857c, #0d6962);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.vr-btn.danger {
  color: #b42318; border-color: #fecdca; background: #fff5f5;
}
.vr-btn.danger:hover {
  background: #fee4e2; border-color: #fda29b;
}
.vr-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

@keyframes vr-fade { from { opacity: 0; } }
@keyframes vr-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }

@media (max-width: 520px) {
  .vr-hero { flex-direction: column; align-items: flex-start; }
  .vr-foot { flex-wrap: wrap; }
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

export default function ViewRoleModal({
  isOpen,
  role,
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

  const permissions = Array.isArray(role?.permissions) ? role.permissions : [];
  const groups = useMemo(() => groupPermissions(permissions), [permissions]);

  if (!isOpen || !role) return null;

  return (
    <div
      className="vr-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <style>{css}</style>
      <div
        className="vr-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Role details"
      >
        {/* Header */}
        <div className="vr-head">
          <div className="vr-head-l">
            <div className="vr-ico">
              <ShieldCheck size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>ព័ត៌មានលម្អិតតួនាទី</h3>
              <p>Role Details</p>
            </div>
          </div>
          <button
            type="button"
            className="vr-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="vr-body">
          {/* Hero Banner */}
          <div className="vr-hero">
            <div className="vr-badge-ico">
              <ShieldCheck size={30} strokeWidth={2} />
            </div>
            <div className="vr-hero-info">
              <h2>{role.name}</h2>
              <div className="vr-chips">
                <span className="vr-chip">
                  <Lock size={12} />
                  <span>{permissions.length} permissions</span>
                </span>
              </div>
            </div>
          </div>

          {/* Permissions List */}
          <section className="vr-sec">
            <div className="vr-sec-head">
              <h4 className="vr-sec-title">
                <Lock size={14} color="#0f766e" />
                <span>បញ្ជីសិទ្ធិអនុញ្ញាត</span>
              </h4>
            </div>

            <div className="vr-groups">
              {groups.length === 0 ? (
                <div className="vr-empty">គ្មានសិទ្ធិត្រូវបានកំណត់</div>
              ) : (
                groups.map(([group, items]) => (
                  <div className="vr-group" key={group}>
                    <div className="vr-ghead">
                      <b>
                        <span>{group}</span>
                        <em>{items.length}</em>
                      </b>
                    </div>
                    <div className="vr-pills">
                      {items.map((p) => (
                        <span
                          className="vr-tag"
                          key={p.id}
                          title={p.description || p.name}
                        >
                          <Check size={12} strokeWidth={3} />
                          <span>{p.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Timestamps */}
          <div className="vr-meta">
            <span className="vr-meta-item">
              <Calendar size={13} />
              <span>
                ថ្ងៃបង្កើត៖ <b>{formatDate(role.created_at)}</b>
              </span>
            </span>
            <span className="vr-meta-item">
              <Calendar size={13} />
              <span>
                កែប្រែចុងក្រោយ៖ <b>{formatDate(role.updated_at)}</b>
              </span>
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="vr-foot">
          {onDelete ? (
            <button
              type="button"
              className="vr-btn danger"
              onClick={() => {
                const cur = role;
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

          <div className="vr-foot-r">
            <button type="button" className="vr-btn" onClick={onClose}>
              បិទ
            </button>
            {onEdit && (
              <button
                type="button"
                className="vr-btn primary"
                onClick={() => {
                  const cur = role;
                  onClose?.();
                  onEdit(cur);
                }}
              >
                <Pencil size={14} />
                <span>កែប្រែតួនាទីនេះ</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}