// src/pages/stock/AdjustStockModal.jsx
import React, { useState, useEffect } from 'react';
import {
  X,
  Sliders,
  PlusCircle,
  MinusCircle,
  PackagePlus,
  AlertTriangle,
  Target,
  Save,
  Loader2,
  AlertCircle,
  ArrowRight,
  Minus,
  Plus,
} from 'lucide-react';
import { createStockAdjustment } from '../../services/stockAdjustmentService';
import { modalCss } from '../products/modalStyles';


const css = `
.ad-modal {
  --ad-ink: #0b2f2b; --ad-text: #2a4f49; --ad-muted: #5f7f79; --ad-line: #e0ebe8;
  --ad-surface: #ffffff; --ad-surface-2: #f5faf8; --ad-surface-3: #eaf3f0; --ad-mint: #e0f4f1; --ad-mint-b: #b9e4de;
  --ad-teal: #0f766e; --ad-teal-d: #0b5e58;
  --ad-ease: cubic-bezier(.22,1,.36,1); --ad-spring: cubic-bezier(.34,1.5,.64,1);
  --teal: #0f766e;
  max-width: 580px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  background: var(--ad-surface); color: var(--ad-ink);
  border: 1px solid var(--ad-line); border-radius: 28px; overflow: hidden;
  box-shadow: 0 34px 70px -18px rgba(5,26,23,.55);
  animation: ad-pop .45s var(--ad-spring);
}
html.dark .ad-modal, body.dark .ad-modal, .dark .ad-modal, [data-theme="dark"] .ad-modal {
  --ad-ink: #e6f4f1; --ad-text: #c3dbd6; --ad-muted: #84a69f; --ad-line: #1f3a36;
  --ad-surface: #0f1f1d; --ad-surface-2: #132724; --ad-surface-3: #1a332f; --ad-mint: rgba(45,212,191,.14); --ad-mint-b: rgba(45,212,191,.3);
  --ad-teal: #2dd4bf; --ad-teal-d: #5eead4; --teal: #2dd4bf;
  color-scheme: dark;
}
@keyframes ad-pop { from { opacity: 0; transform: translateY(18px) scale(.95); } to { opacity: 1; transform: none; } }
@keyframes ad-up { from { opacity: 0; transform: translate3d(0,12px,0); } to { opacity: 1; transform: none; } }
@keyframes ad-pill { from { opacity: 0; transform: scale(.6); } }
.pm-overlay:has(.ad-modal) { backdrop-filter: blur(5px); animation: ad-fade .25s ease; }
@keyframes ad-fade { from { opacity: 0; } }

/* ---------- ជាន់លើ pm-* (ក្នុង .ad-modal ប៉ុណ្ណោះ) ---------- */
.ad-modal .pm-head {
  padding: 18px 22px; color: #fff; border-bottom: 0;
  background: radial-gradient(240px 100px at 100% 0%, rgba(200,241,105,.26), transparent 65%), linear-gradient(135deg, #25a898, #0f5b52);
}
.ad-modal .pm-head h3 { color: #fff; font-size: 16.5px; font-weight: 800; letter-spacing: -.2px; }
.ad-modal .pm-head p { color: rgba(255,255,255,.88); font-size: 12.5px; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ad-modal .pm-ico { background: rgba(255,255,255,.2); color: #fff; width: 42px; height: 42px; border-radius: 14px; box-shadow: inset 0 1px 0 rgba(255,255,255,.3); }
.ad-modal .pm-ico svg { transition: transform .5s var(--ad-spring); }
.ad-modal:hover .pm-ico svg { transform: rotate(-12deg) scale(1.1); }
.ad-modal .pm-close { background: rgba(255,255,255,.16); color: #fff; border-radius: 12px; transition: background-color .2s, transform .35s var(--ad-spring); }
.ad-modal .pm-close:hover { background: rgba(255,255,255,.3); transform: rotate(90deg); }

.ad-modal .pm-body { padding: 20px 22px; background: var(--ad-surface); color: var(--ad-ink); display: grid; gap: 18px; max-height: 72vh; overflow-y: auto; }
.ad-modal .pm-body > * { animation: ad-up .55s var(--ad-ease) backwards; }
.ad-modal .pm-body > *:nth-child(1) { animation-delay: .08s; } .ad-modal .pm-body > *:nth-child(2) { animation-delay: .14s; }
.ad-modal .pm-body > *:nth-child(3) { animation-delay: .2s; } .ad-modal .pm-body > *:nth-child(4) { animation-delay: .26s; }
.ad-modal .pm-body > *:nth-child(5) { animation-delay: .32s; }
.ad-modal .pm-sec h4 { margin: 0 0 10px; font-size: 12px; font-weight: 800; letter-spacing: .3px; color: var(--ad-teal-d); display: flex; align-items: center; gap: 8px; }
.ad-modal .pm-sec h4::after { content: ""; flex: 1; height: 1px; background: var(--ad-line); }
.ad-modal .pm-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.ad-modal .pm-lab { margin-bottom: 7px; font-size: 12.5px; font-weight: 700; color: var(--ad-ink); }
.ad-modal .pm-lab em { color: #e11d48; font-style: normal; margin-left: 3px; }
.ad-modal .pm-in {
  width: 100%; height: 44px; padding: 0 13px; border-radius: 13px; font: inherit; font-size: 13.5px; color: var(--ad-ink);
  background: var(--ad-surface-2); border: 1.5px solid var(--ad-line); outline: none;
  transition: border-color .25s var(--ad-ease), box-shadow .3s var(--ad-ease), background-color .25s;
}
.ad-modal .pm-in::placeholder { color: var(--ad-muted); }
.ad-modal .pm-in:hover { border-color: var(--ad-teal); }
.ad-modal .pm-in:focus { background: var(--ad-surface); border-color: var(--ad-teal); box-shadow: 0 0 0 4px rgba(15,118,110,.15); }

.ad-modal .pm-err { background: #fff1f0; color: #b42318; border: 1px solid #fecdca; border-radius: 14px; padding: 11px 14px; font-size: 13px; animation: ad-shake .5s var(--ad-ease); }
html.dark .ad-modal .pm-err, .dark .ad-modal .pm-err { background: rgba(239,68,68,.14); color: #fca5a5; border-color: rgba(239,68,68,.3); }
@keyframes ad-shake { 0% { opacity: 0; transform: translateY(-8px); } 30% { opacity: 1; transform: translateX(-6px); } 50% { transform: translateX(5px); } 70% { transform: translateX(-3px); } 100% { transform: none; } }

.ad-modal .pm-foot { padding: 14px 22px 20px; background: var(--ad-surface); border-top: 1px solid var(--ad-line); display: flex; justify-content: flex-end; gap: 10px; }
.ad-modal .pm-btn {
  position: relative; overflow: hidden; min-height: 44px; padding: 0 18px; border-radius: 14px; font: inherit; font-size: 13.5px; font-weight: 700; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  color: var(--ad-text); background: var(--ad-surface-3); border: 1px solid var(--ad-line);
  transition: transform .25s var(--ad-ease), filter .2s, box-shadow .3s, background-color .2s, color .2s;
}
.ad-modal .pm-btn:hover:not(:disabled) { transform: translateY(-1px); color: var(--ad-ink); }
.ad-modal .pm-btn.primary { color: #fff; border-color: transparent; background: linear-gradient(135deg, #25a898, #0b5e58); box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 14px 24px -12px rgba(15,118,110,.9); }
.ad-modal .pm-btn.primary::after { content: ""; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; transform: skewX(-20deg); background: linear-gradient(90deg, transparent, rgba(255,255,255,.3), transparent); transition: left .8s var(--ad-ease); }
.ad-modal .pm-btn.primary:hover:not(:disabled) { filter: brightness(1.06); color: #fff; }
.ad-modal .pm-btn.primary:hover:not(:disabled)::after { left: 130%; }
.ad-modal .pm-btn:active:not(:disabled) { transform: scale(.97); }
.ad-modal .pm-btn:disabled { opacity: .55; cursor: not-allowed; }

/* ---------- ផលិតផល ---------- */
.ad-prod {
  display: flex; align-items: center; gap: 14px; padding: 14px 16px; border: 1px solid var(--ad-line); border-radius: 20px;
  background: linear-gradient(160deg, var(--ad-surface), var(--ad-surface-2)); box-shadow: 0 10px 22px -18px rgba(11,47,43,.4);
}
.ad-img {
  position: relative; width: 52px; height: 52px; border-radius: 16px; flex-shrink: 0; display: grid; place-items: center; overflow: hidden;
  background: linear-gradient(145deg, #3bb5a4, #1a7d70); color: #fff; font-weight: 800; font-size: 19px; box-shadow: 0 10px 16px -10px rgba(26,125,112,.8);
}
.ad-img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background: var(--ad-surface-3); }
.ad-prod-info { min-width: 0; flex: 1; }
.ad-prod-info b { display: block; font-size: 14.5px; font-weight: 800; color: var(--ad-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ad-prod-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 3px; font-size: 12px; color: var(--ad-muted); }
.ad-dot { opacity: .45; }
.ad-cur { text-align: right; flex-shrink: 0; padding-left: 14px; border-left: 1px dashed var(--ad-line); }
.ad-cur span { display: block; font-size: 11.5px; font-weight: 600; color: var(--ad-muted); }
.ad-cur strong { display: block; font-size: 28px; font-weight: 800; line-height: 1.1; letter-spacing: -.8px; color: var(--ad-teal); font-variant-numeric: tabular-nums; }
.ad-cur strong.low { color: #b45309; } .ad-cur strong.out { color: #c0392b; }
html.dark .ad-cur strong.low, .dark .ad-cur strong.low { color: #fbbf24; } html.dark .ad-cur strong.out, .dark .ad-cur strong.out { color: #fb7185; }

/* ---------- ប្រភេទ ---------- */
.ad-types { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
.ad-type {
  all: unset; box-sizing: border-box; cursor: pointer; position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 3px; padding: 12px 10px 11px;
  border: 1.5px solid var(--ad-line); border-radius: 16px; background: var(--ad-surface);
  transition: border-color .25s, background-color .25s, transform .3s var(--ad-spring), box-shadow .3s var(--ad-ease);
}
.ad-type:hover { border-color: var(--ad-teal); background: var(--ad-surface-2); transform: translateY(-2px); }
.ad-type:active { transform: scale(.95); transition-duration: .08s; }
.ad-type svg { color: var(--ad-muted); margin-bottom: 3px; padding: 0; transition: transform .4s var(--ad-spring), color .25s; }
.ad-type:hover svg { transform: scale(1.15) rotate(-6deg); }
.ad-type b { font-size: 12.5px; font-weight: 800; color: var(--ad-ink); line-height: 1.25; }
.ad-type small { font-size: 11px; color: var(--ad-muted); line-height: 1.3; }
.ad-type.on { transform: translateY(-2px); animation: ad-pill .3s var(--ad-spring); }
.ad-type.on::after { content: ""; position: absolute; top: 8px; right: 8px; width: 8px; height: 8px; border-radius: 50%; background: currentColor; }

.ad-type.on.good { border-color: #16a34a; background: #f0fdf4; color: #16a34a; box-shadow: 0 0 0 4px rgba(22,163,74,.12), 0 12px 18px -12px rgba(22,163,74,.6); }
.ad-type.on.good svg, .ad-type.on.good b { color: #15803d; }
.ad-type.on.bad { border-color: #dc2626; background: #fef2f2; color: #dc2626; box-shadow: 0 0 0 4px rgba(220,38,38,.12), 0 12px 18px -12px rgba(220,38,38,.6); }
.ad-type.on.bad svg, .ad-type.on.bad b { color: #b91c1c; }
.ad-type.on.info { border-color: #2563eb; background: #eff6ff; color: #2563eb; box-shadow: 0 0 0 4px rgba(37,99,235,.12), 0 12px 18px -12px rgba(37,99,235,.6); }
.ad-type.on.info svg, .ad-type.on.info b { color: #1d4ed8; }
html.dark .ad-type.on.good, .dark .ad-type.on.good { background: rgba(34,197,94,.14); } html.dark .ad-type.on.good svg, html.dark .ad-type.on.good b, .dark .ad-type.on.good svg, .dark .ad-type.on.good b { color: #4ade80; }
html.dark .ad-type.on.bad, .dark .ad-type.on.bad { background: rgba(244,63,94,.14); } html.dark .ad-type.on.bad svg, html.dark .ad-type.on.bad b, .dark .ad-type.on.bad svg, .dark .ad-type.on.bad b { color: #fb7185; }
html.dark .ad-type.on.info, .dark .ad-type.on.info { background: rgba(96,165,250,.14); } html.dark .ad-type.on.info svg, html.dark .ad-type.on.info b, .dark .ad-type.on.info svg, .dark .ad-type.on.info b { color: #93c5fd; }
.ad-type:focus-visible, .ad-chip:focus-visible, .ad-step-btn:focus-visible { outline: 2px solid var(--ad-teal); outline-offset: 2px; }

/* ---------- Stepper ---------- */
.ad-stepper { display: flex; align-items: stretch; border: 1.5px solid var(--ad-line); border-radius: 15px; overflow: hidden; background: var(--ad-surface-2); transition: border-color .25s, box-shadow .3s var(--ad-ease), background-color .25s; }
.ad-stepper:hover { border-color: var(--ad-teal); }
.ad-stepper:focus-within { border-color: var(--ad-teal); background: var(--ad-surface); box-shadow: 0 0 0 4px rgba(15,118,110,.15); }
.ad-step-btn { all: unset; box-sizing: border-box; cursor: pointer; width: 46px; display: grid; place-items: center; background: var(--ad-surface-3); color: var(--ad-text); transition: background-color .2s, color .2s, transform .25s var(--ad-spring); }
.ad-step-btn:hover:not(:disabled) { background: var(--ad-teal); color: #fff; }
.ad-step-btn:active:not(:disabled) { transform: scale(.85); }
.ad-step-btn:disabled { opacity: .4; cursor: not-allowed; }
.ad-step-in { all: unset; box-sizing: border-box; flex: 1; min-width: 0; height: 46px; padding: 0 10px; text-align: center; font-size: 19px; font-weight: 800; color: var(--ad-ink); font-variant-numeric: tabular-nums; -moz-appearance: textfield; }
.ad-step-in::-webkit-outer-spin-button, .ad-step-in::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.ad-step-in::placeholder { font-weight: 500; font-size: 14px; color: var(--ad-muted); }

.ad-quick { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 9px; }
.ad-chip {
  all: unset; cursor: pointer; padding: 5px 11px; border-radius: 99px; font-size: 11.5px; font-weight: 700; color: var(--ad-text);
  background: var(--ad-surface-3); box-shadow: inset 0 0 0 1px var(--ad-line); transition: background-color .2s, color .2s, transform .25s var(--ad-spring), box-shadow .2s;
}
.ad-chip:hover { background: var(--ad-mint); color: var(--ad-teal-d); box-shadow: inset 0 0 0 1px var(--ad-mint-b); transform: translateY(-1px); }
.ad-chip:active { transform: scale(.92); }
.ad-chip.clear { color: #b91c1c; background: #fef2f2; box-shadow: inset 0 0 0 1px rgba(220,38,38,.2); animation: ad-pill .25s var(--ad-spring); }
.ad-chip.clear:hover { background: #fee2e2; }
html.dark .ad-chip.clear, .dark .ad-chip.clear { background: rgba(244,63,94,.14); color: #fb7185; }

/* ---------- Preview ---------- */
.ad-preview {
  display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 16px 20px; border-radius: 20px; color: #f4faf8;
  background: radial-gradient(240px 110px at 100% 0%, rgba(200,241,105,.24), transparent 65%), linear-gradient(145deg, #146a60, #0a2f2d);
  box-shadow: 0 20px 32px -18px rgba(10,47,45,.85); transition: background .4s var(--ad-ease), box-shadow .4s;
}
.ad-preview.bad {
  background: radial-gradient(240px 110px at 100% 0%, rgba(248,113,113,.32), transparent 65%), linear-gradient(145deg, #4a1717, #240b0b);
  box-shadow: 0 20px 32px -18px rgba(127,29,29,.9); animation: ad-shake .5s var(--ad-ease);
}
.ad-flow { display: flex; align-items: center; gap: 14px; }
.ad-flow div span { display: block; font-size: 11.5px; font-weight: 600; color: #a9cdc6; }
.ad-flow div b { font-size: 26px; font-weight: 800; letter-spacing: -.6px; font-variant-numeric: tabular-nums; line-height: 1.15; }
.ad-flow svg { color: #7fa09b; animation: ad-nudge 1.8s ease-in-out infinite; }
@keyframes ad-nudge { 50% { transform: translateX(4px); } }
.ad-flow .next b { color: #c8f169; }
.ad-preview.bad .ad-flow .next b { color: #fca5a5; }
.ad-preview-right { display: flex; flex-direction: column; align-items: flex-end; gap: 5px; }
.ad-delta { padding: 4px 12px; border-radius: 99px; font-weight: 800; font-size: 13.5px; background: rgba(200,241,105,.2); color: #c8f169; font-variant-numeric: tabular-nums; animation: ad-pill .3s var(--ad-spring); }
.ad-delta.neg { background: rgba(252,165,165,.2); color: #fca5a5; }
.ad-preview-note { font-size: 11.5px; color: #fbbf24; font-weight: 700; }
.ad-preview.bad .ad-preview-note { color: #fca5a5; }

@media (max-width: 640px) {
  .ad-types { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .ad-modal .pm-grid { grid-template-columns: minmax(0, 1fr); }
  .ad-modal { border-radius: 24px; }
}
@media (max-width: 480px) {
  .ad-prod { flex-wrap: wrap; }
  .ad-cur { width: 100%; text-align: left; padding: 10px 0 0; border-left: 0; border-top: 1px dashed var(--ad-line); display: flex; align-items: baseline; justify-content: space-between; }
  .ad-modal .pm-foot { flex-direction: column-reverse; }
  .ad-modal .pm-btn { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .ad-modal, .ad-modal *, .ad-modal *::before, .ad-modal *::after { animation: none !important; transition-duration: .01ms !important; }
}
`;

const TYPES = [
  { key: 'add', label: 'Add stock', hint: 'បន្ថែមស្តុក', icon: PlusCircle, tone: 'good', sign: 1 },
  { key: 'new_stock', label: 'New batch', hint: 'ចូលថ្មី', icon: PackagePlus, tone: 'good', sign: 1 },
  { key: 'subtract', label: 'Subtract', hint: 'ដកចេញ', icon: MinusCircle, tone: 'bad', sign: -1 },
  { key: 'damage', label: 'Damaged', hint: 'ខូច/បាត់', icon: AlertTriangle, tone: 'bad', sign: -1 },
  { key: 'set', label: 'Set exact', hint: 'កំណត់ថ្មី', icon: Target, tone: 'info' },
];

const REASONS = [
  'ទំនិញខូចពីការដឹកជញ្ជូន',
  'កែតម្រូវតាមការរាប់ស្តុក',
  'ទំនិញផុតកំណត់',
  'អតិថិជនប្រគល់ត្រឡប់',
];

export default function AdjustStockModal({ isOpen, product, onClose, onSuccess }) {
  const [type, setType] = useState('add');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setType('add');
      setQuantity('');
      setReason('');
      setErrorMsg('');
    }
  }, [isOpen, product]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const current = Number(product.stock_quantity !== undefined ? product.stock_quantity : product.stock) || 0;
  const alertQty = Number(product.alert_quantity) || 0;
  const curLevel = current <= 0 ? 'out' : alertQty > 0 && current <= alertQty ? 'low' : 'in';

  const cfg = TYPES.find((t) => t.key === type);
  const q = Number(quantity);
  const hasQty = quantity !== '' && Number.isFinite(q);
  const next = type === 'set' ? q : current + (cfg.sign || 0) * q;
  const invalidQty = !hasQty || (type === 'set' ? q < 0 : q <= 0);
  const negative = hasQty && next < 0;
  const delta = next - current;
  const willBeLow = hasQty && !negative && next > 0 && alertQty > 0 && next <= alertQty;
  const img = product.image || product.image_url;

  const brandName =
    typeof product.brand === 'object' && product.brand !== null
      ? product.brand.name
      : product.brand || product.brand_name;

  const metaParts = [product.sku, product.barcode, brandName, product.category].filter(Boolean);

  const stepQty = (dir) => {
    const base = Number(quantity) || 0;
    const min = type === 'set' ? 0 : 1;
    setQuantity(String(Math.max(min, base + dir)));
  };
  const addQty = (n) => setQuantity(String((Number(quantity) || 0) + n));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (invalidQty) {
      setErrorMsg('សូមបញ្ចូលចំនួនឱ្យបានត្រឹមត្រូវ');
      return;
    }
    if (negative) {
      setErrorMsg(`ស្តុកមិនអាចតិចជាង 0 បានទេ (មានតែ ${current})`);
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      await createStockAdjustment({
        product_id: product.id,
        type,
        quantity: q,
        reason: reason.trim(),
      });
      onSuccess?.();
      onClose?.();
    } catch (err) {
      if (err?.errors) {
        const first = Object.values(err.errors)[0];
        setErrorMsg(Array.isArray(first) ? first[0] : String(first));
      } else {
        setErrorMsg(err?.message || 'មានបញ្ហាក្នុងការកែសម្រួលស្តុក');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="pm-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <style>{modalCss}{css}</style>
      <form
        className="pm ad-modal"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Adjust stock"
      >
        <div className="pm-head">
          <div className="pm-head-l">
            <div className="pm-ico">
              <Sliders size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>កែសម្រួលស្តុក</h3>
              <p>{product.name}</p>
            </div>
          </div>
          <button type="button" className="pm-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="pm-body">
          {errorMsg && (
            <div className="pm-err" role="alert">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="ad-prod">
            <div className="ad-img">
              {String(product.name || '?').trim().charAt(0).toUpperCase()}
              {img && (
                <img
                  src={img}
                  alt=""
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
            </div>
            <div className="ad-prod-info">
              <b>{product.name}</b>
              <div className="ad-prod-meta">
                {metaParts.length > 0 ? (
                  metaParts.map((m, idx) => (
                    <React.Fragment key={idx}>
                      {idx > 0 && <span className="ad-dot">•</span>}
                      <span>{m}</span>
                    </React.Fragment>
                  ))
                ) : (
                  <span>-</span>
                )}
                {alertQty > 0 && (
                  <>
                    <span className="ad-dot">•</span>
                    <span>Alert: {alertQty}</span>
                  </>
                )}
              </div>
            </div>
            <div className="ad-cur">
              <span>ស្តុកបច្ចុប្បន្ន</span>
              <strong className={curLevel}>{current}</strong>
            </div>
          </div>

          <section className="pm-sec">
            <h4>ប្រភេទនៃការកែសម្រួល</h4>
            <div className="ad-types" role="radiogroup" aria-label="Adjustment type">
              {TYPES.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    type="button"
                    key={t.key}
                    role="radio"
                    aria-checked={type === t.key}
                    className={`ad-type ${t.tone}${type === t.key ? ' on' : ''}`}
                    onClick={() => setType(t.key)}
                  >
                    <Icon size={16} />
                    <b>{t.label}</b>
                    <small>{t.hint}</small>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="pm-sec">
            <h4>ចំនួន និងមូលហេតុ</h4>
            <div className="pm-grid">
              <div>
                <div className="pm-lab">
                  <span>
                    {type === 'set' ? 'ចំនួនស្តុកថ្មី' : 'ចំនួន (Quantity)'}
                    <em>*</em>
                  </span>
                </div>
                <div className="ad-stepper">
                  <button
                    type="button"
                    className="ad-step-btn"
                    onClick={() => stepQty(-1)}
                    disabled={(Number(quantity) || 0) <= (type === 'set' ? 0 : 1)}
                    aria-label="Decrease"
                  >
                    <Minus size={15} />
                  </button>
                  <input
                    className="ad-step-in"
                    type="number"
                    min={type === 'set' ? 0 : 1}
                    step="1"
                    required
                    placeholder="0"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="ad-step-btn"
                    onClick={() => stepQty(1)}
                    aria-label="Increase"
                  >
                    <Plus size={15} />
                  </button>
                </div>
                <div className="ad-quick">
                  {type === 'set' ? (
                    <button
                      type="button"
                      className="ad-chip"
                      onClick={() => setQuantity(String(current))}
                    >
                      ស្តុកបច្ចុប្បន្ន ({current})
                    </button>
                  ) : (
                    [1, 5, 10, 50].map((n) => (
                      <button
                        type="button"
                        key={n}
                        className="ad-chip"
                        onClick={() => addQty(n)}
                      >
                        +{n}
                      </button>
                    ))
                  )}
                  {quantity !== '' && (
                    <button
                      type="button"
                      className="ad-chip clear"
                      onClick={() => setQuantity('')}
                    >
                      សម្អាត
                    </button>
                  )}
                </div>
              </div>

              <div>
                <div className="pm-lab">
                  <span>មូលហេតុ (Reason)</span>
                </div>
                <input
                  className="pm-in"
                  type="text"
                  placeholder="ឧ. ទំនិញខូចពីការដឹកជញ្ជូន..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
                <div className="ad-quick">
                  {REASONS.map((r) => (
                    <button
                      type="button"
                      key={r}
                      className="ad-chip"
                      onClick={() => setReason(r)}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <div className={`ad-preview${negative ? ' bad' : ''}`} aria-live="polite">
            <div className="ad-flow">
              <div>
                <span>មុន</span>
                <b>{current}</b>
              </div>
              <ArrowRight size={17} />
              <div className="next">
                <span>ក្រោយ</span>
                <b>{hasQty ? next : '–'}</b>
              </div>
            </div>
            <div className="ad-preview-right">
              {hasQty && (
                <span className={`ad-delta${delta < 0 ? ' neg' : ''}`}>
                  {delta > 0 ? '+' : ''}
                  {delta}
                </span>
              )}
              {negative && (
                <span className="ad-preview-note">ស្តុកមិនគ្រប់គ្រាន់</span>
              )}
              {willBeLow && (
                <span className="ad-preview-note">ស្តុកជិតអស់ (≤ {alertQty})</span>
              )}
            </div>
          </div>
        </div>

        <div className="pm-foot">
          <button type="button" className="pm-btn" onClick={onClose}>
            បោះបង់
          </button>
          <button
            type="submit"
            className="pm-btn primary"
            disabled={submitting || invalidQty || negative}
          >
            {submitting ? <Loader2 size={15} className="pm-spin" /> : <Save size={15} />}
            {submitting ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក (Save)'}
          </button>
        </div>
      </form>
    </div>
  );
}