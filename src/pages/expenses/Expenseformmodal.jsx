// src/pages/expenses/ExpenseFormModal.jsx
import React, { useState, useEffect } from "react";
import {
  X,
  Save,
  Sparkles,
  Wallet,
  Pencil,
  AlertCircle,
  Loader2,
  FolderKanban,
  Hash,
  Calendar,
  FileText,
  CreditCard,
  Banknote,
  QrCode,
  Landmark,
} from "lucide-react";
import {
  createExpense,
  updateExpense,
  listExpenseTypes,
} from "../../services/expenseService";
import api from "../../services/api";

const css = `
.exf-overlay {
  position: fixed; inset: 0; z-index: 2100;
  background: rgba(10, 26, 25, 0.52); backdrop-filter: blur(3px);
  display: flex; justify-content: center; align-items: center; padding: 16px;
  font-family: 'Cambria', Georgia, 'Noto Sans Khmer', serif;
  color: #0f1f1d; color-scheme: light; text-align: left;
  animation: exf-fade .18s ease-out;
}
.exf-overlay *, .exf-overlay *::before, .exf-overlay *::after { box-sizing: border-box; }

.exf-modal {
  width: 100%; max-width: 650px; max-height: 92vh;
  background: #fff; border-radius: 16px; overflow: hidden;
  border: 1px solid #e2ece9;
  box-shadow: 0 24px 60px rgba(10, 31, 32, 0.24);
  display: flex; flex-direction: column;
  animation: exf-pop .22s cubic-bezier(.2, .8, .2, 1);
}

/* header */
.exf-head {
  padding: 15px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid #e6eeec; background: #fbfdfc;
}
.exf-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.exf-ico {
  width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; color: #0f766e; background: #e0f4f1;
  border: 1px solid #c3e8e2;
}
.exf-head h3 { margin: 0; font-size: 16px; font-weight: 700; color: #0f1f1d; line-height: 1.25; }
.exf-head p {
  margin: 2px 0 0; font-size: 12.5px; color: #6a8280;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.exf-close {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; color: #6a8280;
  transition: background .15s, color .15s;
}
.exf-close:hover { background: #eef4f2; color: #0f1f1d; }
.exf-close:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

/* body */
.exf-body {
  padding: 18px 20px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 14px;
}

.exf-err {
  display: flex; align-items: flex-start; gap: 9px;
  padding: 10px 13px; border-radius: 10px;
  background: #fff5f5; border: 1px solid #fecdca;
  color: #b42318; font-size: 13px; font-weight: 600; line-height: 1.45;
}
.exf-err svg { flex-shrink: 0; margin-top: 2px; }

.exf-sec {
  padding: 14px;
  border-radius: 13px;
  background: #fbfdfc;
  border: 1px solid #e4edea;
  display: flex; flex-direction: column; gap: 13px;
}
.exf-sec-title {
  margin: 0; font-size: 12.5px; font-weight: 700; color: #264945;
  display: inline-flex; align-items: center; gap: 7px;
}

.exf-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.exf-full { grid-column: 1 / -1; }

.exf-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.exf-label-row {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
}
.exf-label {
  font-size: 12.5px; font-weight: 700; color: #264945;
  display: inline-flex; align-items: center; gap: 4px;
}
.exf-label .req { color: #d92d20; }
.exf-link {
  all: unset; cursor: pointer;
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 12px; font-weight: 700; color: #0f766e;
  transition: opacity .15s;
}
.exf-link:hover { opacity: .8; text-decoration: underline; text-underline-offset: 2px; }

.exf-input-wrap { position: relative; display: flex; align-items: center; }
.exf-input-wrap.area { align-items: flex-start; }
.exf-lead {
  position: absolute; left: 11px; color: #7c9793; pointer-events: none;
  display: grid; place-items: center;
}
.exf-input-wrap.area .exf-lead { top: 11px; }
.exf-currency {
  position: absolute; left: 12px; font-size: 15px; font-weight: 800;
  color: #0f766e; pointer-events: none;
}

.exf-input, .exf-select, .exf-textarea {
  width: 100%;
  border-radius: 10px; border: 1px solid #d5e2df;
  background: #fff; color: #0f1f1d;
  font: inherit; font-size: 13.5px; font-weight: 500;
  outline: none; color-scheme: light;
  transition: border-color .15s, box-shadow .15s, background .15s;
}
.exf-input, .exf-select { height: 39px; padding: 0 12px 0 36px; }
.exf-input.money { padding-left: 28px; font-weight: 800; font-size: 15px; font-variant-numeric: tabular-nums; }
.exf-select {
  appearance: none; cursor: pointer; padding-right: 32px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236a8280' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 11px center;
}
.exf-textarea {
  padding: 10px 12px 10px 36px;
  min-height: 82px;
  resize: vertical;
  line-height: 1.5;
}
.exf-input::placeholder, .exf-textarea::placeholder { color: #90a8a4; }
.exf-input:hover, .exf-select:hover, .exf-textarea:hover { border-color: #b7ccc7; }
.exf-input:focus, .exf-select:focus, .exf-textarea:focus {
  border-color: #0f766e;
  box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12);
}

/* segmented payment buttons */
.exf-seg {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.exf-pay-btn {
  all: unset; box-sizing: border-box; cursor: pointer;
  height: 39px; padding: 0 12px;
  display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  border-radius: 10px;
  font-size: 13px; font-weight: 700; color: #46635f;
  background: #fff; border: 1px solid #d5e2df;
  transition: background .15s, border-color .15s, color .15s, box-shadow .15s;
}
.exf-pay-btn:hover { background: #f2f8f6; border-color: #b7d2cc; color: #0f1f1d; }
.exf-pay-btn.on {
  background: #e0f4f1; border-color: #0f766e; color: #0b5e58;
  box-shadow: 0 0 0 2px rgba(15, 118, 110, 0.12);
}
.exf-pay-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }

/* footer */
.exf-foot {
  padding: 13px 20px; border-top: 1px solid #e6eeec; background: #fbfdfc;
  display: flex; align-items: center; justify-content: flex-end; gap: 8px;
}
.exf-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 37px; padding: 0 15px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 13px; font-weight: 700; color: #35504c;
  background: #fff; border: 1px solid #d5e2df;
  transition: transform .15s, box-shadow .15s, background .15s, border-color .15s;
}
.exf-btn:not(.primary):hover:not(:disabled) { background: #f2f7f6; border-color: #bfd3ce; }
.exf-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15, 118, 110, 0.25);
}
.exf-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.34);
}
.exf-btn:disabled { opacity: .6; cursor: not-allowed; }
.exf-btn:focus-visible { outline: 2px solid #0f766e; outline-offset: 2px; }
.exf-spin { animation: exf-rot .8s linear infinite; }

@keyframes exf-fade { from { opacity: 0; } }
@keyframes exf-pop { from { opacity: 0; transform: scale(.96) translateY(8px); } }
@keyframes exf-rot { to { transform: rotate(360deg); } }

@media (max-width: 560px) {
  .exf-grid { grid-template-columns: 1fr; }
  .exf-seg { grid-template-columns: 1fr; }
  .exf-body { padding: 14px; }
  .exf-head, .exf-foot { padding: 12px 14px; }
}
`;

const extractArray = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.expense_types)) return res.expense_types;
  if (Array.isArray(res?.expenseTypes)) return res.expenseTypes;
  return [];
};

const mergeById = (arr1 = [], arr2 = []) => {
  const map = new Map();
  [...arr1, ...arr2].forEach((item) => {
    if (item && item.id) map.set(item.id, item);
  });
  return Array.from(map.values());
};

// ចាប់យកព័ត៌មាន User ដែលកំពុង Login
const getLoggedInUser = () => {
  let id = null;
  let name = localStorage.getItem("user_name") || "";
  try {
    const directId =
      localStorage.getItem("user_id") ||
      localStorage.getItem("userId") ||
      localStorage.getItem("id");
    if (directId && !isNaN(Number(directId))) id = Number(directId);

    for (const k of ["user", "auth_user", "userData", "profile"]) {
      const raw = localStorage.getItem(k);
      if (raw) {
        const parsed = JSON.parse(raw);
        const foundId = parsed?.id || parsed?.user?.id || parsed?.data?.id;
        const foundName =
          parsed?.name || parsed?.user?.name || parsed?.data?.name;
        if (!id && foundId && !isNaN(Number(foundId))) id = Number(foundId);
        if (!name && foundName) name = foundName;
      }
    }

    if (!id) {
      const token =
        localStorage.getItem("token") || localStorage.getItem("access_token");
      if (token && token.split(".").length === 3) {
        const payload = JSON.parse(atob(token.split(".")[1]));
        const subId = payload?.sub || payload?.user_id || payload?.id;
        if (subId && !isNaN(Number(subId))) id = Number(subId);
      }
    }
  } catch (e) {
    console.error("Error reading logged in user:", e);
  }
  return { id, name: name || "Admin" };
};

const NONE = [];
const today = () => new Date().toISOString().slice(0, 10);
const makeRef = () =>
  `EXP-${today().replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;
const EMPTY = {
  expense_type_id: "",
  reference_no: "",
  title: "",
  amount: "",
  expense_date: "",
  payment_method: "cash",
  status: "completed",
  note: "",
};
const PAYMENTS = [
  { key: "cash", label: "Cash", icon: Banknote },
  { key: "khqr", label: "KHQR / ABA", icon: QrCode },
  { key: "bank", label: "Bank", icon: Landmark },
];

export default function ExpenseFormModal({
  mode = "create",
  isOpen,
  expense,
  onClose,
  onSuccess,
  existingTypes = NONE,
}) {
  const isEdit = mode === "edit";
  const [form, setForm] = useState(EMPTY);
  const [expenseTypes, setExpenseTypes] = useState([]);
  const [currentUser, setCurrentUser] = useState(() => getLoggedInUser());
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // ១. ត្រៀមទិន្នន័យ Form ពេលបើក Modal
  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg("");
    if (isEdit && expense) {
      const rawDate =
        expense.expense_date || expense.date || expense.created_at || "";
      setForm({
        expense_type_id:
          expense.expense_type_id ??
          expense.expense_type?.id ??
          expense.expenseType?.id ??
          "",
        reference_no: expense.reference_no || expense.expense_number || "",
        title: expense.title || expense.name || "",
        amount: expense.amount ?? "",
        expense_date: rawDate ? String(rawDate).slice(0, 10) : today(),
        payment_method: expense.payment_method || "cash",
        status: expense.status || "completed",
        note: expense.note ?? expense.description ?? expense.notes ?? "",
      });
    } else {
      setForm({ ...EMPTY, reference_no: makeRef(), expense_date: today() });
    }
  }, [isOpen, isEdit, expense]);

  // ២. ទាញយក Expense Types និង User
  useEffect(() => {
    if (!isOpen) return undefined;
    setExpenseTypes(existingTypes);
    let cancelled = false;

    if (!isEdit) {
      const localUser = getLoggedInUser();
      setCurrentUser(localUser);
      if (!localUser.id) {
        api
          .get("/user")
          .then((res) => {
            const u = res.data?.user || res.data?.data || res.data;
            if (u && u.id && !cancelled) {
              localStorage.setItem("user_id", String(u.id));
              if (u.name) localStorage.setItem("user_name", u.name);
              localStorage.setItem("user", JSON.stringify(u));
              setCurrentUser({
                id: Number(u.id),
                name: u.name || localUser.name,
              });
            }
          })
          .catch(() => {});
      }
    }

    listExpenseTypes()
      .then((res) => {
        if (!cancelled) {
          setExpenseTypes(mergeById(extractArray(res), existingTypes));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, isEdit, existingTypes]);

  // បិទដោយ Esc
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !submitting) onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, submitting, onClose]);

  const setField = (name, value) => setForm((p) => ({ ...p, [name]: value }));
  const handleChange = (e) => setField(e.target.name, e.target.value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEdit && !expense?.id) return;
    setSubmitting(true);
    setErrorMsg("");
    try {
      const userId = isEdit
        ? (expense.user_id ?? expense.user?.id)
        : currentUser.id || getLoggedInUser().id;
      const trimmedTitle = form.title.trim();
      const trimmedNote = form.note.trim();

      const payload = {
        expense_type_id: Number(form.expense_type_id),
        ...(userId ? { user_id: Number(userId) } : {}),
        reference_no: form.reference_no,
        expense_number: form.reference_no,
        title: trimmedTitle || trimmedNote || "Expense",
        name: trimmedTitle || trimmedNote || "Expense",
        amount: Number(parseFloat(form.amount || 0).toFixed(2)),
        expense_date: form.expense_date,
        date: form.expense_date,
        payment_method: form.payment_method,
        status: form.status,
        note: trimmedNote || null,
        description: trimmedNote || null,
        notes: trimmedNote || null,
      };
      if (isEdit) await updateExpense(expense.id, payload);
      else await createExpense(payload);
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
              ? "បរាជ័យក្នុងការកែប្រែទិន្នន័យការចំណាយ"
              : "បរាជ័យក្នុងការកត់ត្រាការចំណាយថ្មី"),
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || (isEdit && !expense)) return null;
  const Icon = isEdit ? Pencil : Wallet;

  return (
    <div
      className="exf-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <style>{css}</style>
      <form
        className="exf-modal"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? "Edit expense" : "Create expense"}
      >
        {/* Header */}
        <div className="exf-head">
          <div className="exf-head-l">
            <div className="exf-ico">
              <Icon size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>
                {isEdit ? "កែប្រែទិន្នន័យការចំណាយ" : "កត់ត្រាការចំណាយថ្មី"}
              </h3>
              <p>
                {isEdit
                  ? `${form.reference_no || "Expense"} · ID #${expense.id}`
                  : `អ្នកកត់ត្រា៖ ${currentUser.name}${currentUser.id ? ` (#${currentUser.id})` : ""}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="exf-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="exf-body">
          {errorMsg && (
            <div className="exf-err" role="alert">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Expense Info */}
          <section className="exf-sec">
            <h4 className="exf-sec-title">
              <Wallet size={14} color="#0f766e" />
              <span>ព័ត៌មានការចំណាយ (Expense Info)</span>
            </h4>

            <div className="exf-grid">
              <div className="exf-field">
                <label className="exf-label" htmlFor="exf-type">
                  ប្រភេទការចំណាយ (Type) <span className="req">*</span>
                </label>
                <div className="exf-input-wrap">
                  <span className="exf-lead">
                    <FolderKanban size={15} />
                  </span>
                  <select
                    id="exf-type"
                    className="exf-select"
                    name="expense_type_id"
                    value={form.expense_type_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">-- ជ្រើសរើសប្រភេទចំណាយ --</option>
                    {expenseTypes.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="exf-field">
                <div className="exf-label-row">
                  <label className="exf-label" htmlFor="exf-ref">
                    លេខយោង (Reference #)
                  </label>
                  {!isEdit && (
                    <button
                      type="button"
                      className="exf-link"
                      onClick={() => setField("reference_no", makeRef())}
                    >
                      <Sparkles size={12} />
                      <span>បង្កើតថ្មី</span>
                    </button>
                  )}
                </div>
                <div className="exf-input-wrap">
                  <span className="exf-lead">
                    <Hash size={15} />
                  </span>
                  <input
                    id="exf-ref"
                    className="exf-input"
                    type="text"
                    name="reference_no"
                    value={form.reference_no}
                    onChange={handleChange}
                    placeholder="EXP-20261113-1234"
                  />
                </div>
              </div>

              <div className="exf-field exf-full">
                <label className="exf-label" htmlFor="exf-title">
                  ចំណងជើងចំណាយ (Title) <span className="req">*</span>
                </label>
                <div className="exf-input-wrap">
                  <span className="exf-lead">
                    <FileText size={15} />
                  </span>
                  <input
                    id="exf-title"
                    className="exf-input"
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                    placeholder="ឧ. បង់ថ្លៃអគ្គិសនីប្រចាំខែ"
                    autoFocus
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Amount & Payment */}
          <section className="exf-sec">
            <h4 className="exf-sec-title">
              <CreditCard size={14} color="#0f766e" />
              <span>ទឹកប្រាក់ និងការទូទាត់ (Amount & Payment)</span>
            </h4>

            <div className="exf-grid">
              <div className="exf-field">
                <label className="exf-label" htmlFor="exf-amount">
                  ចំនួនទឹកប្រាក់ (Amount) <span className="req">*</span>
                </label>
                <div className="exf-input-wrap">
                  <span className="exf-currency">$</span>
                  <input
                    id="exf-amount"
                    className="exf-input money"
                    type="number"
                    step="0.01"
                    min="0.01"
                    name="amount"
                    value={form.amount}
                    onChange={handleChange}
                    required
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="exf-field">
                <label className="exf-label" htmlFor="exf-date">
                  កាលបរិច្ឆេទ (Date) <span className="req">*</span>
                </label>
                <div className="exf-input-wrap">
                  <span className="exf-lead">
                    <Calendar size={15} />
                  </span>
                  <input
                    id="exf-date"
                    className="exf-input"
                    type="date"
                    name="expense_date"
                    value={form.expense_date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="exf-field exf-full">
                <span className="exf-label">វិធីទូទាត់ (Payment Method)</span>
                <div
                  className="exf-seg"
                  role="radiogroup"
                  aria-label="Payment method"
                >
                  {PAYMENTS.map((p) => {
                    const PayIcon = p.icon;
                    const active = form.payment_method === p.key;
                    return (
                      <button
                        type="button"
                        key={p.key}
                        role="radio"
                        aria-checked={active}
                        className={`exf-pay-btn${active ? " on" : ""}`}
                        onClick={() => setField("payment_method", p.key)}
                      >
                        <PayIcon size={15} />
                        <span>{p.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Notes */}
          <section className="exf-sec">
            <h4 className="exf-sec-title">
              <FileText size={14} color="#0f766e" />
              <span>កំណត់ចំណាំ (Notes)</span>
            </h4>
            <div className="exf-input-wrap area">
              <span className="exf-lead">
                <FileText size={15} />
              </span>
              <textarea
                className="exf-textarea"
                name="note"
                rows={3}
                value={form.note}
                onChange={handleChange}
                placeholder="បញ្ចូលព័ត៌មានលម្អិតអំពីការចំណាយនេះ..."
              />
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="exf-foot">
          <button
            type="button"
            className="exf-btn"
            onClick={onClose}
            disabled={submitting}
          >
            បោះបង់
          </button>
          <button
            type="submit"
            className="exf-btn primary"
            disabled={submitting}
          >
            {submitting ? (
              <Loader2 size={15} className="exf-spin" />
            ) : (
              <Save size={15} />
            )}
            <span>
              {submitting
                ? "កំពុងរក្សាទុក..."
                : isEdit
                  ? "រក្សាទុកការកែប្រែ"
                  : "រក្សាទុកការចំណាយ"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
