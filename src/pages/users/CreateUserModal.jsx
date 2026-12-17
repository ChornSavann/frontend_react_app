// src/pages/users/CreateUserModal.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  X,
  UserPlus,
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
} from "lucide-react";
import { createUser } from "../../services/userService";
import { listRoles } from "../../services/rolePermissionService";

const css = `
.uc-overlay {
  position: fixed; inset: 0; z-index: 2000;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: uc-fade .18s ease-out;
}
.uc-overlay *, .uc-overlay *::before, .uc-overlay *::after { box-sizing: border-box; }

.uc-modal {
  width: 100%; max-width: 580px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: uc-pop .22s cubic-bezier(.2, .8, .2, 1);
}

.uc-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.uc-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.uc-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.uc-head h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0f1f1d; line-height: 1.25; }
.uc-head p {
  margin: 1px 0 0; font-size: 12px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.uc-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.uc-close:hover { background: #eef4f2; color: #0f1f1d; }
.uc-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

.uc-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

.uc-err {
  display: flex; align-items: flex-start; gap: 9px;
  padding: 10px 13px; border-radius: 10px;
  background: #fff5f5; border: 1px solid #fecdca;
  color: #b42318; font-size: 12.5px; font-weight: 600; line-height: 1.45;
}
.uc-err svg { flex-shrink: 0; margin-top: 1px; }

/* avatar picker */
.uc-avatar-row {
  display: flex; align-items: center; gap: 14px;
  padding: 12px 14px; border-radius: 12px;
  background: #fbfdfc; border: 1px dashed #c8dbd6;
}
.uc-avatar {
  width: 64px; height: 64px; border-radius: 14px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  background: #e0f4f1; border: 1px solid #c3e8e2; color: #0f766e;
  overflow: hidden; font-size: 22px; font-weight: 800;
}
.uc-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.uc-avatar-info { flex: 1; min-width: 0; }
.uc-avatar-info b { display: block; font-size: 13px; font-weight: 700; color: #0f1f1d; }
.uc-avatar-info span { display: block; font-size: 11.5px; color: #6a8280; margin-top: 2px; }
.uc-avatar-acts { display: flex; align-items: center; gap: 7px; margin-top: 8px; flex-wrap: wrap; }
.uc-file-btn {
  all: unset; box-sizing: border-box; cursor: pointer;
  height: 30px; padding: 0 11px; border-radius: 8px;
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 11.5px; font-weight: 700; color: #0f766e;
  background: #fff; border: 1px solid #bfd8d3;
  transition: background .15s, border-color .15s;
}
.uc-file-btn:hover { background: #e8f6f3; border-color: #0f766e; }
.uc-file-btn.rm { color: #b42318; border-color: #fecdca; }
.uc-file-btn.rm:hover { background: #fff5f5; border-color: #fda29b; }

/* form grid */
.uc-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px;
}
.uc-field { display: flex; flex-direction: column; gap: 5px; }
.uc-field.full { grid-column: 1 / -1; }
.uc-label {
  font-size: 12px; font-weight: 700; color: #264945;
  display: inline-flex; align-items: center; gap: 4px;
}
.uc-label .req { color: #d92d20; }

.uc-input-wrap { position: relative; display: flex; align-items: center; }
.uc-input-wrap > .uc-lead {
  position: absolute; left: 11px; color: #7c9793; pointer-events: none;
  display: grid; place-items: center;
}
.uc-input {
  width: 100%; height: 39px; padding: 0 12px 0 36px;
  border-radius: 10px; border: 1px solid #d5e2df;
  background: #f9fcfb; color: #0f1f1d;
  font: inherit; font-size: 13px; font-weight: 500;
  outline: none; color-scheme: light;
  transition: border-color .15s, box-shadow .15s, background .15s;
}
.uc-input.pw { padding-right: 38px; }
.uc-input::placeholder { color: #90a8a4; }
.uc-input:hover { border-color: #b7ccc7; }
.uc-input:focus {
  background: #fff; border-color: #0f766e;
  box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12);
}
.uc-pw-btn {
  all: unset; box-sizing: border-box; cursor: pointer;
  position: absolute; right: 5px; width: 28px; height: 28px;
  display: grid; place-items: center; border-radius: 7px; color: #6a8280;
  transition: background .15s, color .15s;
}
.uc-pw-btn:hover { background: #eef4f2; color: #0f1f1d; }

/* custom select */
.uc-dd { position: relative; width: 100%; }
.uc-dd-btn {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 100%; height: 39px; padding: 0 10px 0 36px;
  border-radius: 10px; border: 1px solid #d5e2df;
  background: #f9fcfb; color: #0f1f1d;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  font: inherit; font-size: 13px; font-weight: 500;
  transition: border-color .15s, box-shadow .15s, background .15s;
}
.uc-dd-btn:hover { border-color: #b7ccc7; }
.uc-dd-btn.open, .uc-dd-btn:focus-visible {
  background: #fff; border-color: #0f766e;
  box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12);
  outline: none;
}
.uc-dd-text {
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.uc-dd-text.ph { color: #90a8a4; }
.uc-dd-chev {
  color: #6a8280; flex-shrink: 0;
  transition: transform .18s ease, color .15s;
}
.uc-dd-btn.open .uc-dd-chev { transform: rotate(180deg); color: #0f766e; }

.uc-dd-menu {
  position: absolute; left: 0; right: 0; bottom: calc(100% + 6px);
  z-index: 40;
  background: #fff;
  border: 1px solid #d8e5e1;
  border-radius: 12px;
  padding: 5px;
  max-height: 200px;
  overflow-y: auto;
  box-shadow: 0 14px 32px rgba(10, 31, 32, 0.16);
  animation: uc-menu-up .14s ease-out;
}
.uc-dd-opt {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 100%;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 13px; font-weight: 500; color: #1e3532;
  transition: background .12s, color .12s;
}
.uc-dd-opt:hover { background: #f2f8f6; color: #0f1f1d; }
.uc-dd-opt.selected {
  background: #e6f5f2;
  color: #0f766e;
  font-weight: 700;
}
.uc-dd-opt-l {
  display: flex; align-items: center; gap: 8px; min-width: 0;
}
.uc-dd-opt-l span {
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.uc-dd-id {
  font-size: 11px; font-weight: 600; color: #6a8280;
  background: #f1f6f4; border: 1px solid #e1ebe8;
  padding: 1px 6px; border-radius: 5px; flex-shrink: 0;
}
.uc-dd-opt.selected .uc-dd-id {
  color: #0f766e; background: #fff; border-color: #bfe3dc;
}
.uc-dd-empty {
  padding: 10px; text-align: center; font-size: 12px; color: #6a8280;
}

/* footer */
.uc-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; align-items: center; justify-content: flex-end; gap: 8px;
}
.uc-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 15px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.uc-btn:not(.primary):hover:not(:disabled) { background: #f2f7f6; border-color: #bfd3ce; }
.uc-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.uc-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.uc-btn:disabled { opacity: .6; cursor: not-allowed; }
.uc-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

@keyframes uc-fade { from { opacity: 0; } }
@keyframes uc-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }
@keyframes uc-menu-up { from { opacity: 0; transform: translateY(4px); } }

@media (max-width: 520px) {
  .uc-grid { grid-template-columns: 1fr; }
  .uc-avatar-row { flex-direction: column; align-items: flex-start; }
}
`;

const extractArray = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.roles)) return res.roles;
  return [];
};

export default function CreateUserModal({ isOpen, onClose, onSuccess }) {
  const fileInputRef = useRef(null);
  const roleDropRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role_id: "",
  });
  const [rolesList, setRolesList] = useState([]);
  const [roleOpen, setRoleOpen] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    listRoles()
      .then((res) => {
        const items = extractArray(res);
        setRolesList(items);
        if (items.length > 0) {
          setForm((prev) => ({
            ...prev,
            role_id: prev.role_id || String(items[0].id),
          }));
        }
      })
      .catch(() => setRolesList([]));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (roleOpen) setRoleOpen(false);
        else if (!submitting) onClose?.();
      }
    };
    const onOutside = (e) => {
      if (roleDropRef.current && !roleDropRef.current.contains(e.target)) {
        setRoleOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onOutside);
    };
  }, [isOpen, roleOpen, submitting, onClose]);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  if (!isOpen) return null;

  const selectedRole = rolesList.find(
    (r) => String(r.id) === String(form.role_id),
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const clearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const resetForm = () => {
    setForm({
      name: "",
      email: "",
      phone: "",
      password: "",
      role_id: rolesList.length > 0 ? String(rolesList[0].id) : "",
    });
    setRoleOpen(false);
    clearImage();
    setShowPassword(false);
    setErrorMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.role_id) {
      setErrorMsg("សូមជ្រើសរើសតួនាទី (Role)");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("email", form.email.trim());
      if (form.phone) formData.append("phone", form.phone.trim());
      formData.append("password", form.password);
      formData.append("role_id", Number(form.role_id));

      if (imageFile) {
        formData.append("image", imageFile);
      }

      await createUser(formData);
      resetForm();
      onSuccess?.();
      onClose?.();
    } catch (err) {
      if (err?.errors) {
        const firstErr = Object.values(err.errors)[0];
        setErrorMsg(Array.isArray(firstErr) ? firstErr[0] : String(firstErr));
      } else {
        setErrorMsg(err?.message || "បរាជ័យក្នុងការបង្កើតអ្នកប្រើប្រាស់ថ្មី");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const initial = form.name.trim().charAt(0).toUpperCase();

  return (
    <div
      className="uc-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <style>{css}</style>
      <div
        className="uc-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Create user"
      >
        {/* Header */}
        <div className="uc-head">
          <div className="uc-head-l">
            <div className="uc-ico">
              <UserPlus size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>បន្ថែមអ្នកប្រើប្រាស់ថ្មី</h3>
              <p>Create User · បង្កើតគណនីបុគ្គលិក ឬអ្នកគ្រប់គ្រង</p>
            </div>
          </div>
          <button
            type="button"
            className="uc-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            minHeight: 0,
          }}
        >
          <div className="uc-body">
            {errorMsg && (
              <div className="uc-err" role="alert">
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Avatar Picker */}
            <div className="uc-avatar-row">
              <div className="uc-avatar">
                {imagePreview ? (
                  <img src={imagePreview} alt="Avatar preview" />
                ) : initial ? (
                  initial
                ) : (
                  <User size={24} />
                )}
              </div>
              <div className="uc-avatar-info">
                <b>រូបភាព Profile (Avatar)</b>
                <span>គាំទ្រប្រភេទឯកសារ JPG, PNG, WEBP</span>
                <div className="uc-avatar-acts">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: "none" }}
                  />
                  <button
                    type="button"
                    className="uc-file-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={13} />
                    <span>
                      {imagePreview ? "ប្តូររូបភាព" : "ជ្រើសរើសរូបភាព"}
                    </span>
                  </button>
                  {imagePreview && (
                    <button
                      type="button"
                      className="uc-file-btn rm"
                      onClick={clearImage}
                    >
                      <Trash2 size={13} />
                      <span>ដករូបចេញ</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Fields */}
            <div className="uc-grid">
              <div className="uc-field full">
                <label className="uc-label" htmlFor="uc-name">
                  ឈ្មោះអ្នកប្រើប្រាស់ (Full Name) <span className="req">*</span>
                </label>
                <div className="uc-input-wrap">
                  <span className="uc-lead">
                    <User size={15} />
                  </span>
                  <input
                    id="uc-name"
                    className="uc-input"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="ឧ. Chorn Savann"
                  />
                </div>
              </div>

              <div className="uc-field">
                <label className="uc-label" htmlFor="uc-email">
                  អ៊ីមែល (Email) <span className="req">*</span>
                </label>
                <div className="uc-input-wrap">
                  <span className="uc-lead">
                    <Mail size={15} />
                  </span>
                  <input
                    id="uc-email"
                    className="uc-input"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder="demo@gmail.com"
                  />
                </div>
              </div>

              <div className="uc-field">
                <label className="uc-label" htmlFor="uc-phone">
                  លេខទូរស័ព្ទ (Phone)
                </label>
                <div className="uc-input-wrap">
                  <span className="uc-lead">
                    <Phone size={15} />
                  </span>
                  <input
                    id="uc-phone"
                    className="uc-input"
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="09898765"
                  />
                </div>
              </div>

              <div className="uc-field">
                <label className="uc-label" htmlFor="uc-password">
                  ពាក្យសម្ងាត់ (Password) <span className="req">*</span>
                </label>
                <div className="uc-input-wrap">
                  <span className="uc-lead">
                    <Lock size={15} />
                  </span>
                  <input
                    id="uc-password"
                    className="uc-input pw"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="uc-pw-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Custom Role Select */}
              <div className="uc-field">
                <label className="uc-label">
                  តួនាទី (Role) <span className="req">*</span>
                </label>
                <div className="uc-dd" ref={roleDropRef}>
                  <div className="uc-input-wrap">
                    <span className="uc-lead">
                      <Shield size={15} />
                    </span>
                    <button
                      type="button"
                      className={`uc-dd-btn${roleOpen ? " open" : ""}`}
                      onClick={() => setRoleOpen((v) => !v)}
                      aria-haspopup="listbox"
                      aria-expanded={roleOpen}
                    >
                      <span
                        className={`uc-dd-text${!selectedRole ? " ph" : ""}`}
                      >
                        {selectedRole
                          ? `${selectedRole.name}`
                          : "-- ជ្រើសរើសតួនាទី --"}
                      </span>
                      <ChevronDown size={15} className="uc-dd-chev" />
                    </button>
                  </div>

                  {roleOpen && (
                    <div className="uc-dd-menu" role="listbox">
                      {rolesList.length === 0 ? (
                        <div className="uc-dd-empty">
                          មិនមានទិន្នន័យតួនាទីទេ
                        </div>
                      ) : (
                        rolesList.map((r) => {
                          const active = String(r.id) === String(form.role_id);
                          return (
                            <button
                              key={r.id}
                              type="button"
                              role="option"
                              aria-selected={active}
                              className={`uc-dd-opt${active ? " selected" : ""}`}
                              onClick={() => {
                                setForm((prev) => ({
                                  ...prev,
                                  role_id: String(r.id),
                                }));
                                setRoleOpen(false);
                              }}
                            >
                              <span className="uc-dd-opt-l">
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
          <div className="uc-foot">
            <button
              type="button"
              className="uc-btn"
              onClick={onClose}
              disabled={submitting}
            >
              បោះបង់
            </button>
            <button
              type="submit"
              className="uc-btn primary"
              disabled={submitting}
            >
              <Save size={15} />
              <span>
                {submitting ? "កំពុងរក្សាទុក..." : "រក្សាទុកអ្នកប្រើប្រាស់"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
