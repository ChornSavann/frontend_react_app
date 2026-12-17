// src/pages/roles/RoleFormModal.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Save,
  ShieldCheck,
  Pencil,
  Search,
  Check,
  AlertCircle,
  Loader2,
  Lock,
} from 'lucide-react';
import {
  createRole,
  updateRole,
  listPermissions,
} from '../../services/rolePermissionService';

const css = `
.rf-overlay {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: rf-fade .18s ease-out;
}
.rf-overlay *, .rf-overlay *::before, .rf-overlay *::after { box-sizing: border-box; }

.rf-modal {
  width: 100%; max-width: 700px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: rf-pop .22s cubic-bezier(.2, .8, .2, 1);
}

/* header */
.rf-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.rf-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.rf-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.rf-head h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0f1f1d; line-height: 1.25; }
.rf-head p {
  margin: 1px 0 0; font-size: 12px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.rf-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.rf-close:hover { background: #eef4f2; color: #0f1f1d; }
.rf-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

/* body */
.rf-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

.rf-err {
  display: flex; align-items: flex-start; gap: 9px;
  padding: 10px 13px; border-radius: 10px;
  background: #fff5f5; border: 1px solid #fecdca;
  color: #b42318; font-size: 12.5px; font-weight: 600; line-height: 1.45;
}
.rf-err svg { flex-shrink: 0; margin-top: 1px; }

/* sections */
.rf-sec {
  padding: 14px;
  border-radius: 13px;
  background: #fbfdfc;
  border: 1px solid #e4edea;
}
.rf-sec-head {
  display: flex; align-items: center; justify-content: space-between;
  gap: 10px; flex-wrap: wrap;
  margin-bottom: 10px;
}
.rf-label {
  font-size: 12.5px; font-weight: 800; color: #264945;
  display: inline-flex; align-items: center; gap: 7px;
  margin: 0;
}
.rf-label .req { color: #d92d20; margin-left: -3px; }
.rf-chip {
  display: inline-flex; align-items: center;
  height: 21px; padding: 0 8px; border-radius: 99px;
  background: #e0f4f1; color: #0b5e58;
  font-size: 11px; font-weight: 800; font-variant-numeric: tabular-nums;
}
.rf-link {
  all: unset; cursor: pointer;
  font-size: 12px; font-weight: 700; color: #0f766e;
  padding: 2px 6px; border-radius: 6px;
  transition: background .12s, color .12s;
}
.rf-link:hover:not(:disabled) { background: #e6f5f2; }
.rf-link:disabled { opacity: .45; cursor: not-allowed; }

/* inputs */
.rf-input-wrap { position: relative; display: flex; align-items: center; }
.rf-input-wrap > .rf-lead {
  position: absolute; left: 11px; color: #7c9793; pointer-events: none;
  display: grid; place-items: center;
}
.rf-input {
  width: 100%; height: 39px; padding: 0 12px 0 36px;
  border-radius: 10px; border: 1px solid #d5e2df;
  background: #fff; color: #0f1f1d;
  font: inherit; font-size: 13px; font-weight: 500;
  outline: none; color-scheme: light;
  transition: border-color .15s, box-shadow .15s;
}
.rf-input.search {
  height: 36px; padding-right: 32px; background: #f6faf9;
}
.rf-input::placeholder { color: #90a8a4; }
.rf-input:hover { border-color: #b7ccc7; }
.rf-input:focus {
  background: #fff; border-color: #0f766e;
  box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12);
}
.rf-x {
  all: unset; cursor: pointer; position: absolute; right: 6px;
  width: 24px; height: 24px; display: grid; place-items: center;
  border-radius: 7px; color: #8aa3a0;
}
.rf-x:hover { background: #eef4f2; color: #0f1f1d; }

/* permission groups */
.rf-groups {
  display: flex; flex-direction: column; gap: 10px;
  margin-top: 10px;
  max-height: 300px;
  overflow-y: auto;
  padding-right: 3px;
}
.rf-group {
  background: #fff;
  border: 1px solid #e3ece9;
  border-radius: 11px;
  padding: 10px 12px;
}
.rf-ghead {
  display: flex; align-items: center; justify-content: space-between;
  gap: 8px; margin-bottom: 8px;
}
.rf-ghead b {
  display: inline-flex; align-items: center; gap: 7px;
  font-size: 12.5px; font-weight: 800; color: #0f1f1d;
  text-transform: capitalize;
}
.rf-ghead em {
  font-style: normal; font-size: 11px; font-weight: 700;
  padding: 1px 6px; border-radius: 99px;
  background: #eef5f3; color: #5b7873;
  font-variant-numeric: tabular-nums;
}
.rf-pills {
  display: flex; flex-wrap: wrap; gap: 6px;
}
.rf-pill {
  all: unset; box-sizing: border-box; cursor: pointer;
  display: inline-flex; align-items: center; gap: 6px;
  height: 30px; padding: 0 11px; border-radius: 8px;
  font-size: 12px; font-weight: 600;
  color: #3b5853; background: #f6faf9;
  border: 1px solid #dce8e4;
  transition: background .14s, border-color .14s, color .14s, transform .1s;
}
.rf-pill svg {
  color: transparent;
  width: 12px; height: 12px;
  border-radius: 4px;
  border: 1.5px solid #b9cec9;
  padding: 1px;
  transition: all .14s;
}
.rf-pill:hover { background: #edf5f3; border-color: #bfd3ce; color: #0f1f1d; }
.rf-pill.on {
  background: #e0f4f1;
  border-color: #9ad7cd;
  color: #0b5e58;
  font-weight: 700;
}
.rf-pill.on svg {
  color: #fff;
  background: #0f766e;
  border-color: #0f766e;
}
.rf-pill:active { transform: scale(.97); }
.rf-pill:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.rf-empty {
  padding: 28px 16px; text-align: center;
  color: #6a8280; font-size: 12.5px;
  background: #fff; border: 1px dashed #d5e2df; border-radius: 11px;
}

/* footer */
.rf-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; align-items: center; justify-content: flex-end; gap: 8px;
}
.rf-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 15px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.rf-btn:not(.primary):hover:not(:disabled) { background: #f2f7f6; border-color: #bfd3ce; }
.rf-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.rf-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.rf-btn:disabled { opacity: .6; cursor: not-allowed; }
.rf-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }
.rf-spin { animation: rf-rot .8s linear infinite; }

@keyframes rf-fade { from { opacity: 0; } }
@keyframes rf-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }
@keyframes rf-rot { to { transform: rotate(360deg); } }

@media (max-width: 520px) {
  .rf-modal { max-height: 95vh; }
  .rf-body { padding: 14px; }
  .rf-head, .rf-foot { padding: 12px 14px; }
}
`;

const extractArray = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.permissions)) return res.permissions;
  return [];
};

// "create-product" → group "product", "view-reports" → "reports"
export const groupOf = (name) => {
  const parts = String(name || '').split(/[-_.:\s]+/).filter(Boolean);
  return parts.length > 1 ? parts.slice(1).join(' ') : 'general';
};

export const groupPermissions = (perms) => {
  const map = new Map();
  perms.forEach((p) => {
    const g = groupOf(p.name);
    if (!map.has(g)) map.set(g, []);
    map.get(g).push(p);
  });
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
};

export default function RoleFormModal({
  mode = 'create',
  isOpen,
  role,
  onClose,
  onSuccess,
}) {
  const isEdit = mode === 'edit';
  const [name, setName] = useState('');
  const [permissions, setPermissions] = useState([]);
  const [selected, setSelected] = useState([]);
  const [query, setQuery] = useState('');
  const [loadingPerms, setLoadingPerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    setErrorMsg('');
    setQuery('');
    if (isEdit && role) {
      setName(role.name || '');
      setSelected(
        Array.isArray(role.permissions) ? role.permissions.map((p) => p.id) : [],
      );
    } else {
      setName('');
      setSelected([]);
    }
    let cancelled = false;
    setLoadingPerms(true);
    listPermissions()
      .then((res) => {
        if (!cancelled) setPermissions(extractArray(res));
      })
      .catch(() => {
        if (!cancelled) setPermissions([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingPerms(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, isEdit, role]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, submitting, onClose]);

  const sel = useMemo(() => new Set(selected), [selected]);
  const visibleGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? permissions.filter((p) =>
          `${p.name} ${p.description || ''}`.toLowerCase().includes(q),
        )
      : permissions;
    return groupPermissions(list);
  }, [permissions, query]);

  const toggle = (id) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const toggleGroup = (items) => {
    const ids = items.map((p) => p.id);
    const all = ids.every((id) => sel.has(id));
    setSelected((prev) =>
      all
        ? prev.filter((id) => !ids.includes(id))
        : [...new Set([...prev, ...ids])],
    );
  };

  const allSelected =
    permissions.length > 0 && selected.length === permissions.length;
  const toggleAll = () =>
    setSelected(allSelected ? [] : permissions.map((p) => p.id));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEdit && !role?.id) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const payload = { name: name.trim(), permissions: selected };
      if (isEdit) await updateRole(role.id, payload);
      else await createRole(payload);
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
              ? 'បរាជ័យក្នុងការកែប្រែ Role'
              : 'បរាជ័យក្នុងការបង្កើត Role ថ្មី'),
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || (isEdit && !role)) return null;
  const Icon = isEdit ? Pencil : ShieldCheck;

  return (
    <div
      className="rf-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <style>{css}</style>
      <form
        className="rf-modal"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? 'Edit role' : 'Create role'}
      >
        {/* Header */}
        <div className="rf-head">
          <div className="rf-head-l">
            <div className="rf-ico">
              <Icon size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>{isEdit ? 'កែប្រែតួនាទី' : 'បន្ថែមតួនាទីថ្មី'}</h3>
              <p>
                {isEdit
                  ? `Edit Role · ${role.name} (ID #${role.id})`
                  : 'កំណត់សិទ្ធិ (Permissions) សម្រាប់តួនាទីនីមួយៗក្នុងប្រព័ន្ធ'}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="rf-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="rf-body">
          {errorMsg && (
            <div className="rf-err" role="alert">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Role Name */}
          <section className="rf-sec">
            <label
              className="rf-label"
              htmlFor="rf-name"
              style={{ marginBottom: 8 }}
            >
              ឈ្មោះតួនាទី <span className="req">*</span>
            </label>
            <div className="rf-input-wrap">
              <span className="rf-lead">
                <ShieldCheck size={15} />
              </span>
              <input
                id="rf-name"
                className="rf-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="ឧ. Store Manager, Cashier, Inventory Staff..."
                autoFocus
              />
            </div>
          </section>

          {/* Permissions */}
          <section className="rf-sec">
            <div className="rf-sec-head">
              <h4 className="rf-label">
                <Lock size={14} color="#0f766e" />
                <span>សិទ្ធិអនុញ្ញាត</span>
                <span className="rf-chip">
                  {selected.length} / {permissions.length}
                </span>
              </h4>
              <button
                type="button"
                className="rf-link"
                onClick={toggleAll}
                disabled={permissions.length === 0}
              >
                {allSelected ? 'ដកសិទ្ធិទាំងអស់' : 'ជ្រើសរើសទាំងអស់'}
              </button>
            </div>

            <div className="rf-input-wrap">
              <span className="rf-lead">
                <Search size={14} />
              </span>
              <input
                className="rf-input search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ស្វែងរកសិទ្ធិ…"
                aria-label="Search permissions"
              />
              {query && (
                <button
                  type="button"
                  className="rf-x"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="rf-groups">
              {loadingPerms ? (
                <div className="rf-empty">
                  <Loader2 size={18} className="rf-spin" style={{ marginBottom: 4 }} />
                  <div>កំពុងទាញយកសិទ្ធិ...</div>
                </div>
              ) : visibleGroups.length === 0 ? (
                <div className="rf-empty">
                  {permissions.length === 0
                    ? 'មិនទាន់មានសិទ្ធិក្នុងប្រព័ន្ធទេ'
                    : 'រកមិនឃើញសិទ្ធិ'}
                </div>
              ) : (
                visibleGroups.map(([group, items]) => {
                  const count = items.filter((p) => sel.has(p.id)).length;
                  return (
                    <div className="rf-group" key={group}>
                      <div className="rf-ghead">
                        <b>
                          <span>{group}</span>
                          <em>
                            {count}/{items.length}
                          </em>
                        </b>
                        <button
                          type="button"
                          className="rf-link"
                          onClick={() => toggleGroup(items)}
                        >
                          {count === items.length ? 'ដកទាំងក្រុម' : 'ជ្រើសក្រុម'}
                        </button>
                      </div>
                      <div className="rf-pills">
                        {items.map((p) => {
                          const active = sel.has(p.id);
                          return (
                            <button
                              type="button"
                              key={p.id}
                              className={`rf-pill${active ? ' on' : ''}`}
                              onClick={() => toggle(p.id)}
                              aria-pressed={active}
                              title={p.description || p.name}
                            >
                              <Check size={11} strokeWidth={3} />
                              <span>{p.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="rf-foot">
          <button
            type="button"
            className="rf-btn"
            onClick={onClose}
            disabled={submitting}
          >
            បោះបង់
          </button>
          <button
            type="submit"
            className="rf-btn primary"
            disabled={submitting}
          >
            {submitting ? (
              <Loader2 size={15} className="rf-spin" />
            ) : (
              <Save size={15} />
            )}
            <span>
              {submitting
                ? 'កំពុងរក្សាទុក...'
                : isEdit
                ? 'រក្សាទុកការកែប្រែ'
                : 'រក្សាទុកតួនាទី'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}