// src/pages/purchases/PurchaseFormModal.jsx
// Shared form used by CreatePurchaseModal and EditPurchaseModal  (compact layout)
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { X, Plus, Minus, Trash2, Save, Sparkles, UserCheck, Receipt, Pencil, AlertCircle, Loader2, ArrowRight, Package, Search, ChevronDown, Check } from 'lucide-react';
import { createPurchase, updatePurchase, getSuppliers } from '../../services/purchaseService';
import { listproduct } from '../../services/productService';
import api from '../../services/api';

const extractArray = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.suppliers)) return res.suppliers;
  if (Array.isArray(res?.products)) return res.products;
  return [];
};

const mergeById = (arr1 = [], arr2 = []) => {
  const map = new Map();
  [...arr1, ...arr2].forEach((item) => {
    if (item && item.id !== undefined && item.id !== null) map.set(String(item.id), item);
  });
  return Array.from(map.values());
};

const getStockQty = (p) => {
  const raw = p?.stock_quantity ?? p?.stock ?? p?.qty ?? p?.quantity ?? 0;
  const num = Number(raw);
  return Number.isNaN(num) ? 0 : num;
};

const getAlertQty = (p) => {
  const raw = p?.alert_quantity ?? p?.min_stock ?? p?.reorder_level ?? 0;
  const num = Number(raw);
  return Number.isNaN(num) ? 0 : num;
};

const getLoggedInUser = () => {
  let id = null;
  let name = localStorage.getItem('user_name') || '';
  try {
    const directId = localStorage.getItem('user_id') || localStorage.getItem('userId') || localStorage.getItem('id');
    if (directId && !isNaN(Number(directId))) id = Number(directId);

    for (const k of ['user', 'auth_user', 'userData', 'profile']) {
      const raw = localStorage.getItem(k);
      if (raw) {
        const parsed = JSON.parse(raw);
        const foundId = parsed?.id || parsed?.user?.id || parsed?.data?.id;
        const foundName = parsed?.name || parsed?.user?.name || parsed?.data?.name;
        if (!id && foundId && !isNaN(Number(foundId))) id = Number(foundId);
        if (!name && foundName) name = foundName;
      }
    }

    if (!id) {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (token && token.split('.').length === 3) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const subId = payload?.sub || payload?.user_id || payload?.id;
        if (subId && !isNaN(Number(subId))) id = Number(subId);
      }
    }
  } catch (e) {
    console.error('Error reading logged in user:', e);
  }
  return { id, name: name || 'Admin' };
};

const NONE = [];
const EMPTY_FORM = { purchase_number: '', supplier_id: '', payment_method: 'cash', status: 'completed', discount: '0', tax: '0', notes: '' };

const makeNumber = () => {
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `PUR-${d}-${Math.floor(1000 + Math.random() * 9000)}`;
};

const PAYMENTS = [
  { key: 'cash', label: 'Cash' },
  { key: 'khqr', label: 'KHQR / ABA' },
  { key: 'bank', label: 'Bank' },
  { key: 'credit', label: 'Credit' },
];

const buildRowFromProduct = (prod, extra = {}) => ({
  id: extra.id,
  product_id: String(prod?.id ?? extra.product_id ?? ''),
  product_name: prod?.name || prod?.title || extra.product_name || '',
  sku: prod?.sku || extra.sku || '',
  unit_cost: extra.unit_cost !== undefined && extra.unit_cost !== '' ? String(extra.unit_cost) : String(prod?.cost_price ?? prod?.unit_cost ?? '0.00'),
  quantity: Number(extra.quantity ?? 1) || 1,
});

const css = `
.pfm-ovl {
  --surface: #ffffff; --surface-2: #f7fbfa; --surface-3: #eef5f3; --ink: #0f1f1d; --muted: #627a77; --line: #e2ece9; --line-hover: #c7ddd7;
  --teal: #0f766e; --teal-d: #0b5e58; --teal-soft: rgba(15,118,110,.12);
  position: fixed; inset: 0; z-index: 2200; display: flex; align-items: center; justify-content: center; padding: 14px;
  background: rgba(8,25,23,.58); backdrop-filter: blur(5px);
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif; font-size: 12.5px; color: var(--ink); text-align: left; animation: pfm-fade .18s ease;
}
html.dark .pfm-ovl, body.dark .pfm-ovl, [data-theme="dark"] .pfm-ovl, .dark .pfm-ovl {
  --surface: #11211f; --surface-2: #162926; --surface-3: #1c3330; --ink: #ecfdf5; --muted: #8ca8a3; --line: #1f3834; --line-hover: #2b4c47;
  --teal: #2dd4bf; --teal-d: #34d399; --teal-soft: rgba(45,212,191,.15); color-scheme: dark;
}
.pfm-ovl *, .pfm-ovl *::before, .pfm-ovl *::after { box-sizing: border-box; }
.pfm-ovl h3, .pfm-ovl h4, .pfm-ovl p { margin: 0; font-family: inherit; }
.pfm-ovl button:focus-visible, .pfm-ovl input:focus-visible, .pfm-ovl select:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

.pfm-modal { width: 100%; max-width: 940px; max-height: 94vh; display: flex; flex-direction: column; background: var(--surface); border: 1px solid var(--line); border-radius: 20px; overflow: hidden; box-shadow: 0 28px 65px rgba(0,0,0,.36); animation: pfm-pop .22s cubic-bezier(.2,.8,.2,1); }

.pfm-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 11px 18px; color: #fff; flex-shrink: 0; background: radial-gradient(260px 100px at 100% 0%, rgba(200,241,105,.22), transparent 65%), linear-gradient(145deg,#0f2d2e,#0a1f20); }
.pfm-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.pfm-ico { width: 36px; height: 36px; border-radius: 11px; background: rgba(200,241,105,.18); color: #d9ff85; display: grid; place-items: center; flex-shrink: 0; }
.pfm-head h3 { font-size: 15px; font-weight: 800; letter-spacing: -.2px; color: #fff; } .pfm-head p { font-size: 11.5px; color: rgba(244,250,248,.72); margin-top: 1px; }
.pfm-close { all: unset; cursor: pointer; width: 30px; height: 30px; border-radius: 50%; background: rgba(255,255,255,.13); color: #fff; display: grid; place-items: center; transition: all .18s; flex-shrink: 0; }
.pfm-close:hover { background: rgba(255,255,255,.24); transform: rotate(90deg); }

.pfm-body { padding: 14px 18px; overflow-y: auto; display: grid; gap: 12px; background: var(--surface); }
.pfm-err { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 11px; background: rgba(225,29,72,.1); border: 1px solid rgba(225,29,72,.28); color: #be123c; font-size: 12.5px; font-weight: 600; }
html.dark .pfm-err, .dark .pfm-err { color: #fda4af; }

.pfm-card { padding: 12px 14px; border-radius: 14px; background: var(--surface-2); border: 1px solid var(--line); }
.pfm-card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; min-height: 22px; }
.pfm-card h4 { font-size: 12px; font-weight: 800; color: var(--teal); text-transform: uppercase; letter-spacing: .4px; display: flex; align-items: center; gap: 6px; }
.pfm-count { padding: 1px 8px; border-radius: 99px; font-size: 11px; font-weight: 700; background: var(--teal-soft); color: var(--teal); text-transform: none; letter-spacing: 0; }

.pfm-info { display: grid; grid-template-columns: 1.15fr 1.25fr 1.2fr 1fr; gap: 10px; }
.pfm-lab { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11.5px; font-weight: 700; margin-bottom: 4px; } .pfm-lab em { color: #e11d48; font-style: normal; margin-left: 2px; }
.pfm-link { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 700; color: var(--teal); } .pfm-link:hover { text-decoration: underline; } .pfm-link.danger { color: #e11d48; }
.pfm-in { width: 100%; height: 36px; padding: 0 11px; border-radius: 10px; border: 1.5px solid var(--line); background: var(--surface); color: var(--ink); font-family: inherit; font-size: 12.5px; font-weight: 500; transition: border-color .15s, box-shadow .15s; }
.pfm-in:focus { outline: none; border-color: var(--teal); box-shadow: 0 0 0 3px var(--teal-soft); }
textarea.pfm-in { height: auto; min-height: 66px; padding: 8px 11px; resize: vertical; }
.pfm-seg { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 3px; padding: 3px; border-radius: 10px; background: var(--surface-3); border: 1px solid var(--line); }
.pfm-seg button { all: unset; cursor: pointer; height: 28px; border-radius: 7px; font-size: 11.5px; font-weight: 700; color: var(--muted); text-align: center; transition: all .14s; white-space: nowrap; }
.pfm-seg button:hover { color: var(--ink); } .pfm-seg button.on { background: var(--surface); color: var(--ink); box-shadow: 0 2px 6px rgba(0,0,0,.08); }
.pfm-seg button.on.good { color: #15803d; } .pfm-seg button.on.warn { color: #b45309; } .pfm-seg button.on.bad { color: #be123c; }
html.dark .pfm-seg button.on.good, .dark .pfm-seg button.on.good { color: #4ade80; } html.dark .pfm-seg button.on.warn, .dark .pfm-seg button.on.warn { color: #fbbf24; }
.pfm-pill-note { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 99px; font-size: 11px; font-weight: 700; background: rgba(21,128,61,.12); color: #15803d; white-space: nowrap; }
html.dark .pfm-pill-note, .dark .pfm-pill-note { background: rgba(74,222,128,.14); color: #4ade80; }

/* product picker */
.pfm-combo { position: relative; margin-bottom: 10px; }
.pfm-trigger { all: unset; box-sizing: border-box; cursor: pointer; width: 100%; height: 40px; padding: 0 12px; border-radius: 11px; border: 1.5px solid var(--line); background: var(--surface); color: var(--ink); display: flex; align-items: center; justify-content: space-between; gap: 10px; transition: border-color .15s, box-shadow .15s; }
.pfm-trigger:hover, .pfm-trigger.open { border-color: var(--teal); box-shadow: 0 0 0 3px var(--teal-soft); }
.pfm-trigger span { display: flex; align-items: center; gap: 9px; color: var(--muted); font-size: 12.5px; min-width: 0; } .pfm-trigger svg.s { color: var(--teal); flex-shrink: 0; }
.pfm-drop { position: absolute; left: 0; right: 0; top: calc(100% + 6px); z-index: 50; background: var(--surface); border: 1.5px solid var(--line-hover); border-radius: 14px; box-shadow: 0 20px 44px rgba(0,0,0,.24); overflow: hidden; animation: pfm-pop .14s ease-out; }
.pfm-dsearch { display: flex; align-items: center; gap: 8px; padding: 9px 12px; border-bottom: 1px solid var(--line); background: var(--surface-2); }
.pfm-dsearch svg { color: var(--muted); flex-shrink: 0; } .pfm-dsearch input { all: unset; box-sizing: border-box; width: 100%; font-size: 13px; color: var(--ink); } .pfm-dsearch input::placeholder { color: var(--muted); }
.pfm-kbd { padding: 0 7px; border-radius: 6px; font-size: 10.5px; font-weight: 700; color: var(--muted); background: var(--surface-3); border: 1px solid var(--line); white-space: nowrap; }
.pfm-clear-q { all: unset; cursor: pointer; color: var(--muted); display: grid; place-items: center; padding: 2px; border-radius: 6px; } .pfm-clear-q:hover { background: var(--surface-3); color: var(--ink); }
.pfm-dlist { max-height: 262px; overflow-y: auto; padding: 5px; display: grid; gap: 2px; }
.pfm-opt { all: unset; box-sizing: border-box; cursor: pointer; width: 100%; padding: 7px 10px; border-radius: 9px; display: flex; align-items: center; justify-content: space-between; gap: 10px; transition: background .1s; }
.pfm-opt:hover, .pfm-opt.active { background: var(--teal-soft); }
.pfm-opt-main { min-width: 0; flex: 1; } .pfm-opt-name { display: block; font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pfm-opt-meta { display: block; margin-top: 1px; font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pfm-opt-right { display: flex; align-items: center; gap: 7px; flex-shrink: 0; }
.pfm-tag { padding: 1px 8px; border-radius: 99px; font-size: 11px; font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; }
.pfm-tag.out { background: rgba(225,29,72,.14); color: #be123c; } .pfm-tag.low { background: rgba(217,119,6,.15); color: #b45309; } .pfm-tag.ok { background: rgba(15,118,110,.13); color: var(--teal); }
html.dark .pfm-tag.out, .dark .pfm-tag.out { color: #fda4af; } html.dark .pfm-tag.low, .dark .pfm-tag.low { color: #fbbf24; }
.pfm-added { display: inline-flex; align-items: center; gap: 3px; padding: 1px 8px; border-radius: 99px; font-size: 11px; font-weight: 800; background: var(--teal); color: #fff; }
.pfm-dempty { padding: 16px 12px; text-align: center; color: var(--muted); }

/* compact item table */
.pfm-table { border: 1px solid var(--line); border-radius: 12px; background: var(--surface); overflow: hidden; }
.pfm-th, .pfm-row { display: grid; grid-template-columns: 26px minmax(0,1fr) 116px 112px 82px 32px; gap: 10px; align-items: center; padding: 0 12px; }
.pfm-th { height: 30px; font-size: 10.5px; font-weight: 800; letter-spacing: .3px; text-transform: uppercase; color: var(--muted); background: var(--surface-3); border-bottom: 1px solid var(--line); }
.pfm-th span:nth-child(3), .pfm-th span:nth-child(4), .pfm-th span:nth-child(5) { text-align: center; } .pfm-th span:nth-child(5) { text-align: right; }
.pfm-rows { max-height: 250px; overflow-y: auto; }
.pfm-rows::-webkit-scrollbar, .pfm-dlist::-webkit-scrollbar, .pfm-body::-webkit-scrollbar { width: 6px; } .pfm-rows::-webkit-scrollbar-thumb, .pfm-dlist::-webkit-scrollbar-thumb, .pfm-body::-webkit-scrollbar-thumb { background: var(--line-hover); border-radius: 99px; }
.pfm-row { min-height: 52px; padding-top: 6px; padding-bottom: 6px; border-bottom: 1px solid var(--line); animation: pfm-in .22s ease; transition: background .12s; } .pfm-row:last-child { border-bottom: 0; } .pfm-row:hover { background: var(--surface-2); }
.pfm-idx { width: 22px; height: 22px; border-radius: 7px; display: grid; place-items: center; font-size: 11px; font-weight: 800; color: var(--teal); background: var(--teal-soft); }
.pfm-pn { min-width: 0; } .pfm-pn b { display: block; font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pfm-pn small { display: flex; align-items: center; gap: 6px; margin-top: 1px; font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; } .pfm-pn small span { white-space: nowrap; } .pfm-pn small span:first-child { overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.pfm-up { padding: 0 7px; border-radius: 99px; font-weight: 800; background: rgba(21,128,61,.14); color: #15803d; } html.dark .pfm-up, .dark .pfm-up { background: rgba(74,222,128,.16); color: #4ade80; }
.pfm-money { position: relative; display: flex; align-items: center; } .pfm-money > span { position: absolute; left: 10px; color: var(--muted); font-weight: 700; pointer-events: none; } .pfm-money .pfm-in { padding-left: 22px; height: 34px; font-weight: 700; }
.pfm-stepper { display: flex; align-items: center; border: 1.5px solid var(--line); border-radius: 10px; background: var(--surface); overflow: hidden; }
.pfm-stepper button { all: unset; cursor: pointer; width: 28px; height: 31px; flex-shrink: 0; display: grid; place-items: center; color: var(--muted); } .pfm-stepper button:hover { background: var(--surface-3); color: var(--ink); }
.pfm-stepper input { width: 100%; min-width: 0; height: 31px; border: 0; background: transparent; color: var(--ink); font-family: inherit; font-size: 12.5px; font-weight: 800; text-align: center; } .pfm-stepper input:focus { outline: none; background: var(--teal-soft); }
.pfm-amt { text-align: right; font-weight: 800; font-size: 13px; color: var(--teal); font-variant-numeric: tabular-nums; }
.pfm-del { all: unset; cursor: pointer; width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; color: var(--muted); transition: all .14s; } .pfm-del:hover { color: #e11d48; background: rgba(225,29,72,.1); }
.pfm-empty { padding: 20px 14px; text-align: center; color: var(--muted); } .pfm-empty b { display: block; color: var(--ink); margin-bottom: 2px; font-size: 13px; }

/* bottom */
.pfm-bottom { display: grid; grid-template-columns: minmax(0,1fr) 300px; gap: 12px; align-items: stretch; }
.pfm-summary { padding: 11px 13px; border-radius: 12px; background: var(--surface); border: 1px solid var(--line); display: grid; gap: 7px; }
.pfm-sum-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 12px; color: var(--muted); font-weight: 600; } .pfm-sum-row b { color: var(--ink); font-size: 12.5px; font-variant-numeric: tabular-nums; }
.pfm-sum-row .pfm-in { width: 100px; height: 30px; text-align: right; font-weight: 700; }
.pfm-grand { margin-top: 2px; padding: 9px 12px; border-radius: 11px; color: #f4faf8; display: flex; align-items: center; justify-content: space-between; gap: 10px; background: radial-gradient(180px 80px at 100% 0%, rgba(200,241,105,.22), transparent 65%), linear-gradient(145deg,#0f2d2e,#0a1f20); }
.pfm-grand span { font-size: 12px; font-weight: 700; color: #9db8b4; } .pfm-grand b { font-size: 19px; font-weight: 800; letter-spacing: -.4px; color: #c8f169; font-variant-numeric: tabular-nums; }

.pfm-btn { all: unset; box-sizing: border-box; cursor: pointer; height: 38px; padding: 0 15px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; gap: 7px; font-size: 12.5px; font-weight: 700; color: var(--ink); background: var(--surface); border: 1px solid var(--line); transition: all .15s; }
.pfm-btn:hover:not(:disabled) { background: var(--surface-3); border-color: var(--line-hover); transform: translateY(-1px); }
.pfm-btn.primary { color: #fff; border-color: transparent; background: linear-gradient(135deg,#12877d,#0b5e58); box-shadow: 0 6px 16px -4px rgba(15,118,110,.42); } .pfm-btn.primary:hover:not(:disabled) { background: linear-gradient(135deg,#169a8f,#0d6e67); }
.pfm-btn:disabled { opacity: .55; cursor: not-allowed; }
.pfm-spin { animation: pfm-rot .8s linear infinite; }
.pfm-foot { padding: 10px 18px; background: var(--surface-2); border-top: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-shrink: 0; flex-wrap: wrap; }
.pfm-foot-l { color: var(--muted); font-size: 12px; font-weight: 600; } .pfm-foot-l b { color: var(--teal); font-size: 16px; font-weight: 800; margin-left: 6px; font-variant-numeric: tabular-nums; }
.pfm-foot-r { display: flex; gap: 8px; }

@keyframes pfm-fade { from { opacity: 0; } } @keyframes pfm-pop { from { opacity: 0; transform: translateY(12px) scale(.98); } } @keyframes pfm-rot { to { transform: rotate(360deg); } } @keyframes pfm-in { from { opacity: 0; transform: translateY(-5px); } }
@media (max-width: 860px) { .pfm-info { grid-template-columns: repeat(2, minmax(0,1fr)); } .pfm-bottom { grid-template-columns: 1fr; } }
@media (max-width: 620px) {
  .pfm-info { grid-template-columns: 1fr; } .pfm-th { display: none; }
  .pfm-row { grid-template-columns: 24px minmax(0,1fr) 30px; row-gap: 6px; } .pfm-row .pfm-money, .pfm-row .pfm-stepper, .pfm-row .pfm-amt { grid-column: 2; } .pfm-row .pfm-amt { text-align: left; } .pfm-row .pfm-del { grid-column: 3; grid-row: 1; }
}
@media (prefers-reduced-motion: reduce) { .pfm-modal, .pfm-row, .pfm-ovl, .pfm-drop { animation: none; } }
`;

export default function PurchaseFormModal({ mode = 'create', isOpen, purchase, preselectedProduct = null, onClose, onSuccess, existingSuppliers = NONE }) {
  const isEdit = mode === 'edit';
  const [form, setForm] = useState(EMPTY_FORM);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [items, setItems] = useState([]);
  const [currentUser, setCurrentUser] = useState(() => getLoggedInUser());
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const comboRef = useRef(null);
  const searchInputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setPickerOpen(false);
    setProductSearch('');

    if (isEdit && purchase) {
      setForm({
        purchase_number: purchase.purchase_number || '',
        supplier_id: purchase.supplier_id ?? purchase.supplier?.id ?? '',
        payment_method: purchase.payment_method || 'cash',
        status: purchase.status || 'completed',
        discount: purchase.discount ?? '0',
        tax: purchase.tax ?? '0',
        notes: purchase.notes || '',
      });
      const existingItems = Array.isArray(purchase.items) ? purchase.items.map((it) => buildRowFromProduct(it.product || { id: it.product_id, name: it.product_name }, it)) : [];
      setItems(existingItems);
    } else {
      setForm({ ...EMPTY_FORM, purchase_number: makeNumber() });
      if (preselectedProduct?.id) {
        setProducts((prev) => mergeById(prev, [preselectedProduct]));
        setItems([buildRowFromProduct(preselectedProduct, { quantity: 1 })]);
      } else {
        setItems([]);
      }
    }
  }, [isOpen, isEdit, purchase, preselectedProduct]);

  useEffect(() => {
    if (!isOpen) return undefined;
    setSuppliers(existingSuppliers);
    let cancelled = false;

    if (!isEdit) {
      const localUser = getLoggedInUser();
      setCurrentUser(localUser);
      if (!localUser.id) {
        api.get('/user').then((res) => {
          const u = res.data?.user || res.data?.data || res.data;
          if (u && u.id && !cancelled) {
            localStorage.setItem('user_id', String(u.id));
            if (u.name) localStorage.setItem('user_name', u.name);
            localStorage.setItem('user', JSON.stringify(u));
            setCurrentUser({ id: Number(u.id), name: u.name || localUser.name });
          }
        }).catch(() => {});
      }
    }

    (async () => {
      try {
        const [supRes, prodRes] = await Promise.all([getSuppliers(), listproduct().catch(() => [])]);
        if (cancelled) return;
        setSuppliers(mergeById(extractArray(supRes), existingSuppliers));
        const inInvoice = (purchase?.items || []).map((it) => it.product).filter(Boolean);
        const extraProducts = preselectedProduct?.id ? [preselectedProduct, ...inInvoice] : inInvoice;
        setProducts(mergeById(extractArray(prodRes), extraProducts));
      } catch (err) {
        console.error('Error loading purchase form data:', err);
      }
    })();

    return () => { cancelled = true; };
  }, [isOpen, isEdit, purchase, existingSuppliers, preselectedProduct]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (pickerOpen) setPickerOpen(false);
        else onClose?.();
      }
    };
    const onDown = (e) => { if (comboRef.current && !comboRef.current.contains(e.target)) setPickerOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown); };
  }, [isOpen, pickerOpen, onClose]);

  useEffect(() => { if (pickerOpen) setTimeout(() => searchInputRef.current?.focus(), 20); }, [pickerOpen]);

  const setField = (name, value) => setForm((p) => ({ ...p, [name]: value }));
  const handleFormChange = (e) => setField(e.target.name, e.target.value);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => [p.name, p.title, p.sku, p.barcode, p.id].some((v) => String(v ?? '').toLowerCase().includes(q)));
  }, [products, productSearch]);

  useEffect(() => { setActiveIdx(0); }, [productSearch]);
  useEffect(() => { listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' }); }, [activeIdx]);

  const addedQty = useMemo(() => {
    const m = {};
    items.forEach((it) => { m[String(it.product_id)] = (m[String(it.product_id)] || 0) + (Number(it.quantity) || 0); });
    return m;
  }, [items]);

  // ចុចទំនិញ → ដាក់ចូលបញ្ជី (បើមានរួច បូក +1) ហើយទុកបញ្ជីបើកដើម្បីជ្រើសបន្ត
  const addProductToList = (prod) => {
    if (!prod) return;
    setErrorMsg('');
    setItems((prev) => {
      const idx = prev.findIndex((r) => String(r.product_id) === String(prod.id));
      if (idx !== -1) return prev.map((r, i) => (i === idx ? { ...r, quantity: (Number(r.quantity) || 0) + 1 } : r));
      return [...prev, buildRowFromProduct(prod, { quantity: 1 })];
    });
    searchInputRef.current?.focus();
  };

  const onSearchKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx((i) => Math.min(i + 1, Math.max(filteredProducts.length - 1, 0))); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIdx((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); addProductToList(filteredProducts[activeIdx]); }
  };

  const handleItemChange = (index, field, value) => setItems((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  const stepQty = (index, delta) => setItems((prev) => prev.map((row, i) => (i === index ? { ...row, quantity: Math.max(1, (Number(row.quantity) || 1) + delta) } : row)));
  const removeItemRow = (index) => setItems((prev) => prev.filter((_, i) => i !== index));

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, it) => sum + parseFloat(it.unit_cost || 0) * parseFloat(it.quantity || 0), 0);
    const discount = parseFloat(form.discount || 0);
    const tax = parseFloat(form.tax || 0);
    return { subtotal, discount, tax, total: Math.max(0, subtotal - discount + tax) };
  }, [items, form.discount, form.tax]);
  const totalUnits = items.reduce((s, it) => s + (Number(it.quantity) || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEdit && !purchase?.id) return;
    setErrorMsg('');

    const validItems = items.filter((it) => it.product_id && Number(it.quantity) > 0);
    if (validItems.length === 0) {
      setErrorMsg('សូមជ្រើសរើស និងបន្ថែមទំនិញយ៉ាងតិច ១ មុខចូលក្នុងបញ្ជី។');
      return;
    }

    setSubmitting(true);
    try {
      const userId = isEdit ? purchase.user_id ?? purchase.user?.id : currentUser.id || getLoggedInUser().id;
      const payload = {
        purchase_number: form.purchase_number,
        supplier_id: Number(form.supplier_id),
        ...(userId ? { user_id: Number(userId) } : {}),
        subtotal: Number(totals.subtotal.toFixed(2)),
        discount: Number(totals.discount.toFixed(2)),
        tax: Number(totals.tax.toFixed(2)),
        total: Number(totals.total.toFixed(2)),
        payment_method: form.payment_method,
        status: form.status,
        notes: form.notes || null,
        items: validItems.map((it) => {
          const cost = parseFloat(it.unit_cost || 0);
          const qty = Number(it.quantity || 1);
          return {
            ...(isEdit && it.id ? { id: it.id } : {}),
            product_id: Number(it.product_id),
            product_name: it.product_name,
            unit_cost: Number(cost.toFixed(2)),
            quantity: qty,
            total_price: Number((cost * qty).toFixed(2)),
          };
        }),
      };

      if (isEdit) await updatePurchase(purchase.id, payload);
      else await createPurchase(payload);

      onSuccess?.();
      onClose?.();
    } catch (err) {
      if (err?.errors) {
        const first = Object.values(err.errors)[0];
        setErrorMsg(Array.isArray(first) ? first[0] : String(first));
      } else {
        setErrorMsg(err?.message || (isEdit ? 'បរាជ័យក្នុងការកែប្រែវិក្កយបត្រទិញចូល' : 'បរាជ័យក្នុងការបង្កើតវិក្កយបត្រទិញចូល'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || (isEdit && !purchase)) return null;

  const statuses = [
    { key: 'completed', label: 'Completed', tone: 'good' },
    { key: 'pending', label: 'Pending', tone: 'warn' },
    ...(isEdit ? [{ key: 'cancelled', label: 'Cancelled', tone: 'bad' }] : []),
  ];
  const HeadIcon = isEdit ? Pencil : Receipt;
  const willAddStock = !isEdit && form.status === 'completed';

  return (
    <div className="pfm-ovl" onClick={onClose}>
      <style>{css}</style>
      <form className="pfm-modal" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={isEdit ? 'Edit purchase' : 'Create purchase'}>
        <div className="pfm-head">
          <div className="pfm-head-l">
            <div className="pfm-ico"><HeadIcon size={18} strokeWidth={2.2} /></div>
            <div style={{ minWidth: 0 }}>
              <h3>{isEdit ? 'កែប្រែវិក្កយបត្រទិញចូល' : 'បង្កើតការទិញទំនិញចូលស្តុកថ្មី'}</h3>
              <p>{isEdit ? `${purchase.purchase_number} · ID #${purchase.id}` : 'កត់ត្រាទំនិញដែលទិញពីអ្នកផ្គត់ផ្គង់ ហើយបន្ថែមចូលស្តុក'}</p>
            </div>
          </div>
          <button type="button" className="pfm-close" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        <div className="pfm-body">
          {errorMsg && <div className="pfm-err" role="alert"><AlertCircle size={16} style={{ flexShrink: 0 }} /><span>{errorMsg}</span></div>}

          {/* ១. ព័ត៌មានវិក្កយបត្រ */}
          <section className="pfm-card">
            <div className="pfm-card-head">
              <h4><Receipt size={13} /> ព័ត៌មានវិក្កយបត្រ</h4>
              {willAddStock && <span className="pfm-pill-note">ស្តុកនឹងកើនឡើងភ្លាមៗពេលរក្សាទុក</span>}
            </div>
            <div className="pfm-info">
              <div>
                <div className="pfm-lab">
                  <span>លេខវិក្កយបត្រ<em>*</em></span>
                  {!isEdit && <button type="button" className="pfm-link" onClick={() => setField('purchase_number', makeNumber())}><Sparkles size={12} /> ថ្មី</button>}
                </div>
                <input className="pfm-in" type="text" name="purchase_number" value={form.purchase_number} onChange={handleFormChange} required placeholder="PUR-20261121-1689" />
              </div>
              <div>
                <div className="pfm-lab"><span>អ្នកផ្គត់ផ្គង់ (Supplier)<em>*</em></span></div>
                <select className="pfm-in" name="supplier_id" value={form.supplier_id} onChange={handleFormChange} required>
                  <option value="">-- ជ្រើសរើសអ្នកផ្គត់ផ្គង់ --</option>
                  {suppliers.map((s) => <option key={s.id} value={s.id}>{s.company ? `${s.company} (${s.name})` : s.name}</option>)}
                </select>
              </div>
              <div>
                <div className="pfm-lab"><span>វិធីទូទាត់</span></div>
                <div className="pfm-seg" role="radiogroup" aria-label="Payment method">
                  {PAYMENTS.map((p) => <button type="button" key={p.key} role="radio" aria-checked={form.payment_method === p.key} className={form.payment_method === p.key ? 'on' : ''} onClick={() => setField('payment_method', p.key)}>{p.label}</button>)}
                </div>
              </div>
              <div>
                <div className="pfm-lab"><span>ស្ថានភាព</span></div>
                <div className="pfm-seg" role="radiogroup" aria-label="Status">
                  {statuses.map((s) => <button type="button" key={s.key} role="radio" aria-checked={form.status === s.key} className={form.status === s.key ? `on ${s.tone}` : ''} onClick={() => setField('status', s.key)}>{s.label}</button>)}
                </div>
              </div>
            </div>
          </section>

          {/* ២. មុខទំនិញទិញចូល */}
          <section className="pfm-card">
            <div className="pfm-card-head">
              <h4><Package size={13} /> មុខទំនិញទិញចូល <span className="pfm-count">{items.length} មុខ · {totalUnits} ឯកតា</span></h4>
              {items.length > 0 && <button type="button" className="pfm-link danger" onClick={() => setItems([])}>សម្អាតទាំងអស់</button>}
            </div>

            <div className="pfm-combo" ref={comboRef}>
              <button type="button" className={`pfm-trigger${pickerOpen ? ' open' : ''}`} onClick={() => setPickerOpen((o) => !o)} aria-expanded={pickerOpen} aria-haspopup="listbox">
                <span><Search size={15} className="s" />ស្វែងរក ហើយចុចជ្រើសរើសទំនិញ (ឈ្មោះ ឬ SKU)...</span>
                <ChevronDown size={16} style={{ color: 'var(--muted)', flexShrink: 0, transform: pickerOpen ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }} />
              </button>

              {pickerOpen && (
                <div className="pfm-drop">
                  <div className="pfm-dsearch">
                    <Search size={15} />
                    <input ref={searchInputRef} type="text" value={productSearch} onChange={(e) => setProductSearch(e.target.value)} onKeyDown={onSearchKeyDown} placeholder="វាយឈ្មោះទំនិញ ឬ SKU…" aria-label="Search products" autoComplete="off" />
                    {productSearch ? <button type="button" className="pfm-clear-q" onClick={() => setProductSearch('')} aria-label="Clear search"><X size={14} /></button> : <span className="pfm-kbd">↑↓ ⏎</span>}
                  </div>
                  <div className="pfm-dlist" ref={listRef} role="listbox">
                    {filteredProducts.length === 0 ? (
                      <div className="pfm-dempty">រកមិនឃើញទំនិញដែលស្វែងរកទេ</div>
                    ) : filteredProducts.map((p, i) => {
                      const qty = getStockQty(p);
                      const alertQty = getAlertQty(p);
                      const isOut = qty <= 0;
                      const isLow = !isOut && alertQty > 0 && qty <= alertQty;
                      const n = addedQty[String(p.id)];
                      return (
                        <button key={p.id} type="button" role="option" aria-selected={i === activeIdx} data-active={i === activeIdx} className={`pfm-opt${i === activeIdx ? ' active' : ''}`} onClick={() => addProductToList(p)} onMouseEnter={() => setActiveIdx(i)}>
                          <span className="pfm-opt-main">
                            <span className="pfm-opt-name">{p.name || p.title}</span>
                            <span className="pfm-opt-meta">{p.sku || 'No SKU'} · តម្លៃដើម ${Number(p.cost_price ?? p.unit_cost ?? 0).toFixed(2)}</span>
                          </span>
                          <span className="pfm-opt-right">
                            <span className={`pfm-tag ${isOut ? 'out' : isLow ? 'low' : 'ok'}`}>ស្តុក {qty}</span>
                            {n ? <span className="pfm-added"><Check size={11} strokeWidth={3} />×{n}</span> : <Plus size={15} style={{ color: 'var(--teal)' }} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="pfm-table">
              {items.length === 0 ? (
                <div className="pfm-empty"><b>មិនទាន់មានទំនិញក្នុងបញ្ជី</b>ចុចប្រអប់ស្វែងរកខាងលើ ដើម្បីជ្រើសរើសទំនិញ</div>
              ) : (
                <>
                  <div className="pfm-th"><span>#</span><span>ទំនិញ</span><span>តម្លៃដើម</span><span>បរិមាណ</span><span>សរុប</span><span /></div>
                  <div className="pfm-rows">
                    {items.map((row, idx) => {
                      const prod = products.find((p) => String(p.id) === String(row.product_id));
                      const cur = prod ? getStockQty(prod) : 0;
                      const qty = Number(row.quantity || 0);
                      const line = parseFloat(row.unit_cost || 0) * parseFloat(row.quantity || 0);
                      return (
                        <div className="pfm-row" key={`${row.product_id}-${idx}`}>
                          <span className="pfm-idx">{idx + 1}</span>
                          <div className="pfm-pn">
                            <b title={row.product_name}>{row.product_name || `Product #${row.product_id}`}</b>
                            <small>
                              <span>{row.sku || prod?.sku || 'No SKU'}</span><span>·</span>
                              <span>ស្តុក {cur}</span>
                              {willAddStock && qty > 0 && (<><ArrowRight size={11} style={{ flexShrink: 0 }} /><span className="pfm-up">{cur + qty}</span></>)}
                            </small>
                          </div>
                          <div className="pfm-money"><span>$</span><input className="pfm-in" type="number" step="0.01" min="0" value={row.unit_cost} onChange={(e) => handleItemChange(idx, 'unit_cost', e.target.value)} required placeholder="0.00" aria-label="Unit cost" /></div>
                          <div className="pfm-stepper">
                            <button type="button" onClick={() => stepQty(idx, -1)} aria-label="Decrease"><Minus size={13} /></button>
                            <input type="number" step="1" min="1" value={row.quantity} onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)} required aria-label="Quantity" />
                            <button type="button" onClick={() => stepQty(idx, 1)} aria-label="Increase"><Plus size={13} /></button>
                          </div>
                          <div className="pfm-amt">${line.toFixed(2)}</div>
                          <button type="button" className="pfm-del" onClick={() => removeItemRow(idx)} aria-label="Remove item" title="លុបចេញពីបញ្ជី"><Trash2 size={15} /></button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </section>

          {/* ៣. កំណត់ចំណាំ និង សរុបទឹកប្រាក់ */}
          <section className="pfm-bottom">
            <div className="pfm-card">
              <div className="pfm-card-head">
                <h4>កំណត់ចំណាំ (Notes)</h4>
                {!isEdit && <span className="pfm-pill-note"><UserCheck size={12} /> {currentUser.name}{currentUser.id ? ` (#${currentUser.id})` : ''}</span>}
              </div>
              <textarea className="pfm-in" name="notes" rows={3} value={form.notes} onChange={handleFormChange} placeholder="បញ្ចូលកំណត់ចំណាំបន្ថែមសម្រាប់វិក្កយបត្រនេះ..." />
            </div>
            <div className="pfm-summary">
              <div className="pfm-sum-row"><span>សរុបបឋម (Subtotal)</span><b>${totals.subtotal.toFixed(2)}</b></div>
              <div className="pfm-sum-row"><span>បញ្ចុះតម្លៃ ($)</span><input className="pfm-in" type="number" step="0.01" min="0" name="discount" value={form.discount} onChange={handleFormChange} aria-label="Discount" /></div>
              <div className="pfm-sum-row"><span>ពន្ធ ($)</span><input className="pfm-in" type="number" step="0.01" min="0" name="tax" value={form.tax} onChange={handleFormChange} aria-label="Tax" /></div>
              <div className="pfm-grand"><span>ទឹកប្រាក់សរុប</span><b>${totals.total.toFixed(2)}</b></div>
            </div>
          </section>
        </div>

        <div className="pfm-foot">
          <div className="pfm-foot-l">{items.length} មុខ · {totalUnits} ឯកតា · សរុប<b>${totals.total.toFixed(2)}</b></div>
          <div className="pfm-foot-r">
            <button type="button" className="pfm-btn" onClick={onClose}>បោះបង់</button>
            <button type="submit" className="pfm-btn primary" disabled={submitting}>
              {submitting ? <Loader2 size={15} className="pfm-spin" /> : <Save size={15} />}
              {submitting ? 'កំពុងរក្សាទុក...' : isEdit ? 'រក្សាទុកការកែប្រែ' : 'រក្សាទុកការទិញចូល'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}