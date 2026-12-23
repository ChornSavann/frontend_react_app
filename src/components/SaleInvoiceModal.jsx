// src/components/SaleInvoiceModal.jsx
import React, { useEffect, useState } from "react";
import { Printer, X, Phone, MapPin, Mail, Globe } from "lucide-react";
import { resolveProductImage } from "../services/api";

const invoiceCss = `
.inv-ovl {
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

.inv-wrap {
  position: relative;
  width: 100%;
  max-width: 760px;
  max-height: 94vh;
  display: flex;
  flex-direction: column;
  background: #f1f5f9 !important;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 28px 70px rgba(0, 0, 0, 0.42);
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #1e293b !important;
  color-scheme: light !important;
}

.inv-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px;
  background: #1e293b !important;
  color: #f8fafc !important;
  gap: 10px;
}

.inv-topbar-title {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.2px;
  color: #f8fafc !important;
}

.inv-topbar-btns {
  display: flex;
  align-items: center;
  gap: 8px;
}

.inv-act-btn {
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
  transition: background 0.15s;
}
.inv-act-btn:hover {
  background: rgba(255, 255, 255, 0.22);
}
.inv-act-btn.print {
  background: #f59e0b;
  color: #0f172a;
}
.inv-act-btn.print:hover {
  background: #fbbf24;
}

.inv-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 18px;
  background: #f1f5f9 !important;
}

/* Paper Sheet - Always Force Light Mode */
.inv-paper {
  background: #ffffff !important;
  color: #1e293b !important;
  color-scheme: light !important;
  max-width: 680px;
  margin: 0 auto;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.12);
  display: flex;
  flex-direction: column;
  min-height: 820px;
}

.inv-paper * {
  color-scheme: light !important;
}

.inv-body {
  padding: 32px 0 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #ffffff !important;
}

/* Header Brand + Yellow Accent Strip flush to right edge */
.inv-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding-left: 36px;
  margin-bottom: 22px;
}

.inv-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  max-width: 390px;
}

.inv-logo-mark {
  width: 46px;
  height: 46px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-weight: 900;
  font-size: 18px;
  color: #1e293b !important;
  background: #ffffff !important;
  overflow: hidden;
  flex-shrink: 0;
}

.inv-logo-mark.fallback {
  border: 2.5px solid #1e293b;
  transform: rotate(-45deg);
}
.inv-logo-mark.fallback span {
  transform: rotate(45deg);
  color: #1e293b !important;
}

.inv-logo-mark img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.inv-brand-name {
  margin: 0;
  font-size: 20px;
  font-weight: 800;
  color: #0f172a !important;
  line-height: 1.15;
}

.inv-brand-tag {
  margin: 2px 0 0;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.9px;
  text-transform: uppercase;
  color: #64748b !important;
  line-height: 1.35;
}

.inv-accent-bar {
  flex: 1;
  min-width: 50px;
  height: 18px;
  background: #f5b935 !important;
}

.inv-inner {
  padding: 0 36px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* Invoice To & Meta Row */
.inv-meta-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 20px;
  font-size: 12px;
}

.inv-to-label {
  font-weight: 800;
  color: #0f172a !important;
  font-size: 12.5px;
  margin-bottom: 4px;
}

.inv-to-line {
  color: #334155 !important;
  line-height: 1.5;
}

.inv-to-line strong {
  color: #0f172a !important;
}

.inv-doc-box {
  text-align: right;
}

.inv-doc-word {
  margin: 0 0 8px;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 0.5px;
  color: #1e293b !important;
}

.inv-doc-table {
  margin-left: auto;
  border-collapse: collapse;
  font-size: 11.5px;
}

.inv-doc-table td {
  padding: 2px 0 2px 16px;
  background: transparent !important;
}

.inv-doc-table td:first-child {
  padding-left: 0;
  font-weight: 700;
  color: #334155 !important;
  text-align: left;
}

.inv-doc-table td:last-child {
  font-weight: 600;
  color: #0f172a !important;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

/* Grid Table */
.inv-grid-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 11.5px;
  margin-bottom: 0;
  background: #ffffff !important;
}

.inv-grid-table thead th {
  background: #334155 !important;
  color: #ffffff !important;
  font-weight: 700;
  padding: 7px 10px;
  border: 1px solid #334155 !important;
  text-align: left;
}

.inv-grid-table thead th.c,
.inv-grid-table tbody td.c {
  text-align: center;
}

.inv-grid-table thead th.r,
.inv-grid-table tbody td.r {
  text-align: right;
}

.inv-grid-table tbody td {
  padding: 6px 10px;
  border: 1px solid #94a3b8 !important;
  background: #ffffff !important;
  color: #1e293b !important;
  font-variant-numeric: tabular-nums;
}

.inv-grid-table tbody td.empty-cell {
  height: 22px;
  color: transparent !important;
}

/* Bottom Section: Payment/Terms Left + Totals/Sign Right */
.inv-bottom-sec {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
  margin-top: 14px;
  align-items: start;
}

.inv-sub-head {
  font-size: 12px;
  font-weight: 800;
  color: #0f172a !important;
  margin: 0 0 4px;
}

.inv-sub-text {
  font-size: 11px;
  color: #475569 !important;
  line-height: 1.5;
  margin: 0 0 10px;
}

.inv-sum-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 11.5px;
  background: #ffffff !important;
}

.inv-sum-table td {
  padding: 6px 10px;
  border: 1px solid #94a3b8 !important;
  background: #ffffff !important;
  font-variant-numeric: tabular-nums;
}

.inv-sum-table td:first-child {
  font-weight: 700;
  color: #1e293b !important;
  background: #f8fafc !important;
}

.inv-sum-table td:last-child {
  text-align: right;
  font-weight: 700;
  color: #0f2926 !important;
  width: 105px;
}

.inv-sum-table tr.disc-row td:last-child {
  color: #dc2626 !important;
}
.inv-sum-table tr.disc-row.zero td:last-child {
  color: #64748b !important;
}

.inv-sum-table tr.grand td {
  background: #f5b935 !important;
  color: #0f172a !important;
  font-weight: 800;
  font-size: 12.5px;
  border-color: #94a3b8 !important;
}

.inv-sign-box {
  margin-top: 28px;
  text-align: center;
}

.inv-sign-line {
  width: 150px;
  margin: 0 auto 5px;
  border-top: 1px solid #475569 !important;
}

.inv-sign-label {
  font-size: 11px;
  font-weight: 700;
  color: #334155 !important;
}

/* Footer Yellow Strip */
.inv-footer-bar {
  background: #f5b935 !important;
  color: #1e293b !important;
  padding: 9px 36px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 10.5px;
  font-weight: 700;
}

.inv-footer-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
  color: #1e293b !important;
}

@media (max-width: 640px) {
  .inv-body { padding: 20px 0; }
  .inv-head { padding-left: 18px; flex-direction: column; align-items: flex-start; }
  .inv-accent-bar { width: 100%; height: 12px; }
  .inv-inner { padding: 0 18px; }
  .inv-meta-row { flex-direction: column; }
  .inv-doc-box, .inv-doc-table { text-align: left; margin-left: 0; }
  .inv-bottom-sec { grid-template-columns: 1fr; }
  .inv-footer-bar { padding: 9px 18px; }
}

@media print {
  @page {
    size: A4 portrait;
    margin: 8mm;
  }
  html, body, #root {
    height: auto !important;
    min-height: 0 !important;
    overflow: visible !important;
    background: #ffffff !important;
  }
  #root > *:not(.inv-ovl):not(.rt-portal) {
    visibility: hidden !important;
  }
  .inv-ovl {
    position: fixed !important;
    inset: 0 !important;
    z-index: 99999 !important;
    display: block !important;
    padding: 0 !important;
    margin: 0 !important;
    background: #ffffff !important;
    backdrop-filter: none !important;
    overflow: visible !important;
    visibility: visible !important;
  }
  .inv-ovl * {
    visibility: visible !important;
  }
  .inv-wrap {
    position: static !important;
    width: 100% !important;
    max-width: 100% !important;
    max-height: none !important;
    overflow: visible !important;
    background: #ffffff !important;
    box-shadow: none !important;
    border-radius: 0 !important;
  }
  .inv-topbar {
    display: none !important;
  }
  .inv-scroll {
    padding: 0 !important;
    overflow: visible !important;
    background: #ffffff !important;
  }
  .inv-paper {
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
    min-height: auto !important;
    box-shadow: none !important;
  }
  .inv-body {
    padding: 10px 0 10px !important;
  }
  .inv-head {
    padding-left: 10px !important;
    margin-bottom: 14px !important;
  }
  .inv-inner {
    padding: 0 10px !important;
  }
  .inv-footer-bar {
    padding: 8px 10px !important;
  }
  .inv-paper, .inv-paper * {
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
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d);
  return dt.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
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

export default function SaleInvoiceModal({
  sale,
  onClose,
  autoPrint = false,
  onAfterPrint,
  shop = DEFAULT_SHOP,
}) {
  const [logoFailed, setLogoFailed] = useState(false);

  const st = sale?.store && typeof sale.store === "object" ? sale.store : {};
  const logoSrc =
    resolveProductImage(st) ||
    st.image_url ||
    st.logo_url ||
    shop.image_url ||
    "";

  useEffect(() => {
    setLogoFailed(false);
  }, [logoSrc, sale?.id]);

  useEffect(() => {
    if (!sale) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sale, onClose]);

  useEffect(() => {
    if (!sale || !autoPrint) return undefined;
    const timer = setTimeout(() => {
      window.print();
      onAfterPrint?.();
    }, 350);
    return () => clearTimeout(timer);
  }, [sale, autoPrint, onAfterPrint]);

  if (!sale) return null;

  const shopData = {
    name: st.name || shop.name || DEFAULT_SHOP.name,
    tagline:
      st.description ||
      st.tagline ||
      shop.tagline ||
      DEFAULT_SHOP.tagline,
    phone: st.phone || shop.phone || DEFAULT_SHOP.phone,
    address: st.address || shop.address || DEFAULT_SHOP.address,
    email: st.email || shop.email || DEFAULT_SHOP.email,
    website: st.website || shop.website || "",
    accountNo:
      st.account_no ||
      st.accountNo ||
      shop.accountNo ||
      DEFAULT_SHOP.accountNo,
    accountName:
      st.account_name ||
      st.accountName ||
      st.name ||
      shop.accountName ||
      DEFAULT_SHOP.accountName,
    bankDetails:
      st.bank_details ||
      st.bankDetails ||
      shop.bankDetails ||
      DEFAULT_SHOP.bankDetails,
  };

  const items = Array.isArray(sale.details)
    ? sale.details
    : Array.isArray(sale.items)
      ? sale.items
      : [];

  const minRows = 10;
  const emptyRowCount = Math.max(0, minRows - items.length);

  const subtotal = Number(
    sale.subtotal ??
      items.reduce(
        (sum, it) =>
          sum +
          Number(
            it.total_price ??
              Number(it.quantity || 0) * Number(it.unit_price || it.price || 0)
          ),
        0
      )
  );
  const discount = Math.max(0, Number(sale.discount_amount ?? sale.discount ?? 0));
  const tax = Math.max(0, Number(sale.tax_amount ?? sale.tax ?? 0));
  const grandTotal = Number(
    sale.total_amount ?? Math.max(subtotal - discount, 0) + tax
  );
  const hasLogo = Boolean(logoSrc) && !logoFailed;

  return (
    <div className="inv-ovl" onClick={onClose}>
      <style>{invoiceCss}</style>
      <div
        className="inv-wrap"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="inv-topbar">
          <span className="inv-topbar-title">
            Invoice Preview · {sale.order_number || `#${sale.id}`}
          </span>
          <div className="inv-topbar-btns">
            <button
              type="button"
              className="inv-act-btn print"
              onClick={() => window.print()}
            >
              <Printer size={14} /> Print Invoice
            </button>
            <button
              type="button"
              className="inv-act-btn"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="inv-scroll">
          <div className="inv-paper">
            <div className="inv-body">
              {/* Header */}
              <div className="inv-head">
                <div className="inv-brand">
                  <div className={`inv-logo-mark${hasLogo ? "" : " fallback"}`}>
                    {hasLogo ? (
                      <img
                        src={logoSrc}
                        alt={shopData.name}
                        onError={() => setLogoFailed(true)}
                      />
                    ) : (
                      <span>{(shopData.name || "K").charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div>
                    <h3 className="inv-brand-name">{shopData.name}</h3>
                    {shopData.tagline && (
                      <p className="inv-brand-tag">{shopData.tagline}</p>
                    )}
                  </div>
                </div>
                <div className="inv-accent-bar" />
              </div>

              <div className="inv-inner">
                {/* Invoice To & Invoice Meta */}
                <div className="inv-meta-row">
                  <div>
                    <div className="inv-to-label">Invoice to:</div>
                    <div className="inv-to-line">
                      <div>
                        <strong>{sale.customer?.name || "Walk-in Customer"}</strong>
                      </div>
                      <div>{sale.customer?.address || shopData.address}</div>
                      <div>
                        {sale.customer?.phone ? `Tel: ${sale.customer.phone}` : ""}
                      </div>
                    </div>
                  </div>

                  <div className="inv-doc-box">
                    <h2 className="inv-doc-word">INVOICE</h2>
                    <table className="inv-doc-table">
                      <tbody>
                        <tr>
                          <td>Invoice #</td>
                          <td>{sale.order_number || `#${sale.id}`}</td>
                        </tr>
                        <tr>
                          <td>Date</td>
                          <td>{fmtShortDate(sale.created_at)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Grid Table */}
                <table className="inv-grid-table">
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
                    {items.map((it, idx) => {
                      const qty = Number(it.quantity ?? it.qty ?? 1);
                      const price = Number(it.unit_price ?? it.price ?? 0);
                      const lineTotal = Number(it.total_price ?? qty * price);
                      return (
                        <tr key={it.id ?? idx}>
                          <td className="c">{idx + 1}</td>
                          <td>
                            {it.product?.name ||
                              it.product_name ||
                              it.name ||
                              `Item #${idx + 1}`}
                          </td>
                          <td className="c">{qty}</td>
                          <td className="r">{money(price)}</td>
                          <td className="r">{money(lineTotal)}</td>
                        </tr>
                      );
                    })}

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

                {/* Payment Info / Terms + Totals / Signature */}
                <div className="inv-bottom-sec">
                  <div>
                    <h4 className="inv-sub-head">Payment Info:</h4>
                    <p className="inv-sub-text">
                      Account #: {shopData.accountNo}
                      <br />
                      A/C Name: {shopData.accountName}
                      <br />
                      Bank Details: {shopData.bankDetails}
                    </p>

                    <h4 className="inv-sub-head">Term &amp; Condition</h4>
                    <p className="inv-sub-text" style={{ marginBottom: 0 }}>
                      សូមអរគុណសម្រាប់ការគាំទ្រ។ ទំនិញដែលបានទិញរួចមិនអាចដូរជាប្រាក់វិញបានទេ។
                    </p>
                  </div>

                  <div>
                    <table className="inv-sum-table">
                      <tbody>
                        <tr>
                          <td>Sub Total</td>
                          <td>${money(subtotal)}</td>
                        </tr>
                        <tr className={`disc-row${discount > 0 ? "" : " zero"}`}>
                          <td>Discount</td>
                          <td>-${money(discount)}</td>
                        </tr>
                        <tr>
                          <td>Tax</td>
                          <td>${money(tax)}</td>
                        </tr>
                        <tr className="grand">
                          <td>TOTAL</td>
                          <td>${money(grandTotal)}</td>
                        </tr>
                      </tbody>
                    </table>

                    <div className="inv-sign-box">
                      <div className="inv-sign-line" />
                      <div className="inv-sign-label">Authorised Sign</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Yellow Strip */}
            <div className="inv-footer-bar">
              {shopData.phone && (
                <span className="inv-footer-item">
                  <Phone size={12} /> {shopData.phone}
                </span>
              )}
              {shopData.address && (
                <span className="inv-footer-item">
                  <MapPin size={12} /> {shopData.address}
                </span>
              )}
              {shopData.email && (
                <span className="inv-footer-item">
                  <Mail size={12} /> {shopData.email}
                </span>
              )}
              {shopData.website && (
                <span className="inv-footer-item">
                  <Globe size={12} /> {shopData.website}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}