// src/pages/PrintbarcodePage.jsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Barcode,
  Plus,
  Minus,
  Trash2,
  Printer,
  Search,
  RefreshCw,
  Tag,
  Layers,
  Sparkles,
  X,
  Check,
  Briefcase,
  Package,
  FileSpreadsheet,
  Maximize2,
  CopyPlus,
  ShoppingBasket,
} from 'lucide-react';
import Layout from '../components/Layout';
import ToastrContainer, { toastr } from '../components/Toastr';
import { listproduct } from '../services/productService';
import { resolveProductImage } from '../services/api';
import { useTranslation } from '../utils/translations';

const MAX_COPIES = 200;
const GAP_MM = 3;
const A4 = { w: 194, h: 281 }; // A4 usable area with 8mm margins

const SIZES = {
  compact: { w: 50, h: 30, bar: 11, fs: 9.5, label: '50×30' },
  standard: { w: 60, h: 40, bar: 16, fs: 11, label: '60×40' },
  large: { w: 80, h: 50, bar: 21, fs: 12.5, label: '80×50' },
};

const extractList = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.products)) return res.products;
  return [];
};

const makeBarcodeCode = (seed = '') => {
  const clean = String(seed || '')
    .replace(/[^A-Za-z0-9-]/g, '')
    .toUpperCase();
  if (clean.length >= 4) return clean.slice(0, 18);
  const rand = Math.floor(1000000000 + Math.random() * 9000000000);
  return `BC-${rand}`;
};

const priceOf = (p) => p?.price ?? p?.selling_price ?? p?.unit_price ?? '';
const hasVal = (v) => v !== '' && v !== null && v !== undefined;

// Standard Code 128B patterns (widths of bar/space alternating, 11 modules per char)
const CODE128_PATTERNS = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112',
];

// Exact-module Code 128B (bars & spaces share the same module width → reliable scanning)
function BarcodeSvg({ value = 'BC-00000000', heightMm = 14 }) {
  const code =
    String(value || 'BC-00000000').replace(/[^\x20-\x7E]/g, '') || 'BC-00000000';

  const src = useMemo(() => {
    let checksum = 104;
    const seq = [CODE128_PATTERNS[104]];

    for (let i = 0; i < code.length; i += 1) {
      const val = code.charCodeAt(i) - 32;
      if (val >= 0 && val <= 94) {
        checksum += val * (i + 1);
        seq.push(CODE128_PATTERNS[val]);
      }
    }

    seq.push(CODE128_PATTERNS[checksum % 103]);
    seq.push(CODE128_PATTERNS[106]);

    const pattern = seq.join('');
    const quiet = 10;
    let x = quiet;
    const rects = [];

    for (let i = 0; i < pattern.length; i += 1) {
      const w = Number(pattern[i]);
      if (i % 2 === 0) {
        rects.push(`<rect x="${x}" y="0" width="${w}" height="60" fill="#0b1918"/>`);
      }
      x += w;
    }

    const total = x + quiet;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} 60" preserveAspectRatio="none" shape-rendering="crispEdges">${rects.join('')}</svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }, [code]);

  return (
    <img
      src={src}
      alt={`Barcode ${code}`}
      style={{
        width: '100%',
        height: `${heightMm}mm`,
        display: 'block',
      }}
    />
  );
}

function Sticker({ st, dims, showName, showPrice, showCode }) {
  const withPrice = showPrice && hasVal(st.price);

  return (
    <div
      className="pbp-sticker"
      style={{
        width: `${dims.w}mm`,
        height: `${dims.h}mm`,
        '--fs': `${dims.fs}px`,
      }}
    >
      {(showName || withPrice) && (
        <div className="pbp-st-top">
          {showName ? <span className="pbp-st-name">{st.name}</span> : <span />}
          {withPrice && (
            <span className="pbp-st-price">${Number(st.price || 0).toFixed(2)}</span>
          )}
        </div>
      )}

      <div className="pbp-st-body">
        <BarcodeSvg value={st.code} heightMm={dims.bar} />
        {showCode && <div className="pbp-st-code">{st.code}</div>}
      </div>
    </div>
  );
}

const css = `
.pbp {
  --bg-page: transparent;
  --surface: #ffffff;
  --surface-2: #f7fbfa;
  --surface-3: #eef5f3;
  --ink: #0f1f1d;
  --muted: #5f7874;
  --line: #dfeae7;
  --line-hover: #c3d8d3;
  --teal: #0f766e;
  --teal-d: #0b5e58;
  --teal-soft: rgba(15, 118, 110, 0.11);
  --grid-dot: rgba(15, 118, 110, 0.14);
}
.pbp-top h2 {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.5px;
  color: var(--ink) !important;
}
.pbp-top p {
  margin-top: 3px;
  color: var(--muted) !important;
  font-size: 13px;
}
html.dark .pbp, body.dark .pbp, [data-theme="dark"] .pbp, .dark .pbp {
  --bg-page: #0b1514;
  --surface: #11211f;
  --surface-2: #162926;
  --surface-3: #1c3330;
  --ink: #ecfdf5;
  --muted: #8ca8a3;
  --line: #1f3834;
  --line-hover: #2c4e49;
  --teal: #2dd4bf;
  --teal-d: #34d399;
  --teal-soft: rgba(45, 212, 191, 0.15);
  --grid-dot: rgba(45, 212, 191, 0.14);
  color-scheme: dark;
}

.pbp {
  min-height: calc(100vh - 72px);
  padding: 22px 24px 36px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: var(--ink);
  background: var(--bg-page);
  text-align: left;
  font-size: 13px;
}
.pbp *, .pbp *::before, .pbp *::after {
  box-sizing: border-box;
}
.pbp h2, .pbp h3, .pbp h4, .pbp p {
  margin: 0;
  font-family: inherit;
}
.pbp button:focus-visible, .pbp input:focus-visible, .pbp select:focus-visible {
  outline: 2px solid var(--teal);
  outline-offset: 2px;
}

/* Header */
.pbp-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.pbp-head-l {
  display: flex;
  align-items: center;
  gap: 14px;
}
.pbp-head-ico {
  width: 48px;
  height: 48px;
  border-radius: 15px;
  display: grid;
  place-items: center;
  color: #d9ff85;
  flex-shrink: 0;
  background: radial-gradient(circle at 20% 20%, rgba(200, 241, 105, 0.28), transparent 65%),
    linear-gradient(145deg, #113435, #091d1e);
  box-shadow: 0 10px 24px -8px rgba(12, 37, 38, 0.45);
}
.pbp-top h2 {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.5px;
}
.pbp-top p {
  margin-top: 3px;
  color: var(--muted);
  font-size: 13px;
}
.pbp-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.pbp-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 40px;
  padding: 0 15px;
  border-radius: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  background: var(--surface);
  border: 1px solid var(--line);
  transition: all 0.15s;
}
.pbp-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  background: var(--surface-2);
  border-color: var(--line-hover);
  box-shadow: 0 6px 16px rgba(12, 37, 38, 0.08);
}
.pbp-btn.primary {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(135deg, #12877d, #0b5e58);
  box-shadow: 0 6px 18px -4px rgba(15, 118, 110, 0.45);
}
.pbp-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #169a8f, #0d6e67);
}
.pbp-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}
.pbp-spin {
  animation: pbp-rot 0.8s linear infinite;
}

/* Main Grid */
.pbp-grid {
  display: grid;
  grid-template-columns: minmax(380px, 460px) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}
.pbp-stack {
  display: grid;
  gap: 14px;
}
.pbp-card {
  padding: 18px;
  border-radius: 18px;
  background: var(--surface);
  border: 1px solid var(--line);
  box-shadow: 0 4px 20px -10px rgba(12, 37, 38, 0.06);
  animation: pbp-up 0.45s cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
}
.pbp-card-sticky {
  position: sticky;
  top: 14px;
}
.pbp-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}
.pbp-card h4 {
  font-size: 12px;
  font-weight: 800;
  color: var(--teal);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: flex;
  align-items: center;
  gap: 7px;
}

/* Tabs & Inputs */
.pbp-seg {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
  border-radius: 12px;
  background: var(--surface-3);
  border: 1px solid var(--line);
  margin-bottom: 14px;
}
.pbp-seg.tri {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: 0;
}
.pbp-seg button {
  all: unset;
  cursor: pointer;
  height: 34px;
  padding: 0 8px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.14s;
  text-align: center;
}
.pbp-seg button:hover {
  color: var(--ink);
}
.pbp-seg button.on {
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}
.pbp-lab {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 6px;
}
.pbp-link {
  all: unset;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--teal);
}
.pbp-link:hover {
  text-decoration: underline;
}
.pbp-link.danger {
  color: #e11d48;
}
.pbp-in {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border-radius: 11px;
  border: 1.5px solid var(--line);
  background: var(--surface-2);
  color: var(--ink);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.pbp-in:focus {
  outline: none;
  background: var(--surface);
  border-color: var(--teal);
  box-shadow: 0 0 0 3px var(--teal-soft);
}
.pbp-row2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 11px;
}

/* Product Finder */
.pbp-finder-tools {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
  align-items: center;
  margin-bottom: 8px;
}
.pbp-search {
  position: relative;
  display: flex;
  align-items: center;
}
.pbp-search > svg {
  position: absolute;
  left: 13px;
  color: var(--muted);
  pointer-events: none;
}
.pbp-search input {
  width: 100%;
  height: 44px;
  padding: 0 36px 0 40px;
  border-radius: 13px;
  border: 1.5px solid var(--line);
  background: var(--surface-2);
  color: var(--ink);
  font-family: inherit;
  font-size: 13.5px;
  transition: all 0.15s;
}
.pbp-search input::placeholder {
  color: var(--muted);
}
.pbp-search input:focus {
  outline: none;
  background: var(--surface);
  border-color: var(--teal);
  box-shadow: 0 0 0 4px var(--teal-soft);
}
.pbp-x {
  all: unset;
  cursor: pointer;
  position: absolute;
  right: 8px;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  color: var(--muted);
}
.pbp-x:hover {
  background: var(--surface-3);
  color: var(--ink);
}
.pbp-stepper {
  display: inline-flex;
  align-items: center;
  border: 1.5px solid var(--line);
  border-radius: 11px;
  background: var(--surface-2);
  overflow: hidden;
}
.pbp-stepper button {
  all: unset;
  cursor: pointer;
  width: 28px;
  height: 40px;
  display: grid;
  place-items: center;
  color: var(--muted);
  transition: background 0.12s, color 0.12s;
}
.pbp-stepper button:hover {
  background: var(--surface-3);
  color: var(--ink);
}
.pbp-stepper input {
  width: 42px;
  height: 40px;
  border: 0;
  background: transparent;
  color: var(--ink);
  font-family: inherit;
  font-size: 13px;
  font-weight: 800;
  text-align: center;
}
.pbp-stepper input:focus {
  outline: none;
  background: var(--teal-soft);
}
.pbp-stepper.sm button {
  height: 30px;
  width: 26px;
}
.pbp-stepper.sm input {
  height: 30px;
  width: 38px;
  font-size: 12px;
}
.pbp-find-hint {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
  color: var(--muted);
  margin-bottom: 8px;
}
.pbp-plist {
  display: grid;
  gap: 6px;
  max-height: 300px;
  overflow-y: auto;
  padding: 2px 4px 2px 2px;
}
.pbp-plist::-webkit-scrollbar,
.pbp-queue::-webkit-scrollbar,
.pbp-pv::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.pbp-plist::-webkit-scrollbar-thumb,
.pbp-queue::-webkit-scrollbar-thumb,
.pbp-pv::-webkit-scrollbar-thumb {
  background: var(--line-hover);
  border-radius: 99px;
}
.pbp-prod {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr) auto 32px;
  gap: 10px;
  align-items: center;
  padding: 7px 9px;
  border-radius: 12px;
  background: var(--surface-2);
  border: 1.5px solid transparent;
  transition: all 0.12s;
}
.pbp-prod:hover,
.pbp-prod.active {
  border-color: var(--teal);
  background: var(--teal-soft);
}
.pbp-prod:active {
  transform: scale(0.992);
}
.pbp-thumb {
  position: relative;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  overflow: hidden;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 14px;
  color: var(--teal);
  background: var(--teal-soft);
}
.pbp-thumb img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: #fff;
}
.pbp-pinfo {
  min-width: 0;
}
.pbp-pinfo b {
  display: block;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pbp-pinfo small {
  display: block;
  font-size: 11.5px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pbp-pprice {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--teal);
  font-variant-numeric: tabular-nums;
}
.pbp-padd {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(135deg, #12877d, #0b5e58);
  transition: transform 0.15s;
}
.pbp-prod:hover .pbp-padd {
  transform: scale(1.08);
}
.pbp-padd.in {
  background: var(--teal-soft);
  color: var(--teal);
  font-size: 12px;
  font-weight: 800;
}
.pbp-pnone {
  padding: 24px 12px;
  text-align: center;
  color: var(--muted);
  border: 1.5px dashed var(--line);
  border-radius: 12px;
}

/* Size Cards */
.pbp-sizes {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.pbp-size {
  all: unset;
  cursor: pointer;
  box-sizing: border-box;
  padding: 10px 8px 9px;
  border-radius: 13px;
  border: 1.5px solid var(--line);
  background: var(--surface-2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  transition: all 0.14s;
}
.pbp-size:hover {
  border-color: var(--line-hover);
}
.pbp-size.on {
  border-color: var(--teal);
  background: var(--teal-soft);
}
.pbp-size i {
  display: block;
  border: 1.5px solid var(--muted);
  border-radius: 3px;
  background: var(--surface);
}
.pbp-size.on i {
  border-color: var(--teal);
}
.pbp-size b {
  font-size: 12px;
  font-weight: 800;
}
.pbp-size small {
  font-size: 10.5px;
  color: var(--muted);
  margin-top: -4px;
}
.pbp-checks {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
}
.pbp-chk {
  all: unset;
  cursor: pointer;
  height: 32px;
  padding: 0 12px;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--muted);
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: all 0.14s;
}
.pbp-chk.on {
  border-color: var(--teal);
  background: var(--teal-soft);
  color: var(--teal);
}

/* Queue */
.pbp-queue {
  display: grid;
  gap: 8px;
  max-height: 280px;
  overflow-y: auto;
  padding-right: 4px;
}
.pbp-q-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 11px;
  border-radius: 12px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  animation: pbp-in 0.25s ease;
}
.pbp-q-item:hover {
  border-color: var(--line-hover);
}
.pbp-q-info {
  min-width: 0;
  flex: 1;
}
.pbp-q-info b {
  display: block;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pbp-q-info small {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  color: var(--muted);
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
}
.pbp-kind {
  padding: 1px 6px;
  border-radius: 5px;
  font-size: 9.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}
.pbp-kind.product {
  background: var(--teal-soft);
  color: var(--teal);
}
.pbp-kind.service {
  background: rgba(124, 58, 237, 0.14);
  color: #7c3aed;
}
html.dark .pbp-kind.service, .dark .pbp-kind.service {
  color: #c4b5fd;
}
.pbp-q-ctrl {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.pbp-del {
  all: unset;
  cursor: pointer;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  color: var(--muted);
  border: 1px solid var(--line);
  background: var(--surface);
  transition: all 0.14s;
}
.pbp-del:hover {
  color: #e11d48;
  border-color: rgba(225, 29, 72, 0.35);
  background: rgba(225, 29, 72, 0.08);
}

/* Preview */
.pbp-sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.pbp-badges {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.pbp-badge {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  background: var(--surface-3);
  color: var(--ink);
  border: 1px solid var(--line);
}
.pbp-badge.teal {
  background: var(--teal-soft);
  color: var(--teal);
  border-color: transparent;
}
.pbp-zoom {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  background: var(--surface-3);
  border-radius: 10px;
}
.pbp-zoom button {
  all: unset;
  cursor: pointer;
  padding: 4px 10px;
  border-radius: 7px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--muted);
}
.pbp-zoom button.on {
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
.pbp-pv {
  padding: 22px;
  border-radius: 16px;
  min-height: 460px;
  max-height: calc(100vh - 210px);
  overflow: auto;
  border: 1.5px dashed var(--line-hover);
  background-color: var(--surface-2);
  background-image: radial-gradient(var(--grid-dot) 1.25px, transparent 1.25px);
  background-size: 16px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 22px;
}
.pbp-pvpage {
  position: relative;
  flex-shrink: 0;
  width: 210mm;
  height: 297mm;
  padding: 8mm;
  background: #fff;
  box-shadow: 0 14px 34px -10px rgba(12, 37, 38, 0.28);
  border-radius: 2px;
  display: grid;
  align-content: start;
  justify-content: start;
  gap: ${GAP_MM}mm;
}
.pbp-pvno {
  align-self: center;
  margin-bottom: -14px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--muted);
}
.pbp-pvroll {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
  padding: 5mm;
  background: #fff;
  box-shadow: 0 14px 34px -10px rgba(12, 37, 38, 0.28);
  border-radius: 4px;
}
.pbp-pvroll .cut {
  width: 100%;
  border-top: 1.5px dashed #b9cbc7;
  margin: 2mm 0;
  position: relative;
}
.pbp-pvroll .cut::after {
  content: '✂';
  position: absolute;
  right: 0;
  top: -9px;
  font-size: 11px;
  color: #94aba6;
  background: #fff;
  padding-left: 4px;
}
.pbp-pvroll .cut:first-child,
.pbp-pvroll .cut:last-child {
  display: none;
}
.pbp-empty {
  width: 100%;
  margin: auto;
  padding: 48px 16px;
  text-align: center;
  color: var(--muted);
}
.pbp-empty-ico {
  width: 54px;
  height: 54px;
  margin: 0 auto 12px;
  border-radius: 17px;
  display: grid;
  place-items: center;
  background: var(--surface);
  border: 1px solid var(--line);
  color: var(--teal);
}
.pbp-empty b {
  display: block;
  color: var(--ink);
  font-size: 14px;
  margin-bottom: 4px;
}

/* Sticker (shared by preview + print) */
.pbp-sticker {
  box-sizing: border-box;
  background: #fff;
  color: #0b1918;
  border: 1px solid #d1e0dd;
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  break-inside: avoid;
}
.pbp-st-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 2mm;
  padding: 1.2mm 2.2mm 1mm;
  background: #f7fbfa;
  border-bottom: 0.2mm solid #e1ebe9;
}
.pbp-st-name {
  font-size: var(--fs);
  font-weight: 800;
  line-height: 1.3;
  color: #0b1918;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.pbp-st-price {
  font-size: calc(var(--fs) - 0.5px);
  font-weight: 800;
  color: #0f766e;
  background: rgba(15, 118, 110, 0.12);
  padding: 0.3mm 1.8mm;
  border-radius: 99px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.pbp-st-body {
  flex: 1;
  min-height: 0;
  padding: 1.2mm 2.5mm;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.6mm;
}
.pbp-st-code {
  text-align: center;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: calc(var(--fs) - 1.5px);
  font-weight: 700;
  letter-spacing: 0.25em;
  color: #0f172a;
  line-height: 1.1;
}

@keyframes pbp-rot {
  to {
    transform: rotate(360deg);
  }
}
@keyframes pbp-up {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
}
@keyframes pbp-in {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
}

@media (max-width: 1040px) {
  .pbp-grid {
    grid-template-columns: 1fr;
  }
  .pbp-card-sticky {
    position: static;
  }
  .pbp-pv {
    max-height: none;
  }
}
@media (max-width: 640px) {
  .pbp {
    padding: 14px;
  }
  .pbp-row2 {
    grid-template-columns: 1fr;
  }
}
@media (prefers-reduced-motion: reduce) {
  .pbp-card,
  .pbp-q-item {
    animation: none;
  }
}
`;

export default function PrintbarcodePage() {
  const { lang } = useTranslation();
  const isKm = lang === 'km' || lang === 'kh';

  const [sourceTab, setSourceTab] = useState('product');
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [prodSearch, setProdSearch] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [prodCopies, setProdCopies] = useState(1);
  const searchRef = useRef(null);
  const listRef = useRef(null);

  const [customTitle, setCustomTitle] = useState('');
  const [customCode, setCustomCode] = useState(() => makeBarcodeCode('SRV'));
  const [customPrice, setCustomPrice] = useState('');
  const [customCopies, setCustomCopies] = useState(1);

  const [stickerSize, setStickerSize] = useState('standard');
  const [paperMode, setPaperMode] = useState('grid'); // 'grid' (A4) | 'roll'
  const [showName, setShowName] = useState(true);
  const [showPrice, setShowPrice] = useState(true);
  const [showCode, setShowCode] = useState(true);
  const [zoom, setZoom] = useState(0.7);

  const [queue, setQueue] = useState([]);

  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await listproduct();
      setProducts(extractList(res));
    } catch (err) {
      console.error('Error loading products for barcode:', err);
      toastr.error(
        isKm ? 'បរាជ័យ' : 'Error',
        isKm ? 'មិនអាចទាញយកបញ្ជីទំនិញបានទេ' : 'Failed to load products'
      );
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.name, p.title, p.sku, p.barcode].some((v) =>
        String(v ?? '')
          .toLowerCase()
          .includes(q)
      )
    );
  }, [products, prodSearch]);

  const shown = filteredProducts.slice(0, 60);

  useEffect(() => {
    setActiveIdx(0);
  }, [prodSearch]);

  useEffect(() => {
    listRef.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeIdx]);

  const queueCount = useMemo(() => {
    const m = {};
    queue.forEach((it) => {
      if (it.kind === 'product') m[it.pid] = (m[it.pid] || 0) + it.copies;
    });
    return m;
  }, [queue]);

  const upsertQueueItem = (newItem) => {
    setQueue((prev) => {
      const idx = prev.findIndex(
        (it) => it.kind === newItem.kind && it.code === newItem.code && it.name === newItem.name
      );
      if (idx !== -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          copies: Math.min(MAX_COPIES, updated[idx].copies + newItem.copies),
        };
        return updated;
      }
      return [
        ...prev,
        {
          ...newItem,
          uid: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        },
      ];
    });
  };

  const addProduct = (p) => {
    if (!p) return;
    const qty = Math.min(MAX_COPIES, Math.max(1, Number(prodCopies) || 1));
    upsertQueueItem({
      kind: 'product',
      pid: p.id,
      name: p.name || p.title || `Product #${p.id}`,
      code: makeBarcodeCode(p.barcode || p.sku || `PRD-${p.id}`),
      price: priceOf(p),
      copies: qty,
    });
  };

  const onSearchKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, Math.max(shown.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      addProduct(shown[activeIdx]);
    } else if (e.key === 'Escape' && prodSearch) {
      e.preventDefault();
      setProdSearch('');
    }
  };

  const addAllProductsOneEach = () => {
    if (!products.length) return;
    products.slice(0, 50).forEach((p) => {
      upsertQueueItem({
        kind: 'product',
        pid: p.id,
        name: p.name || p.title || `Product #${p.id}`,
        code: makeBarcodeCode(p.barcode || p.sku || `PRD-${p.id}`),
        price: priceOf(p),
        copies: 1,
      });
    });
    toastr.success(
      isKm ? 'ជោគជ័យ' : 'Added',
      isKm
        ? 'បានបញ្ចូលទំនិញ (រហូតដល់ 50 មុខ) ទៅក្នុងបញ្ជី'
        : 'Added up to 50 products to the print queue'
    );
  };

  const addServiceSticker = (e) => {
    e.preventDefault();
    const title = customTitle.trim();
    if (!title) return;
    const qty = Math.min(MAX_COPIES, Math.max(1, Number(customCopies) || 1));
    upsertQueueItem({
      kind: 'service',
      name: title,
      code: makeBarcodeCode(customCode || title),
      price: customPrice,
      copies: qty,
    });
    setCustomTitle('');
    setCustomCode(makeBarcodeCode('SRV'));
    setCustomPrice('');
    setCustomCopies(1);
  };

  const updateCopies = (uid, val) => {
    const n = Math.min(MAX_COPIES, Math.max(1, Number(val) || 1));
    setQueue((prev) => prev.map((it) => (it.uid === uid ? { ...it, copies: n } : it)));
  };

  const removeQueueItem = (uid) =>
    setQueue((prev) => prev.filter((it) => it.uid !== uid));

  const expandedStickers = useMemo(() => {
    const list = [];
    queue.forEach((it) => {
      for (let i = 0; i < Math.min(MAX_COPIES, Math.max(1, Number(it.copies) || 1)); i += 1) {
        list.push({ ...it, key: `${it.uid}-${i}` });
      }
    });
    return list;
  }, [queue]);

  const dims = SIZES[stickerSize];
  const cols = Math.max(1, Math.floor((A4.w + GAP_MM) / (dims.w + GAP_MM)));
  const rowsPerPage = Math.max(1, Math.floor((A4.h + GAP_MM) / (dims.h + GAP_MM)));
  const perPage = cols * rowsPerPage;

  const pages = useMemo(() => {
    const out = [];
    for (let i = 0; i < expandedStickers.length; i += perPage) {
      out.push(expandedStickers.slice(i, i + perPage));
    }
    return out;
  }, [expandedStickers, perPage]);

  const stickerProps = { dims, showName, showPrice, showCode };
  const total = expandedStickers.length;

  const handlePrint = () => {
    if (total === 0) return;
    setTimeout(() => window.print(), 80);
  };

  const printCss = `
.pbp-print { display: none; }
@media print {
  @page {
    size: ${paperMode === 'grid' ? 'A4' : `${dims.w}mm ${dims.h}mm`};
    margin: ${paperMode === 'grid' ? '8mm' : '0'};
  }
  * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  body > *:not(.pbp-print) {
    display: none !important;
  }
  html, body {
    background: #fff !important;
    height: auto !important;
    overflow: visible !important;
    margin: 0 !important;
    padding: 0 !important;
  }
  .pbp-print {
    display: block !important;
  }
  .pbp-pp {
    display: grid;
    grid-template-columns: repeat(${cols}, ${dims.w}mm);
    gap: ${GAP_MM}mm;
    align-content: start;
    justify-content: start;
    width: ${A4.w}mm;
    height: ${A4.h - 1}mm;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
  }
  .pbp-pp:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .pbp-rp {
    width: ${dims.w}mm;
    height: ${dims.h}mm;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
  }
  .pbp-rp:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .pbp-print .pbp-sticker {
    box-shadow: none;
    ${paperMode === 'roll' ? 'border: 0; border-radius: 0;' : 'border-radius: 1mm;'}
  }
}`;

  const printPortal =
    total > 0 &&
    createPortal(
      <div className="pbp-print">
        <style>{printCss}</style>
        {paperMode === 'grid'
          ? pages.map((pg, pi) => (
              <div className="pbp-pp" key={pi}>
                {pg.map((st) => (
                  <Sticker key={st.key} st={st} {...stickerProps} />
                ))}
              </div>
            ))
          : expandedStickers.map((st) => (
              <div className="pbp-rp" key={st.key}>
                <Sticker st={st} {...stickerProps} />
              </div>
            ))}
      </div>,
      document.body
    );

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="pbp">
        <div className="pbp-top">
          <div className="pbp-head-l">
            <div className="pbp-head-ico">
              <Barcode size={23} />
            </div>
            <div>
              <h2>
                {isKm ? 'បង្កើត និង Print Sticker Barcode' : 'Barcode Label Studio'}
              </h2>
              <p>
                {isKm
                  ? 'បង្កើត Barcode Sticker ស្តង់ដារ Code 128 សម្រាប់ផលិតផល និងសេវាកម្ម'
                  : 'Generate scannable Code 128 labels for products and services'}
              </p>
            </div>
          </div>

          <div className="pbp-actions">
            <button
              type="button"
              className="pbp-btn"
              onClick={fetchProducts}
              disabled={loadingProducts}
            >
              <RefreshCw size={15} className={loadingProducts ? 'pbp-spin' : ''} />
              {isKm ? 'ផ្ទុកទំនិញឡើងវិញ' : 'Reload products'}
            </button>

            <button
              type="button"
              className="pbp-btn primary"
              onClick={handlePrint}
              disabled={total === 0}
            >
              <Printer size={15} />
              Print {total > 0 ? `${total} ${isKm ? 'Sticker' : 'labels'}` : ''}
              {paperMode === 'grid' && pages.length > 1
                ? ` · ${pages.length} ${isKm ? 'ទំព័រ' : 'pages'}`
                : ''}
            </button>
          </div>
        </div>

        <div className="pbp-grid">
          <div className="pbp-stack">
            {/* Add Items */}
            <section className="pbp-card">
              <div className="pbp-card-head">
                <h4>
                  <Tag size={14} /> {isKm ? 'បន្ថែម Sticker' : 'Add labels'}
                </h4>
                {sourceTab === 'product' && products.length > 0 && (
                  <button
                    type="button"
                    className="pbp-link"
                    onClick={addAllProductsOneEach}
                  >
                    <CopyPlus size={13} />{' '}
                    {isKm ? 'បញ្ចូលទាំងអស់ (1×)' : 'Add all (1×)'}
                  </button>
                )}
              </div>

              <div className="pbp-seg" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={sourceTab === 'product'}
                  className={sourceTab === 'product' ? 'on' : ''}
                  onClick={() => setSourceTab('product')}
                >
                  <Package size={14} />
                  {isKm ? 'ផលិតផល' : 'Product'}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sourceTab === 'service'}
                  className={sourceTab === 'service' ? 'on' : ''}
                  onClick={() => setSourceTab('service')}
                >
                  <Briefcase size={14} />
                  {isKm ? 'សេវាកម្ម' : 'Service'}
                </button>
              </div>

              {sourceTab === 'product' ? (
                <>
                  <div className="pbp-finder-tools">
                    <div className="pbp-search">
                      <Search size={17} />
                      <input
                        ref={searchRef}
                        type="text"
                        value={prodSearch}
                        onChange={(e) => setProdSearch(e.target.value)}
                        onKeyDown={onSearchKeyDown}
                        placeholder={
                          isKm
                            ? 'ស្វែងរកឈ្មោះ ឬ SKU រួចចុច Enter…'
                            : 'Search name or SKU, press Enter…'
                        }
                        aria-label="Search products"
                        autoComplete="off"
                      />
                      {prodSearch && (
                        <button
                          type="button"
                          className="pbp-x"
                          onClick={() => {
                            setProdSearch('');
                            searchRef.current?.focus();
                          }}
                          aria-label="Clear search"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>

                    <div
                      className="pbp-stepper"
                      title={isKm ? 'ចំនួន Sticker ក្នុងមួយដងចុច' : 'Labels per click'}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setProdCopies((c) => Math.max(1, Number(c) - 1 || 1))
                        }
                        aria-label="Fewer"
                      >
                        <Minus size={13} />
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={MAX_COPIES}
                        value={prodCopies}
                        onChange={(e) => setProdCopies(e.target.value)}
                        aria-label="Labels per click"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setProdCopies((c) => Math.min(MAX_COPIES, (Number(c) || 0) + 1))
                        }
                        aria-label="More"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="pbp-find-hint">
                    <span>
                      {prodSearch
                        ? `${filteredProducts.length} ${isKm ? 'មុខ' : 'found'}`
                        : `${products.length} ${isKm ? 'មុខ' : 'products'}`}{' '}
                      · {isKm ? 'ចុចដើម្បីបន្ថែម' : 'click to add'} ×
                      {Number(prodCopies) || 1}
                    </span>
                    <span>↑↓ ⏎</span>
                  </div>

                  <div className="pbp-plist" ref={listRef} role="listbox" aria-label="Products">
                    {loadingProducts && products.length === 0 ? (
                      <div className="pbp-pnone">{isKm ? 'កំពុងទាញយក…' : 'Loading…'}</div>
                    ) : shown.length === 0 ? (
                      <div className="pbp-pnone">
                        {isKm ? 'រកមិនឃើញផលិតផលទេ' : 'No matching product'}
                      </div>
                    ) : (
                      shown.map((p, i) => {
                        const price = priceOf(p);
                        const img = resolveProductImage(p);
                        const name = p.name || p.title || `#${p.id}`;
                        const n = queueCount[p.id];

                        return (
                          <button
                            type="button"
                            key={p.id}
                            role="option"
                            aria-selected={i === activeIdx}
                            data-active={i === activeIdx}
                            className={`pbp-prod${i === activeIdx ? ' active' : ''}`}
                            onClick={() => addProduct(p)}
                            onMouseEnter={() => setActiveIdx(i)}
                          >
                            <span className="pbp-thumb">
                              {name.trim().charAt(0).toUpperCase()}
                              {img && (
                                <img
                                  src={img}
                                  alt=""
                                  loading="lazy"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                />
                              )}
                            </span>
                            <span className="pbp-pinfo">
                              <b title={name}>{name}</b>
                              <small>{p.sku || p.barcode || `ID #${p.id}`}</small>
                            </span>
                            <span className="pbp-pprice">
                              {hasVal(price) ? `$${Number(price || 0).toFixed(2)}` : ''}
                            </span>
                            <span className={`pbp-padd${n ? ' in' : ''}`}>
                              {n ? `×${n}` : <Plus size={16} />}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </>
              ) : (
                <form onSubmit={addServiceSticker}>
                  <div className="pbp-lab">
                    <span>{isKm ? 'ឈ្មោះសេវាកម្ម / ទំនិញ' : 'Service / item name'}</span>
                  </div>
                  <input
                    className="pbp-in"
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder={
                      isKm
                        ? 'ឧ. សេវាជួសជុល, Wash & Care, VIP...'
                        : 'e.g. Repair Service, Wash & Care, VIP Pass...'
                    }
                    required
                  />

                  <div className="pbp-row2">
                    <div>
                      <div className="pbp-lab">
                        <span>Barcode / Code</span>
                        <button
                          type="button"
                          className="pbp-link"
                          onClick={() => setCustomCode(makeBarcodeCode(customTitle || 'SRV'))}
                        >
                          <Sparkles size={12} /> Auto
                        </button>
                      </div>
                      <input
                        className="pbp-in"
                        type="text"
                        value={customCode}
                        onChange={(e) => setCustomCode(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <div className="pbp-lab">
                        <span>{isKm ? 'តម្លៃ ($)' : 'Price ($)'}</span>
                      </div>
                      <input
                        className="pbp-in"
                        type="number"
                        step="0.01"
                        min="0"
                        value={customPrice}
                        onChange={(e) => setCustomPrice(e.target.value)}
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div className="pbp-row2">
                    <div>
                      <div className="pbp-lab">
                        <span>{isKm ? 'ចំនួន Sticker' : 'Copies'}</span>
                      </div>
                      <input
                        className="pbp-in"
                        type="number"
                        min="1"
                        max={MAX_COPIES}
                        value={customCopies}
                        onChange={(e) => setCustomCopies(e.target.value)}
                        required
                      />
                    </div>
                    <div style={{ alignSelf: 'end' }}>
                      <button
                        type="submit"
                        className="pbp-btn primary"
                        style={{ width: '100%' }}
                      >
                        <Plus size={15} />
                        {isKm ? 'បញ្ចូលបញ្ជី' : 'Add to queue'}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </section>

            {/* Format */}
            <section className="pbp-card">
              <div className="pbp-card-head">
                <h4>
                  <Layers size={14} /> {isKm ? 'ទម្រង់ Sticker' : 'Label format'}
                </h4>
              </div>

              <div className="pbp-lab">
                <span>{isKm ? 'ទំហំ Sticker (mm)' : 'Label size (mm)'}</span>
              </div>
              <div className="pbp-sizes" role="radiogroup" aria-label="Label size">
                {Object.entries(SIZES).map(([key, s]) => (
                  <button
                    type="button"
                    key={key}
                    role="radio"
                    aria-checked={stickerSize === key}
                    className={`pbp-size${stickerSize === key ? ' on' : ''}`}
                    onClick={() => setStickerSize(key)}
                  >
                    <i style={{ width: s.w * 0.42, height: s.h * 0.42 }} />
                    <b>{s.label}</b>
                  </button>
                ))}
              </div>

              <div className="pbp-lab" style={{ marginTop: 14 }}>
                <span>{isKm ? 'ក្រដាស Print' : 'Paper'}</span>
              </div>
              <div className="pbp-seg" style={{ marginBottom: 0 }}>
                <button
                  type="button"
                  className={paperMode === 'grid' ? 'on' : ''}
                  onClick={() => setPaperMode('grid')}
                >
                  <FileSpreadsheet size={13} />
                  {isKm ? 'A4 (Grid)' : 'A4 sheet'}
                </button>
                <button
                  type="button"
                  className={paperMode === 'roll' ? 'on' : ''}
                  onClick={() => setPaperMode('roll')}
                >
                  <Maximize2 size={13} />
                  {isKm ? 'Thermal Roll' : 'Label roll'}
                </button>
              </div>

              <div className="pbp-checks">
                <button
                  type="button"
                  className={`pbp-chk${showName ? ' on' : ''}`}
                  onClick={() => setShowName((v) => !v)}
                >
                  {showName && <Check size={13} />}
                  {isKm ? 'ឈ្មោះ' : 'Name'}
                </button>
                <button
                  type="button"
                  className={`pbp-chk${showPrice ? ' on' : ''}`}
                  onClick={() => setShowPrice((v) => !v)}
                >
                  {showPrice && <Check size={13} />}
                  {isKm ? 'តម្លៃ' : 'Price'}
                </button>
                <button
                  type="button"
                  className={`pbp-chk${showCode ? ' on' : ''}`}
                  onClick={() => setShowCode((v) => !v)}
                >
                  {showCode && <Check size={13} />}
                  {isKm ? 'លេខកូដ' : 'Code'}
                </button>
              </div>
            </section>

            {/* Queue */}
            <section className="pbp-card">
              <div className="pbp-card-head">
                <h4>
                  <ShoppingBasket size={14} />{' '}
                  {isKm ? `បញ្ជីត្រៀម Print (${queue.length})` : `Print queue (${queue.length})`}
                </h4>
                {queue.length > 0 && (
                  <button
                    type="button"
                    className="pbp-link danger"
                    onClick={() => setQueue([])}
                  >
                    {isKm ? 'សម្អាតទាំងអស់' : 'Clear all'}
                  </button>
                )}
              </div>

              {queue.length === 0 ? (
                <div className="pbp-empty" style={{ padding: '18px 10px' }}>
                  {isKm ? 'មិនទាន់មានទំនិញ ឬសេវាកម្មក្នុងបញ្ជីទេ' : 'Nothing queued yet'}
                </div>
              ) : (
                <div className="pbp-queue">
                  {queue.map((it) => (
                    <div className="pbp-q-item" key={it.uid}>
                      <div className="pbp-q-info">
                        <b title={it.name}>{it.name}</b>
                        <small>
                          <span className={`pbp-kind ${it.kind}`}>{it.kind}</span>
                          <span>{it.code}</span>
                          {hasVal(it.price) && (
                            <span>· ${Number(it.price || 0).toFixed(2)}</span>
                          )}
                        </small>
                      </div>

                      <div className="pbp-q-ctrl">
                        <div className="pbp-stepper sm">
                          <button
                            type="button"
                            onClick={() => updateCopies(it.uid, it.copies - 1)}
                            aria-label="Decrease copies"
                          >
                            <Minus size={12} />
                          </button>
                          <input
                            type="number"
                            min="1"
                            max={MAX_COPIES}
                            value={it.copies}
                            onChange={(e) => updateCopies(it.uid, e.target.value)}
                            aria-label="Copies"
                          />
                          <button
                            type="button"
                            onClick={() => updateCopies(it.uid, it.copies + 1)}
                            aria-label="Increase copies"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <button
                          type="button"
                          className="pbp-del"
                          onClick={() => removeQueueItem(it.uid)}
                          aria-label="Remove"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Preview */}
          <section className="pbp-card pbp-card-sticky">
            <div className="pbp-sheet-head">
              <h4>
                <Barcode size={14} /> {isKm ? 'មើលគំរូមុន Print' : 'Print preview'}
              </h4>
              <div className="pbp-badges">
                <span className="pbp-badge">{dims.label} mm</span>
                <span className="pbp-badge teal">
                  {total} {isKm ? 'Sticker' : 'labels'}
                </span>
                {paperMode === 'grid' && (
                  <span className="pbp-badge">
                    {pages.length || 0} {isKm ? 'ទំព័រ' : 'page(s)'} · {cols}×{rowsPerPage}
                  </span>
                )}
                <div className="pbp-zoom" role="group" aria-label="Zoom">
                  {[0.5, 0.7, 1].map((z) => (
                    <button
                      key={z}
                      type="button"
                      className={zoom === z ? 'on' : ''}
                      aria-pressed={zoom === z}
                      onClick={() => setZoom(z)}
                    >
                      {Math.round(z * 100)}%
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pbp-pv">
              {total === 0 ? (
                <div className="pbp-empty">
                  <div className="pbp-empty-ico">
                    <Barcode size={24} />
                  </div>
                  <b>
                    {isKm
                      ? 'ជ្រើសរើស Product ឬ Service ដើម្បីបង្កើត Sticker'
                      : 'Add a product or service to preview labels'}
                  </b>
                  <div>
                    {isKm
                      ? 'Sticker នឹងបង្ហាញនៅទីនេះតាមទំហំពិត ហើយអាច Print ភ្លាមៗ'
                      : 'Labels appear here at true size, ready to print'}
                  </div>
                </div>
              ) : paperMode === 'grid' ? (
                pages.map((pg, pi) => (
                  <React.Fragment key={pi}>
                    {pages.length > 1 && (
                      <span className="pbp-pvno">
                        {isKm ? 'ទំព័រ' : 'Page'} {pi + 1} / {pages.length}
                      </span>
                    )}
                    <div
                      className="pbp-pvpage"
                      style={{
                        gridTemplateColumns: `repeat(${cols}, ${dims.w}mm)`,
                        zoom,
                      }}
                    >
                      {pg.map((st) => (
                        <Sticker key={st.key} st={st} {...stickerProps} />
                      ))}
                    </div>
                  </React.Fragment>
                ))
              ) : (
                <div className="pbp-pvroll" style={{ zoom }}>
                  <div className="cut" />
                  {expandedStickers.map((st) => (
                    <React.Fragment key={st.key}>
                      <Sticker st={st} {...stickerProps} />
                      <div className="cut" />
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
      {printPortal}
    </Layout>
  );
}