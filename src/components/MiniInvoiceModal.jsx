// src/components/MiniInvoiceModal.jsx
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Receipt,
  Truck,
  Utensils,
  ShoppingBag,
  Package,
  Phone,
  MapPin,
  CheckCircle2,
  Clock,
  Copy,
  Check,
} from "lucide-react";
import { listStores } from "../services/storeService";

const EXCHANGE_RATE = 4100;

const DEFAULT_SHOP = {
  name: "RESTAURANT & POS SYSTEM",
  khName: "ហាងលក់ទំនិញ និងភោជនីយដ្ឋាន",
  description: "",
  tagline: "សូមស្វាគមន៍ · Thank You for Your Purchase",
  address: "Phnom Penh, Cambodia",
  phone: "012 345 678 / 098 765 432",
  logo: "",
};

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

.mv-portal {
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
.mv-portal, .mv-portal *, .mv-portal *::before, .mv-portal *::after {
  box-sizing: border-box;
}
.mv-ovl {
  position: fixed;
  inset: 0;
  z-index: 2500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
  background: rgba(15, 38, 35, 0.6);
  backdrop-filter: blur(5px);
  animation: mv-fade 0.18s ease both;
}
@keyframes mv-fade { from { opacity: 0; } to { opacity: 1; } }

.mv-dialog {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 392px;
  max-height: 92vh;
  background: #eef4f2;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 28px 65px -15px rgba(15, 41, 38, 0.5);
  animation: mv-pop 0.24s cubic-bezier(0.2, 1.1, 0.4, 1) both;
}
@keyframes mv-pop {
  from { opacity: 0; transform: translateY(10px) scale(0.97); }
  to { opacity: 1; transform: none; }
}

.mv-top {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: #ffffff;
  border-bottom: 1px solid var(--line);
}
.mv-toptitle {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 800;
  color: var(--ink);
}
.mv-toptitle > span:first-child {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(135deg, #25998b, #145e55);
}
.mv-toptitle > span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mv-pill {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--teal-soft);
  color: var(--teal-d);
  border: 1px solid #b8dfd8;
  font-size: 10.5px;
  font-weight: 800;
  white-space: nowrap;
}
.mv-x {
  all: unset;
  cursor: pointer;
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #f1f5f9;
  color: var(--muted);
  transition: all 0.18s;
}
.mv-x:hover {
  background: #fee2e2;
  color: #dc2626;
}

.mv-body {
  flex: 1;
  overflow-y: auto;
  display: flex;
  justify-content: center;
  padding: 16px 14px;
}
.mv-sheet {
  width: 100%;
  max-width: 356px;
}
.mv-paper {
  position: relative;
  padding: 0 16px 22px;
  background: #ffffff;
  color: var(--ink);
  font-size: 12px;
  border-radius: 16px;
  box-shadow: 0 10px 24px rgba(15, 41, 38, 0.1);
  overflow: hidden;
}
.mv-accent {
  height: 5px;
  margin: 0 -16px 14px;
  background: linear-gradient(90deg, #1f8a7d, #145e55);
}

.mv-head {
  text-align: center;
}
.mv-logo {
  width: 46px;
  height: 46px;
  margin: 0 auto 7px;
  display: grid;
  place-items: center;
  border-radius: 13px;
  color: #fff;
  font-size: 19px;
  font-weight: 800;
  overflow: hidden;
  background: linear-gradient(145deg, #25998b, #145e55);
  box-shadow: 0 6px 14px -6px rgba(20, 94, 85, 0.45);
}
.mv-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #fff;
  padding: 4px;
}
.mv-shopkh {
  font-size: 15px;
  font-weight: 800;
  color: var(--ink);
  line-height: 1.3;
}
.mv-shopen {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--muted);
  text-transform: uppercase;
}
.mv-shopmeta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin-top: 2px;
  font-size: 11px;
  color: var(--muted);
}
.mv-shopmeta svg { flex-shrink: 0; color: var(--teal); }

.mv-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 10px 0;
}
.mv-title i { flex: 1; height: 0; border-top: 1px dashed #cbd5e1; }
.mv-title span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2.5px 10px;
  border-radius: 99px;
  background: var(--teal-soft);
  border: 1px solid #b8dfd8;
  font-size: 10.5px;
  font-weight: 800;
  color: var(--teal-d);
  white-space: nowrap;
}
.mv-title.check span {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #334155;
}

.mv-meta {
  display: grid;
  gap: 4px;
  padding: 8px 11px;
  margin-bottom: 10px;
  border-radius: 10px;
  background: var(--slate-bg);
  border: 1px solid var(--line);
}
.mv-m {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.mv-m small { font-size: 11px; font-weight: 600; color: var(--muted); white-space: nowrap; }
.mv-m b { font-size: 11.5px; font-weight: 700; color: var(--ink); text-align: right; word-break: break-word; }
.mv-m b svg { vertical-align: -2px; margin-right: 4px; color: var(--teal); }

.mv-th, .mv-tr {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 44px 52px 58px;
  gap: 4px;
  align-items: center;
}
.mv-th {
  padding: 7px 9px;
  border-radius: 8px;
  background: linear-gradient(135deg, #1f8a7d 0%, #145e55 100%);
  color: #ffffff !important;
  font-size: 11px;
  font-weight: 800;
}
.mv-th > span {
  color: #ffffff !important;
  white-space: nowrap;
}
.mv-tr { padding: 6px 6px; font-size: 11.5px; }
.mv-name { font-weight: 700; line-height: 1.3; color: var(--ink); overflow-wrap: break-word; }
.mv-name .idx { color: var(--muted); font-weight: 600; margin-right: 4px; font-size: 10.5px; }
.mv-r { text-align: right; font-variant-numeric: tabular-nums; }
.mv-c { text-align: center; font-variant-numeric: tabular-nums; font-weight: 700; color: var(--text); }
.mv-tr .sum { font-weight: 800; color: var(--teal-d); }
.mv-none { padding: 12px 0; text-align: center; color: var(--muted); }

.mv-totwrap { margin-top: 8px; padding-top: 8px; border-top: 1px solid #e2e8f0; }
.mv-totbox { display: grid; gap: 3px; width: 100%; font-size: 12px; }
.mv-line { display: flex; justify-content: space-between; align-items: center; gap: 10px; color: var(--text); }
.mv-line b { color: var(--ink); font-weight: 700; font-variant-numeric: tabular-nums; }
.mv-line.neg b { color: #dc2626; }

.mv-grand {
  margin-top: 5px;
  padding: 9px 12px;
  border-radius: 11px;
  color: #fff;
  background: linear-gradient(135deg, #1f8a7d 0%, #135c53 100%);
  box-shadow: 0 6px 14px -6px rgba(20, 94, 85, 0.45);
}
.mv-grand-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 12px; font-weight: 700; }
.mv-grand-row b { font-size: 18px; font-weight: 800; font-variant-numeric: tabular-nums; }
.mv-khr {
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
.mv-khr b { font-size: 12.5px; font-weight: 800; color: #fff; font-variant-numeric: tabular-nums; }

.mv-checknote {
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

.mv-pay {
  display: grid;
  gap: 3px;
  margin-top: 7px;
  padding: 8px 11px;
  background: var(--slate-bg);
  border: 1px solid var(--line);
  border-radius: 10px;
  font-size: 11.5px;
}
.mv-pay div { display: flex; justify-content: space-between; align-items: center; gap: 10px; color: var(--muted); }
.mv-pay b { color: var(--ink); font-weight: 700; font-variant-numeric: tabular-nums; }
.mv-pay .chg b { color: #15803d; }
.mv-pay .due b { color: #b45309; }

.mv-deliv {
  display: grid;
  gap: 2px;
  margin-top: 8px;
  padding: 8px 11px;
  background: var(--slate-bg);
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  font-size: 11.5px;
}
.mv-deliv strong { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--teal-d); margin-bottom: 1px; }
.mv-deliv span { color: var(--muted); }
.mv-deliv b { color: var(--ink); }

.mv-note {
  margin-top: 12px;
  padding-top: 9px;
  border-top: 1px solid #e2e8f0;
  text-align: center;
  font-size: 11px;
  color: var(--muted);
}
.mv-note b { display: block; font-size: 12px; color: var(--ink); margin-bottom: 1px; }

.mv-foot {
  display: flex;
  gap: 10px;
  padding: 12px 16px 14px;
  background: #ffffff;
  border-top: 1px solid var(--line);
}
.mv-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  flex: 1;
  height: 42px;
  padding: 0 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 12px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  transition: all 0.16s ease;
}
.mv-btn:hover { background: #e2e8f0; }
.mv-btn.soft {
  color: var(--teal-d);
  background: var(--teal-soft);
  border-color: #b8dfd8;
}
`;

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

export default function MiniInvoiceModal({
  isOpen,
  onClose,
  invoiceData,
  shopInfo = DEFAULT_SHOP,
}) {
  const [apiShop, setApiShop] = useState(null);
  const [logoFailed, setLogoFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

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
            description: store.description || "",
            tagline: store.tagline || store.description || "",
            address: store.address || "",
            phone: store.phone || "",
            logo: resolveStoreImageUrl(
              store.logo_url || store.logo || store.image || "",
            ),
          });
        }
      })
      .catch(() => {
        // ignore
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    setLogoFailed(false);
    setCopied(false);
  }, [apiShop?.logo, shopInfo?.logo, invoiceData]);

  if (!isOpen || !invoiceData) return null;

  const isCheckBill = Boolean(invoiceData.is_check_bill);
  const cleanApiShop = apiShop
    ? Object.fromEntries(
        Object.entries(apiShop).filter(
          ([, v]) => v !== "" && v !== null && v !== undefined,
        ),
      )
    : {};

  const shop = { ...DEFAULT_SHOP, ...shopInfo, ...cleanApiShop };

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

  const handleCopyNo = async () => {
    try {
      await navigator.clipboard?.writeText(String(invoiceNo));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const modalContent = (
    <div className="mv-portal">
      <style>{css}</style>
      <div className="mv-ovl" onClick={onClose}>
        <div
          className="mv-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Mini Invoice"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mv-top">
            <div className="mv-toptitle">
              <span>
                <Receipt size={18} />
              </span>
              <span>Mini Invoice · #{orderNo}</span>
            </div>
            <span className="mv-pill">Customer</span>
            <button
              type="button"
              className="mv-x"
              onClick={onClose}
              title="បិទ"
              aria-label="បិទ"
            >
              <X size={16} />
            </button>
          </div>

          <div className="mv-body">
            <div className="mv-sheet">
              <article className="mv-paper">
                <div className="mv-accent" />

                <header className="mv-head">
                  <div className="mv-logo">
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
                  <div className="mv-shopkh">{shop.khName}</div>
                  {shop.name && shop.name !== shop.khName && (
                    <div className="mv-shopen">{shop.name}</div>
                  )}
                  {shop.address && (
                    <div className="mv-shopmeta">
                      <MapPin size={11} /> {shop.address}
                    </div>
                  )}
                  {shop.phone && (
                    <div className="mv-shopmeta">
                      <Phone size={11} /> {shop.phone}
                    </div>
                  )}
                </header>

                <div className={`mv-title${isCheckBill ? " check" : ""}`}>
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

                <div className="mv-meta">
                  <div className="mv-m">
                    <small>លេខវិក្កយបត្រ</small>
                    <b>{invoiceNo}</b>
                  </div>
                  <div className="mv-m">
                    <small>កាលបរិច្ឆេទ</small>
                    <b>{createdAt}</b>
                  </div>
                  <div className="mv-m">
                    <small>អតិថិជន</small>
                    <b>
                      {customerName}
                      {customerPhone ? ` (${customerPhone})` : ""}
                    </b>
                  </div>
                  <div className="mv-m">
                    <small>ប្រភេទកម្មង់</small>
                    <b>
                      <TypeIcon size={11} />
                      {type.label}
                    </b>
                  </div>
                  {tableNo !== undefined && (
                    <div className="mv-m">
                      <small>លេខតុ</small>
                      <b>{tableNo}</b>
                    </div>
                  )}
                </div>

                <div className="mv-th">
                  <span>មុខទំនិញ</span>
                  <span className="mv-c">ចំនួន</span>
                  <span className="mv-r">តម្លៃ</span>
                  <span className="mv-r">សរុប</span>
                </div>
                {items.length === 0 && (
                  <div className="mv-none">(គ្មានទំនិញ)</div>
                )}
                {items.map((it, idx) => {
                  const name =
                    it.product_name || it.name || it.product?.name || "Item";
                  const qty = Number(it.quantity || 1);
                  const price = Number(it.unit_price ?? it.price ?? 0);
                  const lineTotal = Number(it.total_price ?? qty * price);
                  return (
                    <div className="mv-tr" key={it.id ?? idx}>
                      <span className="mv-name">
                        <span className="idx">{idx + 1}.</span>
                        {name}
                      </span>
                      <span className="mv-c">{qtyText(qty)}</span>
                      <span className="mv-r">${price.toFixed(2)}</span>
                      <span className="mv-r sum">${lineTotal.toFixed(2)}</span>
                    </div>
                  );
                })}

                <div className="mv-totwrap">
                  <div className="mv-totbox">
                    <div className="mv-line">
                      <span>សរុបរង (Subtotal)</span>
                      <b>{money(subtotal)}</b>
                    </div>
                    {discount > 0 && (
                      <div className="mv-line neg">
                        <span>បញ្ចុះតម្លៃ (Discount)</span>
                        <b>-{money(discount)}</b>
                      </div>
                    )}
                    {tax > 0 && (
                      <div className="mv-line">
                        <span>ពន្ធអាករ (Tax)</span>
                        <b>+{money(tax)}</b>
                      </div>
                    )}
                    {deliveryFee > 0 && (
                      <div className="mv-line">
                        <span>សេវាដឹកជញ្ជូន (Delivery Fee)</span>
                        <b>+{money(deliveryFee)}</b>
                      </div>
                    )}

                    <div className="mv-grand">
                      <div className="mv-grand-row">
                        <span>សរុបរួម (Total USD)</span>
                        <b>{money(totalUsd)}</b>
                      </div>
                      <div className="mv-khr">
                        <span>គិតជារៀល (KHR)</span>
                        <b>{totalRiel.toLocaleString("en-US")} ៛</b>
                      </div>
                    </div>

                    {isCheckBill ? (
                      <div className="mv-checknote">
                        *** សម្រាប់ត្រួតពិនិត្យតម្លៃប៉ុណ្ណោះ
                        (មិនទាន់ទូទាត់ប្រាក់) ***
                      </div>
                    ) : (
                      <div className="mv-pay">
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

                {type.key === "delivery" && (
                  <div className="mv-deliv">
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

                <footer className="mv-note">
                  <b>{shop.tagline}</b>
                  <span>ទំនិញដែលទិញរួចមិនអាចប្តូរយកប្រាក់វិញបានទេ</span>
                </footer>
              </article>
            </div>
          </div>

          <div className="mv-foot">
            <button
              type="button"
              className="mv-btn soft"
              onClick={handleCopyNo}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? "បានចម្លង" : "ចម្លងលេខ"}
            </button>
            <button type="button" className="mv-btn" onClick={onClose}>
              បិទផ្ទាំង
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
