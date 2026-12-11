// src/components/DailyReportInvoiceModal.jsx
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Printer, X, Phone, MapPin, Mail, Globe } from "lucide-react";
import { resolveProductImage } from "../services/api";

const css = `
.dr-inv-portal {
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #1e293b;
}

.dr-inv-ovl {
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

.dr-inv-wrap {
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

.dr-inv-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px;
  background: #1e293b;
  color: #f8fafc;
  gap: 10px;
}

.dr-inv-topbar-title { font-size: 13px; font-weight: 700; }
.dr-inv-topbar-btns { display: flex; align-items: center; gap: 8px; }

.dr-inv-btn {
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
.dr-inv-btn:hover { background: rgba(255, 255, 255, 0.22); }
.dr-inv-btn.print { background: #f59e0b; color: #0f172a; }
.dr-inv-btn.print:hover { background: #fbbf24; }

.dr-inv-scroll { flex: 1; overflow-y: auto; padding: 18px; }

.dr-inv-paper {
  background: #ffffff;
  color: #1e293b;
  max-width: 680px;
  margin: 0 auto;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.12);
  display: flex;
  flex-direction: column;
  min-height: 820px;
}

.dr-inv-body { padding: 32px 0 20px; flex: 1; display: flex; flex-direction: column; }

.dr-inv-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding-left: 36px;
  margin-bottom: 22px;
}

.dr-inv-brand { display: flex; align-items: center; gap: 12px; flex-shrink: 0; max-width: 390px; }

.dr-inv-logo {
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

.dr-inv-logo.fallback { border: 2.5px solid #1e293b; transform: rotate(-45deg); }
.dr-inv-logo.fallback span { transform: rotate(45deg); }
.dr-inv-logo img { width: 100%; height: 100%; object-fit: contain; display: block; }

.dr-inv-bname { margin: 0; font-size: 20px; font-weight: 800; color: #0f172a; line-height: 1.15; }
.dr-inv-btag { margin: 2px 0 0; font-size: 9.5px; font-weight: 700; letter-spacing: 0.9px; text-transform: uppercase; color: #64748b; }

.dr-inv-accent { flex: 1; min-width: 50px; height: 18px; background: #f5b935; }
.dr-inv-inner { padding: 0 36px; flex: 1; display: flex; flex-direction: column; }

.dr-inv-meta { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; margin-bottom: 20px; font-size: 12px; }
.dr-inv-tolabel { font-weight: 800; color: #0f172a; font-size: 12.5px; margin-bottom: 4px; }
.dr-inv-toline { color: #334155; line-height: 1.5; }
.dr-inv-docbox { text-align: right; }
.dr-inv-docword { margin: 0 0 8px; font-size: 22px; font-weight: 800; letter-spacing: 0.5px; color: #1e293b; }

.dr-inv-doctable { margin-left: auto; border-collapse: collapse; font-size: 11.5px; }
.dr-inv-doctable td { padding: 2px 0 2px 16px; }
.dr-inv-doctable td:first-child { padding-left: 0; font-weight: 700; color: #334155; text-align: left; }
.dr-inv-doctable td:last-child { font-weight: 600; color: #0f172a; text-align: right; font-variant-numeric: tabular-nums; }

.dr-inv-grid { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.dr-inv-grid thead { display: table-header-group; }
.dr-inv-grid thead th { background: #334155; color: #ffffff; font-weight: 700; padding: 7px 10px; border: 1px solid #334155; text-align: left; }
.dr-inv-grid thead th.c, .dr-inv-grid tbody td.c { text-align: center; }
.dr-inv-grid thead th.r, .dr-inv-grid tbody td.r { text-align: right; }
.dr-inv-grid tbody tr { break-inside: avoid; page-break-inside: avoid; }
.dr-inv-grid tbody td { padding: 6px 10px; border: 1px solid #94a3b8; color: #1e293b; font-variant-numeric: tabular-nums; }
.dr-inv-grid tbody td.empty-cell { height: 22px; color: transparent; }

.dr-inv-bottom {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
  margin-top: 14px;
  align-items: start;
  break-inside: avoid;
  page-break-inside: avoid;
}

.dr-inv-subhead { font-size: 12px; font-weight: 800; color: #0f172a; margin: 0 0 4px; }
.dr-inv-subtext { font-size: 11px; color: #475569; line-height: 1.5; margin: 0 0 10px; }

.dr-inv-sum { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.dr-inv-sum td { padding: 6px 10px; border: 1px solid #94a3b8; font-variant-numeric: tabular-nums; }
.dr-inv-sum td:first-child { font-weight: 700; color: #1e293b; background: #f8fafc; }
.dr-inv-sum td:last-child { text-align: right; font-weight: 700; color: #0f2926; width: 105px; }
.dr-inv-sum tr.disc-row td:last-child { color: #dc2626; }
.dr-inv-sum tr.disc-row.zero td:last-child { color: #64748b; }
.dr-inv-sum tr.grand td { background: #f5b935; color: #0f172a; font-weight: 800; font-size: 12.5px; border-color: #94a3b8; }

.dr-inv-sign { margin-top: 28px; text-align: center; }
.dr-inv-signline { width: 150px; margin: 0 auto 5px; border-top: 1px solid #475569; }
.dr-inv-signlabel { font-size: 11px; font-weight: 700; color: #334155; }

.dr-inv-footer {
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

.dr-inv-fitem { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }

@media print {
  @page { size: A4 portrait; margin: 5mm; }
  html, body {
    height: auto !important;
    min-height: 0 !important;
    overflow: visible !important;
    background: #ffffff !important;
  }
  body > *:not(.dr-inv-portal) { display: none !important; }
  .dr-inv-portal,
  .dr-inv-portal * {
    overflow: visible !important;
    max-height: none !important;
  }
  .dr-inv-topbar { display: none !important; }
  .dr-inv-ovl {
    position: static !important;
    display: block !important;
    padding: 0 !important;
    margin: 0 !important;
    background: #ffffff !important;
    backdrop-filter: none !important;
  }
  .dr-inv-wrap {
    position: static !important;
    width: 100% !important;
    max-width: 100% !important;
    background: #ffffff !important;
    box-shadow: none !important;
    border-radius: 0 !important;
  }
  .dr-inv-scroll { padding: 0 !important; }
  .dr-inv-paper {
    display: block !important;
    width: 100% !important;
    max-width: 100% !important;
    min-height: auto !important;
    height: auto !important;
    margin: 0 !important;
    box-shadow: none !important;
  }
  .dr-inv-body {
    display: block !important;
    padding: 4px 0 4px !important;
  }
  .dr-inv-head {
    padding-left: 6px !important;
    margin-bottom: 8px !important;
  }
  .dr-inv-inner {
    display: block !important;
    padding: 0 6px !important;
  }
  .dr-inv-meta { margin-bottom: 8px !important; }
  .dr-inv-grid thead th, .dr-inv-grid tbody td {
    padding: 2.5px 7px !important;
    font-size: 10px !important;
    line-height: 1.25 !important;
  }
  .dr-inv-bottom { margin-top: 8px !important; gap: 14px !important; }
  .dr-inv-subtext { margin-bottom: 6px !important; line-height: 1.35 !important; }
  .dr-inv-sum td { padding: 4px 8px !important; font-size: 10.5px !important; }
  .dr-inv-sign { margin-top: 10px !important; }
  .dr-inv-footer {
    clear: both !important;
    position: relative !important;
    z-index: 10 !important;
    padding: 6px 10px !important;
    margin-top: 8px !important;
    font-size: 10px !important;
  }
  .dr-inv-paper, .dr-inv-paper * {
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

export default function DailyReportInvoiceModal({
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
      st.description || st.tagline || shop.tagline || DEFAULT_SHOP.tagline,
    phone: st.phone || shop.phone || DEFAULT_SHOP.phone,
    address: st.address || shop.address || DEFAULT_SHOP.address,
    email: st.email || shop.email || DEFAULT_SHOP.email,
    website: st.website || shop.website || "",
    accountNo:
      st.account_no || st.accountNo || shop.accountNo || DEFAULT_SHOP.accountNo,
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
  const emptyRowCount = Math.max(0, 10 - items.length);

  const subtotal = Number(
    sale.subtotal ??
      items.reduce(
        (sum, it) =>
          sum +
          Number(
            it.total_price ??
              Number(it.quantity || 0) * Number(it.unit_price || it.price || 0),
          ),
        0,
      ),
  );
  const discount = Math.max(
    0,
    Number(sale.discount_amount ?? sale.discount ?? 0),
  );
  const tax = Math.max(0, Number(sale.tax_amount ?? sale.tax ?? 0));
  const grandTotal = Number(
    sale.total_amount ?? Math.max(subtotal - discount, 0) + tax,
  );
  const hasLogo = Boolean(logoSrc) && !logoFailed;

  return createPortal(
    <div className="dr-inv-portal">
      <style>{css}</style>
      <div className="dr-inv-ovl" onClick={onClose}>
        <div
          className="dr-inv-wrap"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="dr-inv-topbar">
            <span className="dr-inv-topbar-title">
              Invoice Preview · {sale.order_number || `#${sale.id}`}
            </span>
            <div className="dr-inv-topbar-btns">
              <button
                type="button"
                className="dr-inv-btn print"
                onClick={() => window.print()}
              >
                <Printer size={14} /> Print Invoice
              </button>
              <button
                type="button"
                className="dr-inv-btn"
                onClick={onClose}
                aria-label="Close"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="dr-inv-scroll">
            <div className="dr-inv-paper">
              <div className="dr-inv-body">
                <div className="dr-inv-head">
                  <div className="dr-inv-brand">
                    <div className={`dr-inv-logo${hasLogo ? "" : " fallback"}`}>
                      {hasLogo ? (
                        <img
                          src={logoSrc}
                          alt={shopData.name}
                          onError={() => setLogoFailed(true)}
                        />
                      ) : (
                        <span>
                          {(shopData.name || "K").charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="dr-inv-bname">{shopData.name}</h3>
                      {shopData.tagline && (
                        <p className="dr-inv-btag">{shopData.tagline}</p>
                      )}
                    </div>
                  </div>
                  <div className="dr-inv-accent" />
                </div>

                <div className="dr-inv-inner">
                  <div className="dr-inv-meta">
                    <div>
                      <div className="dr-inv-tolabel">Invoice to:</div>
                      <div className="dr-inv-toline">
                        <div>
                          <strong>
                            {sale.customer?.name || "Walk-in Customer"}
                          </strong>
                        </div>
                        <div>{sale.customer?.address || shopData.address}</div>
                        <div>
                          {sale.customer?.phone
                            ? `Tel: ${sale.customer.phone}`
                            : ""}
                        </div>
                      </div>
                    </div>
                    <div className="dr-inv-docbox">
                      <h2 className="dr-inv-docword">INVOICE</h2>
                      <table className="dr-inv-doctable">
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

                  <table className="dr-inv-grid">
                    <thead>
                      <tr>
                        <th className="c" style={{ width: 46 }}>
                          No
                        </th>
                        <th>Item Description</th>
                        <th className="c" style={{ width: 64 }}>
                          Qty
                        </th>
                        <th className="r" style={{ width: 92 }}>
                          Price
                        </th>
                        <th className="r" style={{ width: 102 }}>
                          Total
                        </th>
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

                  <div className="dr-inv-bottom">
                    <div>
                      <h4 className="dr-inv-subhead">Payment Info:</h4>
                      <p className="dr-inv-subtext">
                        Account #: {shopData.accountNo}
                        <br />
                        A/C Name: {shopData.accountName}
                        <br />
                        Bank Details: {shopData.bankDetails}
                      </p>
                      <h4 className="dr-inv-subhead">Term &amp; Condition</h4>
                      <p className="dr-inv-subtext" style={{ marginBottom: 0 }}>
                        សូមអរគុណសម្រាប់ការគាំទ្រ។
                        ទំនិញដែលបានទិញរួចមិនអាចដូរជាប្រាក់វិញបានទេ។
                      </p>
                    </div>

                    <div>
                      <table className="dr-inv-sum">
                        <tbody>
                          <tr>
                            <td>Sub Total</td>
                            <td>${money(subtotal)}</td>
                          </tr>
                          <tr
                            className={`disc-row${discount > 0 ? "" : " zero"}`}
                          >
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
                      <div className="dr-inv-sign">
                        <div className="dr-inv-signline" />
                        <div className="dr-inv-signlabel">Authorised Sign</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="dr-inv-footer">
                {shopData.phone && (
                  <span className="dr-inv-fitem">
                    <Phone size={12} /> {shopData.phone}
                  </span>
                )}
                {shopData.address && (
                  <span className="dr-inv-fitem">
                    <MapPin size={12} /> {shopData.address}
                  </span>
                )}
                {shopData.email && (
                  <span className="dr-inv-fitem">
                    <Mail size={12} /> {shopData.email}
                  </span>
                )}
                {shopData.website && (
                  <span className="dr-inv-fitem">
                    <Globe size={12} /> {shopData.website}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
