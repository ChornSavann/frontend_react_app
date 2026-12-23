import React, { useState, useRef, useEffect } from "react";
import {
  Landmark,
  X,
  CheckCircle2,
  Loader2,
  QrCode,
  Upload,
  Image as ImageIcon,
  Trash2,
  ArrowUpDown,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";
import { createBankAccount } from "../../services/bankService";
import { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";

const INITIAL_FORM = {
  name: "",
  account_name: "",
  account_number: "",
  currency: "USD",
  payment_type: "khqr",
  bakong_id: "",
  branch: "",
  branch_id: "",
  sort_order: 0,
  status: true,
  is_default: false,
  show_on_pos: true,
  show_on_receipt: true,
  require_reference: false,
};

const BANK_PRESETS = [
  { label: "ABA", name: "ABA Bank", payment_type: "khqr" },
  { label: "ACLEDA", name: "ACLEDA Bank", payment_type: "khqr" },
  { label: "Wing", name: "Wing Bank", payment_type: "ewallet" },
  { label: "Sathapana", name: "Sathapana Bank", payment_type: "transfer" },
];

const createCss = `
.cb-modal { max-width: 540px !important; }
.cb-body { padding: 12px 15px !important; gap: 10px !important; }

.cb-preview-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--surface-2), var(--surface-3));
  border: 1px solid var(--line-strong);
}
.cb-preview-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
.cb-preview-logo {
  width: 40px; height: 40px; border-radius: 10px;
  background: var(--mint); color: var(--teal-d);
  border: 1px solid var(--line-strong);
  display: grid; place-items: center; font-weight: 800; font-size: 14px;
  overflow: hidden; flex-shrink: 0;
}
.cb-preview-logo img { width: 100%; height: 100%; object-fit: cover; }
.cb-preview-title { font-size: 13px; font-weight: 800; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cb-preview-sub { font-size: 11px; color: var(--muted); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }

.cb-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 5px;
  padding: 4px;
  border-radius: 10px;
  background: var(--surface-2);
  border: 1px solid var(--line);
}
.cb-tab {
  all: unset;
  cursor: pointer;
  height: 30px;
  border-radius: 7px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  transition: all 0.14s ease;
}
.cb-tab:hover { color: var(--ink); }
.cb-tab.active {
  background: var(--surface);
  color: var(--teal-d);
  box-shadow: 0 2px 6px rgba(15, 55, 51, 0.08);
  border: 1px solid var(--line-strong);
}

.cb-presets {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
  margin-bottom: 2px;
}
.cb-preset-lbl {
  font-size: 10.5px; font-weight: 700; color: var(--muted);
  display: inline-flex; align-items: center; gap: 3px;
}
.cb-preset-btn {
  all: unset; cursor: pointer; padding: 2px 8px; border-radius: 999px;
  font-size: 10.5px; font-weight: 700;
  background: var(--surface-2); color: var(--text); border: 1px solid var(--line-strong);
}
.cb-preset-btn:hover { background: var(--mint); border-color: var(--teal); color: var(--teal-d); }
.cb-preset-btn.active { background: var(--teal); border-color: var(--teal); color: #fff; }

.cb-media-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.cb-media-card {
  border: 1px solid var(--line-strong);
  border-radius: 12px;
  padding: 10px;
  background: var(--surface-2);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.cb-media-top { display: flex; align-items: center; justify-content: space-between; font-size: 11px; font-weight: 700; color: var(--text); }
.cb-media-frame {
  height: 104px;
  border-radius: 9px;
  background: var(--surface);
  border: 1px dashed var(--line-strong);
  display: grid;
  place-items: center;
  overflow: hidden;
  color: var(--muted);
}
.cb-media-frame img { width: 100%; height: 100%; object-fit: contain; padding: 4px; }
.cb-media-btns { display: flex; gap: 6px; }
.cb-media-btns .bnk-mini-btn { flex: 1; justify-content: center; height: 28px; }

.cb-toggle-title { font-weight: 700; font-size: 12px; line-height: 1.2; }
.cb-toggle-sub { font-size: 10.5px; color: var(--muted); line-height: 1.2; margin-top: 1px; }

@media (max-width: 520px) {
  .cb-media-grid { grid-template-columns: 1fr; }
}
`;

export default function CreateBankModal({
  isOpen,
  stores = [],
  onClose,
  onSuccess,
}) {
  const translation = useTranslation();
  const t =
    translation?.bank ??
    translation?.t?.bank ??
    translation?.translations?.bank ??
    {};

  const logoInputRef = useRef(null);
  const qrInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("identity");
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  const [qrFile, setQrFile] = useState(null);
  const [qrPreview, setQrPreview] = useState(null);

  const revokeUrl = (url) => {
    if (url && url.startsWith("blob:")) URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (isOpen) {
      setActiveTab("identity");
      setForm(INITIAL_FORM);
      setLogoFile(null);
      setLogoPreview((prev) => {
        revokeUrl(prev);
        return null;
      });
      setQrFile(null);
      setQrPreview((prev) => {
        revokeUrl(prev);
        return null;
      });
      if (logoInputRef.current) logoInputRef.current.value = "";
      if (qrInputRef.current) qrInputRef.current.value = "";
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      revokeUrl(logoPreview);
      revokeUrl(qrPreview);
    };
  }, [logoPreview, qrPreview]);

  if (!isOpen) return null;

  const handleFilePick = (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (type === "logo") {
      revokeUrl(logoPreview);
      setLogoFile(file);
      setLogoPreview(url);
    } else {
      revokeUrl(qrPreview);
      setQrFile(file);
      setQrPreview(url);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setActiveTab("identity");
      toastr.error(
        t.toastValidation || "Validation",
        t.nameRequired || "Bank name is required",
      );
      return;
    }

    const fd = new FormData();
    fd.append("name", form.name.trim());
    fd.append("account_name", form.account_name.trim());
    fd.append("account_number", form.account_number.trim());
    fd.append("currency", form.currency);
    fd.append("payment_type", form.payment_type);
    fd.append("bakong_id", form.bakong_id.trim());
    fd.append("branch", form.branch.trim());
    if (form.branch_id !== "" && form.branch_id !== null) {
      fd.append("branch_id", String(form.branch_id));
    }
    fd.append("sort_order", String(Number(form.sort_order) || 0));
    fd.append("status", form.status ? "1" : "0");
    fd.append("is_default", form.is_default ? "1" : "0");
    fd.append("show_on_pos", form.show_on_pos ? "1" : "0");
    fd.append("show_on_receipt", form.show_on_receipt ? "1" : "0");
    fd.append("require_reference", form.require_reference ? "1" : "0");

    if (logoFile) fd.append("logo", logoFile);
    if (qrFile) fd.append("qr_image", qrFile);

    try {
      setSaving(true);
      const res = await createBankAccount(fd);
      toastr.success(
        t.toastSuccess || "ជោគជ័យ",
        res?.message || t.createdSuccess || "Bank account created successfully",
      );
      onSuccess?.(res?.data);
      onClose?.();
    } catch (err) {
      if (err?.errors) {
        const msg = Object.values(err.errors).flat().join(" | ");
        toastr.error(t.toastInvalidData || "ទិន្នន័យមិនត្រឹមត្រូវ", msg);
      } else {
        toastr.error(
          t.toastError || "កំហុស",
          err?.message || t.operationFailed || "Failed to create bank account",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bnk-ovl" onClick={() => !saving && onClose?.()}>
      <style>{createCss}</style>
      <div
        className="bnk-modal cb-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bnk-mhead" style={{ padding: "11px 15px" }}>
          <h3 style={{ fontSize: 14 }}>
            <Landmark size={15} />
            <span>{t.modalAddTitle || "Add Bank Account"}</span>
          </h3>
          <button
            type="button"
            style={{ all: "unset", cursor: "pointer", color: "#fff" }}
            onClick={() => !saving && onClose?.()}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="bnk-form">
          <div className="bnk-mbody cb-body">
            {/* Live Preview Strip */}
            <div className="cb-preview-strip">
              <div className="cb-preview-left">
                <div className="cb-preview-logo">
                  {logoPreview ? (
                    <img src={logoPreview} alt="Logo" />
                  ) : (
                    (form.name || "B").charAt(0).toUpperCase()
                  )}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div className="cb-preview-title">
                    {form.name.trim() || "New Bank Account"}
                  </div>
                  <div className="cb-preview-sub">
                    {form.account_number.trim() || "000 000 000"} ·{" "}
                    {form.currency}
                  </div>
                </div>
              </div>
              <span className="bnk-tag cur">
                {form.payment_type.toUpperCase()}
              </span>
            </div>

            {/* Tabs */}
            <div className="cb-tabs">
              <button
                type="button"
                className={`cb-tab${activeTab === "identity" ? " active" : ""}`}
                onClick={() => setActiveTab("identity")}
              >
                <Landmark size={12} /> Account
              </button>
              <button
                type="button"
                className={`cb-tab${activeTab === "media" ? " active" : ""}`}
                onClick={() => setActiveTab("media")}
              >
                <QrCode size={12} /> Logo &amp; QR
              </button>
              <button
                type="button"
                className={`cb-tab${activeTab === "rules" ? " active" : ""}`}
                onClick={() => setActiveTab("rules")}
              >
                <SlidersHorizontal size={12} /> Rules
              </button>
            </div>

            {/* Tab 1: Identity */}
            {activeTab === "identity" && (
              <>
                <div className="cb-presets">
                  <span className="cb-preset-lbl">
                    <Sparkles size={11} /> Preset:
                  </span>
                  {BANK_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      className={`cb-preset-btn${form.name === p.name ? " active" : ""}`}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          name: p.name,
                          payment_type: p.payment_type,
                        }))
                      }
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className="bnk-grid-2">
                  <div className="bnk-fg">
                    <label>{t.labelBankName || "Bank Name *"}</label>
                    <input
                      type="text"
                      className="bnk-input"
                      required
                      maxLength={120}
                      placeholder="ABA Bank, ACLEDA..."
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                    />
                  </div>

                  <div className="bnk-fg">
                    <label>Account Holder</label>
                    <input
                      type="text"
                      className="bnk-input"
                      maxLength={150}
                      placeholder="e.g. SAVANN"
                      value={form.account_name}
                      onChange={(e) =>
                        setForm({ ...form, account_name: e.target.value })
                      }
                    />
                  </div>

                  <div className="bnk-fg">
                    <label>{t.labelAccountNumber || "Account Number"}</label>
                    <input
                      type="text"
                      className="bnk-input"
                      maxLength={100}
                      placeholder="000 123 456"
                      value={form.account_number}
                      onChange={(e) =>
                        setForm({ ...form, account_number: e.target.value })
                      }
                    />
                  </div>

                  <div className="bnk-fg">
                    <label>{t.labelBranch || "Branch / Store"}</label>
                    <select
                      className="bnk-select"
                      value={form.branch_id ?? ""}
                      onChange={(e) => {
                        const selectedId = e.target.value;
                        const found = stores.find(
                          (s) => String(s.id) === String(selectedId),
                        );
                        setForm({
                          ...form,
                          branch_id: selectedId,
                          branch: found ? found.name : "",
                        });
                      }}
                    >
                      <option value="">-- Select Branch --</option>
                      {stores.map((store) => (
                        <option key={store.id} value={store.id}>
                          {store.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bnk-fg">
                    <label>Currency</label>
                    <select
                      className="bnk-select"
                      value={form.currency}
                      onChange={(e) =>
                        setForm({ ...form, currency: e.target.value })
                      }
                    >
                      <option value="USD">USD ($)</option>
                      <option value="KHR">KHR (៛)</option>
                      <option value="BOTH">BOTH (USD &amp; KHR)</option>
                    </select>
                  </div>

                  <div className="bnk-fg">
                    <label>Payment Type</label>
                    <select
                      className="bnk-select"
                      value={form.payment_type}
                      onChange={(e) =>
                        setForm({ ...form, payment_type: e.target.value })
                      }
                    >
                      <option value="khqr">KHQR / Bakong</option>
                      <option value="transfer">Bank Transfer</option>
                      <option value="ewallet">E-Wallet</option>
                      <option value="card">Card / POS</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* Tab 2: Logo & QR */}
            {activeTab === "media" && (
              <>
                <div className="bnk-grid-2">
                  <div className="bnk-fg">
                    <label>Bakong Account ID</label>
                    <input
                      type="text"
                      className="bnk-input"
                      placeholder="e.g. posstore@aclb"
                      value={form.bakong_id}
                      onChange={(e) =>
                        setForm({ ...form, bakong_id: e.target.value })
                      }
                    />
                  </div>
                  <div className="bnk-fg">
                    <label>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <ArrowUpDown size={11} /> Sort Order
                      </span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      className="bnk-input"
                      value={form.sort_order}
                      onChange={(e) =>
                        setForm({ ...form, sort_order: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="cb-media-grid">
                  <div className="cb-media-card">
                    <div className="cb-media-top">
                      <span>Bank Logo</span>
                      <span style={{ color: "var(--muted)", fontSize: 10 }}>
                        Square
                      </span>
                    </div>
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => handleFilePick(e, "logo")}
                    />
                    <div className="cb-media-frame">
                      {logoPreview ? (
                        <img src={logoPreview} alt="Logo" />
                      ) : (
                        <ImageIcon size={24} style={{ opacity: 0.45 }} />
                      )}
                    </div>
                    <div className="cb-media-btns">
                      <button
                        type="button"
                        className="bnk-mini-btn"
                        onClick={() => logoInputRef.current?.click()}
                      >
                        <Upload size={11} /> Upload
                      </button>
                      {logoPreview && (
                        <button
                          type="button"
                          className="bnk-mini-btn del"
                          style={{ flex: "0 0 auto", width: 30 }}
                          onClick={() => {
                            revokeUrl(logoPreview);
                            setLogoFile(null);
                            setLogoPreview(null);
                            if (logoInputRef.current)
                              logoInputRef.current.value = "";
                          }}
                        >
                          <Trash2 size={11} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="cb-media-card">
                    <div className="cb-media-top">
                      <span>Static KHQR</span>
                      <span style={{ color: "var(--muted)", fontSize: 10 }}>
                        Scan-ready
                      </span>
                    </div>
                    <input
                      ref={qrInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => handleFilePick(e, "qr")}
                    />
                    <div className="cb-media-frame">
                      {qrPreview ? (
                        <img src={qrPreview} alt="KHQR" />
                      ) : (
                        <QrCode size={24} style={{ opacity: 0.45 }} />
                      )}
                    </div>
                    <div className="cb-media-btns">
                      <button
                        type="button"
                        className="bnk-mini-btn"
                        onClick={() => qrInputRef.current?.click()}
                      >
                        <Upload size={11} /> Upload
                      </button>
                      {qrPreview && (
                        <button
                          type="button"
                          className="bnk-mini-btn del"
                          style={{ flex: "0 0 auto", width: 30 }}
                          onClick={() => {
                            revokeUrl(qrPreview);
                            setQrFile(null);
                            setQrPreview(null);
                            if (qrInputRef.current)
                              qrInputRef.current.value = "";
                          }}
                        >
                          <Trash2 size={11} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Tab 3: Rules */}
            {activeTab === "rules" && (
              <div className="bnk-toggles">
                <label className="bnk-switch-row">
                  <div>
                    <div className="cb-toggle-title">Active Account</div>
                    <div className="cb-toggle-sub">Enable this bank</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.checked })
                    }
                  />
                </label>

                <label className="bnk-switch-row">
                  <div>
                    <div className="cb-toggle-title">Default Account</div>
                    <div className="cb-toggle-sub">Pre-select on checkout</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.is_default}
                    onChange={(e) =>
                      setForm({ ...form, is_default: e.target.checked })
                    }
                  />
                </label>

                <label className="bnk-switch-row">
                  <div>
                    <div className="cb-toggle-title">Show on POS</div>
                    <div className="cb-toggle-sub">Visible in cashier</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.show_on_pos}
                    onChange={(e) =>
                      setForm({ ...form, show_on_pos: e.target.checked })
                    }
                  />
                </label>

                <label className="bnk-switch-row">
                  <div>
                    <div className="cb-toggle-title">Show on Receipt</div>
                    <div className="cb-toggle-sub">Print on invoice</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.show_on_receipt}
                    onChange={(e) =>
                      setForm({ ...form, show_on_receipt: e.target.checked })
                    }
                  />
                </label>

                <label
                  className="bnk-switch-row"
                  style={{ gridColumn: "1 / -1" }}
                >
                  <div>
                    <div className="cb-toggle-title">
                      Require Reference / Txn ID
                    </div>
                    <div className="cb-toggle-sub">
                      Cashier must enter transfer reference before closing sale
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.require_reference}
                    onChange={(e) =>
                      setForm({ ...form, require_reference: e.target.checked })
                    }
                  />
                </label>
              </div>
            )}
          </div>

          <div className="bnk-mfoot" style={{ padding: "9px 15px" }}>
            <button
              type="button"
              className="bnk-btn secondary"
              style={{ height: 31, padding: "0 12px", fontSize: 11.5 }}
              onClick={onClose}
              disabled={saving}
            >
              {t.cancel || "Cancel"}
            </button>
            <button
              type="submit"
              className="bnk-btn primary"
              style={{ height: 31, padding: "0 13px", fontSize: 11.5 }}
              disabled={saving}
            >
              {saving ? (
                <Loader2 size={13} className="bnk-spin" />
              ) : (
                <CheckCircle2 size={13} />
              )}
              <span>{t.save || "Save"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}