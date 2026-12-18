// src/pages/BrandPage.jsx
import React, { useEffect, useState, useMemo } from "react";
import {
  Tag,
  Image as ImageIcon,
  ImageOff,
  CalendarPlus,
  Search,
  Download,
  RefreshCw,
  Plus,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  LayoutGrid,
  List,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { listBrands, deleteBrand } from "../services/brandService";
import Layout from "../components/Layout";
import CreateBrandModal from "./brands/CreateBrandModal";
import EditBrandModal from "./brands/EditBrandModal";
import ViewBrandModal from "./brands/ViewBrandModal";
import ConfirmDeleteModal from "./brands/ConfirmDeleteModal";
import { useTranslation } from "../utils/translations";

const css = `
.br {
  --ink: #0f1f1d;
  --text: #264945;
  --muted: #6a8280;
  --line: #e3ece9;
  --line-hover: #c9ddd7;
  --surface: #ffffff;
  --surface-2: #f6faf9;
  --surface-3: #eef5f3;
  --teal: #0f766e;
  --teal-d: #0b5e58;
  --mint: #e0f4f1;
  max-width: 100%;
  min-width: 0;
  padding: 16px 20px 32px;
  overflow-x: hidden;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: var(--ink);
  text-align: left;
  font-size: 12.5px;
}

html.dark .br, body.dark .br, [data-theme="dark"] .br, .dark .br {
  --surface: #11211f;
  --surface-2: #162926;
  --surface-3: #1c3330;
  --ink: #ecfdf5;
  --text: #c4e3db;
  --muted: #8ca8a3;
  --line: #1f3834;
  --line-hover: #2b4d47;
  --teal: #2dd4bf;
  --teal-d: #34d399;
  --mint: rgba(45, 212, 191, 0.14);
  color-scheme: dark;
}

.br *, .br *::before, .br *::after { box-sizing: border-box; }
.br h2 { margin: 0; color: var(--ink); font-family: inherit; }

/* ---------- header ---------- */
.br-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.br-top h2 { font-size: 20px; font-weight: 800; letter-spacing: -0.4px; line-height: 1.3; }
.br-top p { margin: 2px 0 0; color: var(--muted); font-size: 12.5px; }
.br-actions { display: flex; gap: 8px; flex-wrap: wrap; }

.br-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 36px;
  padding: 0 13px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: 10px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink);
  background: var(--surface);
  border: 1px solid var(--line);
  transition: transform .15s, box-shadow .15s, border-color .15s, background .15s;
}
.br-btn:not(.primary):hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 14px rgba(12,37,38,.08);
  border-color: var(--line-hover);
  background: var(--surface-2);
}
.br-btn.primary {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15,118,110,.25);
}
.br-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15,118,110,.34);
}
.br-btn:active { transform: scale(.98); }
.br-btn:disabled { opacity: .55; cursor: not-allowed; }
.br button:focus-visible, .br select:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.br-spin { animation: br-rot .8s linear infinite; }

/* ---------- error ---------- */
.br-err {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: #fff1f0;
  color: #b42318;
  border: 1px solid #fecdca;
  padding: 10px 14px;
  border-radius: 11px;
  margin-bottom: 12px;
  font-size: 12.5px;
}
.br-err button { all: unset; cursor: pointer; font-weight: 700; text-decoration: underline; }

/* ---------- tiles ---------- */
.br-tiles {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
  min-width: 0;
}
.br-tile {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 16px;
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: 0 1px 2px rgba(12,37,38,.03);
  transition: transform .2s, box-shadow .2s, border-color .2s;
  animation: br-up .45s cubic-bezier(.2,.7,.2,1) var(--d, 0ms) backwards;
}
.br-tile:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(12,37,38,.08); border-color: var(--line-hover); }
.br-chip-i { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; flex-shrink: 0; }
.t-dark { background: #c8f169; color: #0c2526; }
.t-green { background: #e7f8ee; color: #15803d; }
.t-amber { background: #fff1d6; color: #d97706; }
.t-blue { background: #e3eeff; color: #2563eb; }
.br-tile span { display: block; font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.br-tile b { display: block; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; margin-top: 1px; font-variant-numeric: tabular-nums; line-height: 1.15; }
.br-tile.hero {
  border-color: transparent;
  color: #f4faf8;
  background: radial-gradient(240px 120px at 100% 0%, rgba(200,241,105,.22), transparent 65%), linear-gradient(145deg,#0f2d2e,#0a1f20);
}
.br-tile.hero span { color: #9db8b4; }
.br-tile.hero:hover { border-color: transparent; box-shadow: 0 14px 28px rgba(12,37,38,.25); }

/* ---------- panel ---------- */
.br-panel {
  width: 100%;
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 1px 2px rgba(12,37,38,.03);
  animation: br-up .45s cubic-bezier(.2,.7,.2,1) 180ms backwards;
}
.br-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 11px 14px;
  border-bottom: 1px solid var(--line);
}
.br-left, .br-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.br-search { position: relative; display: flex; align-items: center; width: 260px; max-width: 100%; }
.br-search > svg { position: absolute; left: 11px; color: #8aa3a0; pointer-events: none; }
.br-search input {
  all: unset;
  box-sizing: border-box;
  width: 100%;
  height: 35px;
  padding: 0 32px 0 34px;
  font-size: 12.5px;
  color: var(--ink);
  background: var(--surface-2);
  border: 1.5px solid transparent;
  border-radius: 10px;
  transition: background .15s, border-color .15s, box-shadow .15s;
}
.br-search input::placeholder { color: #8aa3a0; }
.br-search input:focus {
  background: var(--surface);
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(15,118,110,.12);
}
.br-x {
  all: unset;
  cursor: pointer;
  position: absolute;
  right: 5px;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  color: #8aa3a0;
}
.br-x:hover { background: var(--surface-3); color: var(--ink); }

.br-seg { display: flex; gap: 2px; padding: 3px; background: var(--surface-3); border-radius: 10px; }
.br-sb {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 29px;
  border-radius: 7px;
  color: var(--muted);
  transition: background .15s, color .15s;
}
.br-sb:hover { color: var(--ink); }
.br-sb.on { background: var(--surface); color: var(--ink); box-shadow: 0 1px 3px rgba(12,37,38,.12); }

.br-select {
  height: 35px;
  max-width: 190px;
  padding: 0 28px 0 11px;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
  background: var(--surface-2) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236a8280' stroke-width='3' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 9px center;
  border: 1.5px solid transparent;
  border-radius: 10px;
  appearance: none;
  cursor: pointer;
}
.br-select:hover { background-color: var(--surface-3); }

/* logo tile */
.br-logo {
  position: relative;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 13.5px;
  overflow: hidden;
  border: 1px solid var(--line);
  background: var(--surface);
  transition: transform .2s;
}
.br-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
  display: block;
}

/* clean compact slug pill */
.br .br-slug-pill {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  height: 22px;
  padding: 0 8px;
  margin: 0;
  border-radius: 6px;
  background: var(--surface-3);
  color: var(--text);
  border: 1px solid var(--line);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* list view */
.br-head, .br-row {
  display: grid;
  grid-template-columns: minmax(0,1.5fr) minmax(0,1fr) minmax(0,1.6fr) minmax(0,.85fr) minmax(0,.85fr) 98px;
  gap: 12px;
  align-items: center;
  padding: 0 14px;
}
.br-head {
  height: 38px;
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
}
.br-sort-th {
  all: unset;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  width: fit-content;
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
  user-select: none;
  transition: color .15s;
}
.br-sort-th:hover { color: var(--ink); }
.br-sort-th.active { color: var(--teal); }
.br-sort-th svg { opacity: .65; flex-shrink: 0; }
.br-sort-th.active svg { opacity: 1; }

.br-row {
  min-height: 54px;
  border-bottom: 1px solid var(--line);
  transition: background .12s;
  animation: br-slide .35s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 20ms) backwards;
}
.br-row:last-child { border-bottom: 0; }
.br-row:hover { background: var(--surface-2); }
.br-row:hover .br-logo { transform: scale(1.05); }

.br-who { display: flex; align-items: center; gap: 10px; min-width: 0; cursor: pointer; }
.br-who b {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.br-who:hover b { color: var(--teal); text-decoration: underline; text-underline-offset: 2px; }
.br-desc {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.br-date { color: var(--muted); font-size: 11.5px; white-space: nowrap; }

.br-acts { display: flex; gap: 4px; justify-content: flex-end; }
.br-ib {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--muted);
  transition: background .15s, color .15s, border-color .15s, transform .15s;
}
.br-ib:hover { transform: translateY(-1px); }
.br-ib.v:hover { background: #e3eeff; color: #2563eb; border-color: #c7dcff; }
.br-ib.e:hover { background: var(--mint); color: var(--teal-d); border-color: #b9e4de; }
.br-ib.d:hover { background: #fdecea; color: #c0392b; border-color: #f6cfca; }
.br-ib:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

/* grid view (compact) */
.br-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
  gap: 10px;
  padding: 12px;
}
.br-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  overflow: hidden;
  transition: transform .2s, box-shadow .2s, border-color .2s;
  animation: br-up .4s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 26ms) backwards;
}
.br-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(12,37,38,.08);
  border-color: var(--line-hover);
}
.br-stage {
  position: relative;
  height: 104px;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: #ffffff;
  border-bottom: 1px solid var(--line);
  overflow: hidden;
}
html.dark .br-stage,
body.dark .br-stage,
[data-theme="dark"] .br-stage,
.dark .br-stage {
  background: var(--surface-2);
}
.br-stage-ph {
  width: 100%;
  height: 100%;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  font-weight: 800;
}
.br-stage img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
  display: block;
  border-radius: 6px;
  transition: transform .25s ease;
}
.br-card:hover .br-stage img { transform: scale(1.04); }

.br-cbody {
  padding: 8px 10px 4px;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}
.br-cbody b {
  max-width: 100%;
  font-size: 12.5px;
  font-weight: 800;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
  line-height: 1.3;
}
.br-cbody b:hover { color: var(--teal); }
.br-cbody .br-desc {
  min-height: 0;
  font-size: 11px;
  line-height: 1.35;
  -webkit-line-clamp: 1;
}
.br-cfoot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 5px 8px 8px 10px;
  border-top: 1px solid var(--surface-3);
  margin-top: 3px;
}
.br-cdates {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  font-size: 10.5px;
  color: var(--muted);
  line-height: 1.25;
}
.br-cdates span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.br-cfoot .br-acts { gap: 3px; flex-shrink: 0; }
.br-cfoot .br-ib { width: 24px; height: 24px; border-radius: 7px; }
.br-cfoot .br-ib svg { width: 12px; height: 12px; }

/* states */
.br-empty { padding: 48px 20px; text-align: center; color: var(--muted); }
.br-empty-ico {
  width: 54px;
  height: 54px;
  margin: 0 auto 12px;
  border-radius: 15px;
  display: grid;
  place-items: center;
  background: var(--surface-3);
  color: var(--teal);
}
.br-empty b { display: block; color: var(--ink); font-size: 14px; margin-bottom: 3px; }
.br-skel {
  height: 54px;
  margin: 0 14px;
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  gap: 12px;
}
.br-skel i {
  display: block;
  height: 10px;
  border-radius: 5px;
  background: linear-gradient(90deg, var(--surface-2), var(--surface-3), var(--surface-2));
  background-size: 200% 100%;
  animation: br-shine 1.3s linear infinite;
}

/* footer & pager */
.br-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 14px;
  border-top: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--muted);
  font-size: 12px;
}
.br-pager { display: flex; align-items: center; gap: 6px; }
.br-pg {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  transition: background .15s;
}
.br-pg:hover:not(:disabled) { background: var(--surface-3); }
.br-pg:disabled { opacity: .4; cursor: not-allowed; }
.br-pager span { min-width: 56px; text-align: center; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }

@keyframes br-up { from { opacity: 0; transform: translateY(10px); } }
@keyframes br-slide { from { opacity: 0; transform: translateX(-6px); } }
@keyframes br-shine { to { background-position: -200% 0; } }
@keyframes br-rot { to { transform: rotate(360deg); } }

@media (max-width: 1100px) { .br-tiles { grid-template-columns: repeat(2, minmax(0,1fr)); } }
@media (max-width: 900px) {
  .br-head, .br-row { grid-template-columns: minmax(0,1.5fr) minmax(0,1fr) minmax(0,.85fr) minmax(0,.85fr) 98px; }
  .br-hide-md { display: none; }
}
@media (max-width: 720px) {
  .br { padding: 14px 12px 32px; }
  .br-tiles { grid-template-columns: 1fr; }
  .br-head { display: none; }
  .br-row { grid-template-columns: minmax(0,1fr) auto; padding: 10px 12px; gap: 6px 10px; }
  .br-hide-m { display: none; }
  .br-search, .br-left { width: 100%; }
  .br-cards { grid-template-columns: repeat(auto-fill, minmax(165px, 1fr)); gap: 8px; padding: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .br *, .br *::before, .br *::after { animation: none !important; transition: none !important; }
}
`;

const TONES = [
  ["#e0f4f1", "#0f766e"],
  ["#e3eeff", "#2563eb"],
  ["#eee8ff", "#7c3aed"],
  ["#fff1d6", "#d97706"],
  ["#fdecea", "#c0392b"],
  ["#ecf6d8", "#4d7c0f"],
];
const toneFor = (s = "") =>
  TONES[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];
const logoOf = (b) => b.image_url || b.logo_url || "";
const hasLogo = (b) => Boolean(b.logo || b.image_url || b.logo_url);

const formatDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function useCountUp(target, duration = 800) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setV(target);
      return undefined;
    }
    let raf;
    let start;
    const tick = (t) => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / duration, 1);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return Math.round(v).toLocaleString("en-US");
}

function Tile({ label, target, icon: Icon, tone, hero, delay }) {
  const shown = useCountUp(target);
  return (
    <div
      className={`br-tile${hero ? " hero" : ""}`}
      style={{ "--d": `${delay}ms` }}
    >
      <div className={`br-chip-i ${tone}`}>
        <Icon size={18} strokeWidth={2} />
      </div>
      <div>
        <span>{label}</span>
        <b>{shown}</b>
      </div>
    </div>
  );
}

function Logo({ b }) {
  const [bg, fg] = toneFor(b.name);
  const src = logoOf(b);
  const [imgOk, setImgOk] = useState(Boolean(src));
  useEffect(() => setImgOk(Boolean(src)), [src]);

  return (
    <span
      className="br-logo"
      style={!imgOk ? { background: bg, color: fg } : undefined}
    >
      {!imgOk &&
        String(b.name || "?")
          .trim()
          .charAt(0)
          .toUpperCase()}
      {imgOk && (
        <img
          src={src}
          alt={b.name || ""}
          loading="lazy"
          onError={() => setImgOk(false)}
        />
      )}
    </span>
  );
}

function BrandStage({ b, onClick }) {
  const [bg, fg] = toneFor(b.name);
  const src = logoOf(b);
  const [imgOk, setImgOk] = useState(Boolean(src));
  useEffect(() => setImgOk(Boolean(src)), [src]);

  return (
    <div className="br-stage" onClick={onClick}>
      {imgOk ? (
        <img
          src={src}
          alt={b.name || ""}
          loading="lazy"
          onError={() => setImgOk(false)}
        />
      ) : (
        <div className="br-stage-ph" style={{ background: bg, color: fg }}>
          {(b.name || "?").trim().charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}

function Actions({ onView, onEdit, onDelete, tb }) {
  return (
    <div className="br-acts">
      <button
        type="button"
        className="br-ib v"
        onClick={onView}
        aria-label="View brand"
        title={tb.viewTitle}
      >
        <Eye size={13} />
      </button>
      <button
        type="button"
        className="br-ib e"
        onClick={onEdit}
        aria-label="Edit brand"
        title={tb.editTitle}
      >
        <Pencil size={13} />
      </button>
      <button
        type="button"
        className="br-ib d"
        onClick={onDelete}
        aria-label="Delete brand"
        title={tb.deleteTitle}
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}

function SortIcon({ field, sortField, sortDir }) {
  if (sortField !== field) return <ArrowUpDown size={12} />;
  return sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
}

export default function BrandPage() {
  const { t } = useTranslation();
  const tb = t.brands;

  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name_asc");
  const [view, setView] = useState("grid");
  const [page, setPage] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [viewingBrand, setViewingBrand] = useState(null);
  const [editingBrand, setEditingBrand] = useState(null);
  const [deletingBrand, setDeletingBrand] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    fetchBrands();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchBrands = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await listBrands();
      const items = res?.data || res?.brands || (Array.isArray(res) ? res : []);
      setBrands(Array.isArray(items) ? items : []);
    } catch (error) {
      console.error("Error fetching brands:", error);
      setErrorMsg(error.message || tb.fetchError);
    } finally {
      setLoading(false);
    }
  };

  const askDelete = (b) => {
    setDeleteError("");
    setDeletingBrand(b);
  };

  const handleConfirmDelete = async () => {
    if (!deletingBrand?.id) return;
    try {
      setIsDeleting(true);
      setDeleteError("");
      await deleteBrand(deletingBrand.id);
      setDeletingBrand(null);
      fetchBrands();
    } catch (err) {
      setDeleteError(err?.message || tb.deleteError);
    } finally {
      setIsDeleting(false);
    }
  };

  const stats = useMemo(() => {
    const now = new Date();
    let withLogo = 0;
    let fresh = 0;
    brands.forEach((b) => {
      if (hasLogo(b)) withLogo += 1;
      const d = new Date(b.created_at);
      if (
        !Number.isNaN(d.getTime()) &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      ) {
        fresh += 1;
      }
    });
    return {
      total: brands.length,
      withLogo,
      noLogo: brands.length - withLogo,
      fresh,
    };
  }, [brands]);

  const sortField = useMemo(() => {
    if (sort.startsWith("slug")) return "slug";
    if (sort === "newest" || sort === "oldest") return "created_at";
    if (sort === "updated_desc" || sort === "updated_asc") return "updated_at";
    return "name";
  }, [sort]);

  const sortDir = useMemo(() => {
    if (
      sort === "name_desc" ||
      sort === "slug_desc" ||
      sort === "newest" ||
      sort === "updated_desc"
    )
      return "desc";
    return "asc";
  }, [sort]);

  const toggleHeaderSort = (field) => {
    if (field === "name") {
      setSort((prev) => (prev === "name_asc" ? "name_desc" : "name_asc"));
    } else if (field === "slug") {
      setSort((prev) => (prev === "slug_asc" ? "slug_desc" : "slug_asc"));
    } else if (field === "created_at") {
      setSort((prev) => (prev === "newest" ? "oldest" : "newest"));
    } else if (field === "updated_at") {
      setSort((prev) =>
        prev === "updated_desc" ? "updated_asc" : "updated_desc",
      );
    }
    setPage(1);
  };

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = brands.filter(
      (b) =>
        !q ||
        b.name?.toLowerCase().includes(q) ||
        b.slug?.toLowerCase().includes(q) ||
        b.description?.toLowerCase().includes(q),
    );
    const by =
      {
        name_asc: (a, b) =>
          String(a.name || "").localeCompare(String(b.name || "")),
        name_desc: (a, b) =>
          String(b.name || "").localeCompare(String(a.name || "")),
        slug_asc: (a, b) =>
          String(a.slug || "").localeCompare(String(b.slug || "")),
        slug_desc: (a, b) =>
          String(b.slug || "").localeCompare(String(a.slug || "")),
        newest: (a, b) =>
          new Date(b.created_at || 0) - new Date(a.created_at || 0),
        oldest: (a, b) =>
          new Date(a.created_at || 0) - new Date(b.created_at || 0),
        updated_desc: (a, b) =>
          new Date(b.updated_at || 0) - new Date(a.updated_at || 0),
        updated_asc: (a, b) =>
          new Date(a.updated_at || 0) - new Date(b.updated_at || 0),
      }[sort] ||
      ((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
    return [...list].sort(by);
  }, [brands, search, sort]);

  const size = view === "grid" ? 12 : 10;
  const pages = Math.max(1, Math.ceil(visible.length / size));
  const current = Math.min(page, pages);
  const start = (current - 1) * size;
  const rows = visible.slice(start, start + size);
  const reset = (fn) => (v) => {
    fn(v);
    setPage(1);
  };

  const exportCsv = () => {
    const lines = [
      ["ID", "Name", "Slug", "Description", "Created", "Updated"],
      ...visible.map((b) => [
        b.id,
        b.name,
        b.slug || "",
        b.description || "",
        b.created_at || "",
        b.updated_at || "",
      ]),
    ];
    const csv =
      "\uFEFF" +
      lines
        .map((r) =>
          r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(","),
        )
        .join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "brands.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Layout>
      <style>{css}</style>
      <div className="br">
        <div className="br-top">
          <div>
            <h2>{tb.heading}</h2>
            <p>{tb.subHeading}</p>
          </div>
          <div className="br-actions">
            <button
              type="button"
              className="br-btn"
              onClick={fetchBrands}
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? "br-spin" : ""} />
              <span>{tb.refresh}</span>
            </button>
            <button
              type="button"
              className="br-btn"
              onClick={exportCsv}
              disabled={visible.length === 0}
            >
              <Download size={15} />
              <span>{tb.exportCsv}</span>
            </button>
            <button
              type="button"
              className="br-btn primary"
              onClick={() => setIsCreateOpen(true)}
            >
              <Plus size={16} strokeWidth={2.4} />
              <span>{tb.addNew}</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="br-err" role="alert">
            <span>{errorMsg}</span>
            <button type="button" onClick={fetchBrands}>
              {tb.tryAgain}
            </button>
          </div>
        )}

        <div className="br-tiles">
          <Tile
            label={tb.tileTotal}
            target={stats.total}
            icon={Tag}
            tone="t-dark"
            hero
            delay={0}
          />
          <Tile
            label={tb.tileWithLogo}
            target={stats.withLogo}
            icon={ImageIcon}
            tone="t-green"
            delay={60}
          />
          <Tile
            label={tb.tileNoLogo}
            target={stats.noLogo}
            icon={ImageOff}
            tone="t-amber"
            delay={120}
          />
          <Tile
            label={tb.tileFresh}
            target={stats.fresh}
            icon={CalendarPlus}
            tone="t-blue"
            delay={180}
          />
        </div>

        <section className="br-panel">
          <div className="br-tools">
            <div className="br-left">
              <div className="br-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(e) => reset(setSearch)(e.target.value)}
                  placeholder={tb.searchPlaceholder}
                  aria-label="Search brands"
                />
                {search && (
                  <button
                    type="button"
                    className="br-x"
                    onClick={() => reset(setSearch)("")}
                    aria-label={tb.clearSearch}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            <div className="br-right">
              <select
                className="br-select"
                value={sort}
                onChange={(e) => reset(setSort)(e.target.value)}
                aria-label="Sort brands"
              >
                <option value="name_asc">{tb.sortName} (A–Z)</option>
                <option value="name_desc">{tb.sortName} (Z–A)</option>
                <option value="slug_asc">{tb.sortSlug} (A–Z)</option>
                <option value="slug_desc">{tb.sortSlug} (Z–A)</option>
                <option value="newest">{tb.sortNewest}</option>
                <option value="oldest">{tb.sortOldest}</option>
                <option value="updated_desc">{tb.sortUpdatedNewest}</option>
                <option value="updated_asc">{tb.sortUpdatedOldest}</option>
              </select>

              <div className="br-seg" role="group" aria-label="View">
                <button
                  type="button"
                  className={`br-sb${view === "grid" ? " on" : ""}`}
                  onClick={() => reset(setView)("grid")}
                  aria-label={tb.gridView}
                  aria-pressed={view === "grid"}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  className={`br-sb${view === "list" ? " on" : ""}`}
                  onClick={() => reset(setView)("list")}
                  aria-label={tb.listView}
                  aria-pressed={view === "list"}
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>

          {view === "list" && (
            <div className="br-head">
              <button
                type="button"
                className={`br-sort-th${sortField === "name" ? " active" : ""}`}
                onClick={() => toggleHeaderSort("name")}
              >
                <span>{tb.colBrand}</span>
                <SortIcon
                  field="name"
                  sortField={sortField}
                  sortDir={sortDir}
                />
              </button>
              <button
                type="button"
                className={`br-sort-th br-hide-m${sortField === "slug" ? " active" : ""}`}
                onClick={() => toggleHeaderSort("slug")}
              >
                <span>{tb.colSlug}</span>
                <SortIcon
                  field="slug"
                  sortField={sortField}
                  sortDir={sortDir}
                />
              </button>
              <span className="br-hide-m br-hide-md">{tb.colDescription}</span>
              <button
                type="button"
                className={`br-sort-th br-hide-m${sortField === "created_at" ? " active" : ""}`}
                onClick={() => toggleHeaderSort("created_at")}
              >
                <span>{tb.colAdded}</span>
                <SortIcon
                  field="created_at"
                  sortField={sortField}
                  sortDir={sortDir}
                />
              </button>
              <button
                type="button"
                className={`br-sort-th br-hide-m${sortField === "updated_at" ? " active" : ""}`}
                onClick={() => toggleHeaderSort("updated_at")}
              >
                <span>{tb.colUpdated || "Updated"}</span>
                <SortIcon
                  field="updated_at"
                  sortField={sortField}
                  sortDir={sortDir}
                />
              </button>
              <span />
            </div>
          )}

          {loading ? (
            [0, 1, 2, 3, 4].map((i) => (
              <div className="br-skel" key={i}>
                <i style={{ width: 36, height: 36, borderRadius: 10 }} />
                <i style={{ width: "26%" }} />
                <i style={{ width: "16%", marginLeft: "auto" }} />
              </div>
            ))
          ) : rows.length === 0 ? (
            <div className="br-empty">
              <div className="br-empty-ico">
                <Tag size={24} strokeWidth={1.8} />
              </div>
              <b>{brands.length === 0 ? tb.emptyNoData : tb.emptyNoResult}</b>
              {brands.length > 0 && tb.emptyHint}
            </div>
          ) : view === "list" ? (
            <div key={`l-${sort}-${current}`}>
              {rows.map((b, i) => (
                <div className="br-row" key={b.id ?? i} style={{ "--i": i }}>
                  <div className="br-who" onClick={() => setViewingBrand(b)}>
                    <Logo b={b} />
                    <div style={{ minWidth: 0 }}>
                      <b>{b.name}</b>
                    </div>
                  </div>
                  <div className="br-hide-m">
                    <span className="br-slug-pill">{b.slug || "-"}</span>
                  </div>
                  <div className="br-hide-m br-hide-md br-desc">
                    {b.description || "-"}
                  </div>
                  <span className="br-date br-hide-m">
                    {formatDate(b.created_at)}
                  </span>
                  <span className="br-date br-hide-m">
                    {formatDate(b.updated_at)}
                  </span>
                  <Actions
                    onView={() => setViewingBrand(b)}
                    onEdit={() => setEditingBrand(b)}
                    onDelete={() => askDelete(b)}
                    tb={tb}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="br-cards" key={`g-${sort}-${current}`}>
              {rows.map((b, i) => (
                <div className="br-card" key={b.id ?? i} style={{ "--i": i }}>
                  <BrandStage b={b} onClick={() => setViewingBrand(b)} />
                  <div className="br-cbody">
                    <b onClick={() => setViewingBrand(b)}>{b.name}</b>
                    <span className="br-slug-pill">{b.slug || "-"}</span>
                    <div className="br-desc">
                      {b.description || tb.noDescription}
                    </div>
                  </div>
                  <div className="br-cfoot">
                    <div className="br-cdates">
                      <span title={tb.colAdded}>
                        {formatDate(b.created_at)}
                      </span>
                      <span title={tb.colUpdated}>
                        {formatDate(b.updated_at)}
                      </span>
                    </div>
                    <Actions
                      onView={() => setViewingBrand(b)}
                      onEdit={() => setEditingBrand(b)}
                      onDelete={() => askDelete(b)}
                      tb={tb}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && visible.length > 0 && (
            <div className="br-foot">
              <span>
                {tb.showing} {start + 1}–
                {Math.min(start + size, visible.length)} {tb.of}{" "}
                {visible.length}
              </span>
              <div className="br-pager">
                <button
                  type="button"
                  className="br-pg"
                  onClick={() => setPage(current - 1)}
                  disabled={current === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={15} />
                </button>
                <span>
                  {current} / {pages}
                </span>
                <button
                  type="button"
                  className="br-pg"
                  onClick={() => setPage(current + 1)}
                  disabled={current === pages}
                  aria-label="Next page"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <CreateBrandModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={fetchBrands}
      />
      <ViewBrandModal
        isOpen={Boolean(viewingBrand)}
        brand={viewingBrand}
        onClose={() => setViewingBrand(null)}
        onEdit={(b) => setEditingBrand(b)}
        onDelete={askDelete}
      />
      <EditBrandModal
        isOpen={Boolean(editingBrand)}
        brand={editingBrand}
        onClose={() => setEditingBrand(null)}
        onSuccess={fetchBrands}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deletingBrand)}
        title={tb.deleteModalTitle}
        message={
          <>
            {tb.deleteModalPrefix} <b>“{deletingBrand?.name}”</b>{" "}
            {tb.deleteModalSuffix}
          </>
        }
        confirmLabel={tb.deleteModalConfirm}
        busy={isDeleting}
        error={deleteError}
        onCancel={() => setDeletingBrand(null)}
        onConfirm={handleConfirmDelete}
      />
    </Layout>
  );
}
