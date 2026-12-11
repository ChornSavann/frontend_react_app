// src/components/ShiftCloseReceiptModal.jsx
import React, { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Printer, X } from "lucide-react";

const css = `
.scr-portal {
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: #1e293b;
}
.scr-portal *, .scr-portal *::before, .scr-portal *::after {
  box-sizing: border-box;
}
.scr-ovl {
  position: fixed;
  inset: 0;
  z-index: 2300;
  background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 18px;
  overflow-y: auto;
}
.scr-wrap {
  width: 100%;
  max-width: 420px;
  max-height: 92vh;
  display: flex;
  flex-direction: column;
  background: #e2e8f0;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 28px 70px rgba(0, 0, 0, 0.45);
}
.scr-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 14px;
  background: #0f172a;
  color: #f8fafc;
  flex-shrink: 0;
}
.scr-top-title {
  font-size: 12.5px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.scr-btns {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
}
.scr-btn {
  all: unset;
  cursor: pointer;
  height: 30px;
  padding: 0 11px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
  transition: background 0.15s;
}
.scr-btn:hover { background: rgba(255, 255, 255, 0.24); }
.scr-btn.print { background: #1f8a7d; color: #fff; }
.scr-btn.print:hover { background: #176f65; }

.scr-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 18px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.scr-paper {
  width: 100%;
  max-width: 336px;
  flex-shrink: 0;
  height: auto;
  background: #ffffff;
  color: #111827;
  padding: 20px 18px 20px;
  border-radius: 4px;
  border-top: 4px solid #111827;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16);
}

.scr-brand {
  text-align: center;
  margin-bottom: 12px;
}
.scr-brand-name {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  letter-spacing: 0.2px;
  color: #111827;
}
.scr-brand-sub {
  margin: 2px 0 0;
  font-size: 11px;
  color: #4b5563;
}

.scr-meta {
  border-top: 1px dotted #9ca3af;
  border-bottom: 1px dotted #9ca3af;
  padding: 8px 0;
  margin-bottom: 8px;
  font-size: 11.5px;
  display: grid;
  gap: 4px;
}
.scr-meta-line {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
}
.scr-meta-line span {
  color: #4b5563;
  white-space: nowrap;
}
.scr-meta-line b {
  color: #111827;
  font-weight: 700;
  text-align: right;
  word-break: break-word;
}

.scr-section {
  padding: 6px 0;
  border-bottom: 1px dotted #9ca3af;
}
.scr-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  padding: 3.5px 0;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.scr-row span { color: #374151; }
.scr-row b { color: #111827; font-weight: 700; white-space: nowrap; }

.scr-summary {
  padding: 8px 0 6px;
  border-bottom: 1px dotted #9ca3af;
}
.scr-row.grand {
  margin-top: 5px;
  padding-top: 7px;
  border-top: 1px solid #111827;
  font-size: 14.5px;
}
.scr-row.grand span {
  font-weight: 800;
  color: #111827;
  letter-spacing: 0.3px;
}
.scr-row.grand b {
  font-size: 16px;
  font-weight: 800;
  color: #111827;
}

.scr-note {
  margin-top: 10px;
  font-size: 11.5px;
  color: #374151;
  line-height: 1.5;
  word-break: break-word;
}

/* Barcode Label Block */
.scr-label-box {
  margin-top: 14px;
  padding-top: 10px;
  text-align: center;
}
.scr-barcode {
  display: flex;
  align-items: stretch;
  justify-content: center;
  gap: 1.5px;
  height: 42px;
  margin: 0 auto 6px;
  max-width: 240px;
}
.scr-bar {
  background: #111827;
  flex-shrink: 0;
}
.scr-code-digits {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11.5px;
  letter-spacing: 2px;
  color: #111827;
  font-weight: 600;
}
.scr-shift-tag {
  margin-top: 4px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.6px;
  color: #374151;
}
.scr-thanks {
  margin-top: 8px;
  font-size: 11px;
  color: #4b5563;
}

@media print {
  @page { size: 80mm auto; margin: 4mm; }
  html, body {
    background: #ffffff !important;
    height: auto !important;
    overflow: visible !important;
  }
  body > *:not(.scr-portal) { display: none !important; }
  .scr-ovl {
    position: static !important;
    display: block !important;
    padding: 0 !important;
    background: #ffffff !important;
    backdrop-filter: none !important;
  }
  .scr-wrap {
    max-width: 100% !important;
    max-height: none !important;
    background: #ffffff !important;
    box-shadow: none !important;
    border-radius: 0 !important;
  }
  .scr-top { display: none !important; }
  .scr-scroll { padding: 0 !important; overflow: visible !important; display: block !important; }
  .scr-paper {
    width: 100% !important;
    max-width: 100% !important;
    padding: 4px !important;
    box-shadow: none !important;
    border-top: 2px solid #111827 !important;
  }
  .scr-paper, .scr-paper * {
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

const fmtDt = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  return Number.isNaN(dt.getTime())
    ? String(d)
    : dt.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
};

function buildBarcodeBars(codeText) {
  const clean = String(codeText || "000000000000");
  const bars = [];
  for (let i = 0; i < clean.length; i++) {
    const code = clean.charCodeAt(i);
    const w1 = (code % 3) + 1;
    const g1 = ((code >> 1) % 2) + 1;
    const w2 = ((code >> 2) % 2) + 1;
    const g2 = ((code >> 3) % 2) + 1;
    bars.push({ w: w1, g: g1 });
    bars.push({ w: w2, g: g2 });
  }
  return bars;
}

export default function ShiftCloseReceiptModal({
  shift,
  onClose,
  autoPrint = false,
  onAfterPrint,
  shopName = "POS SHIFT RECEIPT",
  shopSub = "Shift Reconciliation & Cash Drawer Label",
}) {
  useEffect(() => {
    if (!shift) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shift, onClose]);

  useEffect(() => {
    if (!shift || !autoPrint) return undefined;
    const timer = setTimeout(() => {
      window.print();
      onAfterPrint?.();
    }, 300);
    return () => clearTimeout(timer);
  }, [shift, autoPrint, onAfterPrint]);

  const shiftCode = shift?.shift_number || String(shift?.id ?? "0001");
  const numericCode = useMemo(() => {
    const digitsOnly = String(shiftCode).replace(/\D/g, "");
    return (digitsOnly || String((shift?.id || 1) * 100000000 + 123))
      .padEnd(12, "0")
      .slice(0, 13);
  }, [shiftCode, shift?.id]);

  const bars = useMemo(() => buildBarcodeBars(numericCode), [numericCode]);

  if (!shift) return null;

  const opening = Number(shift.opening_cash || 0);
  const cashSales = Number(shift.cash_sales ?? shift.total_sales ?? 0);
  const khqrSales = Number(shift.khqr_sales || 0);
  const cardSales = Number(shift.card_sales || 0);
  const totalSales = Number(shift.total_sales || 0);
  const expected = Number(shift.expected_cash ?? opening + cashSales);
  const closing = shift.closing_cash != null ? Number(shift.closing_cash) : null;
  const diff =
    shift.difference != null
      ? Number(shift.difference)
      : closing != null
        ? closing - expected
        : null;

  return createPortal(
    <div className="scr-portal">
      <style>{css}</style>
      <div className="scr-ovl" onClick={onClose}>
        <div
          className="scr-wrap"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="scr-top">
            <span className="scr-top-title">
              Receipt &amp; Label · {shiftCode}
            </span>
            <div className="scr-btns">
              <button
                type="button"
                className="scr-btn print"
                onClick={() => window.print()}
              >
                <Printer size={13} /> Print Label
              </button>
              <button
                type="button"
                className="scr-btn"
                onClick={onClose}
                aria-label="Close"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          <div className="scr-scroll">
            <article className="scr-paper">
              <div className="scr-brand">
                <h3 className="scr-brand-name">{shopName}</h3>
                <p className="scr-brand-sub">{shopSub}</p>
              </div>

              <div className="scr-meta">
                <div className="scr-meta-line">
                  <span>CASHIER</span>
                  <b>{shift.user?.name || shift.cashier_name || "Staff"}</b>
                </div>
                <div className="scr-meta-line">
                  <span>SHIFT #</span>
                  <b>{shiftCode}</b>
                </div>
                <div className="scr-meta-line">
                  <span>ORDERS</span>
                  <b>{shift.orders_count ?? 0}</b>
                </div>
                <div className="scr-meta-line">
                  <span>OPENED</span>
                  <b>{fmtDt(shift.opened_at)}</b>
                </div>
                <div className="scr-meta-line">
                  <span>CLOSED</span>
                  <b>{fmtDt(shift.closed_at)}</b>
                </div>
              </div>

              <div className="scr-section">
                <div className="scr-row">
                  <span>Opening Cash</span>
                  <b>${money(opening)}</b>
                </div>
                <div className="scr-row">
                  <span>Cash Sales</span>
                  <b>${money(cashSales)}</b>
                </div>
                <div className="scr-row">
                  <span>KHQR / Bakong</span>
                  <b>${money(khqrSales)}</b>
                </div>
                <div className="scr-row">
                  <span>Card / Transfer</span>
                  <b>${money(cardSales)}</b>
                </div>
                <div className="scr-row">
                  <span>Total Sales</span>
                  <b>${money(totalSales)}</b>
                </div>
              </div>

              <div className="scr-summary">
                <div className="scr-row">
                  <span>EXPECTED CASH</span>
                  <b>${money(expected)}</b>
                </div>
                {closing != null && (
                  <div className="scr-row">
                    <span>ACTUAL CASH</span>
                    <b>${money(closing)}</b>
                  </div>
                )}
                {diff != null && (
                  <div className="scr-row">
                    <span>OVER / SHORT</span>
                    <b style={{ color: diff < 0 ? "#dc2626" : "#15803d" }}>
                      {diff > 0 ? "+" : ""}${money(diff)}
                    </b>
                  </div>
                )}
                <div className="scr-row grand">
                  <span>TOTAL</span>
                  <b>${money(closing != null ? closing : expected)}</b>
                </div>
              </div>

              {shift.note && (
                <div className="scr-note">
                  <strong>Note:</strong> {shift.note}
                </div>
              )}

              <div className="scr-label-box">
                <div className="scr-barcode" aria-hidden="true">
                  {bars.map((b, idx) => (
                    <span
                      key={idx}
                      className="scr-bar"
                      style={{ width: `${b.w}px`, marginRight: `${b.g}px` }}
                    />
                  ))}
                </div>
                <div className="scr-code-digits">{numericCode}</div>
                <div className="scr-shift-tag">SHIFT #{shiftCode}</div>
                <div className="scr-thanks">Thank you for your shift record</div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}