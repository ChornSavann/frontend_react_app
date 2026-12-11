// src/components/VendorInvoiceDocumentModal.jsx
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Printer, X, Pencil, Phone, MapPin, Mail, Globe } from "lucide-react";
import { resolveProductImage } from "../services/api";

const css = `
.vi-doc-portal {
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #1e293b;
}

.vi-doc-ovl {
  position: fixed;
  inset: 0;
  z-index: 2200;
  background: rgba(15, 23, 42, 0.62);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 18px;
  overflow-y: auto;
}

.vi-doc-wrap {
  position: relative;
  width: 100%;
  max-width: 760px;
  max-height: 94vh;
  display: flex;
  flex-direction: column;
  background: #f1f5f9;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 28px 70px rgba(0, 0, 0, 0.42);
}

.vi-doc-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px;
  background: #1e293b;
  color: #f8fafc;
  gap: 10px;
  flex-wrap: wrap;
}

.vi-doc-topbar-title { font-size: 13px; font-weight: 700; }
.vi-doc-topbar-btns { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

.vi-doc-btn {
  all: unset;
  cursor: pointer;
  height: 32px;
  padding: 0 12px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
}
.vi-doc-btn:hover { background: rgba(255, 255, 255, 0.22); }
.vi-doc-btn.print { background: #f59e0b; color: #0f172a; }
.vi-doc-btn.print:hover { background: #fbbf24; }

.vi-doc-scroll { flex: 1; overflow-y: auto; padding: 18px; }

.vi-doc-paper {
  background: #ffffff;
  color: #1e293b;
  max-width: 680px;
  margin: 0 auto;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.12);
  display: flex;
  flex-direction: column;
  min-height: 820px;
}

.vi-doc-body { padding: 32px 0 20px; flex: 1; display: flex; flex-direction: column; }

.vi-doc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding-left: 36px;
  margin-bottom: 22px;
}

.vi-doc-brand { display: flex; align-items: center; gap: 12px; flex-shrink: 0; max-width: 390px; }

.vi-doc-logo {
  width: 46px;
  height: 46px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-weight: 900;
  font-size: 18px;
  color: #1e293b;
  background: #ffffff;
  overflow: hidden;
  flex-shrink: 0;
}

.vi-doc-logo.fallback { border: 2.5px solid #1e293b; transform: rotate(-45deg); }
.vi-doc-logo.fallback span { transform: rotate(45deg); }
.vi-doc-logo img { width: 100%; height: 100%; object-fit: contain; display: block; }

.vi-doc-bname { margin: 0; font-size: 20px; font-weight: 800; color: #0f172a; line-height: 1.15; }
.vi-doc-btag { margin: 2px 0 0; font-size: 9.5px; font-weight: 700; letter-spacing: 0.9px; text-transform: uppercase; color: #64748b; }

.vi-doc-accent { flex: 1; min-width: 50px; height: 18px; background: #f5b935; }
.vi-doc-inner { padding: 0 36px; flex: 1; display: flex; flex-direction: column; }

.vi-doc-meta { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; margin-bottom: 20px; font-size: 12px; }
.vi-doc-tolabel { font-weight: 800; color: #0f172a; font-size: 12.5px; margin-bottom: 4px; }
.vi-doc-toline { color: #334155; line-height: 1.5; }
.vi-doc-box { text-align: right; }
.vi-doc-word { margin: 0 0 8px; font-size: 22px; font-weight: 800; letter-spacing: 0.5px; color: #1e293b; }

.vi-doc-table { margin-left: auto; border-collapse: collapse; font-size: 11.5px; }
.vi-doc-table td { padding: 2px 0 2px 16px; }
.vi-doc-table td:first-child { padding-left: 0; font-weight: 700; color: #334155; text-align: left; }
.vi-doc-table td:last-child { font-weight: 600; color: #0f172a; text-align: right; font-variant-numeric: tabular-nums; }

.vi-doc-grid { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.vi-doc-grid thead { display: table-header-group; }
.vi-doc-grid thead th { background: #334155; color: #ffffff; font-weight: 700; padding: 7px 10px; border: 1px solid #334155; text-align: left; }
.vi-doc-grid thead th.c, .vi-doc-grid tbody td.c { text-align: center; }
.vi-doc-grid thead th.r, .vi-doc-grid tbody td.r { text-align: right; }
.vi-doc-grid tbody tr { break-inside: avoid; page-break-inside: avoid; }
.vi-doc-grid tbody td { padding: 6px 10px; border: 1px solid #94a3b8; color: #1e293b; font-variant-numeric: tabular-nums; }
.vi-doc-grid tbody td.empty-cell { height: 22px; color: transparent; }

.vi-doc-bottom {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
  margin-top: 14px;
  align-items: start;
  break-inside: avoid;
  page-break-inside: avoid;
}

.vi-doc-subhead { font-size: 12px; font-weight: 800; color: #0f172a; margin: 0 0 4px; }
.vi-doc-subtext { font-size: 11px; color: #475569; line-height: 1.5; margin: 0 0 10px; }
.vi-doc-late { color: #dc2626; font-weight: 700; font-size: 11px; margin-top: 4px; }

.vi-doc-sum { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.vi-doc-sum td { padding: 6px 10px; border: 1px solid #94a3b8; font-variant-numeric: tabular-nums; }
.vi-doc-sum td:first-child { font-weight: 700; color: #1e293b; background: #f8fafc; }
.vi-doc-sum td:last-child { text-align: right; font-weight: 700; color: #0f2926; width: 115px; }
.vi-doc-sum tr.grand td { background: #f5b935; color: #0f172a; font-weight: 800; font-size: 12.5px; border-color: #94a3b8; }

.vi-doc-sign { margin-top: 28px; text-align: center; }
.vi-doc-signline { width: 150px; margin: 0 auto 5px; border-top: 1px solid #475569; }
.vi-doc-signlabel { font-size: 11px; font-weight: 700; color: #334155; }

.vi-doc-footer {
  background: #f5b935;
  color: #1e293b;
  padding: 9px 36px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 10.5px;
  font-weight: 700;
  break-inside: avoid;
  page-break-inside: avoid;
}

.vi-doc-fitem { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }

@media print {
  @page { size: A4 portrait; margin: 7mm; }
  html, body {
    height: auto !important;
    min-height: 0 !important;
    overflow: visible !important;
    background: #ffffff !important;
  }
  body > *:not(.vi-doc-portal) { display: none !important; }
  .vi-doc-portal,
  .vi-doc-portal * {
    overflow: visible !important;
    max-height: none !important;
  }
  .vi-doc-topbar { display: none !important; }
  .vi-doc-ovl {
    position: static !important;
    display: block !important;
    padding: 0 !important;
    margin: 0 !important;
    background: #ffffff !important;
    backdrop-filter: none !important;
  }
  .vi-doc-wrap {
    position: static !important;
    width: 100% !important;
    max-width: 100% !important;
    background: #ffffff !important;
    box-shadow: none !important;
    border-radius: 0 !important;
  }
  .vi-doc-scroll { padding: 0 !important; }
  .vi-doc-paper {
    display: block !important;
    width: 100% !important;
    max-width: 100% !important;
    min-height: auto !important;
    height: auto !important;
    margin: 0 !important;
    box-shadow: none !important;
  }
  .vi-doc-body { display: block !important; padding: 6px 0 8px !important; }
  .vi-doc-head { padding-left: 8px !important; margin-bottom: 10px !important; }
  .vi-doc-inner { display: block !important; padding: 0 8px !important; }
  .vi-doc-meta { margin-bottom: 12px !important; }
  .vi-doc-grid thead th, .vi-doc-grid tbody td { padding: 3.5px 8px !important; font-size: 10.5px !important; }
  .vi-doc-bottom { margin-top: 10px !important; gap: 16px !important; }
  .vi-doc-sign { margin-top: 16px !important; }
  .vi-doc-footer {
    clear: both !important;
    position: relative !important;
    z-index: 10 !important;
    padding: 7px 12px !important;
    margin-top: 14px !important;
  }
  .vi-doc-paper, .vi-doc-paper * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}
`;

const money = (v) =>
  Number(v || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const fmtShortDate = (d) => {
  if (!d) return "-";
  const raw = String(d).slice(0, 10);
  const dt = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00` : d);
  if (Number.isNaN(dt.getTime())) return String(d);
  return dt.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
};

const DEFAULT_SHOP = {
  name: "Khmer Store",
  tagline: "Khmer Store sale of product khmer.",
  phone: "0987665443",
  address: "Phnom Penh City",
  email: "Khmerstore@gmail.com",
  website: "",
  accountNo: "1234 5678 9012",
  accountName: "Khmer Store",
  bankDetails: "ABA / ACLEDA Bank",
};

export default function VendorInvoiceDocumentModal({
  invoice,
  onClose,
  onEdit,
  statusLabel,
  lateDays = 0,
  lateText = "",
  shop = DEFAULT_SHOP,
}) {
  const [logoFailed, setLogoFailed] = useState(false);
  const st = invoice?.store && typeof invoice.store === "object" ? invoice.store : {};
  const logoSrc = resolveProductImage(st) || st.image_url || st.logo_url || shop.image_url || "";

  useEffect(() => {
    setLogoFailed(false);
  }, [logoSrc, invoice?.id]);

  useEffect(() => {
    if (!invoice) return undefined;
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [invoice, onClose]);

  if (!invoice) return null;

  const shopData = {
    name: st.name || shop.name || DEFAULT_SHOP.name,
    tagline: st.description || st.tagline || shop.tagline || DEFAULT_SHOP.tagline,
    phone: st.phone || shop.phone || DEFAULT_SHOP.phone,
    address: st.address || shop.address || DEFAULT_SHOP.address,
    email: st.email || shop.email || DEFAULT_SHOP.email,
    website: st.website || shop.website || "",
    accountNo: st.account_no || st.accountNo || shop.accountNo || DEFAULT_SHOP.accountNo,
    accountName: st.account_name || st.accountName || st.name || shop.accountName || DEFAULT_SHOP.accountName,
    bankDetails: st.bank_details || st.bankDetails || shop.bankDetails || DEFAULT_SHOP.bankDetails,
  };

  const sup = invoice.supplier || {};
  const amount = Number(invoice.amount || 0);
  const hasLogo = Boolean(logoSrc) && !logoFailed;

  const rows = [
    {
      no: 1,
      desc: `Vendor Invoice #${invoice.invoice_number || invoice.id} — ${sup.name || "Supplier"}`,
      qty: 1,
      price: amount,
      total: amount,
    },
  ];
  const emptyRowCount = Math.max(0, 10 - rows.length);

  return createPortal(
    <div className="vi-doc-portal">
      <style>{css}</style>
      <div className="vi-doc-ovl" onClick={onClose}>
        <div className="vi-doc-wrap" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
          <div className="vi-doc-topbar">
            <span className="vi-doc-topbar-title">
              Vendor Invoice · #{invoice.invoice_number || invoice.id}
            </span>
            <div className="vi-doc-topbar-btns">
              {onEdit && (
                <button type="button" className="vi-doc-btn" onClick={() => onEdit(invoice)}>
                  <Pencil size={13} /> Edit
                </button>
              )}
              <button type="button" className="vi-doc-btn print" onClick={() => window.print()}>
                <Printer size={14} /> Print Invoice
              </button>
              <button type="button" className="vi-doc-btn" onClick={onClose} aria-label="Close">
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="vi-doc-scroll">
            <div className="vi-doc-paper">
              <div className="vi-doc-body">
                {/* Header */}
                <div className="vi-doc-head">
                  <div className="vi-doc-brand">
                    <div className={`vi-doc-logo${hasLogo ? "" : " fallback"}`}>
                      {hasLogo ? (
                        <img src={logoSrc} alt={shopData.name} onError={() => setLogoFailed(true)} />
                      ) : (
                        <span>{(shopData.name || "K").charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <div>
                      <h3 className="vi-doc-bname">{shopData.name}</h3>
                      {shopData.tagline && <p className="vi-doc-btag">{shopData.tagline}</p>}
                    </div>
                  </div>
                  <div className="vi-doc-accent" />
                </div>

                <div className="vi-doc-inner">
                  {/* Vendor Info & Meta */}
                  <div className="vi-doc-meta">
                    <div>
                      <div className="vi-doc-tolabel">Vendor / Supplier:</div>
                      <div className="vi-doc-toline">
                        <div><strong>{sup.name || "N/A"}</strong></div>
                        {sup.company && <div>{sup.company}</div>}
                        <div>{sup.address || "N/A"}</div>
                        <div>{sup.phone ? `Tel: ${sup.phone}` : ""}</div>
                      </div>
                    </div>
                    <div className="vi-doc-box">
                      <h2 className="vi-doc-word">VENDOR INVOICE</h2>
                      <table className="vi-doc-table">
                        <tbody>
                          <tr>
                            <td>Invoice #</td>
                            <td>#{invoice.invoice_number || invoice.id}</td>
                          </tr>
                          <tr>
                            <td>Due Date</td>
                            <td>{fmtShortDate(invoice.due_date)}</td>
                          </tr>
                          <tr>
                            <td>Status</td>
                            <td>{statusLabel || invoice.status || "Pending"}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Grid Table */}
                  <table className="vi-doc-grid">
                    <thead>
                      <tr>
                        <th className="c" style={{ width: 46 }}>No</th>
                        <th>Item Description</th>
                        <th className="c" style={{ width: 64 }}>Qty</th>
                        <th className="r" style={{ width: 92 }}>Price</th>
                        <th className="r" style={{ width: 102 }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.no}>
                          <td className="c">{r.no}</td>
                          <td>{r.desc}</td>
                          <td className="c">{r.qty}</td>
                          <td className="r">{money(r.price)}</td>
                          <td className="r">{money(r.total)}</td>
                        </tr>
                      ))}
                      {Array.from({ length: emptyRowCount }).map((_, i) => (
                        <tr key={`empty-${i}`}>
                          <td className="c empty-cell">.</td>
                          <td className="empty-cell">.</td>
                          <td className="c empty-cell">.</td>
                          <td className="r empty-cell">.</td>
                          <td className="r empty-cell">.</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Bottom Section */}
                  <div className="vi-doc-bottom">
                    <div>
                      <h4 className="vi-doc-subhead">Payment Info:</h4>
                      <p className="vi-doc-subtext">
                        Account #: {shopData.accountNo}
                        <br />
                        A/C Name: {shopData.accountName}
                        <br />
                        Bank Details: {shopData.bankDetails}
                      </p>
                      <h4 className="vi-doc-subhead">Term &amp; Condition</h4>
                      <p className="vi-doc-subtext" style={{ marginBottom: 0 }}>
                        សូមអរគុណសម្រាប់កិច្ចសហប្រតិបត្តិការ។ សូមទូទាត់ឱ្យបានទាន់កាលកំណត់។
                      </p>
                      {lateDays > 0 && (
                        <div className="vi-doc-late">
                          {lateText || `Overdue ${lateDays} days`}
                        </div>
                      )}
                    </div>

                    <div>
                      <table className="vi-doc-sum">
                        <tbody>
                          <tr>
                            <td>Due Date</td>
                            <td>{fmtShortDate(invoice.due_date)}</td>
                          </tr>
                          <tr>
                            <td>Status</td>
                            <td>{statusLabel || invoice.status || "Pending"}</td>
                          </tr>
                          <tr className="grand">
                            <td>TOTAL</td>
                            <td>${money(amount)}</td>
                          </tr>
                        </tbody>
                      </table>
                      <div className="vi-doc-sign">
                        <div className="vi-doc-signline" />
                        <div className="vi-doc-signlabel">Authorised Sign</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Yellow Strip */}
              <div className="vi-doc-footer">
                {shopData.phone && <span className="vi-doc-fitem"><Phone size={12} /> {shopData.phone}</span>}
                {shopData.address && <span className="vi-doc-fitem"><MapPin size={12} /> {shopData.address}</span>}
                {shopData.email && <span className="vi-doc-fitem"><Mail size={12} /> {shopData.email}</span>}
                {shopData.website && <span className="vi-doc-fitem"><Globe size={12} /> {shopData.website}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}