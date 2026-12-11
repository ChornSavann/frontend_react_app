// src/components/CustomerReportInvoiceModal.jsx
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Printer, X, Phone, MapPin, Mail, Globe } from "lucide-react";
import { resolveProductImage } from "../services/api";

const css = `
.cr-inv-portal {
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #1e293b;
}

.cr-inv-ovl {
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

.cr-inv-wrap {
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

.cr-inv-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px;
  background: #1e293b;
  color: #f8fafc;
  gap: 10px;
}

.cr-inv-topbar-title { font-size: 13px; font-weight: 700; }
.cr-inv-topbar-btns { display: flex; align-items: center; gap: 8px; }

.cr-inv-btn {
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
.cr-inv-btn:hover { background: rgba(255, 255, 255, 0.22); }
.cr-inv-btn.print { background: #f59e0b; color: #0f172a; }
.cr-inv-btn.print:hover { background: #fbbf24; }

.cr-inv-scroll { flex: 1; overflow-y: auto; padding: 18px; }

.cr-inv-paper {
  background: #ffffff;
  color: #1e293b;
  max-width: 680px;
  margin: 0 auto;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.12);
  display: flex;
  flex-direction: column;
  min-height: 820px;
}

.cr-inv-body { padding: 32px 0 20px; flex: 1; display: flex; flex-direction: column; }

.cr-inv-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding-left: 36px;
  margin-bottom: 22px;
}

.cr-inv-brand { display: flex; align-items: center; gap: 12px; flex-shrink: 0; max-width: 390px; }

.cr-inv-logo {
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

.cr-inv-logo.fallback { border: 2.5px solid #1e293b; transform: rotate(-45deg); }
.cr-inv-logo.fallback span { transform: rotate(45deg); }
.cr-inv-logo img { width: 100%; height: 100%; object-fit: contain; display: block; }

.cr-inv-bname { margin: 0; font-size: 20px; font-weight: 800; color: #0f172a; line-height: 1.15; }
.cr-inv-btag { margin: 2px 0 0; font-size: 9.5px; font-weight: 700; letter-spacing: 0.9px; text-transform: uppercase; color: #64748b; }

.cr-inv-accent { flex: 1; min-width: 50px; height: 18px; background: #f5b935; }
.cr-inv-inner { padding: 0 36px; flex: 1; display: flex; flex-direction: column; }

.cr-inv-meta { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; margin-bottom: 20px; font-size: 12px; }
.cr-inv-tolabel { font-weight: 800; color: #0f172a; font-size: 12.5px; margin-bottom: 4px; }
.cr-inv-toline { color: #334155; line-height: 1.5; }
.cr-inv-docbox { text-align: right; }
.cr-inv-docword { margin: 0 0 8px; font-size: 22px; font-weight: 800; letter-spacing: 0.5px; color: #1e293b; }

.cr-inv-doctable { margin-left: auto; border-collapse: collapse; font-size: 11.5px; }
.cr-inv-doctable td { padding: 2px 0 2px 16px; }
.cr-inv-doctable td:first-child { padding-left: 0; font-weight: 700; color: #334155; text-align: left; }
.cr-inv-doctable td:last-child { font-weight: 600; color: #0f172a; text-align: right; font-variant-numeric: tabular-nums; }

.cr-inv-grid { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.cr-inv-grid thead { display: table-header-group; }
.cr-inv-grid thead th { background: #334155; color: #ffffff; font-weight: 700; padding: 7px 10px; border: 1px solid #334155; text-align: left; }
.cr-inv-grid thead th.c, .cr-inv-grid tbody td.c { text-align: center; }
.cr-inv-grid thead th.r, .cr-inv-grid tbody td.r { text-align: right; }
.cr-inv-grid tbody tr { break-inside: avoid; page-break-inside: avoid; }
.cr-inv-grid tbody td { padding: 6px 10px; border: 1px solid #94a3b8; color: #1e293b; font-variant-numeric: tabular-nums; }
.cr-inv-grid tbody tr.ord-group-row td {
  background: #f1f5f9;
  font-weight: 800;
  color: #0f172a;
  font-size: 11px;
}
.cr-inv-grid tbody td.empty-cell { height: 22px; color: transparent; }

.cr-inv-bottom {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
  margin-top: 14px;
  align-items: start;
  break-inside: avoid;
  page-break-inside: avoid;
}

.cr-inv-subhead { font-size: 12px; font-weight: 800; color: #0f172a; margin: 0 0 4px; }
.cr-inv-subtext { font-size: 11px; color: #475569; line-height: 1.5; margin: 0 0 10px; }

.cr-inv-sum { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.cr-inv-sum td { padding: 6px 10px; border: 1px solid #94a3b8; font-variant-numeric: tabular-nums; }
.cr-inv-sum td:first-child { font-weight: 700; color: #1e293b; background: #f8fafc; }
.cr-inv-sum td:last-child { text-align: right; font-weight: 700; color: #0f2926; width: 115px; }
.cr-inv-sum tr.grand td { background: #f5b935; color: #0f172a; font-weight: 800; font-size: 12.5px; border-color: #94a3b8; }

.cr-inv-sign { margin-top: 28px; text-align: center; }
.cr-inv-signline { width: 150px; margin: 0 auto 5px; border-top: 1px solid #475569; }
.cr-inv-signlabel { font-size: 11px; font-weight: 700; color: #334155; }

.cr-inv-footer {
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

.cr-inv-fitem { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }

@media print {
  @page { size: A4 portrait; margin: 7mm; }
  html, body {
    height: auto !important;
    min-height: 0 !important;
    overflow: visible !important;
    background: #ffffff !important;
  }
  body > *:not(.cr-inv-portal) { display: none !important; }
  .cr-inv-portal,
  .cr-inv-portal * {
    overflow: visible !important;
    max-height: none !important;
  }
  .cr-inv-topbar { display: none !important; }
  .cr-inv-ovl {
    position: static !important;
    display: block !important;
    padding: 0 !important;
    margin: 0 !important;
    background: #ffffff !important;
    backdrop-filter: none !important;
  }
  .cr-inv-wrap {
    position: static !important;
    width: 100% !important;
    max-width: 100% !important;
    background: #ffffff !important;
    box-shadow: none !important;
    border-radius: 0 !important;
  }
  .cr-inv-scroll { padding: 0 !important; }
  .cr-inv-paper {
    display: block !important;
    width: 100% !important;
    max-width: 100% !important;
    min-height: auto !important;
    height: auto !important;
    margin: 0 !important;
    box-shadow: none !important;
  }
  .cr-inv-body {
    display: block !important;
    padding: 6px 0 8px !important;
  }
  .cr-inv-head {
    padding-left: 8px !important;
    margin-bottom: 10px !important;
  }
  .cr-inv-inner {
    display: block !important;
    padding: 0 8px !important;
  }
  .cr-inv-meta { margin-bottom: 12px !important; }
  .cr-inv-grid thead th, .cr-inv-grid tbody td { padding: 3.5px 8px !important; font-size: 10.5px !important; }
  .cr-inv-bottom { margin-top: 10px !important; gap: 16px !important; }
  .cr-inv-sign { margin-top: 16px !important; }
  .cr-inv-footer {
    clear: both !important;
    position: relative !important;
    z-index: 10 !important;
    padding: 7px 12px !important;
    margin-top: 14px !important;
  }
  .cr-inv-paper, .cr-inv-paper * {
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

export default function CustomerReportInvoiceModal({
  customer,
  onClose,
  autoPrint = false,
  onAfterPrint,
  shop = DEFAULT_SHOP,
}) {
  const [logoFailed, setLogoFailed] = useState(false);

  const orders = Array.isArray(customer?.orders) ? customer.orders : [];
  const firstStore = orders.find((o) => o?.store && typeof o.store === "object")?.store || {};
  const st = customer?.store && typeof customer.store === "object" ? customer.store : firstStore;
  const logoSrc = resolveProductImage(st) || st.image_url || st.logo_url || shop.image_url || "";

  useEffect(() => {
    setLogoFailed(false);
  }, [logoSrc, customer?.id]);

  useEffect(() => {
    if (!customer) return undefined;
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [customer, onClose]);

  useEffect(() => {
    if (!customer || !autoPrint) return undefined;
    const timer = setTimeout(() => {
      window.print();
      onAfterPrint?.();
    }, 350);
    return () => clearTimeout(timer);
  }, [customer, autoPrint, onAfterPrint]);

  if (!customer) return null;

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

  // បម្លែង Orders + Details ទាំងអស់ទៅជាជួរក្នុងតារាង Grid
  const tableRows = [];
  let itemIndex = 0;
  orders.forEach((ord, oIdx) => {
    const orderNo = ord.order_number || `#${ord.id}`;
    const orderDate = fmtShortDate(ord.created_at);
    const orderTotal = Number(ord.total ?? ord.total_amount ?? 0);
    tableRows.push({
      type: "group",
      key: `ord-${ord.id ?? oIdx}`,
      orderNo,
      orderDate,
      orderTotal,
    });

    const details = Array.isArray(ord.details)
      ? ord.details
      : Array.isArray(ord.items)
        ? ord.items
        : [];
    details.forEach((det, dIdx) => {
      itemIndex += 1;
      const qty = Number(det.quantity ?? det.qty ?? 1);
      const price = Number(det.unit_price ?? det.price ?? det.unit_cost ?? 0);
      const lineTotal = Number(det.total_price ?? qty * price);
      tableRows.push({
        type: "item",
        key: `det-${ord.id ?? oIdx}-${det.id ?? dIdx}`,
        no: itemIndex,
        name: det.product?.name || det.product_name || det.name || `Item #${itemIndex}`,
        qty,
        price,
        lineTotal,
      });
    });
  });

  const emptyRowCount = Math.max(0, 10 - tableRows.length);
  const totalOrdersCount = orders.length;
  const grandTotalSpent = Number(
    customer.total_spent ??
      orders.reduce((sum, o) => sum + Number(o.total ?? o.total_amount ?? 0), 0)
  );
  const hasLogo = Boolean(logoSrc) && !logoFailed;

  return createPortal(
    <div className="cr-inv-portal">
      <style>{css}</style>
      <div className="cr-inv-ovl" onClick={onClose}>
        <div className="cr-inv-wrap" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
          <div className="cr-inv-topbar">
            <span className="cr-inv-topbar-title">
              Customer Statement · {customer.name} (#{customer.id})
            </span>
            <div className="cr-inv-topbar-btns">
              <button type="button" className="cr-inv-btn print" onClick={() => window.print()}>
                <Printer size={14} /> Print Statement
              </button>
              <button type="button" className="cr-inv-btn" onClick={onClose} aria-label="Close">
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="cr-inv-scroll">
            <div className="cr-inv-paper">
              <div className="cr-inv-body">
                {/* Header */}
                <div className="cr-inv-head">
                  <div className="cr-inv-brand">
                    <div className={`cr-inv-logo${hasLogo ? "" : " fallback"}`}>
                      {hasLogo ? (
                        <img src={logoSrc} alt={shopData.name} onError={() => setLogoFailed(true)} />
                      ) : (
                        <span>{(shopData.name || "K").charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <div>
                      <h3 className="cr-inv-bname">{shopData.name}</h3>
                      {shopData.tagline && <p className="cr-inv-btag">{shopData.tagline}</p>}
                    </div>
                  </div>
                  <div className="cr-inv-accent" />
                </div>

                <div className="cr-inv-inner">
                  {/* Customer To & Statement Meta */}
                  <div className="cr-inv-meta">
                    <div>
                      <div className="cr-inv-tolabel">Invoice to (អតិថិជន):</div>
                      <div className="cr-inv-toline">
                        <div><strong>{customer.name || "N/A"}</strong></div>
                        <div>{customer.address || "N/A"}</div>
                        <div>{customer.phone ? `Tel: ${customer.phone}` : ""}</div>
                        {customer.email && <div>{customer.email}</div>}
                      </div>
                    </div>
                    <div className="cr-inv-docbox">
                      <h2 className="cr-inv-docword">CUSTOMER INVOICE</h2>
                      <table className="cr-inv-doctable">
                        <tbody>
                          <tr>
                            <td>Customer ID</td>
                            <td>#{customer.id}</td>
                          </tr>
                          <tr>
                            <td>Date</td>
                            <td>{fmtShortDate(new Date())}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Grid Table */}
                  <table className="cr-inv-grid">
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
                      {tableRows.map((r) =>
                        r.type === "group" ? (
                          <tr className="ord-group-row" key={r.key}>
                            <td colSpan={4}>
                              វិក្កយបត្រ៖ {r.orderNo} · ({r.orderDate})
                            </td>
                            <td className="r">${money(r.orderTotal)}</td>
                          </tr>
                        ) : (
                          <tr key={r.key}>
                            <td className="c">{r.no}</td>
                            <td>{r.name}</td>
                            <td className="c">{r.qty}</td>
                            <td className="r">{money(r.price)}</td>
                            <td className="r">{money(r.lineTotal)}</td>
                          </tr>
                        )
                      )}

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
                  <div className="cr-inv-bottom">
                    <div>
                      <h4 className="cr-inv-subhead">Payment Info:</h4>
                      <p className="cr-inv-subtext">
                        Account #: {shopData.accountNo}
                        <br />
                        A/C Name: {shopData.accountName}
                        <br />
                        Bank Details: {shopData.bankDetails}
                      </p>
                      <h4 className="cr-inv-subhead">Term &amp; Condition</h4>
                      <p className="cr-inv-subtext" style={{ marginBottom: 0 }}>
                        សូមអរគុណសម្រាប់ការគាំទ្រ។ ទំនិញដែលបានទិញរួចមិនអាចដូរជាប្រាក់វិញបានទេ។
                      </p>
                    </div>

                    <div>
                      <table className="cr-inv-sum">
                        <tbody>
                          <tr>
                            <td>Total Orders</td>
                            <td>{totalOrdersCount}</td>
                          </tr>
                          <tr>
                            <td>Total Items</td>
                            <td>{itemIndex}</td>
                          </tr>
                          <tr className="grand">
                            <td>TOTAL SPENT</td>
                            <td>${money(grandTotalSpent)}</td>
                          </tr>
                        </tbody>
                      </table>
                      <div className="cr-inv-sign">
                        <div className="cr-inv-signline" />
                        <div className="cr-inv-signlabel">Authorised Sign</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Yellow Strip */}
              <div className="cr-inv-footer">
                {shopData.phone && <span className="cr-inv-fitem"><Phone size={12} /> {shopData.phone}</span>}
                {shopData.address && <span className="cr-inv-fitem"><MapPin size={12} /> {shopData.address}</span>}
                {shopData.email && <span className="cr-inv-fitem"><Mail size={12} /> {shopData.email}</span>}
                {shopData.website && <span className="cr-inv-fitem"><Globe size={12} /> {shopData.website}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}