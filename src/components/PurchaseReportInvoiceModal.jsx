// src/components/PurchaseReportInvoiceModal.jsx
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Printer, X, Phone, MapPin, Mail, Globe } from "lucide-react";
import { resolveProductImage } from "../services/api";

const css = `
.pr-inv-portal {
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #1e293b;
}

.pr-inv-ovl {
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

.pr-inv-wrap {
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

.pr-inv-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px;
  background: #1e293b;
  color: #f8fafc;
  gap: 10px;
}

.pr-inv-topbar-title { font-size: 13px; font-weight: 700; }
.pr-inv-topbar-btns { display: flex; align-items: center; gap: 8px; }

.pr-inv-btn {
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
.pr-inv-btn:hover { background: rgba(255, 255, 255, 0.22); }
.pr-inv-btn.print { background: #f59e0b; color: #0f172a; }
.pr-inv-btn.print:hover { background: #fbbf24; }

.pr-inv-scroll { flex: 1; overflow-y: auto; padding: 18px; }

.pr-inv-paper {
  background: #ffffff;
  color: #1e293b;
  max-width: 680px;
  margin: 0 auto;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.12);
  display: flex;
  flex-direction: column;
  min-height: 820px;
}

.pr-inv-body { padding: 32px 0 20px; flex: 1; display: flex; flex-direction: column; }

.pr-inv-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding-left: 36px;
  margin-bottom: 22px;
}

.pr-inv-brand { display: flex; align-items: center; gap: 12px; flex-shrink: 0; max-width: 390px; }

.pr-inv-logo {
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

.pr-inv-logo.fallback { border: 2.5px solid #1e293b; transform: rotate(-45deg); }
.pr-inv-logo.fallback span { transform: rotate(45deg); }
.pr-inv-logo img { width: 100%; height: 100%; object-fit: contain; display: block; }

.pr-inv-bname { margin: 0; font-size: 20px; font-weight: 800; color: #0f172a; line-height: 1.15; }
.pr-inv-btag { margin: 2px 0 0; font-size: 9.5px; font-weight: 700; letter-spacing: 0.9px; text-transform: uppercase; color: #64748b; }

.pr-inv-accent { flex: 1; min-width: 50px; height: 18px; background: #f5b935; }
.pr-inv-inner { padding: 0 36px; flex: 1; display: flex; flex-direction: column; }

.pr-inv-meta { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; margin-bottom: 20px; font-size: 12px; }
.pr-inv-tolabel { font-weight: 800; color: #0f172a; font-size: 12.5px; margin-bottom: 4px; }
.pr-inv-toline { color: #334155; line-height: 1.5; }
.pr-inv-docbox { text-align: right; }
.pr-inv-docword { margin: 0 0 8px; font-size: 22px; font-weight: 800; letter-spacing: 0.5px; color: #1e293b; }

.pr-inv-doctable { margin-left: auto; border-collapse: collapse; font-size: 11.5px; }
.pr-inv-doctable td { padding: 2px 0 2px 16px; }
.pr-inv-doctable td:first-child { padding-left: 0; font-weight: 700; color: #334155; text-align: left; }
.pr-inv-doctable td:last-child { font-weight: 600; color: #0f172a; text-align: right; font-variant-numeric: tabular-nums; }

.pr-inv-grid { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.pr-inv-grid thead { display: table-header-group; }
.pr-inv-grid thead th { background: #334155; color: #ffffff; font-weight: 700; padding: 7px 10px; border: 1px solid #334155; text-align: left; }
.pr-inv-grid thead th.c, .pr-inv-grid tbody td.c { text-align: center; }
.pr-inv-grid thead th.r, .pr-inv-grid tbody td.r { text-align: right; }
.pr-inv-grid tbody tr { break-inside: avoid; page-break-inside: avoid; }
.pr-inv-grid tbody td { padding: 6px 10px; border: 1px solid #94a3b8; color: #1e293b; font-variant-numeric: tabular-nums; }
.pr-inv-grid tbody td.empty-cell { height: 22px; color: transparent; }

.pr-inv-bottom {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
  margin-top: 14px;
  align-items: start;
  break-inside: avoid;
  page-break-inside: avoid;
}

.pr-inv-subhead { font-size: 12px; font-weight: 800; color: #0f172a; margin: 0 0 4px; }
.pr-inv-subtext { font-size: 11px; color: #475569; line-height: 1.5; margin: 0 0 10px; }

.pr-inv-sum { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.pr-inv-sum td { padding: 6px 10px; border: 1px solid #94a3b8; font-variant-numeric: tabular-nums; }
.pr-inv-sum td:first-child { font-weight: 700; color: #1e293b; background: #f8fafc; }
.pr-inv-sum td:last-child { text-align: right; font-weight: 700; color: #0f2926; width: 105px; }
.pr-inv-sum tr.disc-row td:last-child { color: #dc2626; }
.pr-inv-sum tr.disc-row.zero td:last-child { color: #64748b; }
.pr-inv-sum tr.grand td { background: #f5b935; color: #0f172a; font-weight: 800; font-size: 12.5px; border-color: #94a3b8; }

.pr-inv-sign { margin-top: 28px; text-align: center; }
.pr-inv-signline { width: 150px; margin: 0 auto 5px; border-top: 1px solid #475569; }
.pr-inv-signlabel { font-size: 11px; font-weight: 700; color: #334155; }

.pr-inv-footer {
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

.pr-inv-fitem { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }

@media print {
  @page { size: A4 portrait; margin: 7mm; }
  html, body {
    height: auto !important;
    min-height: 0 !important;
    overflow: visible !important;
    background: #ffffff !important;
  }
  body > *:not(.pr-inv-portal) { display: none !important; }
  .pr-inv-portal,
  .pr-inv-portal * {
    overflow: visible !important;
    max-height: none !important;
  }
  .pr-inv-topbar { display: none !important; }
  .pr-inv-ovl {
    position: static !important;
    display: block !important;
    padding: 0 !important;
    margin: 0 !important;
    background: #ffffff !important;
    backdrop-filter: none !important;
  }
  .pr-inv-wrap {
    position: static !important;
    width: 100% !important;
    max-width: 100% !important;
    background: #ffffff !important;
    box-shadow: none !important;
    border-radius: 0 !important;
  }
  .pr-inv-scroll { padding: 0 !important; }
  .pr-inv-paper {
    display: block !important;
    width: 100% !important;
    max-width: 100% !important;
    min-height: auto !important;
    height: auto !important;
    margin: 0 !important;
    box-shadow: none !important;
  }
  .pr-inv-body {
    display: block !important;
    padding: 6px 0 8px !important;
  }
  .pr-inv-head {
    padding-left: 8px !important;
    margin-bottom: 10px !important;
  }
  .pr-inv-inner {
    display: block !important;
    padding: 0 8px !important;
  }
  .pr-inv-meta { margin-bottom: 12px !important; }
  .pr-inv-grid thead th, .pr-inv-grid tbody td { padding: 3.5px 8px !important; font-size: 10.5px !important; }
  .pr-inv-bottom { margin-top: 10px !important; gap: 16px !important; }
  .pr-inv-sign { margin-top: 16px !important; }
  .pr-inv-footer {
    clear: both !important;
    position: relative !important;
    z-index: 10 !important;
    padding: 7px 12px !important;
    margin-top: 14px !important;
  }
  .pr-inv-paper, .pr-inv-paper * {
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

export default function PurchaseReportInvoiceModal({
  purchase,
  onClose,
  autoPrint = false,
  onAfterPrint,
  shop = DEFAULT_SHOP,
}) {
  const [logoFailed, setLogoFailed] = useState(false);
  const st = purchase?.store && typeof purchase.store === "object" ? purchase.store : {};
  const logoSrc = resolveProductImage(st) || st.image_url || st.logo_url || shop.image_url || "";

  useEffect(() => {
    setLogoFailed(false);
  }, [logoSrc, purchase?.id]);

  useEffect(() => {
    if (!purchase) return undefined;
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [purchase, onClose]);

  useEffect(() => {
    if (!purchase || !autoPrint) return undefined;
    const timer = setTimeout(() => {
      window.print();
      onAfterPrint?.();
    }, 350);
    return () => clearTimeout(timer);
  }, [purchase, autoPrint, onAfterPrint]);

  if (!purchase) return null;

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

  const sup = purchase.supplier || {};
  const items = Array.isArray(purchase.items)
    ? purchase.items
    : Array.isArray(purchase.details)
      ? purchase.details
      : [];
  const emptyRowCount = Math.max(0, 10 - items.length);

  const subtotal = Number(
    purchase.subtotal ??
      items.reduce(
        (sum, it) =>
          sum +
          Number(
            it.total_price ??
              Number(it.quantity || 0) * Number(it.unit_cost ?? it.unit_price ?? 0)
          ),
        0
      )
  );
  const discount = Math.max(0, Number(purchase.discount ?? purchase.discount_amount ?? 0));
  const tax = Math.max(0, Number(purchase.tax ?? purchase.tax_amount ?? 0));
  const grandTotal = Number(
    purchase.total ?? purchase.total_amount ?? Math.max(subtotal - discount, 0) + tax
  );
  const hasLogo = Boolean(logoSrc) && !logoFailed;

  return createPortal(
    <div className="pr-inv-portal">
      <style>{css}</style>
      <div className="pr-inv-ovl" onClick={onClose}>
        <div className="pr-inv-wrap" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
          <div className="pr-inv-topbar">
            <span className="pr-inv-topbar-title">
              Purchase Invoice · {purchase.purchase_number || `#${purchase.id}`}
            </span>
            <div className="pr-inv-topbar-btns">
              <button type="button" className="pr-inv-btn print" onClick={() => window.print()}>
                <Printer size={14} /> Print Invoice
              </button>
              <button type="button" className="pr-inv-btn" onClick={onClose} aria-label="Close">
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="pr-inv-scroll">
            <div className="pr-inv-paper">
              <div className="pr-inv-body">
                <div className="pr-inv-head">
                  <div className="pr-inv-brand">
                    <div className={`pr-inv-logo${hasLogo ? "" : " fallback"}`}>
                      {hasLogo ? (
                        <img src={logoSrc} alt={shopData.name} onError={() => setLogoFailed(true)} />
                      ) : (
                        <span>{(shopData.name || "K").charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <div>
                      <h3 className="pr-inv-bname">{shopData.name}</h3>
                      {shopData.tagline && <p className="pr-inv-btag">{shopData.tagline}</p>}
                    </div>
                  </div>
                  <div className="pr-inv-accent" />
                </div>

                <div className="pr-inv-inner">
                  <div className="pr-inv-meta">
                    <div>
                      <div className="pr-inv-tolabel">Supplier (អ្នកផ្គត់ផ្គង់):</div>
                      <div className="pr-inv-toline">
                        <div><strong>{sup.name || "N/A"}</strong></div>
                        {sup.company && <div>{sup.company}</div>}
                        <div>{sup.address || "N/A"}</div>
                        <div>{sup.phone ? `Tel: ${sup.phone}` : ""}</div>
                      </div>
                    </div>
                    <div className="pr-inv-docbox">
                      <h2 className="pr-inv-docword">PURCHASE INVOICE</h2>
                      <table className="pr-inv-doctable">
                        <tbody>
                          <tr>
                            <td>Invoice #</td>
                            <td>{purchase.purchase_number || `#${purchase.id}`}</td>
                          </tr>
                          <tr>
                            <td>Date</td>
                            <td>{fmtShortDate(purchase.created_at)}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <table className="pr-inv-grid">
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
                        const price = Number(it.unit_cost ?? it.unit_price ?? it.price ?? 0);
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

                  <div className="pr-inv-bottom">
                    <div>
                      <h4 className="pr-inv-subhead">Payment Info:</h4>
                      <p className="pr-inv-subtext">
                        Payment Method: <strong>{(purchase.payment_method || "cash").toUpperCase()}</strong>
                        <br />
                        Account #: {shopData.accountNo}
                        <br />
                        Bank Details: {shopData.bankDetails}
                      </p>
                      <h4 className="pr-inv-subhead">Notes / Term &amp; Condition</h4>
                      <p className="pr-inv-subtext" style={{ marginBottom: 0 }}>
                        {purchase.notes || "វិក្កយបត្រទិញចូលស្តុកសម្រាប់ផ្ទៀងផ្ទាត់ទំនិញ និងគណនេយ្យ។"}
                      </p>
                    </div>

                    <div>
                      <table className="pr-inv-sum">
                        <tbody>
                          <tr><td>Sub Total</td><td>${money(subtotal)}</td></tr>
                          <tr className={`disc-row${discount > 0 ? "" : " zero"}`}>
                            <td>Discount</td>
                            <td>-${money(discount)}</td>
                          </tr>
                          <tr><td>Tax</td><td>${money(tax)}</td></tr>
                          <tr className="grand"><td>TOTAL</td><td>${money(grandTotal)}</td></tr>
                        </tbody>
                      </table>
                      <div className="pr-inv-sign">
                        <div className="pr-inv-signline" />
                        <div className="pr-inv-signlabel">Authorised Sign</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pr-inv-footer">
                {shopData.phone && <span className="pr-inv-fitem"><Phone size={12} /> {shopData.phone}</span>}
                {shopData.address && <span className="pr-inv-fitem"><MapPin size={12} /> {shopData.address}</span>}
                {shopData.email && <span className="pr-inv-fitem"><Mail size={12} /> {shopData.email}</span>}
                {shopData.website && <span className="pr-inv-fitem"><Globe size={12} /> {shopData.website}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}