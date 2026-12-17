// src/pages/users/ViewUserModal.jsx
import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Phone,
  Mail,
  Shield,
  Calendar,
  CheckCircle2,
  Pencil,
  Trash2,
} from 'lucide-react';

const css = `
.uv-overlay {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: uv-fade .18s ease-out;
}
.uv-overlay *, .uv-overlay *::before, .uv-overlay *::after { box-sizing: border-box; }

.uv-modal {
  width: 100%; max-width: 560px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: uv-pop .22s cubic-bezier(.2, .8, .2, 1);
}

.uv-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.uv-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.uv-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.uv-head h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0f1f1d; line-height: 1.25; }
.uv-head p {
  margin: 1px 0 0; font-size: 12px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.uv-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.uv-close:hover { background: #eef4f2; color: #0f1f1d; }
.uv-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.uv-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

/* profile banner */
.uv-profile {
  display: flex; align-items: center; gap: 15px;
  padding: 14px; border-radius: 14px;
  background: #fbfdfc; border: 1px solid #e2ece9;
}
.uv-avatar {
  width: 72px; height: 72px; border-radius: 16px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 26px; font-weight: 800; overflow: hidden;
  border: 1px solid #d5e5e1;
}
.uv-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }

.uv-profile-info { min-width: 0; flex: 1; }
.uv-name-row {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
}
.uv-name-row h2 {
  margin: 0; font-size: 18px; font-weight: 800; color: #0f1f1d;
  line-height: 1.25; word-break: break-word;
}
.uv-status {
  display: inline-flex; align-items: center; gap: 4px;
  height: 22px; padding: 0 9px; border-radius: 99px;
  background: #e7f8ee; color: #15803d;
  font-size: 11px; font-weight: 700;
}
.uv-badges {
  display: flex; align-items: center; gap: 7px; flex-wrap: wrap;
  margin-top: 8px;
}
.uv-role {
  display: inline-flex; align-items: center; gap: 5px;
  height: 24px; padding: 0 10px; border-radius: 7px;
  font-size: 11.5px; font-weight: 700; white-space: nowrap;
}
.uv-role.admin { background: #fdeceb; color: #b9382d; }
.uv-role.staff { background: #e0f0f7; color: #0f6d8f; }
.uv-role.cash { background: #e8f5d6; color: #4d7c0f; }
.uv-role.other { background: #fdf1d6; color: #9a6a0a; }
.uv-id-chip {
  display: inline-flex; align-items: center;
  height: 24px; padding: 0 9px; border-radius: 7px;
  background: #eef5f3; color: #35504c; border: 1px solid #dce8e4;
  font-size: 11.5px; font-weight: 700; font-variant-numeric: tabular-nums;
}

/* info grid */
.uv-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px;
}
.uv-box {
  padding: 12px 14px; border-radius: 12px;
  background: #f9fcfb; border: 1px solid #e2ece9;
}
.uv-box-lbl {
  display: flex; align-items: center; gap: 6px;
  font-size: 11.5px; font-weight: 600; color: #6a8280;
  margin-bottom: 5px;
}
.uv-box-val {
  font-size: 13.5px; font-weight: 700; color: #0f1f1d;
  word-break: break-word; line-height: 1.4;
}
.uv-box-val.muted { color: #8ea5a1; font-weight: 600; }

/* timestamps */
.uv-meta {
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: 8px 16px;
  padding: 11px 14px; border-radius: 11px;
  background: #f4f9f7; border: 1px solid #e2ece9;
  font-size: 11.5px; color: #5b7873;
}
.uv-meta-item { display: inline-flex; align-items: center; gap: 6px; }
.uv-meta-item b { color: #0f1f1d; font-weight: 700; }

/* footer */
.uv-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
}
.uv-foot-r { display: flex; align-items: center; gap: 8px; }
.uv-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 15px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.uv-btn:not(.primary):not(.danger):hover { background: #f2f7f6; border-color: #bfd3ce; }
.uv-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.uv-btn.primary:hover {
  background: linear-gradient(135deg, #11857c, #0d6962);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.uv-btn.danger {
  color: #b42318; border-color: #fecdca; background: #fff5f5;
}
.uv-btn.danger:hover {
  background: #fee4e2; border-color: #fda29b;
}
.uv-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

@keyframes uv-fade { from { opacity: 0; } }
@keyframes uv-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }

@media (max-width: 520px) {
  .uv-grid { grid-template-columns: 1fr; }
  .uv-profile { flex-direction: column; align-items: flex-start; }
  .uv-foot { flex-wrap: wrap; }
}
`;

const TONES = [
  ['#e0f4f1', '#0f766e'],
  ['#e3eeff', '#2563eb'],
  ['#eee8ff', '#7c3aed'],
  ['#fff1d6', '#d97706'],
  ['#fdecea', '#c0392b'],
  ['#ecf6d8', '#4d7c0f'],
];
const toneFor = (s = '') =>
  TONES[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];

function getRoleInfo(u) {
  const roleName = u.role?.name || u.role_name;
  const roleId = u.role_id ?? u.role?.id;

  if (roleName) {
    const lower = roleName.toLowerCase();
    let tone = 'other';
    if (lower.includes('admin')) tone = 'admin';
    else if (lower.includes('staff') || lower.includes('manager')) tone = 'staff';
    else if (lower.includes('cashier') || lower.includes('owner')) tone = 'cash';
    return { tone, label: `${roleName}` };
  }

  switch (Number(roleId)) {
    case 1:
      return { tone: 'admin', label: 'Admin )' };
    case 2:
      return { tone: 'staff', label: 'Manager / Staff ' };
    case 3:
      return { tone: 'cash', label: 'Cashier / Owner ' };
    default:
      return { tone: 'other', label: `Role #${roleId || 'N/A'}` };
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function ViewUserModal({
  isOpen,
  user,
  onClose,
  onEdit,
  onDelete,
}) {
  const [imgOk, setImgOk] = useState(Boolean(user?.image_url));

  useEffect(() => {
    setImgOk(Boolean(user?.image_url));
  }, [user?.image_url, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !user) return null;

  const initial = (user.name || 'U').trim().charAt(0).toUpperCase();
  const [bg, fg] = toneFor(user.name);
  const role = getRoleInfo(user);

  return (
    <div
      className="uv-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <style>{css}</style>
      <div
        className="uv-modal"
        role="dialog"
        aria-modal="true"
        aria-label="User details"
      >
        {/* Header */}
        <div className="uv-head">
          <div className="uv-head-l">
            <div className="uv-ico">
              <User size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>ព័ត៌មានលម្អិតអ្នកប្រើប្រាស់</h3>
            </div>
          </div>
          <button
            type="button"
            className="uv-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="uv-body">
          {/* Profile Banner */}
          <div className="uv-profile">
            <div
              className="uv-avatar"
              style={!imgOk ? { background: bg, color: fg, borderColor: 'transparent' } : undefined}
            >
              {user.image_url && imgOk ? (
                <img
                  src={user.image_url}
                  alt={user.name || 'User'}
                  onError={() => setImgOk(false)}
                />
              ) : (
                initial
              )}
            </div>

            <div className="uv-profile-info">
              <div className="uv-name-row">
                <h2>{user.name}</h2>
                <span className="uv-status">
                  <CheckCircle2 size={12} /> Active
                </span>
              </div>

              <div className="uv-badges">
                <span className={`uv-role ${role.tone}`}>
                  <Shield size={12} />
                  <span>{role.label}</span>
                </span>
               
              </div>
            </div>
          </div>

          {/* Info Grid */}
          <div className="uv-grid">
            <div className="uv-box">
              <div className="uv-box-lbl">
                <Mail size={13} color="#0f766e" />
                <span>អ៊ីមែល (Email)</span>
              </div>
              <div className={`uv-box-val${!user.email ? ' muted' : ''}`}>
                {user.email || '-'}
              </div>
            </div>

            <div className="uv-box">
              <div className="uv-box-lbl">
                <Phone size={13} color="#0f766e" />
                <span>លេខទូរស័ព្ទ (Phone)</span>
              </div>
              <div className={`uv-box-val${!user.phone ? ' muted' : ''}`}>
                {user.phone || '-'}
              </div>
            </div>
          </div>

          {/* Timestamps */}
          <div className="uv-meta">
            <div className="uv-meta-item">
              <Calendar size={13} />
              <span>ថ្ងៃបង្កើត៖ <b>{formatDate(user.created_at)}</b></span>
            </div>
            <div className="uv-meta-item">
              <Calendar size={13} />
              <span>កែប្រែចុងក្រោយ៖ <b>{formatDate(user.updated_at)}</b></span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="uv-foot">
          {onDelete ? (
            <button
              type="button"
              className="uv-btn danger"
              onClick={() => {
                const current = user;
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

          <div className="uv-foot-r">
            <button type="button" className="uv-btn" onClick={onClose}>
              បិទ
            </button>

            {onEdit && (
              <button
                type="button"
                className="uv-btn primary"
                onClick={() => {
                  const current = user;
                  onClose?.();
                  onEdit(current);
                }}
              >
                <Pencil size={14} />
                <span>កែប្រែ</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}