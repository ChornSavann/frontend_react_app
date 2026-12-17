// src/pages/users/EditUserModal.jsx
import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  UserCog,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Shield,
  Upload,
  Trash2,
  Save,
  AlertCircle,
  ChevronDown,
  Check,
} from 'lucide-react';
import { updateUser } from '../../services/userService';
import { listRoles } from '../../services/rolePermissionService';

const css = `
.ue-overlay {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: ue-fade .18s ease-out;
}
.ue-overlay *, .ue-overlay *::before, .ue-overlay *::after { box-sizing: border-box; }

.ue-modal {
  width: 100%; max-width: 580px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: ue-pop .22s cubic-bezier(.2, .8, .2, 1);
}

.ue-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.ue-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.ue-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.ue-head h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0f1f1d; line-height: 1.25; }
.ue-head p {
  margin: 1px 0 0; font-size: 12px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.ue-head p b { color: #264945; }
.ue-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.ue-close:hover { background: #eef4f2; color: #0f1f1d; }
.ue-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.ue-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

.ue-err {
  display: flex; align-items: flex-start; gap: 9px;
  padding: 10px 13px; border-radius: 10px;
  background: #fff5f5; border: 1px solid #fecdca;
  color: #b42318; font-size: 12.5px; font-weight: 600; line-height: 1.45;
}
.ue-err svg { flex-shrink: 0; margin-top: 1px; }

/* avatar picker */
.ue-avatar-row {
  display: flex; align-items: center; gap: 14px;
  padding: 12px 14px; border-radius: 12px;
  background: #fbfdfc; border: 1px dashed #c8dbd6;
}
.ue-avatar {
  width: 64px; height: 64px; border-radius: 14px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  background: #e0f4f1; border: 1px solid #c3e8e2; color: #0f766e;
  overflow: hidden; font-size: 22px; font-weight: 800;
}
.ue-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.ue-avatar-info { flex: 1; min-width: 0; }
.ue-avatar-info b { display: block; font-size: 13px; font-weight: 700; color: #0f1f1d; }
.ue-avatar-info span { display: block; font-size: 11.5px; color: #6a8280; margin-top: 2px; }
.ue-avatar-acts { display: flex; align-items: center; gap: 7px; margin-top: 8px; flex-wrap: wrap; }
.ue-file-btn {
  all: unset; box-sizing: border-box; cursor: pointer;
  height: 30px; padding: 0 11px; border-radius: 8px;
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 11.5px; font-weight: 700; color: #0f766e;
  background: #fff; border: 1px solid #bfd8d3;
  transition: background .15s, border-color .15s;
}
.ue-file-btn:hover { background: #e8f6f3; border-color: #0f766e; }
.ue-file-btn.rm { color: #b42318; border-color: #fecdca; }
.ue-file-btn.rm:hover { background: #fff5f5; border-color: #fda29b; }

/* form grid */
.ue-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px;
}
.ue-field { display: flex; flex-direction: column; gap: 5px; }
.ue-field.full { grid-column: 1 / -1; }
.ue-label {
  font-size: 12px; font-weight: 700; color: #264945;
  display: inline-flex; align-items: center; gap: 4px;
}
.ue-label .req { color: #d92d20; }

.ue-input-wrap { position: relative; display: flex; align-items: center; }
.ue-input-wrap > .ue-lead {
  position: absolute; left: 11px; color: #7c9793; pointer-events: none;
  display: grid; place-items: center;
}
.ue-input {
  width: 100%; height: 39px; padding: 0 12px 0 36px;
  border-radius: 10px; border: 1px solid #d5e2df;
  background: #f9fcfb; color: #0f1f1d;
  font: inherit; font-size: 13px; font-weight: 500;
  outline: none; color-scheme: light;
  transition: border-color .15s, box-shadow .15s, background .15s;
}
.ue-input.pw { padding-right: 38px; }
.ue-input::placeholder { color: #90a8a4; }
.ue-input:hover { border-color: #b7ccc7; }
.ue-input:focus {
  background: #fff; border-color: #0f766e;
  box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12);
}
.ue-pw-btn {
  all: unset; box-sizing: border-box; cursor: pointer;
  position: absolute; right: 5px; width: 28px; height: 28px;
  display: grid; place-items: center; border-radius: 7px; color: #6a8280;
  transition: background .15s, color .15s;
}
.ue-pw-btn:hover { background: #eef4f2; color: #0f1f1d; }

/* custom select */
.ue-dd { position: relative; width: 100%; }
.ue-dd-btn {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 100%; height: 39px; padding: 0 10px 0 36px;
  border-radius: 10px; border: 1px solid #d5e2df;
  background: #f9fcfb; color: #0f1f1d;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  font: inherit; font-size: 13px; font-weight: 500;
  transition: border-color .15s, box-shadow .15s, background .15s;
}
.ue-dd-btn:hover { border-color: #b7ccc7; }
.ue-dd-btn.open, .ue-dd-btn:focus-visible {
  background: #fff; border-color: #0f766e;
  box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12);
  outline: none;
}
.ue-dd-text {
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.ue-dd-text.ph { color: #90a8a4; }
.ue-dd-chev {
  color: #6a8280; flex-shrink: 0;
  transition: transform .18s ease, color .15s;
}
.ue-dd-btn.open .ue-dd-chev { transform: rotate(180deg); color: #0f766e; }

.ue-dd-menu {
  position: absolute; left: 0; right: 0; bottom: calc(100% + 6px);
  z-index: 40;
  background: #fff;
  border: 1px solid #d8e5e1;
  border-radius: 12px;
  padding: 5px;
  max-height: 200px;
  overflow-y: auto;
  box-shadow: 0 14px 32px rgba(10, 31, 32, 0.16);
  animation: ue-menu-up .14s ease-out;
}
.ue-dd-opt {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 100%;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 13px; font-weight: 500; color: #1e3532;
  transition: background .12s, color .12s;
}
.ue-dd-opt:hover { background: #f2f8f6; color: #0f1f1d; }
.ue-dd-opt.selected {
  background: #e6f5f2;
  color: #0f766e;
  font-weight: 700;
}
.ue-dd-opt-l {
  display: flex; align-items: center; gap: 8px; min-width: 0;
}
.ue-dd-opt-l span {
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.ue-dd-id {
  font-size: 11px; font-weight: 600; color: #6a8280;
  background: #f1f6f4; border: 1px solid #e1ebe8;
  padding: 1px 6px; border-radius: 5px; flex-shrink: 0;
}
.ue-dd-opt.selected .ue-dd-id {
  color: #0f766e; background: #fff; border-color: #bfe3dc;
}
.ue-dd-empty {
  padding: 10px; text-align: center; font-size: 12px; color: #6a8280;
}

/* footer */
.ue-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; align-items: center; justify-content: flex-end; gap: 8px;
}
.ue-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 15px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.ue-btn:not(.primary):hover:not(:disabled) { background: #f2f7f6; border-color: #bfd3ce; }
.ue-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.ue-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.ue-btn:disabled { opacity: .6; cursor: not-allowed; }
.ue-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

@keyframes ue-fade { from { opacity: 0; } }
@keyframes ue-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }
@keyframes ue-menu-up { from { opacity: 0; transform: translateY(4px); } }

@media (max-width: 520px) {
  .ue-grid { grid-template-columns: 1fr; }
  .ue-avatar-row { flex-direction: column; align-items: flex-start; }
}
`;

const extractArray = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.roles)) return res.roles;
  return [];
};

export default function EditUserModal({ isOpen, user, onClose, onSuccess }) {
  const fileInputRef = useRef(null);
  const roleDropRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role_id: '',
  });
  const [rolesList, setRolesList] = useState([]);
  const [roleOpen, setRoleOpen] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imgOk, setImgOk] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    listRoles()
      .then((res) => {
        setRolesList(extractArray(res));
      })
      .catch(() => setRolesList([]));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !user) return;

    const currentRoleId =
      user.role_id !== undefined && user.role_id !== null
        ? user.role_id
        : user.role?.id !== undefined && user.role?.id !== null
        ? user.role.id
        : '';

    setForm({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      password: '',
      role_id: String(currentRoleId),
    });

    setRoleOpen(false);
    setShowPassword(false);
    setImageFile(null);
    setImagePreview(user.image_url || null);
    setImgOk(Boolean(user.image_url));
    setErrorMsg('');
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (roleOpen) setRoleOpen(false);
        else if (!submitting) onClose?.();
      }
    };
    const onOutside = (e) => {
      if (roleDropRef.current && !roleDropRef.current.contains(e.target)) {
        setRoleOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, [isOpen, roleOpen, submitting, onClose]);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  if (!isOpen || !user) return null;

  const selectedRole = rolesList.find((r) => String(r.id) === String(form.role_id));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setImgOk(true);
    }
  };

  const resetToOriginalImage = () => {
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImagePreview(user.image_url || null);
    setImgOk(Boolean(user.image_url));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.id) return;

    if (!form.role_id) {
      setErrorMsg('សូមជ្រើសរើសតួនាទី (Role)');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const formData = new FormData();
      formData.append('name', form.name.trim());
      formData.append('email', form.email.trim());
      formData.append('phone', form.phone ? form.phone.trim() : '');
      if (form.password) {
        formData.append('password', form.password);
      }
      formData.append('role_id', Number(form.role_id));

      if (imageFile) {
        formData.append('image', imageFile);
      }

      await updateUser(user.id, formData);
      onSuccess?.();
      onClose?.();
    } catch (err) {
      if (err?.errors) {
        const firstErr = Object.values(err.errors)[0];
        setErrorMsg(Array.isArray(firstErr) ? firstErr[0] : String(firstErr));
      } else {
        setErrorMsg(err?.message || 'បរាជ័យក្នុងការកែប្រែព័ត៌មានអ្នកប្រើប្រាស់');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const initial = (form.name || user.name || 'U').trim().charAt(0).toUpperCase();

  return (
    <div
      className="ue-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <style>{css}</style>
      <div
        className="ue-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Edit user"
      >
        {/* Header */}
        <div className="ue-head">
          <div className="ue-head-l">
            <div className="ue-ico">
              <UserCog size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>កែប្រែព័ត៌មានអ្នកប្រើប្រាស់</h3>
              <p>
                Edit User · <b>{user.name}</b>
              </p>
            </div>
          </div>
          <button
            type="button"
            className="ue-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <div className="ue-body">
            {errorMsg && (
              <div className="ue-err" role="alert">
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Avatar Picker */}
            <div className="ue-avatar-row">
              <div className="ue-avatar">
                {imagePreview && imgOk ? (
                  <img
                    src={imagePreview}
                    alt={form.name || 'Avatar'}
                    onError={() => setImgOk(false)}
                  />
                ) : (
                  initial || <User size={24} />
                )}
              </div>
              <div className="ue-avatar-info">
                <b>រូបភាព Profile (Avatar)</b>
                <span>ទុកទទេប្រសិនបើមិនចង់ប្តូររូបភាពចាស់ (JPG, PNG, WEBP)</span>
                <div className="ue-avatar-acts">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                  />
                  <button
                    type="button"
                    className="ue-file-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={13} />
                    <span>{imageFile ? 'ជ្រើសរើសរូបផ្សេង' : 'ប្តូររូបភាពថ្មី'}</span>
                  </button>
                  {imageFile && (
                    <button
                      type="button"
                      className="ue-file-btn rm"
                      onClick={resetToOriginalImage}
                    >
                      <Trash2 size={13} />
                      <span>បោះបង់រូបថ្មី</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Fields */}
            <div className="ue-grid">
              <div className="ue-field full">
                <label className="ue-label" htmlFor="ue-name">
                  ឈ្មោះអ្នកប្រើប្រាស់ (Full Name) <span className="req">*</span>
                </label>
                <div className="ue-input-wrap">
                  <span className="ue-lead"><User size={15} /></span>
                  <input
                    id="ue-name"
                    className="ue-input"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="ឧ. Chorn Savann"
                  />
                </div>
              </div>

              <div className="ue-field">
                <label className="ue-label" htmlFor="ue-email">
                  អ៊ីមែល (Email) <span className="req">*</span>
                </label>
                <div className="ue-input-wrap">
                  <span className="ue-lead"><Mail size={15} /></span>
                  <input
                    id="ue-email"
                    className="ue-input"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder="demo@gmail.com"
                  />
                </div>
              </div>

              <div className="ue-field">
                <label className="ue-label" htmlFor="ue-phone">
                  លេខទូរស័ព្ទ (Phone)
                </label>
                <div className="ue-input-wrap">
                  <span className="ue-lead"><Phone size={15} /></span>
                  <input
                    id="ue-phone"
                    className="ue-input"
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="09898765"
                  />
                </div>
              </div>

              <div className="ue-field">
                <label className="ue-label" htmlFor="ue-password">
                  ពាក្យសម្ងាត់ថ្មី (New Password)
                </label>
                <div className="ue-input-wrap">
                  <span className="ue-lead"><Lock size={15} /></span>
                  <input
                    id="ue-password"
                    className="ue-input pw"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="ទុកទទេបើមិនប្តូរ"
                  />
                  <button
                    type="button"
                    className="ue-pw-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Custom Role Select */}
              <div className="ue-field">
                <label className="ue-label">
                  តួនាទី (Role) <span className="req">*</span>
                </label>
                <div className="ue-dd" ref={roleDropRef}>
                  <div className="ue-input-wrap">
                    <span className="ue-lead"><Shield size={15} /></span>
                    <button
                      type="button"
                      className={`ue-dd-btn${roleOpen ? ' open' : ''}`}
                      onClick={() => setRoleOpen((v) => !v)}
                      aria-haspopup="listbox"
                      aria-expanded={roleOpen}
                    >
                      <span className={`ue-dd-text${!selectedRole ? ' ph' : ''}`}>
                        {selectedRole
                          ? `${selectedRole.name}`
                          : '-- ជ្រើសរើសតួនាទី --'}
                      </span>
                      <ChevronDown size={15} className="ue-dd-chev" />
                    </button>
                  </div>

                  {roleOpen && (
                    <div className="ue-dd-menu" role="listbox">
                      {rolesList.length === 0 ? (
                        <div className="ue-dd-empty">មិនមានទិន្នន័យតួនាទីទេ</div>
                      ) : (
                        rolesList.map((r) => {
                          const active = String(r.id) === String(form.role_id);
                          return (
                            <button
                              key={r.id}
                              type="button"
                              role="option"
                              aria-selected={active}
                              className={`ue-dd-opt${active ? ' selected' : ''}`}
                              onClick={() => {
                                setForm((prev) => ({ ...prev, role_id: String(r.id) }));
                                setRoleOpen(false);
                              }}
                            >
                              <span className="ue-dd-opt-l">
                                <span>{r.name}</span>
                              
                              </span>
                              {active && <Check size={15} strokeWidth={2.5} />}
                            </button>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="ue-foot">
            <button
              type="button"
              className="ue-btn"
              onClick={onClose}
              disabled={submitting}
            >
              បោះបង់
            </button>
            <button
              type="submit"
              className="ue-btn primary"
              disabled={submitting}
            >
              <Save size={15} />
              <span>{submitting ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកការកែប្រែ'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}