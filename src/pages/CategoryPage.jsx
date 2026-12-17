// src/pages/CategoryPage.jsx
import React, { useEffect, useState, useMemo } from 'react';
import {
  Layers,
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
} from 'lucide-react';
import { listCategories, deleteCategory } from '../services/categoryService';
import Layout from '../components/Layout';
import CreateCategoryModal from './categories/CreateCategoryModal';
import EditCategoryModal from './categories/EditCategoryModal';
import ViewCategoryModal from './categories/ViewCategoryModal';
import ConfirmDeleteModal from './brands/ConfirmDeleteModal';
import { useTranslation } from '../utils/translations';

const css = `
.ct {
  --ink:#0f1f1d; --muted:#6a8280; --line:#e6eeec; --teal:#0f766e; --teal-d:#0b5e58;
  max-width: 100%; min-width: 0;
  padding: 16px 20px 36px; overflow-x: hidden;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  color: var(--ink); text-align: left; font-size: 12.5px;
}
.ct *, .ct *::before, .ct *::after { box-sizing: border-box; }
.ct h2 { margin: 0; color: var(--ink); font-family: inherit; }

/* ---------- header ---------- */
.ct-top {
  display: flex; align-items: center; justify-content: space-between;
  gap: 12px; flex-wrap: wrap; margin-bottom: 14px;
}
.ct-top h2 { font-size: 20px; font-weight: 800; letter-spacing: -.4px; line-height: 1.3; }
.ct-top p { margin: 2px 0 0; color: var(--muted); font-size: 12.5px; }
.ct-actions { display: flex; gap: 8px; flex-wrap: wrap; }

.ct-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 36px; padding: 0 13px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: var(--ink);
  background: #fff; border: 1px solid var(--line);
  transition: transform .15s, box-shadow .15s, border-color .15s, background .15s;
}
.ct-btn:not(.primary):hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 14px rgba(12,37,38,.08);
  border-color: #cfe0dd;
  background: #fbfdfc;
}
.ct-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg,#0f766e,#0b5e58);
  box-shadow: 0 5px 14px rgba(15,118,110,.25);
}
.ct-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg,#11857c,#0d6962);
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15,118,110,.34);
}
.ct-btn:active { transform: scale(.98); }
.ct-btn:disabled { opacity: .6; cursor: not-allowed; }
.ct button:focus-visible, .ct select:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.ct-spin { animation: ct-rot .8s linear infinite; }

/* ---------- error ---------- */
.ct-err {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  background: #fff1f0; color: #b42318; border: 1px solid #fecdca;
  padding: 10px 14px; border-radius: 11px; margin-bottom: 12px; font-size: 12.5px;
}
.ct-err button { all: unset; cursor: pointer; font-weight: 700; text-decoration: underline; }

/* ---------- tiles ---------- */
.ct-tiles {
  display: grid; grid-template-columns: repeat(4, minmax(0,1fr));
  gap: 12px; margin-bottom: 12px; min-width: 0;
}
.ct-tile {
  display: flex; align-items: center; gap: 12px; padding: 13px 16px; min-width: 0;
  background: #fff; border: 1px solid var(--line); border-radius: 14px;
  box-shadow: 0 1px 2px rgba(12,37,38,.03);
  transition: transform .22s, box-shadow .22s, border-color .22s;
  animation: ct-up .45s cubic-bezier(.2,.7,.2,1) var(--d,0ms) backwards;
}
.ct-tile:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(12,37,38,.08); border-color: #d3e2df; }
.ct-chip-i { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; flex-shrink: 0; }
.t-dark { background: #c8f169; color: #0c2526; }
.t-green { background: #e7f8ee; color: #15803d; }
.t-amber { background: #fff1d6; color: #d97706; }
.t-blue { background: #e3eeff; color: #2563eb; }
.ct-tile span { display: block; font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ct-tile b { display: block; font-size: 20px; font-weight: 800; letter-spacing: -.5px; margin-top: 1px; font-variant-numeric: tabular-nums; line-height: 1.15; }
.ct-tile.hero {
  border-color: transparent; color: #f4faf8;
  background: radial-gradient(240px 120px at 100% 0%, rgba(200,241,105,.22), transparent 65%), linear-gradient(145deg,#0f2d2e,#0a1f20);
}
.ct-tile.hero span { color: #9db8b4; }
.ct-tile.hero:hover { border-color: transparent; box-shadow: 0 14px 28px rgba(12,37,38,.25); }

/* ---------- panel ---------- */
.ct-panel {
  width: 100%; min-width: 0; background: #fff; border: 1px solid var(--line);
  border-radius: 14px; overflow: hidden; box-shadow: 0 1px 2px rgba(12,37,38,.03);
  animation: ct-up .45s cubic-bezier(.2,.7,.2,1) 180ms backwards;
}
.ct-tools {
  display: flex; align-items: center; justify-content: space-between;
  gap: 10px; flex-wrap: wrap; padding: 11px 14px; border-bottom: 1px solid var(--line);
}
.ct-left, .ct-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ct-search { position: relative; display: flex; align-items: center; width: 260px; max-width: 100%; }
.ct-search > svg { position: absolute; left: 11px; color: #8aa3a0; pointer-events: none; }
.ct-search input {
  all: unset; box-sizing: border-box; width: 100%; height: 35px; padding: 0 32px 0 34px;
  font-size: 12.5px; color: var(--ink); background: #f1f6f5; border: 1.5px solid transparent;
  border-radius: 10px; transition: background .15s, border-color .15s, box-shadow .15s;
}
.ct-search input::placeholder { color: #8aa3a0; }
.ct-search input:focus { background: #fff; border-color: var(--teal); box-shadow: 0 0 0 3px rgba(15,118,110,.12); }
.ct-x {
  all: unset; cursor: pointer; position: absolute; right: 5px; width: 24px; height: 24px;
  display: grid; place-items: center; border-radius: 7px; color: #8aa3a0;
}
.ct-x:hover { background: #e3ecea; color: var(--ink); }

.ct-seg { display: flex; gap: 2px; padding: 3px; background: #eef4f2; border-radius: 10px; }
.ct-sb {
  all: unset; box-sizing: border-box; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 29px;
  border-radius: 7px; color: var(--muted); transition: background .15s, color .15s;
}
.ct-sb:hover { color: var(--ink); }
.ct-sb.on { background: #fff; color: var(--ink); box-shadow: 0 1px 3px rgba(12,37,38,.12); }

.ct-select {
  height: 35px; max-width: 170px; padding: 0 28px 0 11px; font: inherit; font-size: 12px; font-weight: 600;
  color: var(--ink);
  background: #f1f6f5 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236a8280' stroke-width='3' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 9px center;
  border: 1.5px solid transparent; border-radius: 10px; appearance: none; cursor: pointer;
  transition: background-color .15s;
}
.ct-select:hover { background-color: #e9f1ef; }

/* logo tile */
.ct-logo {
  position: relative; width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
  display: grid; place-items: center; font-weight: 800; font-size: 14px;
  overflow: hidden; border: 1px solid var(--line); background: #fff;
  transition: transform .2s;
}
.ct-logo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background: #fff; }

/* list view */
.ct-head, .ct-row {
  display: grid;
  grid-template-columns: minmax(0,1.6fr) minmax(0,2.2fr) minmax(0,.8fr) 104px;
  gap: 12px; align-items: center; padding: 0 14px;
}
.ct-head {
  height: 36px; font-size: 11px; font-weight: 600; color: var(--muted);
  background: #f7fbfa; border-bottom: 1px solid var(--line);
}
.ct-row {
  min-height: 58px; border-bottom: 1px solid var(--line);
  transition: background .12s;
  animation: ct-slide .35s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 24ms) backwards;
}
.ct-row:last-child { border-bottom: 0; }
.ct-row:hover { background: #f6fbf9; }
.ct-row:hover .ct-logo { transform: scale(1.05); }

.ct-who { display: flex; align-items: center; gap: 10px; min-width: 0; cursor: pointer; }
.ct-who b {
  display: block; font-size: 13px; font-weight: 700; color: var(--ink);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.ct-who:hover b { color: var(--teal); text-decoration: underline; text-underline-offset: 2px; }
.ct-sub { display: block; font-size: 11px; color: var(--muted); margin-top: 1px; }
.ct-desc {
  color: #4d6561; font-size: 12px; line-height: 1.45;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.ct-date { color: var(--muted); font-size: 12px; white-space: nowrap; }

.ct-acts { display: flex; gap: 5px; justify-content: flex-end; }
.ct-ib {
  all: unset; box-sizing: border-box; cursor: pointer; width: 29px; height: 29px;
  display: grid; place-items: center; border-radius: 8px; border: 1px solid var(--line);
  background: #fff; color: var(--muted);
  transition: background .15s, color .15s, border-color .15s, transform .15s;
}
.ct-ib:hover { transform: translateY(-1px); }
.ct-ib.v:hover { background: #e3eeff; color: #2563eb; border-color: #c7dcff; }
.ct-ib.e:hover { background: #e0f4f1; color: var(--teal); border-color: #b9e4de; }
.ct-ib.d:hover { background: #fdecea; color: #c0392b; border-color: #f6cfca; }
.ct-ib:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
/* grid view (compact) */
.ct-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
  gap: 10px;
  padding: 12px;
}
.ct-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fff;
  overflow: hidden;
  transition: transform .2s, box-shadow .2s, border-color .2s;
  animation: ct-up .4s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 30ms) backwards;
}
.ct-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(12,37,38,.08);
  border-color: #d3e2df;
}
.ct-stage {
  position: relative;
  height: 78px;
  display: grid;
  place-items: center;
  cursor: pointer;
  font-size: 26px;
  font-weight: 800;
  color: var(--teal);
  background: radial-gradient(140px 60px at 50% 0%, rgba(15,118,110,.08), transparent 70%), #f6faf9;
  border-bottom: 1px solid var(--line);
  overflow: hidden;
}
.ct-stage img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform .28s;
}
.ct-card:hover .ct-stage img { transform: scale(1.05); }
.ct-cbody {
  padding: 8px 10px 4px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.ct-cbody b {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}
.ct-cbody b:hover { color: var(--teal); }
.ct-cbody .ct-desc {
  min-height: 0;
  font-size: 11px;
  line-height: 1.35;
  -webkit-line-clamp: 1;
}
.ct-cfoot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 8px 8px 10px;
  border-top: 1px solid #f0f5f3;
  margin-top: 4px;
}
  /* grid view (extra compact) */
.ct-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(142px, 1fr));
  gap: 8px;
  padding: 10px 12px;
}
.ct-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #fff;
  overflow: hidden;
  transition: transform .2s, box-shadow .2s, border-color .2s;
  animation: ct-up .4s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 30ms) backwards;
}
.ct-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(12,37,38,.08);
  border-color: #d3e2df;
}
.ct-stage {
  position: relative;
  height: 64px;
  display: grid;
  place-items: center;
  cursor: pointer;
  font-size: 22px;
  font-weight: 800;
  color: var(--teal);
  background: radial-gradient(120px 50px at 50% 0%, rgba(15,118,110,.08), transparent 70%), #f6faf9;
  border-bottom: 1px solid var(--line);
  overflow: hidden;
}
.ct-stage img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform .28s;
}
.ct-card:hover .ct-stage img { transform: scale(1.05); }

.ct-cbody {
  padding: 6px 8px 3px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.ct-cbody b {
  font-size: 12px;
  font-weight: 800;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
  line-height: 1.3;
}
.ct-cbody b:hover { color: var(--teal); }
.ct-cbody .ct-sub {
  font-size: 10.5px;
  line-height: 1.25;
}
.ct-cbody .ct-desc {
  min-height: 0;
  font-size: 10.5px;
  line-height: 1.3;
  -webkit-line-clamp: 1;
}

.ct-cfoot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 7px 6px 8px;
  border-top: 1px solid #f0f5f3;
  margin-top: 2px;
}
.ct-cfoot .ct-date { font-size: 10px; }
.ct-cfoot .ct-acts { gap: 3px; }
.ct-cfoot .ct-ib { width: 22px; height: 22px; border-radius: 6px; }
.ct-cfoot .ct-ib svg { width: 12px; height: 12px; }
.ct-cfoot .ct-date { font-size: 10.5px; }
.ct-cfoot .ct-ib { width: 24px; height: 24px; border-radius: 7px; }
.ct-card:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(12,37,38,.08); border-color: #d3e2df; }
.ct-stage {
  position: relative; height: 112px; display: grid; place-items: center; cursor: pointer;
  font-size: 34px; font-weight: 800; color: var(--teal);
  background: radial-gradient(160px 80px at 50% 0%, rgba(15,118,110,.08), transparent 70%), #f6faf9;
  border-bottom: 1px solid var(--line); overflow: hidden;
}
.ct-stage img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .28s; }
.ct-card:hover .ct-stage img { transform: scale(1.05); }
.ct-cbody { padding: 10px 12px 6px; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.ct-cbody b {
  font-size: 13px; font-weight: 800; color: var(--ink);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer;
}
.ct-cbody b:hover { color: var(--teal); }
.ct-cbody .ct-desc { min-height: 34px; }
.ct-cfoot {
  display: flex; align-items: center; justify-content: space-between;
  padding: 6px 10px 10px 12px; border-top: 1px solid #f0f5f3; margin-top: 4px;
}

/* states */
.ct-empty { padding: 48px 20px; text-align: center; color: var(--muted); }
.ct-empty-ico {
  width: 54px; height: 54px; margin: 0 auto 12px; border-radius: 15px;
  display: grid; place-items: center; background: #eef4f2; color: var(--teal);
}
.ct-empty b { display: block; color: var(--ink); font-size: 14px; margin-bottom: 3px; }
.ct-skel {
  height: 58px; margin: 0 14px; border-bottom: 1px solid var(--line);
  display: flex; align-items: center; gap: 12px;
}
.ct-skel i {
  display: block; height: 11px; border-radius: 6px;
  background: linear-gradient(90deg,#eef4f2,#f7faf9,#eef4f2);
  background-size: 200% 100%; animation: ct-shine 1.3s linear infinite;
}

/* footer & pager */
.ct-foot {
  display: flex; align-items: center; justify-content: space-between;
  gap: 10px; flex-wrap: wrap; padding: 10px 14px;
  border-top: 1px solid var(--line); background: #fbfdfc; color: var(--muted); font-size: 12px;
}
.ct-pager { display: flex; align-items: center; gap: 6px; }
.ct-pg {
  all: unset; box-sizing: border-box; cursor: pointer; width: 30px; height: 30px;
  display: grid; place-items: center; border-radius: 8px; border: 1px solid var(--line);
  background: #fff; color: var(--ink); transition: background .15s;
}
.ct-pg:hover:not(:disabled) { background: #eef5f3; }
.ct-pg:disabled { opacity: .4; cursor: not-allowed; }
.ct-pager span { min-width: 56px; text-align: center; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }

@keyframes ct-up { from { opacity: 0; transform: translateY(10px); } }
@keyframes ct-slide { from { opacity: 0; transform: translateX(-6px); } }
@keyframes ct-shine { to { background-position: -200% 0; } }
@keyframes ct-rot { to { transform: rotate(360deg); } }

@media (max-width: 1100px) { .ct-tiles { grid-template-columns: repeat(2, minmax(0,1fr)); } }
@media (max-width: 900px) {
  .ct-head, .ct-row { grid-template-columns: minmax(0,1.6fr) minmax(0,.8fr) 104px; }
  .ct-hide-md { display: none; }
}
@media (max-width: 720px) {
  .ct { padding: 14px 12px 32px; }
  .ct-tiles { grid-template-columns: 1fr; }
  .ct-head { display: none; }
  .ct-row { grid-template-columns: minmax(0,1fr) auto; padding: 10px 12px; gap: 6px 10px; }
  .ct-hide-m { display: none; }
  .ct-search, .ct-left { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .ct *, .ct *::before, .ct *::after { animation: none !important; transition: none !important; }
}
`;

const TONES = [
  ['#e0f4f1', '#0f766e'],
  ['#e3eeff', '#2563eb'],
  ['#eee8ff', '#7c3aed'],
  ['#fff1d6', '#d97706'],
  ['#fdecea', '#c0392b'],
  ['#ecf6d8', '#4d7c0f'],
];
const toneFor = (s = '') => TONES[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];
const imageOf = (b) => b.image_url || '';
const hasImage = (b) => Boolean(b.image || b.image_url);

const formatDate = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

function useCountUp(target, duration = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setV(target);
      return undefined;
    }
    let raf, start;
    const tick = (t) => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / duration, 1);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return Math.round(v).toLocaleString('en-US');
}

function Tile({ label, target, icon: Icon, tone, hero, delay }) {
  const shown = useCountUp(target);
  return (
    <div className={`ct-tile${hero ? ' hero' : ''}`} style={{ '--d': `${delay}ms` }}>
      <div className={`ct-chip-i ${tone}`}>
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
  return (
    <span className="ct-logo" style={{ background: bg, color: fg }}>
      {String(b.name || '?').trim().charAt(0).toUpperCase()}
      {imageOf(b) && (
        <img
          src={imageOf(b)}
          alt=""
          loading="lazy"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
      )}
    </span>
  );
}

function Actions({ onView, onEdit, onDelete, tcat }) {
  return (
    <div className="ct-acts">
      <button type="button" className="ct-ib v" onClick={onView} aria-label="View category" title={tcat.viewTitle}>
        <Eye size={14} />
      </button>
      <button type="button" className="ct-ib e" onClick={onEdit} aria-label="Edit category" title={tcat.editTitle}>
        <Pencil size={14} />
      </button>
      <button type="button" className="ct-ib d" onClick={onDelete} aria-label="Delete category" title={tcat.deleteTitle}>
        <Trash2 size={14} />
      </button>
    </div>
  );
}

export default function CategoryPage() {
  const { t } = useTranslation();
  const tcat = t.categories;

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('name');
  const [view, setView] = useState('grid');
  const [page, setPage] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [viewingCategory, setViewingCategory] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await listCategories();
      const items = res?.data || res?.categories || (Array.isArray(res) ? res : []);
      setCategories(Array.isArray(items) ? items : []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setErrorMsg(error.message || tcat.fetchError);
    } finally {
      setLoading(false);
    }
  };

  const askDelete = (b) => {
    setDeleteError('');
    setDeletingCategory(b);
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory?.id) return;
    try {
      setIsDeleting(true);
      setDeleteError('');
      await deleteCategory(deletingCategory.id);
      setDeletingCategory(null);
      fetchCategories();
    } catch (err) {
      setDeleteError(err?.message || tcat.deleteError);
    } finally {
      setIsDeleting(false);
    }
  };

  const stats = useMemo(() => {
    const now = new Date();
    let withImage = 0;
    let fresh = 0;
    categories.forEach((b) => {
      if (hasImage(b)) withImage += 1;
      const d = new Date(b.created_at);
      if (!Number.isNaN(d.getTime()) && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
        fresh += 1;
      }
    });
    return { total: categories.length, withImage, noImage: categories.length - withImage, fresh };
  }, [categories]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = categories.filter(
      (b) => !q || b.name?.toLowerCase().includes(q) || b.description?.toLowerCase().includes(q)
    );
    const by = {
      name: (a, b) => String(a.name).localeCompare(String(b.name)),
      newest: (a, b) => new Date(b.created_at) - new Date(a.created_at),
      oldest: (a, b) => new Date(a.created_at) - new Date(b.created_at),
    }[sort];
    return [...list].sort(by);
  }, [categories, search, sort]);

  const size = view === 'grid' ? 12 : 10;
  const pages = Math.max(1, Math.ceil(visible.length / size));
  const current = Math.min(page, pages);
  const start = (current - 1) * size;
  const rows = visible.slice(start, start + size);
  const reset = (fn) => (v) => { fn(v); setPage(1); };

  const exportCsv = () => {
    const lines = [
      ['ID', 'Name', 'Description', 'Created'],
      ...visible.map((b) => [b.id, b.name, b.description || '', b.created_at || '']),
    ];
    const csv = '\uFEFF' + lines.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'categories.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Layout>
      <style>{css}</style>
      <div className="ct">
        <div className="ct-top">
          <div>
            <h2>{tcat.heading}</h2>
            <p>{tcat.subHeading}</p>
          </div>
          <div className="ct-actions">
            <button type="button" className="ct-btn" onClick={fetchCategories} disabled={loading}>
              <RefreshCw size={15} className={loading ? 'ct-spin' : ''} />
              <span>{tcat.refresh}</span>
            </button>
            <button type="button" className="ct-btn" onClick={exportCsv} disabled={visible.length === 0}>
              <Download size={15} />
              <span>{tcat.exportCsv}</span>
            </button>
            <button type="button" className="ct-btn primary" onClick={() => setIsCreateOpen(true)}>
              <Plus size={16} strokeWidth={2.4} />
              <span>{tcat.addNew}</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="ct-err" role="alert">
            <span>{errorMsg}</span>
            <button type="button" onClick={fetchCategories}>{tcat.tryAgain}</button>
          </div>
        )}

        <div className="ct-tiles">
          <Tile label={tcat.tileTotal} target={stats.total} icon={Layers} tone="t-dark" hero delay={0} />
          <Tile label={tcat.tileWithImage} target={stats.withImage} icon={ImageIcon} tone="t-green" delay={60} />
          <Tile label={tcat.tileNoImage} target={stats.noImage} icon={ImageOff} tone="t-amber" delay={120} />
          <Tile label={tcat.tileFresh} target={stats.fresh} icon={CalendarPlus} tone="t-blue" delay={180} />
        </div>

        <section className="ct-panel">
          <div className="ct-tools">
            <div className="ct-left">
              <div className="ct-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(e) => reset(setSearch)(e.target.value)}
                  placeholder={tcat.searchPlaceholder}
                  aria-label="Search categories"
                />
                {search && (
                  <button
                    type="button"
                    className="ct-x"
                    onClick={() => reset(setSearch)('')}
                    aria-label={tcat.clearSearch}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            <div className="ct-right">
              <select
                className="ct-select"
                value={sort}
                onChange={(e) => reset(setSort)(e.target.value)}
                aria-label="Sort categories"
              >
                <option value="name">{tcat.sortName}</option>
                <option value="newest">{tcat.sortNewest}</option>
                <option value="oldest">{tcat.sortOldest}</option>
              </select>

              <div className="ct-seg" role="group" aria-label="View">
                <button
                  type="button"
                  className={`ct-sb${view === 'grid' ? ' on' : ''}`}
                  onClick={() => reset(setView)('grid')}
                  aria-label={tcat.gridView}
                  aria-pressed={view === 'grid'}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  className={`ct-sb${view === 'list' ? ' on' : ''}`}
                  onClick={() => reset(setView)('list')}
                  aria-label={tcat.listView}
                  aria-pressed={view === 'list'}
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>

          {view === 'list' && (
            <div className="ct-head">
              <span>{tcat.colCategory}</span>
              <span className="ct-hide-m ct-hide-md">{tcat.colDescription}</span>
              <span className="ct-hide-m">{tcat.colAdded}</span>
              <span />
            </div>
          )}

          {loading ? (
            [0, 1, 2, 3, 4].map((i) => (
              <div className="ct-skel" key={i}>
                <i style={{ width: 38, height: 38, borderRadius: 11 }} />
                <i style={{ width: '26%' }} />
                <i style={{ width: '16%', marginLeft: 'auto' }} />
              </div>
            ))
          ) : rows.length === 0 ? (
            <div className="ct-empty">
              <div className="ct-empty-ico">
                <Layers size={24} strokeWidth={1.8} />
              </div>
              <b>{categories.length === 0 ? tcat.emptyNoData : tcat.emptyNoResult}</b>
              {categories.length > 0 && tcat.emptyHint}
            </div>
          ) : view === 'list' ? (
            <div key={`l-${sort}-${current}`}>
              {rows.map((b, i) => (
                <div className="ct-row" key={b.id ?? i} style={{ '--i': i }}>
                  <div className="ct-who" onClick={() => setViewingCategory(b)}>
                    <Logo b={b} />
                    <div style={{ minWidth: 0 }}>
                      <b>{b.name}</b>
                      <span className="ct-sub">
                        ID #{b.id}
                        {b.products_count !== undefined && b.products_count !== null
                          ? ` · ${b.products_count} ${tcat.productsLabel}`
                          : ''}
                      </span>
                    </div>
                  </div>
                  <div className="ct-hide-m ct-hide-md ct-desc">{b.description || '-'}</div>
                  <span className="ct-date ct-hide-m">{formatDate(b.created_at)}</span>
                  <Actions
                    onView={() => setViewingCategory(b)}
                    onEdit={() => setEditingCategory(b)}
                    onDelete={() => askDelete(b)}
                    tcat={tcat}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="ct-cards" key={`g-${sort}-${current}`}>
              {rows.map((b, i) => {
                const [bg, fg] = toneFor(b.name);
                return (
                  <div className="ct-card" key={b.id ?? i} style={{ '--i': i }}>
                    <div
                      className="ct-stage"
                      style={!imageOf(b) ? { background: bg, color: fg } : undefined}
                      onClick={() => setViewingCategory(b)}
                    >
                      {String(b.name || '?').trim().charAt(0).toUpperCase()}
                      {imageOf(b) && (
                        <img
                          src={imageOf(b)}
                          alt={b.name}
                          loading="lazy"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      )}
                    </div>
                    <div className="ct-cbody">
                      <b onClick={() => setViewingCategory(b)}>{b.name}</b>
                      {b.products_count !== undefined && b.products_count !== null && (
                        <span className="ct-sub" style={{ marginTop: 0 }}>
                          {b.products_count} {tcat.productsLabel}
                        </span>
                      )}
                      <div className="ct-desc">{b.description || tcat.noDescription}</div>
                    </div>
                    <div className="ct-cfoot">
                      <span className="ct-date">{formatDate(b.created_at)}</span>
                      <Actions
                        onView={() => setViewingCategory(b)}
                        onEdit={() => setEditingCategory(b)}
                        onDelete={() => askDelete(b)}
                        tcat={tcat}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && visible.length > 0 && (
            <div className="ct-foot">
              <span>
                {tcat.showing} {start + 1}–{Math.min(start + size, visible.length)} {tcat.of} {visible.length}
              </span>
              <div className="ct-pager">
                <button
                  type="button"
                  className="ct-pg"
                  onClick={() => setPage(current - 1)}
                  disabled={current === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={15} />
                </button>
                <span>{current} / {pages}</span>
                <button
                  type="button"
                  className="ct-pg"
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

      <CreateCategoryModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={fetchCategories}
      />
      <ViewCategoryModal
        isOpen={Boolean(viewingCategory)}
        category={viewingCategory}
        onClose={() => setViewingCategory(null)}
        onEdit={(b) => setEditingCategory(b)}
        onDelete={askDelete}
      />
      <EditCategoryModal
        isOpen={Boolean(editingCategory)}
        category={editingCategory}
        onClose={() => setEditingCategory(null)}
        onSuccess={fetchCategories}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deletingCategory)}
        title={tcat.deleteModalTitle}
        message={<>{tcat.deleteModalPrefix} <b>“{deletingCategory?.name}”</b> {tcat.deleteModalSuffix}</>}
        confirmLabel={tcat.deleteModalConfirm}
        busy={isDeleting}
        error={deleteError}
        onCancel={() => setDeletingCategory(null)}
        onConfirm={handleConfirmDelete}
      />
    </Layout>
  );
}