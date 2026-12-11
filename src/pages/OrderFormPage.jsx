// src/pages/OrderFormPage.jsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ClipboardList,
  Plus,
  Minus,
  Trash2,
  Search,
  RefreshCw,
  User,
  Phone,
  MapPin,
  FileText,
  CheckCircle2,
  Printer,
  X,
  Truck,
  Store,
  CreditCard,
  ShoppingBag,
  Eye,
  Send,
  History,
  Clock,
  Utensils,
  Loader2,
  ChevronDown,
  Lock,
  SlidersHorizontal,
} from 'lucide-react';
import Layout from '../components/Layout';
import PosInvoiceModal from '../components/PosInvoiceModal';
import ToastrContainer, { toastr, sweetConfirm } from '../components/Toastr';
import { listproduct } from '../services/productService';
import { listTables, createTable } from '../services/tableService';
import { resolveProductImage } from '../services/api';
import { useTranslation } from '../utils/translations';

const STORAGE_KEY = 'pos_web_draft_orders_v1';
const POS_TRANSFER_KEY = 'pos_web_transfer_order_v1';
const POS_TABLE_HOLDS_KEY = 'pos_web_table_holds_v1';
const CATALOG_STEP = 40;

const DEFAULT_TABLES = [
  { id: 't1', name: 'Table 01', status: 'available' },
  { id: 't2', name: 'Table 02', status: 'available' },
  { id: 't3', name: 'Table 03', status: 'available' },
  { id: 't4', name: 'Table 04', status: 'available' },
  { id: 't5', name: 'Table 05', status: 'available' },
  { id: 't6', name: 'Table 06', status: 'available' },
  { id: 't7', name: 'Table 07', status: 'available' },
  { id: 't8', name: 'Table 08', status: 'available' },
  { id: 'v1', name: 'VIP 01', status: 'available' },
  { id: 'v2', name: 'VIP 02', status: 'available' },
];

const SHOP_INFO = {
  name: 'RESTAURANT SHOP',
  khName: 'ហាងលក់ទំនិញ និងភោជនីយដ្ឋាន',
  tagline: 'សូមស្វាគមន៍ · Welcome',
  address: 'ហាងលក់ទំនិញរបស់អ្នក (Store Location)',
  phone: '012 345 678',
};

const extractList = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.products)) return res.products;
  return [];
};

const priceOf = (p) => Number(p?.price ?? p?.selling_price ?? p?.unit_price ?? 0) || 0;
const stockOf = (p) => Number(p?.stock_quantity ?? p?.stock ?? 0) || 0;
const qtyText = (q) => String(Number(Number(q || 0).toFixed(3)));

const makeOrderNo = () => {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${y}${m}${d}-${rnd}`;
};

const loadSavedOrders = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
};

const saveTableHoldEntry = (tableObj, payload) => {
  if (!payload?.table_name || payload?.order_type === 'delivery') return;
  try {
    const currentMap = JSON.parse(localStorage.getItem(POS_TABLE_HOLDS_KEY) || '{}');
    const safeMap = currentMap && typeof currentMap === 'object' ? currentMap : {};
    const key = String(tableObj?.id ?? payload.table_name);

    safeMap[key] = {
      table_id: tableObj?.id ?? null,
      table_name: payload.table_name,
      items: (payload.items || []).map((it) => ({
        id: it.id,
        name: it.name,
        sku: it.sku || '',
        price: Number(it.price || 0),
        quantity: Number(it.qty ?? it.quantity ?? 1),
        discount_pct: 0,
      })),
      customerId: '',
      discountPct: '',
      discountAmt: Number(payload.discount || 0) > 0 ? String(Number(payload.discount)) : '',
      taxPct: '',
      savedAt: payload.created_at || new Date().toISOString(),
    };

    localStorage.setItem(POS_TABLE_HOLDS_KEY, JSON.stringify(safeMap));
  } catch {
    // ignore storage quota errors
  }
};

const removeTableHoldEntry = (orderObj) => {
  if (!orderObj?.table_name || orderObj?.order_type === 'delivery') return;
  try {
    const currentMap = JSON.parse(localStorage.getItem(POS_TABLE_HOLDS_KEY) || '{}');
    if (!currentMap || typeof currentMap !== 'object') return;
    const nextMap = { ...currentMap };
    Object.keys(nextMap).forEach((k) => {
      const entry = nextMap[k];
      if (String(entry?.table_name || k).toLowerCase() === String(orderObj.table_name).toLowerCase()) {
        delete nextMap[k];
      }
    });
    localStorage.setItem(POS_TABLE_HOLDS_KEY, JSON.stringify(nextMap));
  } catch {
    // ignore storage quota errors
  }
};

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.ofp {
  --surface:#ffffff; --surface-2:#f5faf8; --surface-3:#ebf4f0; --ink:#0f3733; --text:#23524c; --muted:#5f7f79;
  --line:#e1ece8; --line-2:#c9ded7; --teal:#1f8a7d; --teal-d:#15695f; --mint:#e4f3ed;
  --shadow: 0 10px 24px -20px rgba(14,90,81,.42); --shadow-hover: 0 12px 22px -16px rgba(15,55,51,.25);
  --ok-bg:#e7f6d5; --ok-fg:#47740c;
  --wait-bg:#fff1d6; --wait-fg:#b45309; --wait-bd:#f59e0b;
  --occ-bg:#ffe4e6; --occ-fg:#be123c; --occ-bd:#fb7185;
  --bad-bg:#fde8e6; --bad-fg:#b9382d; --blue-bg:#dff1f8; --blue-fg:#0f6d8f;
  padding: 14px 18px 28px; font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  color: var(--ink); text-align: left; font-size: 12.5px; line-height: 1.45; color-scheme: light;
}
html.dark .ofp, body.dark .ofp, [data-theme="dark"] .ofp, .dark .ofp {
  --surface:#11211f; --surface-2:#162a27; --surface-3:#1c3430; --ink:#ecfdf5; --text:#c4e3db; --muted:#8ca8a3;
  --line:#1f3834; --line-2:#2b4d47; --teal:#2dd4bf; --teal-d:#5eead4; --mint:rgba(45,212,191,.14);
  --shadow: 0 12px 26px -20px rgba(0,0,0,.7); --shadow-hover: 0 14px 24px -16px rgba(0,0,0,.8);
  --ok-bg:rgba(132,204,22,.16); --ok-fg:#bef264;
  --wait-bg:rgba(245,158,11,.18); --wait-fg:#fbbf24; --wait-bd:rgba(245,158,11,.45);
  --occ-bg:rgba(244,63,94,.18); --occ-fg:#fda4af; --occ-bd:rgba(244,63,94,.45);
  --bad-bg:rgba(239,68,68,.18); --bad-fg:#fca5a5; --blue-bg:rgba(59,130,246,.18); --blue-fg:#7dd3fc;
  color-scheme: dark;
}
.ofp *, .ofp *::before, .ofp *::after { box-sizing: border-box; }
.ofp h2, .ofp h3, .ofp h4, .ofp p { margin: 0; font-family: inherit; }
.ofp button:focus-visible, .ofp input:focus-visible, .ofp select:focus-visible, .ofp textarea:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

/* ---------- compact header ---------- */
.ofp-top {
  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  margin-bottom: 12px; padding: 10px 14px; border-radius: 14px;
  background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow);
}
.ofp-head-l { display: flex; align-items: center; gap: 10px; }
.ofp-head-ico {
  width: 36px; height: 36px; border-radius: 11px; flex-shrink: 0; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #259c8e, #14685e);
  box-shadow: 0 6px 14px -6px rgba(20,104,94,.6);
}
.ofp .ofp-title { font-size: 16px; line-height: 1.3; font-weight: 800; color: var(--ink); }
.ofp-titlerow { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.ofp .ofp-sub { margin-top: 2px; color: var(--muted); font-size: 11.5px; line-height: 1.45; }
.ofp-pill {
  display: inline-flex; align-items: center; gap: 4px; padding: 1.5px 8px; border-radius: 99px;
  font-size: 10.5px; font-weight: 700; background: var(--mint); color: var(--teal-d); border: 1px solid var(--line-2);
}
.ofp-pill.busy { background: var(--wait-bg); color: var(--wait-fg); border-color: var(--wait-bd); }
.ofp-actions { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }

.ofp-btn {
  all: unset; box-sizing: border-box; cursor: pointer; position: relative; overflow: hidden;
  height: 32px; padding: 0 11px; display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; color: var(--text);
  background: var(--surface); box-shadow: inset 0 0 0 1.2px var(--line-2);
  transition: transform .12s, box-shadow .18s, background .18s, color .18s;
}
.ofp-btn.sm { height: 28px; padding: 0 9px; border-radius: 8px; font-size: 11px; gap: 4px; }
.ofp-btn:hover:not(:disabled) { background: var(--mint); box-shadow: inset 0 0 0 1.2px var(--teal); color: var(--teal-d); }
.ofp-btn.primary {
  color: #fff; background: linear-gradient(135deg, #259c8e, #14685e);
  box-shadow: 0 6px 14px -6px rgba(20,104,94,.55);
}
.ofp-btn.primary:hover:not(:disabled) { color: #fff; background: linear-gradient(135deg, #28a899, #177368); }
.ofp-btn:active:not(:disabled) { transform: scale(.98); }
.ofp-btn:disabled { opacity: .48; cursor: not-allowed; }
.ofp-spin { animation: ofp-rot .8s linear infinite; }

/* ---------- layout + cards ---------- */
.ofp-grid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(300px, 345px); gap: 12px; align-items: start; }
.ofp-stack { display: grid; gap: 12px; min-width: 0; }
.ofp-sticky { position: sticky; top: 10px; }
.ofp-card {
  padding: 13px 15px; border-radius: 14px; background: var(--surface); border: 1px solid var(--line);
  box-shadow: var(--shadow);
}
.ofp-card-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid var(--line);
}
.ofp-card h4 { display: flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 800; color: var(--ink); }
.ofp-card h4 svg { color: var(--teal); }
.ofp-count { font-size: 10.5px; font-weight: 800; padding: 1px 7px; border-radius: 99px; background: var(--mint); color: var(--teal-d); font-variant-numeric: tabular-nums; }

/* ---------- order type switch ---------- */
.ofp-seg {
  position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: 3px; margin-bottom: 9px; border-radius: 10px; background: var(--surface-3); border: 1px solid var(--line);
}
.ofp-thumb-seg {
  position: absolute; top: 3px; bottom: 3px; left: 3px; width: calc((100% - 6px) / 3);
  border-radius: 7px; background: linear-gradient(135deg, #259c8e, #14685e);
  box-shadow: 0 4px 10px -4px rgba(20,104,94,.6); transition: transform .25s ease;
}
.ofp-seg[data-i="1"] .ofp-thumb-seg { transform: translateX(100%); }
.ofp-seg[data-i="2"] .ofp-thumb-seg { transform: translateX(200%); }
.ofp-seg button {
  all: unset; position: relative; z-index: 1; cursor: pointer; height: 30px; padding: 0 5px;
  display: inline-flex; align-items: center; justify-content: center; gap: 5px; border-radius: 7px;
  font-family: inherit; font-size: 11.5px; font-weight: 700; color: var(--muted); text-align: center; transition: color .18s;
}
.ofp-seg button:hover { color: var(--ink); }
.ofp-seg button.on, .ofp-seg button.on:hover { color: #fff; }

.ofp-callout {
  display: flex; align-items: center; gap: 7px; margin-bottom: 10px; padding: 7px 10px;
  border-radius: 10px; background: var(--mint); border: 1px solid var(--line-2);
  color: var(--teal-d); font-size: 11px; font-weight: 600; line-height: 1.45;
}
.ofp-callout svg { flex-shrink: 0; }

/* ---------- table picker + busy lock colors ---------- */
.ofp-lab { display: flex; align-items: center; gap: 5px; margin-bottom: 5px; font-size: 11.5px; font-weight: 700; color: var(--text); }
.ofp-lab svg { color: var(--teal); }
.ofp-tables { display: grid; grid-template-columns: repeat(auto-fill, minmax(94px, 1fr)); gap: 6px; }
.ofp-tbl {
  all: unset; box-sizing: border-box; cursor: pointer; display: flex; align-items: center; gap: 6px; min-width: 0;
  padding: 6px 8px; border-radius: 10px; background: var(--surface-2); box-shadow: inset 0 0 0 1.2px var(--line);
  transition: background .15s, box-shadow .15s, transform .12s, color .15s;
}
.ofp-tbl:hover:not(:disabled) { box-shadow: inset 0 0 0 1.2px var(--teal); transform: translateY(-1px); background: var(--surface); }
.ofp-tbl-ico { width: 22px; height: 22px; flex-shrink: 0; border-radius: 7px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.ofp-tbl b { display: block; font-size: 11.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ofp-tbl small { display: block; font-size: 10px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.ofp-tbl.busy,
.ofp-tbl:disabled {
  cursor: not-allowed;
  opacity: 0.88;
}
.ofp-tbl.busy.hold {
  background: var(--wait-bg);
  box-shadow: inset 0 0 0 1.3px var(--wait-bd);
}
.ofp-tbl.busy.hold .ofp-tbl-ico {
  background: rgba(245, 158, 11, 0.24);
  color: var(--wait-fg);
}
.ofp-tbl.busy.hold b,
.ofp-tbl.busy.hold small {
  color: var(--wait-fg);
  font-weight: 700;
}

.ofp-tbl.busy.occupied {
  background: var(--occ-bg);
  box-shadow: inset 0 0 0 1.3px var(--occ-bd);
}
.ofp-tbl.busy.occupied .ofp-tbl-ico {
  background: rgba(244, 63, 94, 0.22);
  color: var(--occ-fg);
}
.ofp-tbl.busy.occupied b,
.ofp-tbl.busy.occupied small {
  color: var(--occ-fg);
  font-weight: 700;
}

.ofp-tbl.on:not(:disabled) {
  background: linear-gradient(135deg, #259c8e, #14685e);
  box-shadow: 0 5px 12px -5px rgba(20,104,94,.6);
  color: #fff;
}
.ofp-tbl.on:not(:disabled) .ofp-tbl-ico { background: rgba(255,255,255,.22); color: #fff; }
.ofp-tbl.on:not(:disabled) small { color: rgba(255,255,255,.92); }

.ofp-newrow { display: flex; gap: 6px; margin-top: 8px; }
.ofp-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-top: 7px; font-size: 11px; color: var(--muted); }
.ofp-toggle {
  all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; padding: 2px 9px;
  border-radius: 99px; font-size: 10.5px; font-weight: 700; color: var(--muted);
  background: var(--surface-3); border: 1px solid var(--line); transition: background .15s, color .15s;
}
.ofp-toggle:hover { color: var(--ink); }
.ofp-toggle.on { background: var(--mint); color: var(--teal-d); border-color: var(--line-2); }
.ofp-note-busy { display: inline-flex; align-items: center; gap: 4px; padding: 2px 9px; border-radius: 99px; background: var(--wait-bg); color: var(--wait-fg); font-size: 10.5px; font-weight: 700; }

/* ---------- collapsible customer & extra fields ---------- */
.ofp-extra-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
  margin-top: 9px; padding-top: 8px; border-top: 1px dashed var(--line);
}
.ofp-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; margin-top: 9px; }
.ofp-full { grid-column: 1 / -1; }
.ofp-in, .ofp-sel, .ofp-ta {
  width: 100%; border-radius: 9px; border: 1.2px solid var(--line-2); background-color: var(--surface-2);
  color: var(--ink); font-family: inherit; font-size: 12px; font-weight: 600;
  outline: none; transition: border-color .15s, box-shadow .15s, background-color .15s;
}
.ofp-in, .ofp-sel { height: 34px; padding: 0 10px; }
.ofp-ta { min-height: 54px; padding: 7px 10px; resize: vertical; line-height: 1.45; }
.ofp-in::placeholder, .ofp-ta::placeholder { color: var(--muted); opacity: .75; font-weight: 500; }
.ofp-in:hover, .ofp-sel:hover, .ofp-ta:hover { border-color: var(--teal); }
.ofp-in:focus, .ofp-sel:focus, .ofp-ta:focus { background-color: var(--surface); border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.12); }
.ofp-sel {
  appearance: none; -webkit-appearance: none; padding-right: 28px; cursor: pointer;
  background-repeat: no-repeat; background-position: right 9px center;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='%235f8a82' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
}
.ofp-sel option { color: #0f3733; background: #fff; }

/* ---------- compact catalog ---------- */
.ofp-search { position: relative; display: flex; align-items: center; margin-bottom: 9px; }
.ofp-search > svg { position: absolute; left: 11px; color: var(--muted); pointer-events: none; }
.ofp-search input {
  width: 100%; height: 34px; padding: 0 30px 0 32px; border-radius: 9px;
  border: 1.2px solid var(--line-2); background: var(--surface-2); color: var(--ink);
  font: inherit; font-size: 12px; outline: none; transition: border-color .15s, box-shadow .15s;
}
.ofp-search input::placeholder { color: var(--muted); opacity: .75; }
.ofp-search input:focus { background: var(--surface); border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.12); }
.ofp-x { all: unset; cursor: pointer; position: absolute; right: 6px; width: 22px; height: 22px; display: grid; place-items: center; border-radius: 6px; color: var(--muted); }
.ofp-x:hover { background: var(--mint); color: var(--teal-d); }

.ofp-catalog {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(116px, 1fr)); gap: 8px;
  max-height: 390px; overflow-y: auto; padding: 2px 2px 4px; scrollbar-width: thin; scrollbar-color: var(--line-2) transparent;
}
.ofp-catalog::-webkit-scrollbar, .ofp-items::-webkit-scrollbar { width: 5px; }
.ofp-catalog::-webkit-scrollbar-thumb, .ofp-items::-webkit-scrollbar-thumb { background: var(--line-2); border-radius: 99px; }

.ofp-pcard {
  all: unset; box-sizing: border-box; position: relative; display: flex; flex-direction: column; cursor: pointer;
  border-radius: 11px; overflow: hidden; background: var(--surface);
  box-shadow: 0 0 0 1.2px var(--line), var(--shadow);
  transition: transform .14s ease, box-shadow .14s ease;
}
.ofp-pcard:hover { transform: translateY(-2px); box-shadow: 0 0 0 1.3px var(--teal), var(--shadow-hover); }
.ofp-pcard:active { transform: scale(.98); }
.ofp-pcard.in { box-shadow: 0 0 0 1.6px var(--teal), var(--shadow-hover); }
.ofp-pimg { position: relative; height: 74px; width: 100%; overflow: hidden; background: linear-gradient(145deg, var(--surface-2), var(--surface-3)); }
.ofp-pimg::before {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(100deg, transparent 30%, rgba(255,255,255,.55) 50%, transparent 70%);
  background-size: 250% 100%; animation: ofp-shine 1.3s linear infinite;
}
.ofp-pimg.ready::before, .ofp-pimg.fallback::before { display: none; }
.ofp-pimg img {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  opacity: 0; transition: opacity .25s ease, transform .3s ease;
}
.ofp-pimg.ready img { opacity: 1; }
.ofp-pcard:hover .ofp-pimg.ready img { transform: scale(1.04); }
.ofp-pph {
  position: absolute; inset: 0; display: grid; place-items: center; color: #fff; font-size: 20px; font-weight: 800;
  background: radial-gradient(80px 50px at 20% 10%, rgba(255,255,255,.28), transparent 70%), linear-gradient(145deg, var(--c1), var(--c2));
}
.ofp-pqty {
  position: absolute; top: 5px; right: 5px; z-index: 2; min-width: 19px; height: 19px; padding: 0 4px;
  display: grid; place-items: center; border-radius: 99px; color: #fff; font-size: 10px; font-weight: 800;
  background: linear-gradient(135deg, #259c8e, #14685e);
  box-shadow: 0 3px 6px -2px rgba(20,104,94,.7), 0 0 0 1.5px var(--surface);
  font-variant-numeric: tabular-nums;
}
.ofp-pstock {
  position: absolute; left: 5px; bottom: 5px; z-index: 2; padding: 1px 6px; border-radius: 99px;
  font-size: 9.5px; font-weight: 700; background: rgba(255,255,255,.94); color: var(--teal-d); font-variant-numeric: tabular-nums;
}
.ofp-pstock.out { color: var(--bad-fg); }
.ofp-pinfo { display: grid; gap: 1px; padding: 6px 8px 8px; }
.ofp-pname { font-size: 11.5px; font-weight: 700; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ofp-psku { font-size: 10px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ofp-prow { display: flex; align-items: center; justify-content: space-between; gap: 4px; margin-top: 2px; }
.ofp-price { font-size: 12px; font-weight: 800; color: var(--teal-d); font-variant-numeric: tabular-nums; }
.ofp-padd { width: 22px; height: 22px; border-radius: 6px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.ofp-pcard:hover .ofp-padd, .ofp-pcard.in .ofp-padd { background: var(--teal); color: #fff; }
.ofp-more {
  all: unset; box-sizing: border-box; cursor: pointer; width: 100%; height: 32px; margin-top: 8px;
  display: flex; align-items: center; justify-content: center; gap: 5px; border-radius: 9px;
  background: var(--surface-2); box-shadow: inset 0 0 0 1.2px var(--line-2);
  font-size: 11.5px; font-weight: 700; color: var(--text);
}
.ofp-more:hover { background: var(--mint); color: var(--teal-d); }

/* ---------- compact cart & summary ---------- */
.ofp-items { display: grid; gap: 6px; max-height: 240px; overflow-y: auto; padding-right: 2px; margin-bottom: 10px; }
.ofp-row {
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
  padding: 7px 9px; border-radius: 10px; background: var(--surface-2); border: 1px solid var(--line);
}
.ofp-row-l { min-width: 0; flex: 1; }
.ofp-row-l b { display: block; font-size: 12px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ofp-row-l small { display: block; font-size: 10.5px; color: var(--muted); font-variant-numeric: tabular-nums; }
.ofp-row-r { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
.ofp-stepper { display: inline-flex; align-items: center; border-radius: 7px; background: var(--surface); box-shadow: inset 0 0 0 1.2px var(--line-2); overflow: hidden; }
.ofp-stepper button { all: unset; cursor: pointer; width: 22px; height: 24px; display: grid; place-items: center; color: var(--muted); }
.ofp-stepper button:hover { background: var(--mint); color: var(--teal-d); }
.ofp-stepper input { width: 28px; height: 24px; border: 0; background: transparent; color: var(--ink); font: inherit; font-size: 11.5px; font-weight: 800; text-align: center; font-variant-numeric: tabular-nums; -moz-appearance: textfield; }
.ofp-stepper input::-webkit-outer-spin-button, .ofp-stepper input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.ofp-stepper input:focus { outline: none; background: var(--mint); }
.ofp-line-tot { min-width: 46px; text-align: right; font-size: 12px; font-weight: 800; color: var(--teal-d); font-variant-numeric: tabular-nums; }
.ofp-del { all: unset; cursor: pointer; flex-shrink: 0; width: 25px; height: 25px; display: grid; place-items: center; border-radius: 7px; color: var(--muted); transition: background .15s, color .15s; }
.ofp-del:hover { background: var(--bad-bg); color: var(--bad-fg); }
.ofp-link { all: unset; cursor: pointer; font-size: 11px; font-weight: 700; color: var(--bad-fg); padding: 2px 7px; border-radius: 6px; }
.ofp-link:hover { background: var(--bad-bg); }

.ofp-sum { display: grid; gap: 5px; padding: 10px 12px; margin-bottom: 10px; border-radius: 11px; background: var(--surface-2); border: 1px solid var(--line); }
.ofp-sum-line { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11.5px; color: var(--muted); }
.ofp-sum-line strong { color: var(--ink); font-variant-numeric: tabular-nums; }
.ofp-sum-line.neg strong { color: var(--bad-fg); }
.ofp-sum-total {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  margin-top: 3px; padding: 8px 11px; border-radius: 10px; color: #fff;
  background: linear-gradient(135deg, #1b9684 0%, #0e5a51 100%);
}
.ofp-sum-total span:first-child { font-size: 12px; font-weight: 700; }
.ofp-sum-total span:last-child { font-size: 15.5px; font-weight: 800; font-variant-numeric: tabular-nums; }

.ofp-empty { padding: 18px 10px; text-align: center; color: var(--muted); border: 1.2px dashed var(--line-2); border-radius: 11px; background: var(--surface-2); font-size: 11.5px; }
.ofp-emptyico { width: 34px; height: 34px; margin: 0 auto 5px; border-radius: 10px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }

/* ---------- hold queue ---------- */
.ofp-recent-list { display: grid; gap: 7px; max-height: 340px; overflow-y: auto; padding-right: 2px; }
.ofp-recent-item {
  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  padding: 9px 12px; border-radius: 11px; background: var(--surface-2); border: 1px solid var(--line);
}
.ofp-recent-item:hover { border-color: var(--teal); background: var(--surface); }
.ofp-recent-l { display: flex; align-items: center; gap: 9px; min-width: 0; flex: 1 1 260px; }
.ofp-qico { width: 32px; height: 32px; flex-shrink: 0; border-radius: 9px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.ofp-recent-meta { min-width: 0; }
.ofp-recent-meta b { font-size: 12.5px; font-weight: 800; }
.ofp-recent-meta .tags { display: inline-flex; gap: 4px; flex-wrap: wrap; margin-left: 6px; vertical-align: 1px; }
.ofp-tag { display: inline-block; padding: 1px 7px; border-radius: 99px; font-size: 10px; font-weight: 700; background: var(--mint); color: var(--teal-d); }
.ofp-tag.pending { background: var(--wait-bg); color: var(--wait-fg); }
.ofp-tag.confirmed { background: var(--blue-bg); color: var(--blue-fg); }
.ofp-tag.completed { background: var(--ok-bg); color: var(--ok-fg); }
.ofp-recent-meta small { display: block; font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
.ofp-recent-r { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.ofp-recent-amt { margin-right: 3px; font-size: 13px; font-weight: 800; color: var(--teal-d); font-variant-numeric: tabular-nums; }

/* ---------- modal ---------- */
.ofp-ovl { position: fixed; inset: 0; z-index: 90; display: flex; align-items: center; justify-content: center; padding: 14px; background: rgba(15,55,51,.5); backdrop-filter: blur(4px); }
.ofp-modal { width: 100%; max-width: 540px; max-height: 88vh; overflow-y: auto; padding: 16px 18px; border-radius: 16px; background: var(--surface); border: 1px solid var(--line); color: var(--ink); box-shadow: 0 20px 50px -16px rgba(15,55,51,.48); }
.ofp-modal .ofp-card-head { margin-bottom: 8px; }
.ofp-close { all: unset; cursor: pointer; width: 28px; height: 28px; display: grid; place-items: center; border-radius: 50%; background: var(--surface-3); color: var(--muted); }
.ofp-close:hover { background: var(--bad-bg); color: var(--bad-fg); }
.ofp-infolist { display: grid; gap: 3px; font-size: 12px; color: var(--muted); }
.ofp-infolist strong { color: var(--ink); }
.ofp-modal-list { display: grid; gap: 5px; margin: 10px 0; max-height: 200px; overflow-y: auto; }
.ofp-modal-row { display: flex; justify-content: space-between; gap: 8px; padding: 6px 9px; border-radius: 8px; background: var(--surface-2); font-size: 12px; font-variant-numeric: tabular-nums; }
.ofp-modal-foot { display: flex; justify-content: flex-end; gap: 6px; flex-wrap: wrap; margin-top: 10px; }

@keyframes ofp-rot { to { transform: rotate(360deg); } }

@media (max-width: 1020px) { .ofp-grid { grid-template-columns: 1fr; } .ofp-sticky { position: static; } }
@media (max-width: 640px) {
  .ofp { padding: 12px 10px 24px; }
  .ofp-form-grid { grid-template-columns: 1fr; }
  .ofp-catalog { grid-template-columns: repeat(auto-fill, minmax(106px, 1fr)); gap: 7px; }
}
`;

// ពណ៌ស្រទាប់ក្រោយសម្រាប់ទំនិញគ្មានរូប — ជ្រើសតាមឈ្មោះ ដូច្នេះទំនិញដដែលមានពណ៌ដដែលជានិច្ច
const PALETTE = [
  ['#2aa595', '#176f65'],
  ['#4d9fc2', '#0f6d8f'],
  ['#8cc63f', '#4d7c0f'],
  ['#e8b04a', '#c27a0e'],
  ['#ee8a80', '#b9382d'],
  ['#8b7fe0', '#5b4bc4'],
];
const colorFor = (name = '') => {
  let h = 0;
  for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
};

function ProductImage({ src, name }) {
  const [state, setState] = useState(src ? 'loading' : 'fallback');
  const imgRef = useRef(null);
  useEffect(() => setState(src ? 'loading' : 'fallback'), [src]);
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) setState('ready');
  }, [src]);
  const [c1, c2] = colorFor(name);
  return (
    <div className={`ofp-pimg ${state}`}>
      {state !== 'fallback' && src && (
        <img ref={imgRef} src={src} alt="" loading="lazy" decoding="async" onLoad={() => setState('ready')} onError={() => setState('fallback')} />
      )}
      {state === 'fallback' && (
        <div className="ofp-pph" style={{ '--c1': c1, '--c2': c2 }}>
          {(name || '?').trim().charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}

const TYPE_ICON = { pos_hold: CreditCard, delivery: Truck, pickup: Store };

export default function OrderFormPage() {
  const { lang } = useTranslation();
  const isKm = lang === 'km' || lang === 'kh';
  const navigate = useNavigate();
  const location = useLocation();
  const tr = (km, en) => (isKm ? km : en);

  const [hideOccupiedTables, setHideOccupiedTables] = useState(false);
  const [showExtraFields, setShowExtraFields] = useState(false);
  const [queueModalOpen, setQueueModalOpen] = useState(false);

  const [orderNo, setOrderNo] = useState(() => makeOrderNo());
  const [orderType, setOrderType] = useState('pos_hold'); // 'pos_hold' | 'delivery' | 'pickup'
  const [tables, setTables] = useState(DEFAULT_TABLES);
  const [tableName, setTableName] = useState('Table 01');
  const [newTableName, setNewTableName] = useState('');
  const [status, setStatus] = useState('pending'); // 'pending' | 'confirmed' | 'completed'

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [discount, setDiscount] = useState(0);

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(CATALOG_STEP);
  const [cart, setCart] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [recentOrders, setRecentOrders] = useState(() => loadSavedOrders());
  const [inspectOrder, setInspectOrder] = useState(null);

  // Invoice Modal State (PosInvoiceModal)
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [invoiceSlipData, setInvoiceSlipData] = useState(null);

  const searchRef = useRef(null);

  const selectableTables = useMemo(() => {
    const heldMap = (() => {
      try {
        return JSON.parse(localStorage.getItem(POS_TABLE_HOLDS_KEY) || '{}');
      } catch {
        return {};
      }
    })();

    const heldNames = new Set(
      Object.values(heldMap || {})
        .filter((h) => h && Array.isArray(h.items) && h.items.length > 0)
        .map((h) => String(h.table_name || '').trim().toLowerCase())
        .filter(Boolean),
    );

    return tables
      .map((tb) => {
        const nameStr = typeof tb === 'string' ? tb : tb?.name || '';
        const rawStatus = String(tb?.status || 'available').toLowerCase();
        const isHeld = heldNames.has(nameStr.trim().toLowerCase());
        const isOccupied = rawStatus === 'occupied' || rawStatus === 'reserved';
        const isBusy = isHeld || isOccupied;

        const busyKind = isHeld ? 'hold' : isOccupied ? 'occupied' : 'free';
        const busyLabel = isHeld
          ? tr('កំពុង Hold', 'Held')
          : rawStatus === 'reserved'
            ? tr('បានកក់', 'Reserved')
            : isOccupied
              ? tr('ជាប់ភ្ញៀវ', 'Occupied')
              : tr('ទំនេរ', 'Free');

        return {
          ...(typeof tb === 'object' ? tb : { id: nameStr, name: nameStr }),
          name: nameStr,
          isBusy,
          busyKind,
          busyLabel,
        };
      })
      .filter((tb) => (hideOccupiedTables ? !tb.isBusy : true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tables, recentOrders, isKm, hideOccupiedTables]);

  useEffect(() => {
    const current = selectableTables.find(
      (tb) => String(tb.name).toLowerCase() === String(tableName).toLowerCase(),
    );
    if (!current || current.isBusy) {
      const firstFree = selectableTables.find((tb) => !tb.isBusy);
      if (firstFree) {
        setTableName(firstFree.name);
      }
    }
  }, [selectableTables, tableName]);

  const currentTableMeta = useMemo(
    () => selectableTables.find((tb) => String(tb.name).toLowerCase() === String(tableName).toLowerCase()) || null,
    [selectableTables, tableName],
  );

  const fetchTables = async (preferredTable = null) => {
    try {
      const res = await listTables({ active_only: true });
      const list = extractList(res);
      if (list.length > 0) {
        setTables(list);
        if (preferredTable) {
          setTableName(preferredTable);
        } else {
          setTableName((prev) => (list.some((t) => t.name === prev) ? prev : list[0].name));
        }
      } else if (preferredTable) {
        setTableName(preferredTable);
      }
    } catch (err) {
      console.warn('Could not load tables from API, using defaults:', err);
      if (preferredTable) setTableName(preferredTable);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await listproduct();
      setProducts(extractList(res));
    } catch (err) {
      console.error('Error loading products in OrderFormPage:', err);
      toastr.error(tr('បរាជ័យ', 'Error'), tr('មិនអាចទាញយកទំនិញបានទេ', 'Failed to load products'));
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    const pickedTable = location.state?.selectedTable || null;
    if (pickedTable) {
      setTables((prev) => {
        const exists = prev.some((t) => (typeof t === 'string' ? t : t.name) === pickedTable);
        if (exists) return prev;
        return typeof prev[0] === 'string' ? [...prev, pickedTable] : [...prev, { id: Date.now(), name: pickedTable, status: 'available' }];
      });
      setTableName(pickedTable);
      setOrderType('pos_hold');
    }
    fetchTables(pickedTable);
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (inspectOrder) setInspectOrder(null);
        else if (queueModalOpen) setQueueModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspectOrder, queueModalOpen]);

  const handleCreateTable = async () => {
    const clean = newTableName.trim();
    if (!clean) return;
    try {
      const res = await createTable({ name: clean, zone: 'Main', capacity: 4, status: 'available', is_active: true });
      const created = res?.data || res || { id: Date.now(), name: clean, status: 'available' };
      setTables((prev) => (prev.some((t) => t.name.toLowerCase() === clean.toLowerCase()) ? prev : [...prev, created]));
      setTableName(created.name || clean);
      setNewTableName('');
      toastr.success(tr('បានបង្កើតតុ', 'Table Created'), tr(`តុ "${clean}" ត្រូវបានរក្សាទុក`, `Table "${clean}" saved`));
    } catch (err) {
      const msg = err?.response?.data?.message || tr('មិនអាចបង្កើតតុបានទេ', 'Failed to create table');
      toastr.error(tr('បរាជ័យ', 'Error'), msg);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => [p.name, p.title, p.sku, p.barcode].some((v) => String(v ?? '').toLowerCase().includes(q)));
  }, [products, search]);

  useEffect(() => setVisibleCount(CATALOG_STEP), [search]);

  const cartQty = useMemo(() => {
    const m = {};
    cart.forEach((it) => {
      m[String(it.id)] = it.qty;
    });
    return m;
  }, [cart]);

  const addToOrder = (p) => {
    const unitPrice = priceOf(p);
    const name = p.name || p.title || `Product #${p.id}`;
    const sku = p.sku || p.barcode || `ID #${p.id}`;

    setCart((prev) => {
      const idx = prev.findIndex((it) => String(it.id) === String(p.id));
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { id: p.id, name, sku, price: unitPrice, qty: 1 }];
    });
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && filteredProducts.length > 0) {
      e.preventDefault();
      addToOrder(filteredProducts[0]);
      setSearch('');
    }
  };

  const setQty = (id, val) => {
    const n = Math.max(1, Number(val) || 1);
    setCart((prev) => prev.map((it) => (String(it.id) === String(id) ? { ...it, qty: n } : it)));
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((it) => String(it.id) !== String(id)));
  };

  const clearForm = () => {
    setOrderNo(makeOrderNo());
    setCustomerName('');
    setCustomerPhone('');
    setAddress('');
    setNote('');
    setDiscount(0);
    setCart([]);
    setStatus('pending');
  };

  const subtotal = useMemo(() => cart.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.qty || 1), 0), [cart]);
  const discountAmt = Math.min(Math.max(0, Number(discount) || 0), subtotal);
  const grandTotal = Math.max(0, subtotal - discountAmt);
  const totalQty = useMemo(() => cart.reduce((sum, it) => sum + Number(it.qty || 1), 0), [cart]);

  const openOrderAsInvoice = (ord) => {
    if (!ord) return;

    const rawItems = Array.isArray(ord.items) ? ord.items : [];
    const mappedItems = rawItems.map((it, idx) => {
      const qty = Number(it.qty ?? it.quantity ?? 1);
      const unitPrice = Number(it.price ?? it.unit_price ?? 0);
      const lineTotal = Number(it.total_price ?? unitPrice * qty);
      return {
        product_id: it.id ?? it.product_id ?? idx + 1,
        product_name: it.name || it.product_name || `Item #${idx + 1}`,
        unit_price: Number(unitPrice.toFixed(2)),
        quantity: qty,
        total_price: Number(lineTotal.toFixed(2)),
      };
    });

    const sub = Number(ord.subtotal ?? mappedItems.reduce((sum, item) => sum + Number(item.total_price || 0), 0));
    const disc = Number(ord.discount ?? ord.discount_amount ?? 0);
    const tot = Number(ord.total ?? ord.total_amount ?? Math.max(sub - disc, 0));
    const refNo = ord.order_no || ord.order_number || orderNo;

    setInvoiceSlipData({
      is_check_bill: true,
      order_number: refNo,
      invoice_number: `INV-${refNo}`,
      created_at: ord.created_at || new Date().toISOString(),
      customer_name: ord.customer_name || customerName.trim() || 'Walk-in / Guest',
      customer_phone: ord.customer_phone || customerPhone.trim() || '',
      order_type: ord.order_type || orderType,
      table_name: (ord.order_type || orderType) !== 'delivery' ? ord.table_name || tableName || null : null,
      subtotal: Number(sub.toFixed(2)),
      discount_amount: Number(disc.toFixed(2)),
      tax_amount: 0,
      delivery_fee: 0,
      total_amount: Number(tot.toFixed(2)),
      payment_method: 'HOLD / UNPAID',
      amount_paid: 0,
      change_amount: 0,
      items: mappedItems,
    });

    setInspectOrder(null);
    setInvoiceModalOpen(true);
  };

  const handlePrintCurrentOrderInvoice = () => {
    if (cart.length === 0) {
      toastr.error(tr('ខ្វះទំនិញ', 'Empty Order'), tr('សូមជ្រើសរើសទំនិញយ៉ាងហោចណាស់ ១ មុខ', 'Please add at least one item'));
      return;
    }

    const activeTable = orderType === 'delivery' ? '' : tableName;
    openOrderAsInvoice({
      order_no: orderNo,
      order_type: orderType,
      table_name: activeTable,
      customer_name: customerName.trim() || 'Walk-in / Guest',
      customer_phone: customerPhone.trim(),
      subtotal,
      discount: discountAmt,
      total: grandTotal,
      items: cart,
      created_at: new Date().toISOString(),
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      toastr.error(tr('ខ្វះទំនិញ', 'Empty Order'), tr('សូមជ្រើសរើសទំនិញយ៉ាងហោចណាស់ ១ មុខ', 'Please add at least one item'));
      return;
    }

    const isDelivery = orderType === 'delivery';
    const activeTable = isDelivery ? '' : tableName;
    const matchedTableObj = isDelivery ? null : selectableTables.find((t) => String(t.name).toLowerCase() === String(activeTable).toLowerCase());

    if (!isDelivery && matchedTableObj?.isBusy) {
      toastr.error(
        tr('តុជាប់រវល់', 'Table Busy'),
        tr(`តុ "${activeTable}" កំពុង ${matchedTableObj.busyLabel} មិនអាចកត់បន្ថែមបានទេ`, `Table "${activeTable}" is ${matchedTableObj.busyLabel}`),
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        order_no: orderNo,
        order_type: orderType,
        table_name: activeTable,
        status,
        customer_name: customerName.trim() || 'Walk-in / Guest',
        customer_phone: customerPhone.trim(),
        address: isDelivery ? address.trim() : '',
        note: note.trim(),
        subtotal,
        discount: discountAmt,
        total: grandTotal,
        items: cart,
        created_at: new Date().toISOString(),
      };

      const nextList = [payload, ...recentOrders];
      setRecentOrders(nextList);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));

      if (!isDelivery && activeTable) saveTableHoldEntry(matchedTableObj, payload);

      toastr.success(
        tr('បានទុក Order សម្រាប់ POS', 'Order Held for POS'),
        isKm
          ? isDelivery
            ? `Order ដឹកជញ្ជូន ${orderNo} ត្រូវបានរក្សាទុក ដើម្បីបន្ត Pay នៅ POS`
            : `Order ${orderNo}${activeTable ? ` (${activeTable})` : ''} ត្រូវបានរៀបចំទុកឱ្យ Cashier គិតលុយ`
          : isDelivery
            ? `Delivery order ${orderNo} saved and ready for POS payment`
            : `Order ${orderNo}${activeTable ? ` (${activeTable})` : ''} is ready for Cashier checkout`,
      );
      clearForm();
    } catch (err) {
      console.error('Error saving order form:', err);
      toastr.error(tr('បរាជ័យ', 'Error'), tr('មិនអាចរក្សាទុក Order បានទេ', 'Failed to save order'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendToPos = (ord) => {
    const normalizedOrder = ord?.order_type === 'delivery' ? { ...ord, table_name: '' } : ord;

    try {
      localStorage.setItem(POS_TRANSFER_KEY, JSON.stringify(normalizedOrder));
      removeTableHoldEntry(normalizedOrder);
      const remaining = recentOrders.filter((o) => o.order_no !== ord.order_no);
      setRecentOrders(remaining);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
    } catch {
      // ignore storage quota errors
    }

    setQueueModalOpen(false);
    setInspectOrder(null);

    toastr.info(
      tr('កំពុងបើកនៅ POS', 'Opening in POS'),
      isKm
        ? normalizedOrder.order_type === 'delivery'
          ? `បញ្ជូន Order ដឹកជញ្ជូន ${normalizedOrder.order_no} ទៅ POS ដើម្បី Pay`
          : `ហៅ Order ${normalizedOrder.order_no} មកគិតលុយនៅ POS`
        : `Loading ${normalizedOrder.order_no} into POS for checkout`,
    );
    navigate('/orders', { state: { transferOrder: normalizedOrder } });
  };

  const askDanger = (title, text, confirmText) =>
    sweetConfirm({ title, text, confirmText, cancelText: tr('បោះបង់', 'Cancel'), type: 'danger' });

  const handleDeleteRecent = async (orderNumber) => {
    const ok = await askDanger(
      tr('លុប Order នេះ?', 'Delete this order?'),
      tr(`Order ${orderNumber} នឹងត្រូវលុបពីបញ្ជីរង់ចាំ`, `Order ${orderNumber} will be removed from the hold queue`),
      tr('លុប', 'Delete'),
    );
    if (!ok) return;
    const target = recentOrders.find((o) => o.order_no === orderNumber);
    if (target) removeTableHoldEntry(target);
    const next = recentOrders.filter((o) => o.order_no !== orderNumber);
    setRecentOrders(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    if (inspectOrder?.order_no === orderNumber) setInspectOrder(null);
  };

  const handleClearQueue = async () => {
    const ok = await askDanger(
      tr('លុបបញ្ជីទាំងអស់?', 'Clear the whole queue?'),
      tr(`Order រង់ចាំទាំង ${recentOrders.length} នឹងត្រូវលុប`, `All ${recentOrders.length} held orders will be removed`),
      tr('លុបទាំងអស់', 'Clear all'),
    );
    if (!ok) return;
    setRecentOrders([]);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(POS_TABLE_HOLDS_KEY);
  };

  const TYPE_LABEL = {
    pos_hold: 'POS Hold',
    delivery: tr('ដឹកជញ្ជូន', 'Delivery'),
    pickup: tr('មកយកផ្ទាល់', 'Pickup'),
  };
  const STATUS_LABEL = {
    pending: tr('រង់ចាំ', 'Pending'),
    confirmed: tr('រៀបចំរួច', 'Confirmed'),
    completed: tr('រួចរាល់', 'Completed'),
  };
  const typeIndex = { pos_hold: 0, delivery: 1, pickup: 2 }[orderType] ?? 0;
  const shownProducts = filteredProducts.slice(0, visibleCount);
  const remaining = filteredProducts.length - shownProducts.length;
  const timeOf = (iso) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="ofp">
        <div className="ofp-top">
          <div className="ofp-head-l">
            <div className="ofp-head-ico">
              <ClipboardList size={19} strokeWidth={2} />
            </div>
            <div>
              <div className="ofp-titlerow">
                <h2 className="ofp-title">{tr('កត់ Order ទុកសម្រាប់ POS (POS Hold)', 'POS Hold Order Form')}</h2>
                <span className="ofp-pill">{orderNo}</span>
                {orderType !== 'delivery' && tableName && (
                  <span className={`ofp-pill${currentTableMeta?.isBusy ? ' busy' : ''}`}>
                    {tableName} {currentTableMeta?.isBusy ? `· ${currentTableMeta.busyLabel}` : ''}
                  </span>
                )}
                {orderType === 'delivery' && (
                  <span className="ofp-pill">
                    <Truck size={11} />
                    {tr('ដឹកជញ្ជូន (មិនប្រើតុ)', 'Delivery (No Table)')}
                  </span>
                )}
              </div>
              <p className="ofp-sub">
                {tr(
                  'រៀបចំបញ្ជីទំនិញ និងតុទុកជាមុន ដើម្បីឱ្យ Cashier ហៅមកបន្តគិតលុយនៅតុ POS បានភ្លាមៗ',
                  'Prepare table & customer items in advance so the Cashier can check out quickly at POS',
                )}
              </p>
            </div>
          </div>

          <div className="ofp-actions">
            <button type="button" className="ofp-btn" onClick={() => setQueueModalOpen(true)}>
              <History size={13} />
              {tr('POS Hold Queue', 'POS Hold Queue')}
              <span className="ofp-count">{recentOrders.length}</span>
            </button>

            <button
              type="button"
              className="ofp-btn"
              onClick={() => {
                if (orderType !== 'delivery') fetchTables();
                fetchProducts();
              }}
              disabled={loadingProducts}
            >
              <RefreshCw size={13} className={loadingProducts ? 'ofp-spin' : ''} />
              {tr('ផ្ទុកទំនិញឡើងវិញ', 'Reload Products')}
            </button>

            <button type="button" className="ofp-btn" onClick={handlePrintCurrentOrderInvoice} disabled={cart.length === 0}>
              <Printer size={13} />
              Print Slip
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="ofp-grid">
          {/* Left Column */}
          <div className="ofp-stack">
            <section className="ofp-card">
              <div className="ofp-card-head">
                <h4>
                  <User size={14} /> {tr('ព័ត៌មាន Order & អតិថិជន', 'Order & Customer Info')}
                </h4>
              </div>

              <div className="ofp-seg" data-i={typeIndex} role="group" aria-label="Order type">
                <span className="ofp-thumb-seg" />
                {['pos_hold', 'delivery', 'pickup'].map((k) => {
                  const Icon = TYPE_ICON[k];
                  return (
                    <button key={k} type="button" className={orderType === k ? 'on' : ''} aria-pressed={orderType === k} onClick={() => setOrderType(k)}>
                      <Icon size={13} />
                      {k === 'pos_hold' ? tr('POS Hold (ទុកគិតលុយ)', 'POS Hold') : TYPE_LABEL[k]}
                    </button>
                  );
                })}
              </div>

              {orderType === 'pos_hold' && (
                <div className="ofp-callout">
                  <Clock size={13} />
                  <span>
                    {tr(
                      'Order នេះនឹងត្រូវរក្សាទុកក្នុងបញ្ជី POS Hold ដើម្បីឱ្យ Cashier ចុច "បន្តគិតលុយនៅ POS" ពេលអតិថិជនមកដល់តុគិតលុយ។',
                      'Saved orders stay in POS Hold so the Cashier can load them directly into POS for payment.',
                    )}
                  </span>
                </div>
              )}

              {orderType === 'delivery' && (
                <div className="ofp-callout">
                  <Truck size={13} />
                  <span>
                    {tr(
                      'សម្រាប់ Delivery មិនបាច់ជ្រើសរើសតុទេ — ពេលផ្ញើទៅ POS អ្នកអាចចុច Pay ធ្វើការទូទាត់បានភ្លាមៗ។',
                      'No table selection is needed for Delivery — once sent to POS, you can proceed straight to Pay.',
                    )}
                  </span>
                </div>
              )}

              {orderType !== 'delivery' && (
                <div>
                  <label className="ofp-lab">
                    <Utensils size={12} /> {tr('ជ្រើសរើសតុ / បង្កើតតុថ្មី', 'Select or Create Table')}
                  </label>
                  <div className="ofp-tables" role="group" aria-label="Tables">
                    {selectableTables.map((tb) => {
                      const on = !tb.isBusy && String(tb.name).toLowerCase() === String(tableName).toLowerCase();
                      return (
                        <button
                          key={tb.id ?? tb.name}
                          type="button"
                          disabled={tb.isBusy}
                          aria-disabled={tb.isBusy}
                          aria-pressed={on}
                          className={`ofp-tbl${on ? ' on' : ''}${tb.isBusy ? ` busy ${tb.busyKind}` : ''}`}
                          onClick={() => {
                            if (!tb.isBusy) setTableName(tb.name);
                          }}
                          title={tb.isBusy ? `${tb.name} (${tb.busyLabel})` : tb.name}
                        >
                          <span className="ofp-tbl-ico">
                            {tb.isBusy ? <Lock size={12} /> : <Utensils size={12} />}
                          </span>
                          <span style={{ minWidth: 0 }}>
                            <b title={tb.name}>{tb.name}</b>
                            <small>{tb.busyLabel}</small>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="ofp-newrow">
                    <input
                      className="ofp-in"
                      type="text"
                      value={newTableName}
                      onChange={(e) => setNewTableName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleCreateTable();
                        }
                      }}
                      placeholder={tr('ឈ្មោះតុថ្មី...', 'New table name...')}
                      aria-label={tr('ឈ្មោះតុថ្មី', 'New table name')}
                    />
                    <button type="button" className="ofp-btn primary" style={{ flexShrink: 0 }} onClick={handleCreateTable}>
                      <Plus size={14} strokeWidth={2.4} /> {tr('បង្កើតតុ', 'Add')}
                    </button>
                  </div>

                  <div className="ofp-meta">
                    {currentTableMeta?.isBusy ? (
                      <span className="ofp-note-busy">
                        <Lock size={11} />
                        {tr(
                          `តុ "${currentTableMeta.name}" កំពុង ${currentTableMeta.busyLabel} (មិនអាចចុចបាន)`,
                          `"${currentTableMeta.name}" is ${currentTableMeta.busyLabel} (locked)`,
                        )}
                      </span>
                    ) : (
                      <span>{tr('តុទំនេរសម្រាប់កត់ Order', 'Available table for ordering')}</span>
                    )}
                    <button type="button" className={`ofp-toggle${hideOccupiedTables ? ' on' : ''}`} aria-pressed={hideOccupiedTables} onClick={() => setHideOccupiedTables((prev) => !prev)}>
                      {hideOccupiedTables
                        ? tr('លាក់តុជាប់រវល់ (បង្ហាញទាំងអស់)', 'Hiding busy tables (Show all)')
                        : tr('លាក់តុជាប់រវល់', 'Hide busy tables')}
                    </button>
                  </div>
                </div>
              )}

              {/* Toggle បិទ/បើក ព័ត៌មានអតិថិជន និងកំណត់ចំណាំ */}
              <div className="ofp-extra-bar">
                <span style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 600 }}>
                  {tr('ព័ត៌មានអតិថិជន · ស្ថានភាព · បញ្ចុះតម្លៃ · កំណត់ចំណាំ', 'Customer Info · Status · Discount · Notes')}
                </span>
                <button
                  type="button"
                  className={`ofp-toggle${showExtraFields || orderType === 'delivery' ? ' on' : ''}`}
                  aria-expanded={showExtraFields || orderType === 'delivery'}
                  onClick={() => setShowExtraFields((prev) => !prev)}
                >
                  <SlidersHorizontal size={11} />
                  {showExtraFields || orderType === 'delivery'
                    ? tr('បិទព័ត៌មាន', 'Hide info')
                    : tr('បើកព័ត៌មាន', 'Show info')}
                </button>
              </div>

              {(showExtraFields || orderType === 'delivery') && (
                <div className="ofp-form-grid">
                  <div>
                    <label className="ofp-lab" htmlFor="ofp-cname">
                      <User size={12} /> {tr('ឈ្មោះអតិថិជន', 'Customer Name')}
                    </label>
                    <input id="ofp-cname" className="ofp-in" type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder={tr('ឧ. សុខា / Customer name', 'Enter customer name')} />
                  </div>

                  <div>
                    <label className="ofp-lab" htmlFor="ofp-cphone">
                      <Phone size={12} /> {tr('លេខទូរសព្ទ', 'Phone Number')}
                    </label>
                    <input id="ofp-cphone" className="ofp-in" type="text" inputMode="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="012 345 678" />
                  </div>

                  <div>
                    <label className="ofp-lab" htmlFor="ofp-status">
                      {tr('ស្ថានភាព Order', 'Order Status')}
                    </label>
                    <select id="ofp-status" className="ofp-sel" value={status} onChange={(e) => setStatus(e.target.value)}>
                      <option value="pending">{tr('រង់ចាំគិតលុយ (Pending)', 'Pending')}</option>
                      <option value="confirmed">{tr('រៀបចំរួច (Confirmed)', 'Confirmed')}</option>
                      <option value="completed">{tr('រួចរាល់ (Completed)', 'Completed')}</option>
                    </select>
                  </div>

                  <div>
                    <label className="ofp-lab" htmlFor="ofp-disc">
                      {tr('បញ្ចុះតម្លៃ ($)', 'Discount ($)')}
                    </label>
                    <input id="ofp-disc" className="ofp-in" type="number" step="0.01" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} />
                  </div>

                  {orderType === 'delivery' && (
                    <div className="ofp-full">
                      <label className="ofp-lab" htmlFor="ofp-addr">
                        <MapPin size={12} /> {tr('អាសយដ្ឋានដឹកជញ្ជូន / ទីតាំង', 'Delivery Address / Location')}
                      </label>
                      <input
                        id="ofp-addr"
                        className="ofp-in"
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder={tr('សង្កាត់/ខណ្ឌ ឬទីតាំងដឹកជញ្ជូន...', 'Street, commune, district or landmark...')}
                      />
                    </div>
                  )}

                  <div className="ofp-full">
                    <label className="ofp-lab" htmlFor="ofp-note">
                      <FileText size={12} /> {tr('កំណត់ចំណាំសម្រាប់ Cashier', 'Notes for Cashier')}
                    </label>
                    <textarea
                      id="ofp-note"
                      className="ofp-ta"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={tr('ឧ. ទំនិញរៀបចំដាក់តុ/កន្ត្រករួចរាល់ ឬកំណត់ចំណាំពិសេស...', 'Items prepared for table/basket, special notes for cashier...')}
                    />
                  </div>
                </div>
              )}
            </section>

            <section className="ofp-card">
              <div className="ofp-card-head">
                <h4>
                  <ShoppingBag size={14} /> {tr('ជ្រើសរើសទំនិញពី Catalog', 'Pick Items from Catalog')}
                </h4>
                <span className="ofp-count">
                  {filteredProducts.length} {tr('មុខ', 'items')}
                </span>
              </div>

              <div className="ofp-search">
                <Search size={14} />
                <input
                  ref={searchRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={tr('ស្វែងរកឈ្មោះទំនិញ ឬ SKU...', 'Search product name or SKU...')}
                  aria-label={tr('ស្វែងរកទំនិញ', 'Search products')}
                />
                {search && (
                  <button type="button" className="ofp-x" onClick={() => setSearch('')} aria-label="Clear search">
                    <X size={13} />
                  </button>
                )}
              </div>

              {shownProducts.length === 0 ? (
                <div className="ofp-empty">
                  <div className="ofp-emptyico">
                    <ShoppingBag size={18} strokeWidth={1.8} />
                  </div>
                  {loadingProducts ? tr('កំពុងទាញយកទំនិញ...', 'Loading products...') : tr('រកមិនឃើញទំនិញទេ', 'No matching product')}
                </div>
              ) : (
                <>
                  <div className="ofp-catalog">
                    {shownProducts.map((p, i) => {
                      const pr = priceOf(p);
                      const name = p.name || p.title || `#${p.id}`;
                      const inCart = cartQty[String(p.id)] || 0;
                      const stock = stockOf(p);
                      return (
                        <button type="button" key={p.id} className={`ofp-pcard${inCart > 0 ? ' in' : ''}`} style={{ '--i': i }} onClick={() => addToOrder(p)} aria-label={`${name} $${pr.toFixed(2)}`}>
                          <div style={{ position: 'relative' }}>
                            <ProductImage src={resolveProductImage(p)} name={name} />
                            {inCart > 0 && <span className="ofp-pqty">{qtyText(inCart)}</span>}
                            <span className={`ofp-pstock${stock <= 0 ? ' out' : ''}`}>
                              {tr('ស្តុក', 'Stock')} {qtyText(stock)}
                            </span>
                          </div>
                          <div className="ofp-pinfo">
                            <div className="ofp-pname" title={name}>
                              {name}
                            </div>
                            <div className="ofp-psku">{p.sku || p.barcode || `#${p.id}`}</div>
                            <div className="ofp-prow">
                              <span className="ofp-price">${pr.toFixed(2)}</span>
                              <span className="ofp-padd">
                                <Plus size={13} strokeWidth={2.5} />
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {remaining > 0 && (
                    <button type="button" className="ofp-more" onClick={() => setVisibleCount((c) => c + CATALOG_STEP)}>
                      <ChevronDown size={14} /> {tr(`បង្ហាញបន្ថែម (នៅសល់ ${remaining} មុខ)`, `Show more (${remaining} left)`)}
                    </button>
                  )}
                </>
              )}
            </section>
          </div>

          {/* Right Column */}
          <div className="ofp-stack ofp-sticky">
            <section className="ofp-card">
              <div className="ofp-card-head">
                <h4>
                  <ClipboardList size={14} /> {tr('ទំនិញក្នុង Order', 'Order Items')}
                  <span className="ofp-count">{cart.length}</span>
                </h4>
                {cart.length > 0 && (
                  <button type="button" className="ofp-link" onClick={() => setCart([])}>
                    {tr('សម្អាតទាំងអស់', 'Clear all')}
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="ofp-empty" style={{ marginBottom: 10 }}>
                  <div className="ofp-emptyico">
                    <ShoppingBag size={18} strokeWidth={1.8} />
                  </div>
                  {tr('ចុចលើទំនិញនៅផ្នែក Catalog ដើម្បីបញ្ចូលទៅក្នុង Order', 'Click any product in the catalog to add it to this order')}
                </div>
              ) : (
                <div className="ofp-items">
                  {cart.map((it) => (
                    <div className="ofp-row" key={it.id}>
                      <div className="ofp-row-l">
                        <b title={it.name}>{it.name}</b>
                        <small>
                          {it.sku} · ${Number(it.price || 0).toFixed(2)}
                        </small>
                      </div>

                      <div className="ofp-row-r">
                        <div className="ofp-stepper">
                          <button type="button" onClick={() => setQty(it.id, it.qty - 1)} aria-label="Decrease quantity">
                            <Minus size={11} />
                          </button>
                          <input type="number" min="1" value={it.qty} onChange={(e) => setQty(it.id, e.target.value)} aria-label="Quantity" />
                          <button type="button" onClick={() => setQty(it.id, it.qty + 1)} aria-label="Increase quantity">
                            <Plus size={11} />
                          </button>
                        </div>

                        <span className="ofp-line-tot">${(Number(it.price || 0) * Number(it.qty || 1)).toFixed(2)}</span>

                        <button type="button" className="ofp-del" onClick={() => removeItem(it.id)} aria-label="Remove item">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="ofp-sum">
                <div className="ofp-sum-line">
                  <span>{tr('ចំនួនសរុប', 'Total Quantity')}</span>
                  <strong>{qtyText(totalQty)}</strong>
                </div>
                <div className="ofp-sum-line">
                  <span>{tr('សរុបបឋម (Subtotal)', 'Subtotal')}</span>
                  <strong>${subtotal.toFixed(2)}</strong>
                </div>
                {discountAmt > 0 && (
                  <div className="ofp-sum-line neg">
                    <span>{tr('បញ្ចុះតម្លៃ (Discount)', 'Discount')}</span>
                    <strong>-${discountAmt.toFixed(2)}</strong>
                  </div>
                )}
                <div className="ofp-sum-total">
                  <span>{tr('សរុបរួម (Total)', 'Grand Total')}</span>
                  <span>${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <button type="submit" className="ofp-btn primary" style={{ width: '100%', height: 38, fontSize: 12.5 }} disabled={submitting || cart.length === 0}>
                {submitting ? <Loader2 size={14} className="ofp-spin" /> : <CheckCircle2 size={14} />}
                {isKm
                  ? submitting
                    ? 'កំពុងរក្សាទុក...'
                    : orderType === 'delivery'
                      ? `រក្សាទុក Order ដឹកជញ្ជូន (${orderNo})`
                      : `ទុកជា POS Hold (${orderNo})`
                  : submitting
                    ? 'Saving...'
                    : `Hold for POS (${orderNo})`}
              </button>
            </section>
          </div>
        </form>

        {/* POS Hold Queue Modal */}
        {queueModalOpen && (
          <div className="ofp-ovl" onClick={() => setQueueModalOpen(false)}>
            <div className="ofp-modal" role="dialog" aria-modal="true" aria-label="POS Hold Queue" onClick={(e) => e.stopPropagation()}>
              <div className="ofp-card-head">
                <h4>
                  <History size={14} /> {tr('បញ្ជី Order រង់ចាំ Cashier គិតលុយ', 'POS Hold Queue')}
                  <span className="ofp-count">{recentOrders.length}</span>
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {recentOrders.length > 0 && (
                    <button type="button" className="ofp-link" onClick={handleClearQueue}>
                      {tr('លុបបញ្ជីទាំងអស់', 'Clear list')}
                    </button>
                  )}
                  <button type="button" className="ofp-close" onClick={() => setQueueModalOpen(false)} aria-label="Close">
                    <X size={14} />
                  </button>
                </div>
              </div>

              {recentOrders.length === 0 ? (
                <div className="ofp-empty">
                  <div className="ofp-emptyico">
                    <History size={18} strokeWidth={1.8} />
                  </div>
                  {tr('មិនទាន់មាន Order រង់ចាំគិតលុយនៅ POS ទេ', 'No held orders waiting for POS checkout')}
                </div>
              ) : (
                <div className="ofp-recent-list">
                  {recentOrders.map((ord) => {
                    const QIcon = TYPE_ICON[ord.order_type] || CreditCard;
                    return (
                      <div className="ofp-recent-item" key={ord.order_no}>
                        <div className="ofp-recent-l">
                          <span className="ofp-qico">
                            <QIcon size={15} />
                          </span>
                          <div className="ofp-recent-meta">
                            <b>{ord.order_no}</b>
                            <span className="tags">
                              {ord.table_name && ord.order_type !== 'delivery' && <span className="ofp-tag">{ord.table_name}</span>}
                              <span className="ofp-tag">{TYPE_LABEL[ord.order_type] || ord.order_type}</span>
                              <span className={`ofp-tag ${ord.status}`}>{STATUS_LABEL[ord.status] || ord.status}</span>
                            </span>
                            <small>
                              {ord.customer_name}
                              {ord.customer_phone ? ` · ${ord.customer_phone}` : ''}
                              {ord.address ? ` · ${ord.address}` : ''}
                              {` · ${ord.items?.length || 0} ${tr('មុខ', 'items')}`}
                              {timeOf(ord.created_at) ? ` · ${timeOf(ord.created_at)}` : ''}
                            </small>
                          </div>
                        </div>

                        <div className="ofp-recent-r">
                          <span className="ofp-recent-amt">${Number(ord.total || 0).toFixed(2)}</span>
                          <button type="button" className="ofp-btn sm" onClick={() => setInspectOrder(ord)}>
                            <Eye size={12} /> {tr('មើល', 'View')}
                          </button>
                          <button type="button" className="ofp-btn sm primary" onClick={() => handleSendToPos(ord)}>
                            <Send size={12} /> {tr('បន្តគិតលុយនៅ POS', 'Checkout at POS')}
                          </button>
                          <button type="button" className="ofp-del" onClick={() => handleDeleteRecent(ord.order_no)} aria-label="Delete order">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Inspect Order Modal */}
        {inspectOrder && (
          <div className="ofp-ovl" style={{ zIndex: 95 }} onClick={() => setInspectOrder(null)}>
            <div className="ofp-modal" role="dialog" aria-modal="true" aria-label={inspectOrder.order_no} onClick={(e) => e.stopPropagation()}>
              <div className="ofp-card-head">
                <h4>
                  <ClipboardList size={14} /> {inspectOrder.order_no}
                </h4>
                <button type="button" className="ofp-close" onClick={() => setInspectOrder(null)} aria-label="Close">
                  <X size={14} />
                </button>
              </div>

              <div className="ofp-infolist">
                {inspectOrder.table_name && inspectOrder.order_type !== 'delivery' && (
                  <div>
                    <strong>{tr('តុ៖', 'Table:')}</strong> {inspectOrder.table_name}
                  </div>
                )}
                <div>
                  <strong>{tr('អតិថិជន៖', 'Customer:')}</strong> {inspectOrder.customer_name}
                  {inspectOrder.customer_phone ? ` (${inspectOrder.customer_phone})` : ''}
                </div>
                {inspectOrder.address && (
                  <div>
                    <strong>{tr('ទីតាំង/អាសយដ្ឋាន៖', 'Location/Address:')}</strong> {inspectOrder.address}
                  </div>
                )}
                {inspectOrder.note && (
                  <div>
                    <strong>{tr('កំណត់ចំណាំ៖', 'Note:')}</strong> {inspectOrder.note}
                  </div>
                )}
              </div>

              <div className="ofp-modal-list">
                {(inspectOrder.items || []).map((it, idx) => (
                  <div className="ofp-modal-row" key={`${it.id}-${idx}`}>
                    <span>
                      <strong>{it.name}</strong> × {qtyText(it.qty)}
                    </span>
                    <strong>${(Number(it.price || 0) * Number(it.qty || 1)).toFixed(2)}</strong>
                  </div>
                ))}
              </div>

              <div className="ofp-sum-total">
                <span>{tr('សរុបរួម', 'Total')}</span>
                <span>${Number(inspectOrder.total || 0).toFixed(2)}</span>
              </div>

              <div className="ofp-modal-foot">
                <button type="button" className="ofp-btn sm" onClick={() => openOrderAsInvoice(inspectOrder)}>
                  <Printer size={12} /> {tr('បោះពុម្ព Invoice', 'Print Invoice')}
                </button>
                <button type="button" className="ofp-btn sm primary" onClick={() => handleSendToPos(inspectOrder)}>
                  <Send size={12} /> {tr('បន្តគិតលុយនៅ POS', 'Checkout at POS')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Invoice Modal (PosInvoiceModal) */}
        <PosInvoiceModal isOpen={invoiceModalOpen} onClose={() => setInvoiceModalOpen(false)} invoiceData={invoiceSlipData} shopInfo={SHOP_INFO} autoPrint={false} />
      </div>
    </Layout>
  );
}