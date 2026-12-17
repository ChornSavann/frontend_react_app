// src/pages/roles/PermissionListModal.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Lock,
  Pencil,
  Trash2,
  Plus,
  Save,
  Search,
  Loader2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import {
  listPermissions,
  createPermission,
  updatePermission,
  deletePermission,
} from '../../services/rolePermissionService';
import ConfirmDeleteModal from '../brands/ConfirmDeleteModal';

const css = `
.pl-overlay {
  position: fixed; inset: 0; z-index: 2050;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Cambria', Georgia, 'Noto Sans Khmer', serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: pl-fade .18s ease-out;
}
.pl-overlay *, .pl-overlay *::before, .pl-overlay *::after { box-sizing: border-box; }

.pl-modal {
  width: 100%; max-width: 780px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: pl-pop .22s cubic-bezier(.2, .8, .2, 1);
}

/* header */
.pl-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.pl-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.pl-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.pl-head h3 { margin: 0; font-size: 16px; font-weight: 700; color: #0f1f1d; line-height: 1.25; }
.pl-head p {
  margin: 2px 0 0; font-size: 12.5px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.pl-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.pl-close:hover { background: #eef4f2; color: #0f1f1d; }
.pl-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

/* body */
.pl-body {
  padding: 16px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 13px;
}

.pl-tools {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
}
.pl-search {
  position: relative; display: flex; align-items: center;
  flex: 1; min-width: 200px;
}
.pl-search > .pl-lead {
  position: absolute; left: 11px; color: #7c9793; pointer-events: none;
  display: grid; place-items: center;
}
.pl-input {
  width: 100%; height: 37px; padding: 0 12px 0 35px;
  border-radius: 10px; border: 1px solid #d5e2df;
  background: #f9fcfb; color: #0f1f1d;
  font: inherit; font-size: 13.5px;
  outline: none; color-scheme: light;
  transition: border-color .15s, box-shadow .15s, background .15s;
}
.pl-input.search { padding-right: 32px; }
.pl-input::placeholder { color: #90a8a4; }
.pl-input:hover { border-color: #b7ccc7; }
.pl-input:focus {
  background: #fff; border-color: #0f766e;
  box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12);
}
.pl-x {
  all: unset; cursor: pointer; position: absolute; right: 6px;
  width: 24px; height: 24px; display: grid; place-items: center;
  border-radius: 7px; color: #8aa3a0;
}
.pl-x:hover { background: #eef4f2; color: #0f1f1d; }

.pl-chip {
  display: inline-flex; align-items: center;
  height: 28px; padding: 0 11px; border-radius: 99px;
  background: #e0f4f1; color: #0b5e58;
  font-size: 12px; font-weight: 700; white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.pl-err {
  display: flex; align-items: flex-start; gap: 9px;
  padding: 10px 13px; border-radius: 10px;
  background: #fff5f5; border: 1px solid #fecdca;
  color: #b42318; font-size: 13px; font-weight: 600; line-height: 1.45;
}
.pl-err svg { flex-shrink: 0; margin-top: 2px; }

/* inline form */
.pl-form {
  padding: 14px;
  border-radius: 12px;
  background: #f4faf8;
  border: 1px solid #cfe4df;
  animation: pl-slide .18s ease-out;
}
.pl-form-head {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 11px;
}
.pl-form-head h5 {
  margin: 0; font-size: 14px; font-weight: 700; color: #0b5e58;
}
.pl-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px;
}
.pl-field { display: flex; flex-direction: column; gap: 5px; }
.pl-label {
  font-size: 12.5px; font-weight: 700; color: #264945;
}
.pl-label .req { color: #d92d20; margin-left: 2px; }
.pl-input-wrap { position: relative; display: flex; align-items: center; }
.pl-input-wrap > .pl-lead {
  position: absolute; left: 11px; color: #7c9793; pointer-events: none;
  display: grid; place-items: center;
}
.pl-form-acts {
  display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px;
}

/* list */
.pl-list {
  border: 1px solid #e3ece9;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
}
.pl-list-head {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1.5fr) 74px;
  gap: 12px;
  align-items: center;
  padding: 9px 14px;
  background: #f6faf9;
  border-bottom: 1px solid #e3ece9;
  font-size: 12px;
  font-weight: 700;
  color: #6a8280;
}
.pl-list-scroll {
  max-height: 340px;
  overflow-y: auto;
}
.pl-row {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1.5fr) 74px;
  gap: 12px;
  align-items: center;
  padding: 10px 14px;
  border-bottom: 1px solid #eef4f2;
  transition: background .12s;
  animation: pl-row .25s ease-out calc(min(var(--i), 12) * 18ms) backwards;
}
.pl-row:last-child { border-bottom: 0; }
.pl-row:hover { background: #f6fbf9; }

.pl-name {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  padding: 3px 9px;
  border-radius: 7px;
  background: #e9f5f2;
  border: 1px solid #cde6e0;
  color: #0b5e58;
  font-family: 'Cambria', Georgia, serif;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pl-desc {
  font-size: 13px;
  color: #4b6662;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pl-acts { display: flex; gap: 5px; justify-content: flex-end; }
.pl-ib {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 29px; height: 29px; display: grid; place-items: center;
  border-radius: 8px; border: 1px solid #e3ece9; background: #fff; color: #6a8280;
  transition: background .14s, color .14s, border-color .14s, transform .14s;
}
.pl-ib:hover { transform: translateY(-1px); }
.pl-ib.e:hover { background: #e0f4f1; color: #0f766e; border-color: #b9e4de; }
.pl-ib.d:hover { background: #fdecea; color: #c0392b; border-color: #f6cfca; }
.pl-ib:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.pl-empty {
  padding: 34px 16px; text-align: center;
  color: #6a8280; font-size: 13px;
}

/* footer & buttons */
.pl-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
}
.pl-foot-note { font-size: 12px; color: #6a8280; }
.pl-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 36px; padding: 0 14px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 13px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df; white-space: nowrap;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.pl-btn.sm { height: 33px; padding: 0 12px; font-size: 12.5px; }
.pl-btn:not(.primary):hover:not(:disabled) { background: #f2f7f6; border-color: #bfd3ce; }
.pl-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.pl-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.pl-btn:disabled { opacity: .6; cursor: not-allowed; }
.pl-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }
.pl-spin { animation: pl-rot .8s linear infinite; }

@keyframes pl-fade { from { opacity: 0; } }
@keyframes pl-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }
@keyframes pl-slide { from { opacity: 0; transform: translateY(-6px); } }
@keyframes pl-row { from { opacity: 0; transform: translateX(-6px); } }
@keyframes pl-rot { to { transform: rotate(360deg); } }

@media (max-width: 580px) {
  .pl-grid { grid-template-columns: 1fr; }
  .pl-list-head { display: none; }
  .pl-row {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 6px 10px;
  }
  .pl-desc { grid-column: 1 / -1; white-space: normal; }
}
`;

const extractArray = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.permissions)) return res.permissions;
  return [];
};

export default function PermissionListModal({ isOpen, onClose, onSuccessRole }) {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [query, setQuery] = useState('');

  // Form Create / Edit
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPerm, setEditingPerm] = useState(null);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Delete
  const [deletingPerm, setDeletingPerm] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setIsFormOpen(false);
      setErrorMsg('');
      fetchPermissions();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !deletingPerm) onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose, deletingPerm]);

  const fetchPermissions = async () => {
    try {
      setLoading(true);
      const res = await listPermissions();
      setPermissions(extractArray(res));
    } catch (err) {
      setErrorMsg('បរាជ័យក្នុងការទាញយកបញ្ជីសិទ្ធិ');
    } finally {
      setLoading(false);
    }
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? permissions.filter((p) =>
          `${p.name} ${p.description || ''}`.toLowerCase().includes(q),
        )
      : permissions;
  }, [permissions, query]);

  const openCreate = () => {
    setEditingPerm(null);
    setFormName('');
    setFormDesc('');
    setErrorMsg('');
    setIsFormOpen(true);
  };

  const openEdit = (p) => {
    setEditingPerm(p);
    setFormName(p.name || '');
    setFormDesc(p.description || '');
    setErrorMsg('');
    setIsFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      const payload = { name: formName.trim(), description: formDesc.trim() };
      if (editingPerm) await updatePermission(editingPerm.id, payload);
      else await createPermission(payload);
      setIsFormOpen(false);
      fetchPermissions();
      onSuccessRole?.();
    } catch (err) {
      const first = err?.errors ? Object.values(err.errors)[0] : null;
      setErrorMsg(
        first
          ? Array.isArray(first)
            ? first[0]
            : first
          : err?.message || 'មានបញ្ហាបរាជ័យ',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingPerm?.id) return;
    try {
      setIsDeleting(true);
      setDeleteError('');
      await deletePermission(deletingPerm.id);
      setDeletingPerm(null);
      fetchPermissions();
      onSuccessRole?.();
    } catch (err) {
      setDeleteError(err?.message || 'បរាជ័យក្នុងការលុបសិទ្ធិ');
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="pl-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deletingPerm) onClose?.();
      }}
    >
      <style>{css}</style>
      <div
        className="pl-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Permissions"
      >
        {/* Header */}
        <div className="pl-head">
          <div className="pl-head-l">
            <div className="pl-ico">
              <Lock size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>គ្រប់គ្រងសិទ្ធិទាំងអស់</h3>
              <p>Permission Management · បញ្ជីសិទ្ធិដែលមានក្នុងប្រព័ន្ធ</p>
            </div>
          </div>
          <button
            type="button"
            className="pl-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="pl-body">
          <div className="pl-tools">
            <div className="pl-search">
              <span className="pl-lead">
                <Search size={15} />
              </span>
              <input
                className="pl-input search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ស្វែងរកសិទ្ធិ…"
                aria-label="Search permissions"
              />
              {query && (
                <button
                  type="button"
                  className="pl-x"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <span className="pl-chip">{permissions.length} permissions</span>

            <button
              type="button"
              className="pl-btn primary sm"
              onClick={openCreate}
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>បង្កើតសិទ្ធិថ្មី</span>
            </button>
          </div>

          {errorMsg && (
            <div className="pl-err" role="alert">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {isFormOpen && (
            <form className="pl-form" onSubmit={handleSave}>
              <div className="pl-form-head">
                <h5>{editingPerm ? 'កែប្រែសិទ្ធិ (Edit Permission)' : 'បន្ថែមសិទ្ធិថ្មី (New Permission)'}</h5>
              </div>
              <div className="pl-grid">
                <div className="pl-field">
                  <label className="pl-label" htmlFor="pl-name">
                    ឈ្មោះសិទ្ធិ (Name) <span className="req">*</span>
                  </label>
                  <div className="pl-input-wrap">
                    <span className="pl-lead">
                      <Lock size={14} />
                    </span>
                    <input
                      id="pl-name"
                      className="pl-input"
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      required
                      placeholder="e.g. create-product"
                      autoFocus
                    />
                  </div>
                </div>

                <div className="pl-field">
                  <label className="pl-label" htmlFor="pl-desc">
                    បរិយាយ (Description)
                  </label>
                  <div className="pl-input-wrap">
                    <span className="pl-lead">
                      <FileText size={14} />
                    </span>
                    <input
                      id="pl-desc"
                      className="pl-input"
                      type="text"
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      placeholder="ការពណ៌នា..."
                    />
                  </div>
                </div>
              </div>

              <div className="pl-form-acts">
                <button
                  type="button"
                  className="pl-btn sm"
                  onClick={() => setIsFormOpen(false)}
                  disabled={submitting}
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  className="pl-btn primary sm"
                  disabled={submitting}
                >
                  {submitting ? (
                    <Loader2 size={14} className="pl-spin" />
                  ) : (
                    <Save size={14} />
                  )}
                  <span>{submitting ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក'}</span>
                </button>
              </div>
            </form>
          )}

          {/* List */}
          <div className="pl-list">
            <div className="pl-list-head">
              <span>Permission Name</span>
              <span>Description</span>
              <span style={{ textAlign: 'right' }}>Actions</span>
            </div>

            <div className="pl-list-scroll">
              {loading ? (
                <div className="pl-empty">
                  <Loader2 size={18} className="pl-spin" style={{ marginBottom: 4 }} />
                  <div>កំពុងទាញយកទិន្នន័យ...</div>
                </div>
              ) : visible.length === 0 ? (
                <div className="pl-empty">
                  {permissions.length === 0
                    ? 'មិនមានទិន្នន័យសិទ្ធិទេ'
                    : 'រកមិនឃើញសិទ្ធិ'}
                </div>
              ) : (
                visible.map((p, i) => (
                  <div className="pl-row" key={p.id ?? i} style={{ '--i': i }}>
                    <div style={{ minWidth: 0 }}>
                      <span className="pl-name" title={p.name}>
                        {p.name}
                      </span>
                    </div>
                    <span className="pl-desc" title={p.description || ''}>
                      {p.description || '-'}
                    </span>
                    <div className="pl-acts">
                      <button
                        type="button"
                        className="pl-ib e"
                        onClick={() => openEdit(p)}
                        aria-label="Edit permission"
                        title="កែប្រែ"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="pl-ib d"
                        onClick={() => {
                          setDeleteError('');
                          setDeletingPerm(p);
                        }}
                        aria-label="Delete permission"
                        title="លុប"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pl-foot">
          <span className="pl-foot-note">
            Showing {visible.length} of {permissions.length} permissions
          </span>
          <button type="button" className="pl-btn" onClick={onClose}>
            បិទ
          </button>
        </div>
      </div>

      <ConfirmDeleteModal
        isOpen={Boolean(deletingPerm)}
        title="បញ្ជាក់ការលុបសិទ្ធិ"
        message={
          <>
            តើអ្នកពិតជាចង់លុបសិទ្ធិ <b>“{deletingPerm?.name}”</b> នេះមែនទេ?
            តួនាទីដែលប្រើសិទ្ធិនេះនឹងបាត់សិទ្ធិនោះ។
          </>
        }
        busy={isDeleting}
        error={deleteError}
        onCancel={() => setDeletingPerm(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}