// src/components/PosInvoiceModal.jsx
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Printer,
  X,
  FileText,
  Receipt,
  Truck,
  Utensils,
  ShoppingBag,
  Package,
  Phone,
  MapPin,
  CheckCircle2,
  Clock,
  Mail,
} from "lucide-react";
import { listStores } from "../services/storeService";

const EXCHANGE_RATE = 4100;

const DEFAULT_SHOP = {
  name: "RESTAURANT & POS SYSTEM",
  khName: "ហាងលក់ទំនិញ និងភោជនីយដ្ឋាន",
  description: "",
  code: "",
  email: "",
  website: "",
  tagline: "សូមស្វាគមន៍ · Thank You for Your Purchase",
  address: "Phnom Penh, Cambodia",
  phone: "012 345 678 / 098 765 432",
  logo: "",
};

const MODE_KEY = "pos_invoice_mode";

function resolveStoreImageUrl(rawLogo) {
  if (!rawLogo || typeof rawLogo !== "string") return "";
  if (rawLogo.startsWith("data:image/") || /^https?:\/\//i.test(rawLogo)) {
    return rawLogo;
  }
  const apiBase = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    ""
  )
    .replace(/\/api\/?$/, "")
    .replace(/\/$/, "");

  const cleanPath = rawLogo.replace(/^\/+/, "");
  return cleanPath.startsWith("stores/")
    ? `${apiBase}/${cleanPath}`
    : `${apiBase}/stores/${cleanPath}`;
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700;800&display=swap');

.pv-portal {
  --ink: #0f2926;
  --text: #334155;
  --muted: #64748b;
  --teal: #1f8a7d;
  --teal-d: #145e55;
  --teal-soft: #e6f4f1;
  --slate-bg: #f8fafc;
  --line: #e2e8f0;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: var(--ink);
  text-align: left;
  line-height: 1.45;
  color-scheme: light;
}
.pv-portal, .pv-portal *, .pv-portal *::before, .pv-portal *::after {
  box-sizing: border-box;
}

.pv-ovl {
  position: fixed;
  inset: 0;
  z-index: 2500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(15, 38, 35, 0.58);
  backdrop-filter: blur(5px);
  animation: pv-fade 0.18s ease both;
}
@keyframes pv-fade { from { opacity: 0; } to { opacity: 1; } }

.pv-dialog {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 440px;
  max-height: 94vh;
  background: #eef4f2;
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 28px 65px -15px rgba(15, 41, 38, 0.48);
  transition: max-width 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  animation: pv-pop 0.24s cubic-bezier(0.2, 1.1, 0.4, 1) both;
}
.pv-dialog.a4 { max-width: 820px; }
@keyframes pv-pop {
  from { opacity: 0; transform: translateY(10px) scale(0.97); }
  to { opacity: 1; transform: none; }
}

/* --- TOP BAR --- */
.pv-top {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px;
  background: #ffffff;
  border-bottom: 1px solid var(--line);
}
.pv-toptitle {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14.5px;
  font-weight: 800;
  color: var(--ink);
}
.pv-toptitle > span:first-child {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(135deg, #25998b, #145e55);
}
.pv-toptitle > span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pv-seg {
  position: relative;
  display: inline-grid;
  grid-template-columns: 1fr 1fr;
  padding: 3px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}
.pv-thumb {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 3px;
  width: calc(50% - 3px);
  border-radius: 7px;
  background: #fff;
  box-shadow: 0 2px 6px rgba(15, 41, 38, 0.12);
  transition: transform 0.25s ease;
}
.pv-seg[data-i="1"] .pv-thumb { transform: translateX(100%); }
.pv-seg button {
  all: unset;
  position: relative;
  z-index: 1;
  cursor: pointer;
  height: 28px;
  padding: 0 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  color: var(--muted);
  border-radius: 7px;
  transition: color 0.18s;
}
.pv-seg button.on { color: var(--teal-d); font-weight: 800; }

.pv-x {
  all: unset;
  cursor: pointer;
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #f1f5f9;
  color: var(--muted);
  transition: all 0.18s;
}
.pv-x:hover {
  background: #fee2e2;
  color: #dc2626;
}

.pv-body {
  flex: 1;
  overflow-y: auto;
  display: flex;
  justify-content: center;
  padding: 20px 16px;
}

/* ---------- THE PAPER ---------- */
.pv-sheet {
  width: 100%;
  max-width: 360px;
  filter: drop-shadow(0 12px 24px rgba(15, 41, 38, 0.12));
}
.pv-dialog.a4 .pv-sheet { max-width: 750px; }

.pv-paper {
  position: relative;
  padding: 0 18px 28px;
  background: #ffffff;
  color: var(--ink);
  font-size: 12px;
  border-radius: 14px 14px 0 0;
  -webkit-mask: radial-gradient(circle 6px at 6px 100%, transparent 98%, #000) -6px 100% / 12px 100% repeat-x;
          mask: radial-gradient(circle 6px at 6px 100%, transparent 98%, #000) -6px 100% / 12px 100% repeat-x;
}
.pv-dialog.a4 .pv-paper {
  padding: 0 38px 34px;
  font-size: 13.5px;
  border-radius: 16px;
  -webkit-mask: none;
          mask: none;
  overflow: hidden;
}

.pv-accent {
  height: 5px;
  margin: 0 -18px 14px;
  background: linear-gradient(90deg, #1f8a7d, #145e55);
}
.pv-dialog.a4 .pv-accent { margin: 0 -38px 22px; height: 7px; }

/* Header */
.pv-head {
  text-align: center;
}
.pv-dialog.a4 .pv-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  text-align: left;
  padding-bottom: 14px;
  border-bottom: 1.5px solid #f1f5f9;
}
.pv-head-brand {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.pv-dialog.a4 .pv-head-brand {
  flex-direction: row;
  align-items: center;
  gap: 14px;
}

.pv-logo {
  width: 44px;
  height: 44px;
  margin: 0 auto 6px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  color: #fff;
  font-size: 19px;
  font-weight: 800;
  overflow: hidden;
  background: linear-gradient(145deg, #25998b, #145e55);
  box-shadow: 0 6px 14px -6px rgba(20, 94, 85, 0.45);
}
.pv-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #fff;
  padding: 4px;
}
.pv-dialog.a4 .pv-logo {
  margin: 0;
  width: 58px;
  height: 58px;
  flex-shrink: 0;
}

.pv-shopkh {
  font-size: 15px;
  font-weight: 800;
  color: var(--ink);
  line-height: 1.3;
}
.pv-shopen {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--muted);
  text-transform: uppercase;
}
.pv-shopmeta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin-top: 2px;
  font-size: 11px;
  color: var(--muted);
}
.pv-dialog.a4 .pv-shopmeta { justify-content: flex-start; }
.pv-shopmeta svg { flex-shrink: 0; color: var(--teal); }

/* Title Divider */
.pv-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 10px 0;
}
.pv-title i {
  flex: 1;
  height: 0;
  border-top: 1px dashed #cbd5e1;
}
.pv-title span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2.5px 10px;
  border-radius: 99px;
  background: var(--teal-soft);
  border: 1px solid #b8dfd8;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: var(--teal-d);
  text-transform: uppercase;
  white-space: nowrap;
}
.pv-title.check span {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #334155;
}

/* Compact Meta List (for 80mm) & Grid (for A4) */
.pv-meta {
  display: grid;
  grid-template-columns: 1fr;
  gap: 4px;
  padding: 8px 11px;
  margin-bottom: 10px;
  border-radius: 10px;
  background: var(--slate-bg);
  border: 1px solid var(--line);
}
.pv-dialog.a4 .pv-meta {
  grid-template-columns: repeat(4, 1fr);
  gap: 8px 12px;
  padding: 11px 13px;
  margin-bottom: 14px;
}
.pv-m {
  min-width: 0;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.pv-dialog.a4 .pv-m {
  display: block;
}
.pv-m small {
  font-size: 11px;
  font-weight: 600;
  color: var(--muted);
  white-space: nowrap;
  flex-shrink: 0;
}
.pv-dialog.a4 .pv-m small {
  display: block;
  font-size: 10.5px;
}
.pv-m b {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ink);
  text-align: right;
  word-break: break-word;
}
.pv-dialog.a4 .pv-m b {
  display: block;
  font-size: 12px;
  font-weight: 800;
  text-align: left;
}
.pv-m b svg {
  vertical-align: -2px;
  margin-right: 4px;
  color: var(--teal);
}

/* Items Table */
.pv-th, .pv-tr {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 32px 50px 56px;
  gap: 4px;
  align-items: center;
}
.pv-dialog.a4 .pv-th, .pv-dialog.a4 .pv-tr {
  grid-template-columns: minmax(0, 1fr) 70px 110px 120px;
  gap: 10px;
}
.pv-th {
  padding: 6px 9px;
  border-radius: 8px;
  background: linear-gradient(135deg, #1f8a7d 0%, #145e55 100%);
  color: #ffffff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}
.pv-th span,
.pv-th .pv-c,
.pv-th .pv-r {
  color: #ffffff !important;
}
.pv-dialog.a4 .pv-th {
  padding: 10px 14px;
  font-size: 12px;
  border-radius: 9px;
}

.pv-tr {
  padding: 6px 6px;
  border-bottom: 0;
  font-size: 11.5px;
  break-inside: avoid;
}
.pv-dialog.a4 .pv-tr { padding: 9px 14px; font-size: 13.5px; }

.pv-name {
  font-weight: 700;
  line-height: 1.3;
  color: var(--ink);
  overflow-wrap: break-word;
  word-break: normal;
}
.pv-name .idx {
  color: var(--muted);
  font-weight: 600;
  margin-right: 4px;
  font-size: 10.5px;
}
.pv-r { text-align: right; font-variant-numeric: tabular-nums; }
.pv-c {
  text-align: center;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  color: var(--text);
}
.pv-tr .sum {
  font-weight: 800;
  color: var(--teal-d);
}
.pv-none { padding: 12px 0; text-align: center; color: var(--muted); }

/* Totals Section */
.pv-totwrap {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #e2e8f0;
}
.pv-dialog.a4 .pv-totwrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
  padding-top: 12px;
}
.pv-totbox {
  display: grid;
  gap: 3px;
  width: 100%;
  font-size: 12px;
}
.pv-dialog.a4 .pv-totbox { width: 360px; font-size: 13.5px; gap: 5px; }

.pv-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  color: var(--text);
}
.pv-line b {
  color: var(--ink);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.pv-line.neg b { color: #dc2626; }

/* Grand Total Card */
.pv-grand {
  margin-top: 5px;
  padding: 9px 12px;
  border-radius: 11px;
  color: #fff;
  background: linear-gradient(135deg, #1f8a7d 0%, #135c53 100%);
  box-shadow: 0 6px 14px -6px rgba(20, 94, 85, 0.45);
}
.pv-dialog.a4 .pv-grand { padding: 12px 15px; border-radius: 13px; }
.pv-grand-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 12px;
  font-weight: 700;
}
.pv-grand-row b {
  font-size: 18px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}
.pv-dialog.a4 .pv-grand-row b { font-size: 21px; }
.pv-khr {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
  padding-top: 4px;
  border-top: 1px solid rgba(255, 255, 255, 0.22);
  font-size: 11px;
  color: rgba(255, 255, 255, 0.92);
}
.pv-khr b {
  font-size: 12.5px;
  font-weight: 800;
  color: #ffffff;
  font-variant-numeric: tabular-nums;
}

/* Payment Breakdown Card */
.pv-pay {
  display: grid;
  gap: 3px;
  margin-top: 7px;
  padding: 8px 11px;
  background: var(--slate-bg);
  border: 1px solid var(--line);
  border-radius: 10px;
  font-size: 11.5px;
}
.pv-dialog.a4 .pv-pay { font-size: 13px; padding: 10px 13px; margin-top: 10px; }
.pv-pay div {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  color: var(--muted);
}
.pv-pay b {
  color: var(--ink);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.pv-pay .chg b { color: #15803d; }
.pv-pay .due b { color: #b45309; }

.pv-checknote {
  margin-top: 8px;
  padding: 6px 10px;
  border-radius: 8px;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  color: #475569;
  text-align: center;
  font-size: 11px;
  font-weight: 700;
}

/* Delivery Card */
.pv-deliv {
  display: grid;
  gap: 2px;
  margin-top: 8px;
  padding: 8px 11px;
  background: var(--slate-bg);
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  font-size: 11.5px;
}
.pv-deliv strong {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--teal-d);
  margin-bottom: 1px;
}
.pv-deliv span { color: var(--muted); }
.pv-deliv b { color: var(--ink); }

/* Footer */
.pv-note {
  margin-top: 12px;
  padding-top: 9px;
  border-top: 1px solid #e2e8f0;
  text-align: center;
  font-size: 11px;
  color: var(--muted);
}
.pv-note b {
  display: block;
  font-size: 12px;
  color: var(--ink);
  margin-bottom: 1px;
}

/* Bottom Action Buttons */
.pv-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 18px 15px;
  background: #ffffff;
  border-top: 1px solid var(--line);
}
.pv-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 40px;
  padding: 0 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  border-radius: 11px;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text);
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  transition: all 0.16s ease;
}
.pv-btn:hover { background: #e2e8f0; }
.pv-btn.primary {
  color: #fff;
  border: none;
  background: linear-gradient(135deg, #25998b, #145e55);
  box-shadow: 0 6px 16px rgba(20, 94, 85, 0.32);
}
.pv-btn.primary:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
}
.pv-btn:active { transform: scale(0.98); }

@media (max-width: 560px) {
  .pv-dialog.a4 .pv-meta { grid-template-columns: 1fr 1fr; }
  .pv-dialog.a4 .pv-head { flex-direction: column; text-align: center; }
  .pv-dialog.a4 .pv-head-brand { flex-direction: column; }
  .pv-dialog.a4 .pv-shopmeta { justify-content: center; }
}

/* ---------- COMPACT PAPER-SAVING PRINT MEDIA RULES ---------- */
@media print {
  html, body {
    display: block !important;
    width: auto !important;
    min-width: 0 !important;
    height: auto !important;
    overflow: visible !important;
    background: #fff !important;
    margin: 0 !important;
    padding: 0 !important;
  }
  body > *:not(.pv-portal) { display: none !important; }
  .pv-noprint { display: none !important; }
  .pv-ovl {
    position: static !important;
    display: block !important;
    padding: 0 !important;
    background: none !important;
    backdrop-filter: none !important;
    animation: none !important;
  }
  .pv-dialog {
    display: block !important;
    max-width: none !important;
    max-height: none !important;
    overflow: visible !important;
    background: none !important;
    box-shadow: none !important;
    border-radius: 0 !important;
    animation: none !important;
  }
  .pv-body {
    display: block !important;
    overflow: visible !important;
    padding: 0 !important;
  }
  .pv-sheet {
    filter: none !important;
    animation: none !important;
    margin: 0 auto !important;
  }
  .pv-portal * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  /* 80mm thermal — High Contrast, Crisp Khmer Fonts, Reduced Spacing */
  .pv-dialog:not(.a4) .pv-sheet {
    width: 72mm !important;
    max-width: 100% !important;
  }
  .pv-dialog:not(.a4) .pv-paper {
    padding: 0 1mm 3mm !important;
    background: #fff !important;
    color: #000 !important;
    font-size: 11.5px !important;
    line-height: 1.4 !important;
    font-weight: 500 !important;
    border-radius: 0 !important;
    -webkit-mask: none !important;
            mask: none !important;
  }
  .pv-dialog:not(.a4) .pv-accent {
    height: 2px !important;
    margin: 0 -1mm 6px !important;
    background: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-head { text-align: center !important; }
  .pv-dialog:not(.a4) .pv-head-brand {
    flex-direction: column !important;
    align-items: center !important;
    gap: 2px !important;
  }
  .pv-dialog:not(.a4) .pv-logo {
    width: 34px !important;
    height: 34px !important;
    margin: 0 auto 3px !important;
    border-radius: 9px !important;
    font-size: 15px !important;
    box-shadow: none !important;
    background: #000 !important;
    color: #fff !important;
  }
  .pv-dialog:not(.a4) .pv-shopkh {
    font-size: 13.5px !important;
    font-weight: 800 !important;
    line-height: 1.35 !important;
    color: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-shopen {
    font-size: 10px !important;
    font-weight: 700 !important;
    color: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-shopmeta {
    justify-content: center !important;
    font-size: 10.5px !important;
    font-weight: 600 !important;
    margin-top: 2px !important;
    color: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-shopmeta svg { color: #000 !important; }
  .pv-dialog:not(.a4) .pv-title { margin: 6px 0 !important; }
  .pv-dialog:not(.a4) .pv-title i { border-top: 1px solid #000 !important; }
  .pv-dialog:not(.a4) .pv-title span {
    padding: 2px 10px !important;
    font-size: 10.5px !important;
    font-weight: 700 !important;
    background: #fff !important;
    border: 1px solid #000 !important;
    color: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-meta {
    padding: 6px 8px !important;
    margin-bottom: 6px !important;
    gap: 3px !important;
    border-radius: 4px !important;
    background: #fff !important;
    border: 1px solid #000 !important;
  }
  .pv-dialog:not(.a4) .pv-m small {
    font-size: 11px !important;
    font-weight: 600 !important;
    color: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-m b {
    font-size: 11px !important;
    font-weight: 700 !important;
    color: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-m b svg { color: #000 !important; }
  .pv-dialog:not(.a4) .pv-th,
  .pv-dialog:not(.a4) .pv-tr {
    grid-template-columns: minmax(0, 1fr) 28px 46px 50px !important;
    gap: 3px !important;
  }
  .pv-dialog:not(.a4) .pv-th {
    padding: 5px 2px !important;
    font-size: 11px !important;
    font-weight: 800 !important;
    border-radius: 0 !important;
    background: #fff !important;
    border-top: 1.5px solid #000 !important;
    border-bottom: 1.5px solid #000 !important;
    color: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-th span,
  .pv-dialog:not(.a4) .pv-th .pv-c,
  .pv-dialog:not(.a4) .pv-th .pv-r {
    color: #000 !important;
  }
  /* បន្ថយគម្លាតបន្ទាត់ទំនិញ */
  .pv-dialog:not(.a4) .pv-tr {
    padding: 1.5px 2px !important;
    font-size: 11px !important;
    line-height: 1.2 !important;
    font-weight: 600 !important;
    border-bottom: 0 !important;
  }
  .pv-dialog:not(.a4) .pv-name,
  .pv-dialog:not(.a4) .pv-name .idx,
  .pv-dialog:not(.a4) .pv-c,
  .pv-dialog:not(.a4) .pv-r,
  .pv-dialog:not(.a4) .pv-tr .sum {
    color: #000 !important;
    font-weight: 600 !important;
  }
  /* បន្ថយគម្លាតផ្នែកសរុប (Subtotal) */
  .pv-dialog:not(.a4) .pv-totwrap {
    margin-top: 2px !important;
    padding-top: 3px !important;
    border-top: 1px solid #000 !important;
  }
  .pv-dialog:not(.a4) .pv-totbox {
    gap: 1px !important;
    font-size: 10.5px !important;
  }
  .pv-dialog:not(.a4) .pv-line,
  .pv-dialog:not(.a4) .pv-line b { color: #000 !important; }
  /* បន្ថយគម្លាតប្រអប់ Total USD / KHR */
  .pv-dialog:not(.a4) .pv-grand {
    margin-top: 3px !important;
    padding: 4px 7px !important;
    border-radius: 4px !important;
    box-shadow: none !important;
    background: #fff !important;
    border: 1.5px solid #000 !important;
    color: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-grand-row {
    font-size: 12px !important;
    font-weight: 700 !important;
    color: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-grand-row b {
    font-size: 16px !important;
    font-weight: 800 !important;
    color: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-khr {
    margin-top: 2px !important;
    padding-top: 2px !important;
    border-top: 1px solid #000 !important;
    font-size: 11px !important;
    font-weight: 600 !important;
    color: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-khr b {
    font-size: 12.5px !important;
    font-weight: 800 !important;
    color: #000 !important;
  }
  /* បន្ថយគម្លាតប្រអប់ Payment / Paid / Change */
  .pv-dialog:not(.a4) .pv-pay {
    margin-top: 3px !important;
    padding: 4px 7px !important;
    gap: 1px !important;
    border-radius: 4px !important;
    font-size: 10.5px !important;
    font-weight: 600 !important;
    background: #fff !important;
    border: 1px solid #000 !important;
  }
  .pv-dialog:not(.a4) .pv-pay div,
  .pv-dialog:not(.a4) .pv-pay b { color: #000 !important; }
  .pv-dialog:not(.a4) .pv-checknote {
    background: #fff !important;
    border: 1px solid #000 !important;
    color: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-deliv {
    margin-top: 6px !important;
    padding: 6px 8px !important;
    gap: 2px !important;
    border-radius: 4px !important;
    font-size: 11px !important;
    background: #fff !important;
    border: 1px solid #000 !important;
  }
  .pv-dialog:not(.a4) .pv-deliv strong,
  .pv-dialog:not(.a4) .pv-deliv span,
  .pv-dialog:not(.a4) .pv-deliv b { color: #000 !important; }
  .pv-dialog:not(.a4) .pv-note {
    margin-top: 8px !important;
    padding-top: 6px !important;
    border-top: 1px solid #000 !important;
    font-size: 10.5px !important;
    font-weight: 600 !important;
    color: #000 !important;
  }
  .pv-dialog:not(.a4) .pv-note b {
    font-size: 11.5px !important;
    font-weight: 800 !important;
    color: #000 !important;
  }

  /* A4 */
  .pv-dialog.a4 .pv-sheet { width: 100% !important; max-width: none !important; }
  .pv-dialog.a4 .pv-paper { padding: 0 8mm 8mm !important; border-radius: 0 !important; }
  .pv-dialog.a4 .pv-accent { margin: 0 -8mm 8mm !important; }
}
`;

/* ---------- helpers ---------- */
const money = (n) => `$${(Number(n) || 0).toFixed(2)}`;
const qtyText = (q) => String(Number(Number(q || 0).toFixed(3)));
const pick = (...vals) =>
  vals.find((v) => v !== undefined && v !== null && v !== "");

const orderTypeInfo = (raw) => {
  const t = String(raw || "dine_in")
    .toLowerCase()
    .replace(/[-\s]+/g, "_");
  if (t === "delivery")
    return { key: "delivery", label: "ដឹកជញ្ជូន (Delivery)", Icon: Truck };
  if (t === "dine_in")
    return { key: "dine_in", label: "ញ៉ាំនៅហាង (Dine-In)", Icon: Utensils };
  if (["takeaway", "take_away", "pickup", "to_go"].includes(t))
    return { key: "takeaway", label: "យកទៅវិញ (Takeaway)", Icon: ShoppingBag };
  const pretty = String(raw).replace(/[_-]/g, " ");
  return {
    key: t,
    label: pretty.charAt(0).toUpperCase() + pretty.slice(1),
    Icon: Receipt,
  };
};

export default function PosInvoiceModal({
  isOpen,
  onClose,
  invoiceData,
  shopInfo = DEFAULT_SHOP,
  autoPrint = false,
}) {
  const [printMode, setPrintMode] = useState(() => {
    try {
      return localStorage.getItem(MODE_KEY) === "a4" ? "a4" : "80mm";
    } catch {
      return "80mm";
    }
  });
  const [apiShop, setApiShop] = useState(null);
  const [logoFailed, setLogoFailed] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const printedFor = useRef(null);

  const changeMode = (m) => {
    setPrintMode(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  // ទាញព័ត៌មានហាងចេញពី API /store
  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;

    listStores()
      .then((res) => {
        if (!active) return;
        const raw = res?.data?.data || res?.data || res;
        const store = Array.isArray(raw) ? raw[0] : raw;

        if (store && typeof store === "object") {
          setApiShop({
            name: store.name || "",
            khName: store.kh_name || store.description || store.name || "",
            code: store.code || "",
            description: store.description || "",
            email: store.email || "",
            // website: store.website || "",
            tagline: store.tagline || store.description || "",
            address: store.address || "",
            phone: store.phone || "",
            logo: resolveStoreImageUrl(
              store.logo_url || store.logo || store.image || "",
            ),
          });
        }
      })
      .catch((err) => {
        console.warn("Could not load store info:", err);
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    setLogoFailed(false);
  }, [apiShop?.logo, shopInfo?.logo]);

  useEffect(() => {
    if (!isOpen) {
      printedFor.current = null;
      return undefined;
    }
    if (!autoPrint || !invoiceData || printedFor.current === invoiceData)
      return undefined;
    const timer = setTimeout(() => {
      printedFor.current = invoiceData;
      window.print();
    }, 400);
    return () => clearTimeout(timer);
  }, [isOpen, autoPrint, invoiceData]);

  if (!isOpen || !invoiceData) return null;

  const a4 = printMode === "a4";
  const isCheckBill = Boolean(invoiceData.is_check_bill);

  const cleanApiShop = apiShop
    ? Object.fromEntries(
        Object.entries(apiShop).filter(
          ([, v]) => v !== "" && v !== null && v !== undefined,
        ),
      )
    : {};

  const shop = {
    ...DEFAULT_SHOP,
    ...shopInfo,
    ...cleanApiShop,
  };

  const items = Array.isArray(invoiceData.items)
    ? invoiceData.items
    : Array.isArray(invoiceData.details)
      ? invoiceData.details
      : [];

  const itemsSum = items.reduce((s, it) => {
    const qty = Number(it.quantity || 1);
    const price = Number(it.unit_price ?? it.price ?? 0);
    return s + Number(it.total_price ?? qty * price);
  }, 0);
  const subtotal = Number(pick(invoiceData.subtotal) ?? itemsSum);
  const discount = Number(
    invoiceData.discount_amount ?? invoiceData.discount ?? 0,
  );
  const tax = Number(invoiceData.tax_amount ?? invoiceData.tax ?? 0);
  const deliveryFee = Number(
    invoiceData.delivery_fee ?? invoiceData.delivery?.delivery_fee ?? 0,
  );
  const totalUsd = Number(
    invoiceData.total_amount ??
      invoiceData.grand_total ??
      invoiceData.total ??
      0,
  );
  const rate = Number(invoiceData.exchange_rate) || EXCHANGE_RATE;
  const totalRiel =
    Number(invoiceData.total_riel) || Math.round((totalUsd * rate) / 100) * 100;

  const amountPaid = Number(
    invoiceData.amount_paid ?? invoiceData.payment?.amount ?? totalUsd,
  );
  const changeAmount = pick(
    invoiceData.change_amount,
    invoiceData.payment?.change_amount,
  );
  const debtAmount = Math.max(totalUsd - amountPaid, 0);
  const paymentMethod = pick(
    invoiceData.payment_method,
    invoiceData.payment?.payment_method,
  );

  const orderNo =
    pick(invoiceData.order_number, invoiceData.invoice_number) ?? "-";
  const invoiceNo =
    pick(invoiceData.invoice_number) ??
    `INV-${String(orderNo).replace(/^ORD-/, "")}`;
  const when = invoiceData.created_at
    ? new Date(invoiceData.created_at)
    : new Date();
  const createdAt = Number.isNaN(when.getTime())
    ? "-"
    : when.toLocaleString("en-GB");

  const customerName =
    pick(
      invoiceData.customer_name,
      invoiceData.customer?.name,
      invoiceData.delivery?.receiver_name,
    ) || "អតិថិជនទូទៅ";
  const customerPhone =
    pick(
      invoiceData.customer_phone,
      invoiceData.customer?.phone,
      invoiceData.delivery?.receiver_phone,
    ) || "";
  const cashier = pick(invoiceData.user?.name, invoiceData.cashier_name);
  const tableNo = pick(
    invoiceData.table_no,
    invoiceData.table?.name,
    invoiceData.table_name,
  );

  const type = orderTypeInfo(invoiceData.order_type);
  const TypeIcon = type.Icon;

  const deliveryObj = invoiceData.delivery || {
    delivery_partner: invoiceData.delivery_partner,
    receiver_name: invoiceData.receiver_name,
    receiver_phone: invoiceData.receiver_phone,
    delivery_address: invoiceData.delivery_address,
    note: invoiceData.note,
  };

  const shopInitial = String(shop.name || shop.khName || "P")
    .trim()
    .charAt(0)
    .toUpperCase();

  const modalContent = (
    <div className="pv-portal">
      <style>{css}</style>
      <style>{`@media print { @page { size: ${
        a4 ? "A4" : "80mm auto"
      }; margin: ${a4 ? "8mm" : "0"}; } }`}</style>

      <div className="pv-ovl" onClick={onClose}>
        <div
          className={`pv-dialog${a4 ? " a4" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label="វិក្កយបត្រ"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Bar */}
          <div className="pv-top pv-noprint">
            <div className="pv-toptitle">
              <span>
                <Receipt size={18} />
              </span>
              <span>
                {isCheckBill ? "ត្រួតពិនិត្យតម្លៃ" : "វិក្កយបត្រ"} · #{orderNo}
              </span>
            </div>

            <div
              className="pv-seg"
              data-i={a4 ? 1 : 0}
              role="group"
              aria-label="ទំហំក្រដាស"
            >
              <span className="pv-thumb" />
              <button
                type="button"
                className={!a4 ? "on" : ""}
                aria-pressed={!a4}
                onClick={() => changeMode("80mm")}
              >
                <Receipt size={13} /> 80mm
              </button>
              <button
                type="button"
                className={a4 ? "on" : ""}
                aria-pressed={a4}
                onClick={() => changeMode("a4")}
              >
                <FileText size={13} /> A4
              </button>
            </div>

            <button
              type="button"
              className="pv-x"
              onClick={onClose}
              title="បិទ"
              aria-label="បិទ"
            >
              <X size={16} />
            </button>
          </div>

          {/* Printable Paper Area */}
          <div className="pv-body">
            <div className="pv-sheet">
              <article className="pv-paper">
                <div className="pv-accent" />

                <header className="pv-head">
                  <div className="pv-head-brand">
                    <div className="pv-logo">
                      {shop.logo && !logoFailed ? (
                        <img
                          src={shop.logo}
                          alt={shop.name || "Store Logo"}
                          onError={() => setLogoFailed(true)}
                        />
                      ) : (
                        shopInitial
                      )}
                    </div>
                    <div>
                      <div className="pv-shopkh">{shop.khName}</div>
                      {shop.name && shop.name !== shop.khName && (
                        <div className="pv-shopen">{shop.name}</div>
                      )}
                      {shop.code && (
                        <div className="pv-shopmeta">Code: {shop.code}</div>
                      )}
                      {shop.address && (
                        <div className="pv-shopmeta">
                          <MapPin size={11} /> {shop.address}
                        </div>
                      )}
                      {shop.phone && (
                        <div className="pv-shopmeta">
                          <Phone size={11} /> {shop.phone}
                        </div>
                      )}
                      {shop.email && (
                        <div className="pv-shopmeta">
                          <Mail size={11} /> {shop.email}
                        </div>
                      )}
                      {/* {shop.website && (
                        <div className="pv-shopmeta">
                          <Globe size={11} /> {shop.website}
                        </div>
                      )} */}
                    </div>
                  </div>
                </header>

                <div className={`pv-title${isCheckBill ? " check" : ""}`}>
                  <i />
                  <span>
                    {isCheckBill ? (
                      <>
                        <Clock size={11} /> បង្កាន់ដៃត្រួតពិនិត្យតម្លៃ · Bill
                        Check
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={11} /> វិក្កយបត្រ · Receipt
                      </>
                    )}
                  </span>
                  <i />
                </div>

                {/* Compact Meta Box */}
                <div className="pv-meta">
                  <div className="pv-m">
                    <small>លេខវិក្កយបត្រ</small>
                    <b>{invoiceNo}</b>
                  </div>
                  <div className="pv-m">
                    <small>កាលបរិច្ឆេទ</small>
                    <b>{createdAt}</b>
                  </div>
                  <div className="pv-m">
                    <small>អតិថិជន</small>
                    <b>
                      {customerName}
                      {customerPhone ? ` (${customerPhone})` : ""}
                    </b>
                  </div>
                  <div className="pv-m">
                    <small>ប្រភេទកម្មង់</small>
                    <b>
                      <TypeIcon size={11} />
                      {type.label}
                    </b>
                  </div>
                  {cashier !== undefined && (
                    <div className="pv-m">
                      <small>អ្នកគិតលុយ</small>
                      <b>{cashier}</b>
                    </div>
                  )}
                  {tableNo !== undefined && (
                    <div className="pv-m">
                      <small>លេខតុ</small>
                      <b>{tableNo}</b>
                    </div>
                  )}
                </div>

                {/* Items Table */}
                <div className="pv-th">
                  <span>មុខទំនិញ</span>
                  <span className="pv-c">ចំនួន</span>
                  <span className="pv-r">តម្លៃ</span>
                  <span className="pv-r">សរុប</span>
                </div>
                {items.length === 0 && (
                  <div className="pv-none">(គ្មានទំនិញ)</div>
                )}
                {items.map((it, idx) => {
                  const name =
                    it.product_name || it.name || it.product?.name || "Item";
                  const qty = Number(it.quantity || 1);
                  const price = Number(it.unit_price ?? it.price ?? 0);
                  const lineTotal = Number(it.total_price ?? qty * price);
                  return (
                    <div className="pv-tr" key={it.id ?? idx}>
                      <span className="pv-name">
                        <span className="idx">{idx + 1}.</span>
                        {name}
                      </span>
                      <span className="pv-c">{qtyText(qty)}</span>
                      <span className="pv-r">${price.toFixed(2)}</span>
                      <span className="pv-r sum">${lineTotal.toFixed(2)}</span>
                    </div>
                  );
                })}

                {/* Totals */}
                <div className="pv-totwrap">
                  <div className="pv-totbox">
                    <div className="pv-line">
                      <span>សរុបរង (Subtotal)</span>
                      <b>{money(subtotal)}</b>
                    </div>
                    {discount > 0 && (
                      <div className="pv-line neg">
                        <span>បញ្ចុះតម្លៃ (Discount)</span>
                        <b>-{money(discount)}</b>
                      </div>
                    )}
                    {tax > 0 && (
                      <div className="pv-line">
                        <span>ពន្ធអាករ (Tax)</span>
                        <b>+{money(tax)}</b>
                      </div>
                    )}
                    {deliveryFee > 0 && (
                      <div className="pv-line">
                        <span>សេវាដឹកជញ្ជូន (Delivery Fee)</span>
                        <b>+{money(deliveryFee)}</b>
                      </div>
                    )}

                    <div className="pv-grand">
                      <div className="pv-grand-row">
                        <span>សរុបរួម (Total USD)</span>
                        <b>{money(totalUsd)}</b>
                      </div>
                      <div className="pv-khr">
                        <span>គិតជារៀល (KHR)</span>
                        <b>{totalRiel.toLocaleString("en-US")} ៛</b>
                      </div>
                    </div>

                    {isCheckBill ? (
                      <div className="pv-checknote">
                        *** សម្រាប់ត្រួតពិនិត្យតម្លៃប៉ុណ្ណោះ
                        (មិនទាន់ទូទាត់ប្រាក់) ***
                      </div>
                    ) : (
                      <div className="pv-pay">
                        {paymentMethod !== undefined && (
                          <div>
                            <span>វិធីបង់ប្រាក់ (Payment)</span>
                            <b style={{ textTransform: "uppercase" }}>
                              {String(paymentMethod)}
                            </b>
                          </div>
                        )}
                        <div>
                          <span>ប្រាក់ទទួលបាន (Paid)</span>
                          <b>{money(amountPaid)}</b>
                        </div>
                        {changeAmount !== undefined && (
                          <div className="chg">
                            <span>ប្រាក់អាប់ (Change)</span>
                            <b>{money(changeAmount)}</b>
                          </div>
                        )}
                        {debtAmount > 0 && (
                          <div className="due">
                            <span>ប្រាក់ជំពាក់ (Balance Due)</span>
                            <b>{money(debtAmount)}</b>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Delivery */}
                {type.key === "delivery" && (
                  <div className="pv-deliv">
                    <strong>
                      <Package size={13} /> ព័ត៌មានដឹកជញ្ជូន (Delivery Details)
                    </strong>
                    {deliveryObj.delivery_partner && (
                      <div>
                        <span>ដៃគូដឹកជញ្ជូន៖</span>{" "}
                        <b>{deliveryObj.delivery_partner}</b>
                      </div>
                    )}
                    <div>
                      <span>អ្នកទទួល៖</span>{" "}
                      <b>
                        {deliveryObj.receiver_name || customerName} (
                        {deliveryObj.receiver_phone || customerPhone || "N/A"})
                      </b>
                    </div>
                    <div>
                      <span>ទីតាំង៖</span>{" "}
                      <b>{deliveryObj.delivery_address || "N/A"}</b>
                    </div>
                    {deliveryObj.note && (
                      <div>
                        <span>ចំណាំ៖</span> <b>{deliveryObj.note}</b>
                      </div>
                    )}
                  </div>
                )}

                {/* Footer */}
                <footer className="pv-note">
                  <b>{shop.tagline}</b>
                  <span>ទំនិញដែលទិញរួចមិនអាចប្តូរយកប្រាក់វិញបានទេ</span>
                </footer>
              </article>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="pv-foot pv-noprint">
            <button type="button" className="pv-btn" onClick={onClose}>
              បិទផ្ទាំង
            </button>
            <button
              type="button"
              className="pv-btn primary"
              onClick={() => window.print()}
            >
              <Printer size={16} /> បោះពុម្ពវិក្កយបត្រ
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
