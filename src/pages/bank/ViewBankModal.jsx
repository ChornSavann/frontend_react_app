import React, { useState, useEffect } from "react";
import {
  QrCode,
  X,
  Edit3,
  Copy,
  Check,
  Download,
  Building2,
  ShieldCheck,
  Monitor,
  Receipt,
  Star,
  Maximize2,
} from "lucide-react";
import { resolveImageUrl } from "../../services/api";

const PAYMENT_TYPE_LABELS = {
  khqr: "KHQR / Bakong",
  transfer: "Bank Transfer",
  ewallet: "E-Wallet",
  card: "Card / POS",
};

const modalCss = `
.vb-modal {
  max-width: 410px !important;
}
.vb-body {
  padding: 12px 14px !important;
  gap: 9px !important;
}
.vb-top-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 10px;
  background: var(--surface-2);
  border: 1px solid var(--line);
}
.vb-bank-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.vb-logo {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--mint);
  color: var(--teal-d);
  border: 1px solid var(--line-strong);
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 13px;
  overflow: hidden;
  flex-shrink: 0;
}
.vb-logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.vb-card {
  border-radius: 13px;
  overflow: hidden;
  border: 1px solid var(--line-strong);
  background: var(--surface-2);
}
.vb-khqr-header {
  background: linear-gradient(135deg, #d91c24 0%, #9f1219 100%);
  color: #fff;
  padding: 6px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 800;
  font-size: 11px;
  letter-spacing: 0.06em;
}
.vb-khqr-body {
  padding: 11px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  background:
    radial-gradient(circle at top, rgba(31, 138, 125, 0.08), transparent 65%),
    var(--surface-2);
}
.vb-qr-frame {
  position: relative;
  width: 162px;
  height: 162px;
  padding: 7px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid var(--line-strong);
  box-shadow: 0 8px 18px -12px rgba(15, 55, 51, 0.35);
  display: grid;
  place-items: center;
}
.vb-qr-frame img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 6px;
  display: block;
}
.vb-zoom-btn {
  all: unset;
  cursor: pointer;
  position: absolute;
  top: 5px;
  right: 5px;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: rgba(15, 55, 51, 0.78);
  color: #fff;
  display: grid;
  place-items: center;
  opacity: 0.88;
  transition: opacity 0.14s ease, transform 0.14s ease;
}
.vb-zoom-btn:hover {
  opacity: 1;
  transform: scale(1.06);
}
.vb-empty-qr {
  width: 100%;
  padding: 18px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: var(--muted);
  text-align: center;
}
.vb-merchant {
  text-align: center;
}
.vb-merchant-name {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--ink);
  line-height: 1.2;
}
.vb-merchant-sub {
  font-size: 10.5px;
  color: var(--muted);
  margin-top: 1px;
}
.vb-qr-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}
.vb-link-btn {
  all: unset;
  cursor: pointer;
  height: 25px;
  padding: 0 9px;
  border-radius: 7px;
  font-size: 10.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--surface);
  color: var(--ink);
  border: 1px solid var(--line-strong);
  text-decoration: none;
  transition: all 0.14s ease;
}
.vb-link-btn:hover {
  border-color: var(--teal);
  color: var(--teal-d);
  background: var(--mint);
}
.vb-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.vb-box {
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 6.5px 9px;
  min-width: 0;
}
.vb-lbl {
  font-size: 10px;
  color: var(--muted);
  font-weight: 700;
  line-height: 1.15;
}
.vb-val {
  font-size: 11.5px;
  color: var(--ink);
  font-weight: 700;
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.vb-copy-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
  margin-top: 2px;
}
.vb-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 700;
  color: var(--ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.vb-copy {
  all: unset;
  cursor: pointer;
  padding: 2px 5px;
  border-radius: 5px;
  color: var(--muted);
  background: var(--surface);
  border: 1px solid var(--line-strong);
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  font-weight: 700;
  flex-shrink: 0;
}
.vb-copy:hover {
  color: var(--teal-d);
  border-color: var(--teal);
  background: var(--mint);
}
.vb-zoom-ovl {
  position: fixed;
  inset: 0;
  z-index: 2500;
  background: rgba(6, 20, 19, 0.85);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.vb-zoom-card {
  position: relative;
  background: #fff;
  padding: 14px;
  border-radius: 16px;
  max-width: 360px;
  width: 100%;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
}
.vb-zoom-card img {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: contain;
  display: block;
  border-radius: 10px;
}
.vb-zoom-close {
  all: unset;
  cursor: pointer;
  position: absolute;
  top: -10px;
  right: -10px;
  width: 30px;
  height: 30px;
  border-radius: 999px;
  background: #0f3733;
  color: #fff;
  display: grid;
  place-items: center;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
}
@media (max-width: 480px) {
  .vb-grid { grid-template-columns: 1fr; }
}
`;

export default function ViewBankModal({ isOpen, bank, onClose, onEdit }) {
  const [copiedKey, setCopiedKey] = useState(null);
  const [logoFailed, setLogoFailed] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
    setQrFailed(false);
    setZoomOpen(false);
    setCopiedKey(null);
  }, [bank?.id, isOpen]);

  if (!isOpen || !bank) return null;

  const logoSrc = !logoFailed
    ? resolveImageUrl(bank.logo_url || bank.logo)
    : null;
  const qrSrc = !qrFailed
    ? resolveImageUrl(bank.qr_image_url || bank.qr_image)
    : null;

  const copyText = async (key, value) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // ignore clipboard error
    }
  };

  return (
    <>
      <div className="bnk-ovl" onClick={onClose}>
        <style>{modalCss}</style>
        <div
          className="bnk-modal vb-modal"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bnk-mhead" style={{ padding: "10px 14px" }}>
            <h3 style={{ fontSize: 13.5 }}>
              <QrCode size={15} />
              <span>{bank.name}</span>
            </h3>
            <button
              type="button"
              style={{ all: "unset", cursor: "pointer", color: "#fff" }}
              onClick={onClose}
            >
              <X size={16} />
            </button>
          </div>

          <div className="bnk-mbody vb-body">
            {/* Compact Identity Strip */}
            <div className="vb-top-meta">
              <div className="vb-bank-row">
                <div className="vb-logo">
                  {logoSrc ? (
                    <img
                      src={logoSrc}
                      alt={bank.name}
                      onError={() => setLogoFailed(true)}
                    />
                  ) : (
                    (bank.name || "B").charAt(0).toUpperCase()
                  )}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div className="bnk-bank-name-row">
                    <span className="bnk-bank-name" style={{ fontSize: 12 }}>
                      {bank.name}
                    </span>
                    {bank.is_default && (
                      <span className="bnk-default-badge">
                        <Star size={9} fill="currentColor" /> Default
                      </span>
                    )}
                  </div>
                  <div
                    className="bnk-account-holder"
                    style={{ fontSize: 10.5 }}
                  >
                    {bank.branch_info?.name || bank.branch ? (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 3,
                        }}
                      >
                        <Building2 size={10} />
                        {bank.branch_info?.name || bank.branch}
                      </span>
                    ) : (
                      PAYMENT_TYPE_LABELS[bank.payment_type] ||
                      bank.payment_type ||
                      "KHQR"
                    )}
                  </div>
                </div>
              </div>

              <span
                className={`bnk-status-btn ${bank.status ? "on" : "off"}`}
                style={{
                  cursor: "default",
                  padding: "2px 7.5px",
                  fontSize: 10,
                }}
              >
                {bank.status ? "Active" : "Inactive"}
              </span>
            </div>

            {/* Compact KHQR Card */}
            <div className="vb-card">
              <div className="vb-khqr-header">
                <span>KHQR</span>
                <span style={{ fontSize: 10.5, opacity: 0.92 }}>
                  {bank.currency || "USD"}
                </span>
              </div>

              <div className="vb-khqr-body">
                {qrSrc ? (
                  <>
                    <div className="vb-qr-frame">
                      <img
                        src={qrSrc}
                        alt={`${bank.name} KHQR`}
                        onError={() => setQrFailed(true)}
                      />
                      <button
                        type="button"
                        className="vb-zoom-btn"
                        title="Zoom QR"
                        onClick={() => setZoomOpen(true)}
                      >
                        <Maximize2 size={12} />
                      </button>
                    </div>
                    <div className="vb-merchant">
                      <div className="vb-merchant-name">
                        {bank.account_name || bank.name}
                      </div>
                      <div className="vb-merchant-sub">
                        Scan with Bakong or banking app
                      </div>
                    </div>
                    <div className="vb-qr-actions">
                      <a
                        href={qrSrc}
                        download={`${(bank.name || "bank")
                          .toLowerCase()
                          .replace(/\s+/g, "-")}-khqr.png`}
                        className="vb-link-btn"
                      >
                        <Download size={11.5} /> Download
                      </a>
                    </div>
                  </>
                ) : (
                  <div className="vb-empty-qr">
                    <QrCode size={28} style={{ opacity: 0.4 }} />
                    <div style={{ fontWeight: 700, fontSize: 11.5 }}>
                      No Static KHQR uploaded
                    </div>
                    <div style={{ fontSize: 10.5 }}>
                      Edit this bank to attach a QR image.
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Compact Details Grid */}
            <div className="vb-grid">
              <div className="vb-box">
                <div className="vb-lbl">Account Holder</div>
                <div className="vb-val" title={bank.account_name || ""}>
                  {bank.account_name || "—"}
                </div>
              </div>

              <div className="vb-box">
                <div className="vb-lbl">Account Number</div>
                <div className="vb-copy-row">
                  <span className="vb-mono" title={bank.account_number || ""}>
                    {bank.account_number || "—"}
                  </span>
                  {bank.account_number && (
                    <button
                      type="button"
                      className="vb-copy"
                      onClick={() => copyText("acc", bank.account_number)}
                    >
                      {copiedKey === "acc" ? (
                        <>
                          <Check size={10} style={{ color: "var(--green)" }} />{" "}
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy size={10} /> Copy
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="vb-box">
                <div className="vb-lbl">Currency / Type</div>
                <div className="vb-val">
                  {bank.currency || "USD"} •{" "}
                  {PAYMENT_TYPE_LABELS[bank.payment_type] || bank.payment_type}
                </div>
              </div>

              <div className="vb-box">
                <div className="vb-lbl">Bakong ID</div>
                <div className="vb-copy-row">
                  <span className="vb-mono" title={bank.bakong_id || ""}>
                    {bank.bakong_id || "—"}
                  </span>
                  {bank.bakong_id && (
                    <button
                      type="button"
                      className="vb-copy"
                      onClick={() => copyText("bakong", bank.bakong_id)}
                    >
                      {copiedKey === "bakong" ? (
                        <>
                          <Check size={10} style={{ color: "var(--green)" }} />{" "}
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy size={10} /> Copy
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Rules */}
            <div className="bnk-flags">
              {bank.show_on_pos !== false && (
                <span className="bnk-tag on-pos">
                  <Monitor size={10} /> POS
                </span>
              )}
              {bank.show_on_receipt !== false && (
                <span className="bnk-tag type">
                  <Receipt size={10} /> Receipt
                </span>
              )}
              {bank.require_reference && (
                <span className="bnk-tag ref">
                  <ShieldCheck size={10} /> Require Ref
                </span>
              )}
            </div>
          </div>

          <div className="bnk-mfoot" style={{ padding: "8px 14px" }}>
            <button
              type="button"
              className="bnk-btn secondary"
              style={{ height: 30, padding: "0 11px", fontSize: 11.5 }}
              onClick={onClose}
            >
              Close
            </button>
            <button
              type="button"
              className="bnk-btn primary"
              style={{ height: 30, padding: "0 11px", fontSize: 11.5 }}
              onClick={() => {
                onClose?.();
                onEdit?.(bank);
              }}
            >
              <Edit3 size={12.5} /> Edit
            </button>
          </div>
        </div>
      </div>

      {zoomOpen && qrSrc && (
        <div className="vb-zoom-ovl" onClick={() => setZoomOpen(false)}>
          <div className="vb-zoom-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="vb-zoom-close"
              onClick={() => setZoomOpen(false)}
            >
              <X size={15} />
            </button>
            <img src={qrSrc} alt={`${bank.name} KHQR Fullscreen`} />
          </div>
        </div>
      )}
    </>
  );
}
