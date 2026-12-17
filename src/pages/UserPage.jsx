// src/pages/UserPage.jsx
import React, { useEffect, useState, useMemo } from 'react';
import {
  Users,
  Shield,
  UserCheck,
  UserPlus,
  Search,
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
  Phone,
  Mail,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
} from 'lucide-react';
import { listUsers, deleteUser } from '../services/userService';
import Layout from '../components/Layout';
import CreateUserModal from './users/CreateUserModal';
import EditUserModal from './users/EditUserModal';
import ViewUserModal from './users/ViewUserModal';
import ToastrContainer, { toastr, sweetConfirm } from '../components/Toastr';
import { useTranslation } from '../utils/translations';

const css = `
.us {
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

html.dark .us, body.dark .us, [data-theme="dark"] .us, .dark .us {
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

.us *, .us *::before, .us *::after { box-sizing: border-box; }
.us h2 { margin: 0; color: var(--ink); font-family: inherit; }

/* ---------- header ---------- */
.us-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.us-top h2 { font-size: 20px; font-weight: 800; letter-spacing: -0.4px; line-height: 1.3; }
.us-top h2 small { font-size: 13px; font-weight: 600; color: var(--muted); margin-left: 8px; }
.us-top p { margin: 2px 0 0; color: var(--muted); font-size: 12.5px; }
.us-actions { display: flex; gap: 8px; flex-wrap: wrap; }

.us-btn {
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
.us-btn:not(.primary):hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 14px rgba(12,37,38,.08);
  border-color: var(--line-hover);
  background: var(--surface-2);
}
.us-btn.primary {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(135deg, #0f766e, #0b5e58);
  box-shadow: 0 5px 14px rgba(15,118,110,.25);
}
.us-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #11857c, #0d6962);
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(15,118,110,.34);
}
.us-btn:active { transform: scale(.98); }
.us-btn:disabled { opacity: .55; cursor: not-allowed; }
.us button:focus-visible, .us select:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.us-spin { animation: us-rot .8s linear infinite; }

/* ---------- error ---------- */
.us-err {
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
.us-err button { all: unset; cursor: pointer; font-weight: 700; text-decoration: underline; }

/* ---------- tiles ---------- */
.us-tiles {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
  min-width: 0;
}
.us-tile {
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
  animation: us-up .45s cubic-bezier(.2,.7,.2,1) var(--d, 0ms) backwards;
}
.us-tile:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(12,37,38,.08); border-color: var(--line-hover); }
.us-chip-i { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; flex-shrink: 0; }
.t-dark { background: #c8f169; color: #0c2526; }
.t-red { background: #fdeceb; color: #b9382d; }
.t-blue { background: #e3eeff; color: #2563eb; }
.t-green { background: #e7f8ee; color: #15803d; }
.us-tile span { display: block; font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.us-tile b { display: block; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; margin-top: 1px; font-variant-numeric: tabular-nums; line-height: 1.15; }
.us-tile.hero {
  border-color: transparent;
  color: #f4faf8;
  background: radial-gradient(240px 120px at 100% 0%, rgba(200,241,105,.22), transparent 65%), linear-gradient(145deg,#0f2d2e,#0a1f20);
}
.us-tile.hero span { color: #9db8b4; }
.us-tile.hero:hover { border-color: transparent; box-shadow: 0 14px 28px rgba(12,37,38,.25); }

/* ---------- panel ---------- */
.us-panel {
  width: 100%;
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 1px 2px rgba(12,37,38,.03);
  animation: us-up .45s cubic-bezier(.2,.7,.2,1) 180ms backwards;
}
.us-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 11px 14px;
  border-bottom: 1px solid var(--line);
}
.us-left, .us-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.us-search { position: relative; display: flex; align-items: center; width: 240px; max-width: 100%; }
.us-search > svg { position: absolute; left: 11px; color: #8aa3a0; pointer-events: none; }
.us-search input {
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
.us-search input::placeholder { color: #8aa3a0; }
.us-search input:focus {
  background: var(--surface);
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(15,118,110,.12);
}
.us-x {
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
.us-x:hover { background: var(--surface-3); color: var(--ink); }

.us-seg { display: flex; gap: 2px; padding: 3px; background: var(--surface-3); border-radius: 10px; flex-wrap: wrap; }
.us-seg.view { flex-wrap: nowrap; }
.us-sb {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 29px;
  padding: 0 10px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  white-space: nowrap;
  transition: background .15s, color .15s;
}
.us-sb.icon { width: 30px; padding: 0; }
.us-sb:hover { color: var(--ink); }
.us-sb.on { background: var(--surface); color: var(--ink); box-shadow: 0 1px 3px rgba(12,37,38,.12); }
.us-sb .n {
  font-size: 10.5px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 99px;
  background: var(--surface-2);
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
.us-sb.on .n {
  background: var(--mint);
  color: var(--teal-d);
}

.us-select {
  height: 35px;
  max-width: 180px;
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
.us-select:hover { background-color: var(--surface-3); }

/* avatar */
.us-av {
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
.us-av.lg {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  font-size: 20px;
}
.us-av img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
}

/* role badge */
.us-role {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 0 9px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}
.us-role::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.us-role.admin { background: #fdeceb; color: #b9382d; }
.us-role.staff { background: #e0f0f7; color: #0f6d8f; }
.us-role.cash { background: #e8f5d6; color: #4d7c0f; }
.us-role.other { background: #fdf1d6; color: #9a6a0a; }

/* list view */
.us-head, .us-row {
  display: grid;
  grid-template-columns: minmax(0,1.5fr) minmax(0,1.5fr) minmax(0,1fr) minmax(0,.95fr) 98px;
  gap: 12px;
  align-items: center;
  padding: 0 14px;
}
.us-head {
  height: 38px;
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
}
.us-sort-th {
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
.us-sort-th:hover { color: var(--ink); }
.us-sort-th.active { color: var(--teal); }
.us-sort-th svg { opacity: .65; flex-shrink: 0; }
.us-sort-th.active svg { opacity: 1; }

.us-row {
  min-height: 54px;
  border-bottom: 1px solid var(--line);
  transition: background .12s;
  animation: us-slide .35s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 20ms) backwards;
}
.us-row:last-child { border-bottom: 0; }
.us-row:hover { background: var(--surface-2); }
.us-row:hover .us-av { transform: scale(1.05); }

.us-who { display: flex; align-items: center; gap: 10px; min-width: 0; cursor: pointer; }
.us-who b {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.us-who:hover b { color: var(--teal); text-decoration: underline; text-underline-offset: 2px; }
.us-info {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  color: var(--muted);
  font-size: 12px;
}
.us-info svg { flex-shrink: 0; opacity: .75; }
.us-info span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.us-acts { display: flex; gap: 4px; justify-content: flex-end; }
.us-ib {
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
.us-ib:hover { transform: translateY(-1px); }
.us-ib.v:hover { background: #e3eeff; color: #2563eb; border-color: #c7dcff; }
.us-ib.e:hover { background: var(--mint); color: var(--teal-d); border-color: #b9e4de; }
.us-ib.d:hover { background: #fdecea; color: #c0392b; border-color: #f6cfca; }
.us-ib:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

/* grid view */
.us-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(215px, 1fr));
  gap: 10px;
  padding: 12px;
}
.us-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  overflow: hidden;
  transition: transform .2s, box-shadow .2s, border-color .2s;
  animation: us-up .4s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 26ms) backwards;
}
.us-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(12,37,38,.08);
  border-color: var(--line-hover);
}
.us-ctop {
  padding: 14px 12px 10px;
  display: flex;
  align-items: center;
  gap: 11px;
  cursor: pointer;
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
}
.us-ctop-info { min-width: 0; flex: 1; }
.us-ctop-info b {
  display: block;
  font-size: 13px;
  font-weight: 800;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 4px;
}
.us-cbody {
  padding: 9px 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.us-cfoot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px 8px 12px;
  border-top: 1px solid var(--surface-3);
}
.us-id { font-size: 10.5px; color: var(--muted); font-weight: 600; font-variant-numeric: tabular-nums; }
.us-cfoot .us-acts { gap: 3px; }
.us-cfoot .us-ib { width: 25px; height: 25px; border-radius: 7px; }
.us-cfoot .us-ib svg { width: 12px; height: 12px; }

/* states */
.us-empty { padding: 48px 20px; text-align: center; color: var(--muted); }
.us-empty-ico {
  width: 54px;
  height: 54px;
  margin: 0 auto 12px;
  border-radius: 15px;
  display: grid;
  place-items: center;
  background: var(--surface-3);
  color: var(--teal);
}
.us-empty b { display: block; color: var(--ink); font-size: 14px; margin-bottom: 3px; }
.us-empty p { margin: 0 0 14px; font-size: 12.5px; }
.us-skel {
  height: 54px;
  margin: 0 14px;
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  gap: 12px;
}
.us-skel i {
  display: block;
  height: 10px;
  border-radius: 5px;
  background: linear-gradient(90deg, var(--surface-2), var(--surface-3), var(--surface-2));
  background-size: 200% 100%;
  animation: us-shine 1.3s linear infinite;
}

/* footer & pager */
.us-foot {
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
.us-pager { display: flex; align-items: center; gap: 6px; }
.us-pg {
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
.us-pg:hover:not(:disabled) { background: var(--surface-3); }
.us-pg:disabled { opacity: .4; cursor: not-allowed; }
.us-pager span { min-width: 56px; text-align: center; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }

@keyframes us-up { from { opacity: 0; transform: translateY(10px); } }
@keyframes us-slide { from { opacity: 0; transform: translateX(-6px); } }
@keyframes us-shine { to { background-position: -200% 0; } }
@keyframes us-rot { to { transform: rotate(360deg); } }

@media (max-width: 1100px) { .us-tiles { grid-template-columns: repeat(2, minmax(0,1fr)); } }
@media (max-width: 900px) {
  .us-head, .us-row { grid-template-columns: minmax(0,1.5fr) minmax(0,1.4fr) minmax(0,.9fr) 98px; }
  .us-hide-md { display: none; }
}
@media (max-width: 720px) {
  .us { padding: 14px 12px 32px; }
  .us-tiles { grid-template-columns: 1fr; }
  .us-head { display: none; }
  .us-row { grid-template-columns: minmax(0,1fr) auto; padding: 10px 12px; gap: 6px 10px; }
  .us-hide-m { display: none; }
  .us-search, .us-left { width: 100%; }
  .us-cards { grid-template-columns: 1fr; gap: 8px; padding: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .us *, .us *::before, .us *::after { animation: none !important; transition: none !important; }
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
const roleIdOf = (u) => u.role_id ?? u.role?.id;

function getRoleInfo(user) {
  const roleName = user.role?.name || user.role_name;
  const roleId = roleIdOf(user);

  if (roleName) {
    const lower = roleName.toLowerCase();
    let tone = 'other';
    if (lower.includes('admin')) tone = 'admin';
    else if (lower.includes('staff') || lower.includes('manager')) tone = 'staff';
    else if (lower.includes('cashier') || lower.includes('owner')) tone = 'cash';
    return { tone, label: roleName };
  }

  switch (Number(roleId)) {
    case 1:
      return { tone: 'admin', label: 'Admin' };
    case 2:
      return { tone: 'staff', label: 'Staff' };
    case 3:
      return { tone: 'cash', label: 'Cashier' };
    default:
      return { tone: 'other', label: `Role #${roleId || 'N/A'}` };
  }
}

function useCountUp(target, duration = 700) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
  return Math.round(v).toLocaleString('en-US');
}

function Tile({ label, target, icon: Icon, tone, hero, delay }) {
  const shown = useCountUp(target);
  return (
    <div className={`us-tile${hero ? ' hero' : ''}`} style={{ '--d': `${delay}ms` }}>
      <div className={`us-chip-i ${tone}`}>
        <Icon size={18} strokeWidth={2} />
      </div>
      <div>
        <span>{label}</span>
        <b>{shown}</b>
      </div>
    </div>
  );
}

function UserAvatar({ user, size = 'sm' }) {
  const [bg, fg] = toneFor(user.name);
  const src = user.image_url || '';
  const [imgOk, setImgOk] = useState(Boolean(src));
  useEffect(() => setImgOk(Boolean(src)), [src]);

  return (
    <span
      className={`us-av${size === 'lg' ? ' lg' : ''}`}
      style={!imgOk ? { background: bg, color: fg, borderColor: 'transparent' } : undefined}
    >
      {imgOk ? (
        <img
          src={src}
          alt={user.name || ''}
          loading="lazy"
          onError={() => setImgOk(false)}
        />
      ) : (
        String(user.name || 'U').trim().charAt(0).toUpperCase()
      )}
    </span>
  );
}

function Actions({ onView, onEdit, onDelete, tus }) {
  return (
    <div className="us-acts">
      <button type="button" className="us-ib v" onClick={onView} aria-label={tus.viewTitle} title={tus.viewTitle}>
        <Eye size={13} />
      </button>
      <button type="button" className="us-ib e" onClick={onEdit} aria-label={tus.editTitle} title={tus.editTitle}>
        <Pencil size={13} />
      </button>
      <button type="button" className="us-ib d" onClick={onDelete} aria-label={tus.deleteTitle} title={tus.deleteTitle}>
        <Trash2 size={13} />
      </button>
    </div>
  );
}

function SortIcon({ field, sortField, sortDir }) {
  if (sortField !== field) return <ArrowUpDown size={12} />;
  return sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
}

export default function UserPage() {
  const { lang, t } = useTranslation();
  const tus = t.users;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [sort, setSort] = useState('name_asc');
  const [view, setView] = useState('list');
  const [page, setPage] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [viewingUser, setViewingUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await listUsers();
      const items = res?.data || res?.users || (Array.isArray(res) ? res : []);
      setUsers(Array.isArray(items) ? items : []);
    } catch (error) {
      console.error('Error fetching users:', error);
      const msg = error.message || tus.fetchError;
      setErrorMsg(msg);
      toastr.error(tus.toastErrorTitle, msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (u) => {
    const confirmed = await sweetConfirm({
      title: tus.confirmDeleteTitle,
      text: tus.confirmDeleteText(u.name),
      confirmText: tus.confirmDeleteBtn,
      cancelText: tus.cancelBtn,
      type: 'danger',
    });

    if (confirmed) {
      try {
        await deleteUser(u.id);
        setUsers((prev) => prev.filter((item) => item.id !== u.id));
        toastr.success(tus.toastDeleteSuccessTitle, tus.toastDeleteSuccessMsg(u.name));
      } catch (err) {
        toastr.error(tus.toastErrorTitle, err?.message || tus.toastDeleteErrorMsg);
      }
    }
  };

  const stats = useMemo(() => {
    const total = users.length;
    const admins = users.filter((u) => {
      const rName = (u.role?.name || '').toLowerCase();
      return Number(roleIdOf(u)) === 1 || rName.includes('admin');
    }).length;
    const staffs = users.filter((u) => Number(roleIdOf(u)) === 2).length;
    const others = Math.max(0, total - admins - staffs);
    return { total, admins, staffs, others };
  }, [users]);

  const roleCounts = useMemo(() => {
    const countBy = (id) => users.filter((u) => String(roleIdOf(u)) === id).length;
    return { all: users.length, 1: countBy('1'), 2: countBy('2'), 3: countBy('3') };
  }, [users]);

  const sortField = useMemo(() => {
    if (sort.startsWith('email')) return 'email';
    if (sort.startsWith('role')) return 'role';
    return 'name';
  }, [sort]);

  const sortDir = useMemo(() => (sort.endsWith('_desc') ? 'desc' : 'asc'), [sort]);

  const toggleHeaderSort = (field) => {
    setSort((prev) => {
      if (field === 'name') return prev === 'name_asc' ? 'name_desc' : 'name_asc';
      if (field === 'email') return prev === 'email_asc' ? 'email_desc' : 'email_asc';
      if (field === 'role') return prev === 'role_asc' ? 'role_desc' : 'role_asc';
      return 'name_asc';
    });
    setPage(1);
  };

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = users.filter((u) => {
      const matchSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.phone?.toLowerCase().includes(q);
      const matchRole = roleFilter === 'all' || String(roleIdOf(u)) === String(roleFilter);
      return matchSearch && matchRole;
    });

    const by = {
      name_asc: (a, b) => String(a.name || '').localeCompare(String(b.name || '')),
      name_desc: (a, b) => String(b.name || '').localeCompare(String(a.name || '')),
      email_asc: (a, b) => String(a.email || '').localeCompare(String(b.email || '')),
      email_desc: (a, b) => String(b.email || '').localeCompare(String(a.email || '')),
      role_asc: (a, b) => Number(roleIdOf(a) || 99) - Number(roleIdOf(b) || 99),
      role_desc: (a, b) => Number(roleIdOf(b) || 99) - Number(roleIdOf(a) || 99),
    }[sort] || ((a, b) => String(a.name || '').localeCompare(String(b.name || '')));

    return [...list].sort(by);
  }, [users, search, roleFilter, sort]);

  const size = view === 'grid' ? 12 : 10;
  const pages = Math.max(1, Math.ceil(visible.length / size));
  const current = Math.min(page, pages);
  const start = (current - 1) * size;
  const rows = visible.slice(start, start + size);
  const reset = (fn) => (v) => { fn(v); setPage(1); };

  const filters = [
    { key: 'all', label: tus.filterAll },
    { key: '1', label: tus.filterAdmin },
    { key: '2', label: tus.filterStaff },
    { key: '3', label: tus.filterCashier },
  ];

  const hasFilter = search.trim() !== '' || roleFilter !== 'all';

  const exportCsv = () => {
    const lines = [
      ['ID', 'Name', 'Email', 'Phone', 'Role'],
      ...visible.map((u) => [u.id, u.name || '', u.email || '', u.phone || '', getRoleInfo(u).label]),
    ];
    const csv = '\uFEFF' + lines.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'users.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="us">
        {/* Header */}
        <div className="us-top">
          <div>
            <h2>
              {tus.heading}
              {lang === 'km' && <small>System Users</small>}
            </h2>
            <p>{tus.subHeading}</p>
          </div>
          <div className="us-actions">
            <button type="button" className="us-btn" onClick={fetchUsers} disabled={loading}>
              <RefreshCw size={15} className={loading ? 'us-spin' : ''} />
              <span>{tus.refresh}</span>
            </button>
            <button type="button" className="us-btn" onClick={exportCsv} disabled={visible.length === 0}>
              <Download size={15} />
              <span>Export CSV</span>
            </button>
            <button type="button" className="us-btn primary" onClick={() => setIsCreateOpen(true)}>
              <Plus size={16} strokeWidth={2.4} />
              <span>{tus.addNew}</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="us-err" role="alert">
            <span>{errorMsg}</span>
            <button type="button" onClick={fetchUsers}>{tus.tryAgain}</button>
          </div>
        )}

        {/* Tiles */}
        <div className="us-tiles">
          <Tile label={tus.statTotal} target={stats.total} icon={Users} tone="t-dark" hero delay={0} />
          <Tile label={tus.statAdmins} target={stats.admins} icon={Shield} tone="t-red" delay={60} />
          <Tile label={tus.statStaffs} target={stats.staffs} icon={UserCheck} tone="t-blue" delay={120} />
          <Tile label="Other / Cashier" target={stats.others} icon={UserPlus} tone="t-green" delay={180} />
        </div>

        {/* Panel */}
        <section className="us-panel">
          <div className="us-tools">
            <div className="us-left">
              <div className="us-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(e) => reset(setSearch)(e.target.value)}
                  placeholder={tus.searchPlaceholder}
                  aria-label={tus.searchPlaceholder}
                />
                {search && (
                  <button
                    type="button"
                    className="us-x"
                    onClick={() => reset(setSearch)('')}
                    aria-label={tus.clearSearch}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="us-seg" role="group" aria-label="Filter by role">
                {filters.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`us-sb${roleFilter === f.key ? ' on' : ''}`}
                    aria-pressed={roleFilter === f.key}
                    onClick={() => reset(setRoleFilter)(f.key)}
                  >
                    {f.label}
                    <span className="n">{roleCounts[f.key]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="us-right">
              <select
                className="us-select"
                value={sort}
                onChange={(e) => reset(setSort)(e.target.value)}
                aria-label="Sort users"
              >
                <option value="name_asc">Name (A–Z)</option>
                <option value="name_desc">Name (Z–A)</option>
                <option value="email_asc">Email (A–Z)</option>
                <option value="email_desc">Email (Z–A)</option>
                <option value="role_asc">Role (1–3)</option>
                <option value="role_desc">Role (3–1)</option>
              </select>

              <div className="us-seg view" role="group" aria-label="View">
                <button
                  type="button"
                  className={`us-sb icon${view === 'grid' ? ' on' : ''}`}
                  onClick={() => reset(setView)('grid')}
                  aria-label="Grid view"
                  aria-pressed={view === 'grid'}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  className={`us-sb icon${view === 'list' ? ' on' : ''}`}
                  onClick={() => reset(setView)('list')}
                  aria-label="List view"
                  aria-pressed={view === 'list'}
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>

          {view === 'list' && (
            <div className="us-head">
              <button
                type="button"
                className={`us-sort-th${sortField === 'name' ? ' active' : ''}`}
                onClick={() => toggleHeaderSort('name')}
              >
                <span>{tus.colUser}</span>
                <SortIcon field="name" sortField={sortField} sortDir={sortDir} />
              </button>
              <button
                type="button"
                className={`us-sort-th us-hide-m${sortField === 'email' ? ' active' : ''}`}
                onClick={() => toggleHeaderSort('email')}
              >
                <span>{tus.colEmail}</span>
                <SortIcon field="email" sortField={sortField} sortDir={sortDir} />
              </button>
              <span className="us-hide-m us-hide-md">{tus.colPhone}</span>
              <button
                type="button"
                className={`us-sort-th us-hide-m${sortField === 'role' ? ' active' : ''}`}
                onClick={() => toggleHeaderSort('role')}
              >
                <span>{tus.colRole}</span>
                <SortIcon field="role" sortField={sortField} sortDir={sortDir} />
              </button>
              <span />
            </div>
          )}

          {loading ? (
            [0, 1, 2, 3, 4].map((i) => (
              <div className="us-skel" key={i}>
                <i style={{ width: 36, height: 36, borderRadius: 10 }} />
                <i style={{ width: '24%' }} />
                <i style={{ width: '18%', marginLeft: 'auto' }} />
              </div>
            ))
          ) : rows.length === 0 ? (
            <div className="us-empty">
              <div className="us-empty-ico">
                <Users size={24} strokeWidth={1.8} />
              </div>
              <b>{hasFilter ? tus.emptyFilter : tus.emptyNoFilter}</b>
              <p>{hasFilter ? tus.emptySubFilter : tus.emptySubNoFilter}</p>
              {hasFilter ? (
                <button
                  type="button"
                  className="us-btn"
                  onClick={() => {
                    setSearch('');
                    setRoleFilter('all');
                    setPage(1);
                  }}
                >
                  <X size={14} />
                  <span>{tus.clearFilters}</span>
                </button>
              ) : (
                <button type="button" className="us-btn primary" onClick={() => setIsCreateOpen(true)}>
                  <Plus size={15} strokeWidth={2.4} />
                  <span>{tus.addNew}</span>
                </button>
              )}
            </div>
          ) : view === 'list' ? (
            <div key={`l-${sort}-${roleFilter}-${current}`}>
              {rows.map((u, i) => {
                const role = getRoleInfo(u);
                return (
                  <div className="us-row" key={u.id ?? i} style={{ '--i': i }}>
                    <div className="us-who" onClick={() => setViewingUser(u)}>
                      <UserAvatar user={u} />
                      <div style={{ minWidth: 0 }}>
                        <b>{u.name}</b>
                      </div>
                    </div>
                    <div className="us-hide-m us-info" title={u.email || ''}>
                      {u.email ? (
                        <>
                          <Mail size={13} />
                          <span>{u.email}</span>
                        </>
                      ) : (
                        <span>-</span>
                      )}
                    </div>
                    <div className="us-hide-m us-hide-md us-info">
                      {u.phone ? (
                        <>
                          <Phone size={13} />
                          <span>{u.phone}</span>
                        </>
                      ) : (
                        <span>-</span>
                      )}
                    </div>
                    <div className="us-hide-m">
                      <span className={`us-role ${role.tone}`}>{role.label}</span>
                    </div>
                    <Actions
                      onView={() => setViewingUser(u)}
                      onEdit={() => setEditingUser(u)}
                      onDelete={() => handleDelete(u)}
                      tus={tus}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="us-cards" key={`g-${sort}-${roleFilter}-${current}`}>
              {rows.map((u, i) => {
                const role = getRoleInfo(u);
                return (
                  <div className="us-card" key={u.id ?? i} style={{ '--i': i }}>
                    <div className="us-ctop" onClick={() => setViewingUser(u)}>
                      <UserAvatar user={u} size="lg" />
                      <div className="us-ctop-info">
                        <b>{u.name}</b>
                        <span className={`us-role ${role.tone}`}>{role.label}</span>
                      </div>
                    </div>
                    <div className="us-cbody">
                      <div className="us-info" title={u.email || ''}>
                        <Mail size={12} />
                        <span>{u.email || '-'}</span>
                      </div>
                      <div className="us-info">
                        <Phone size={12} />
                        <span>{u.phone || '-'}</span>
                      </div>
                    </div>
                    <div className="us-cfoot">
                      <span className="us-id">ID #{u.id}</span>
                      <Actions
                        onView={() => setViewingUser(u)}
                        onEdit={() => setEditingUser(u)}
                        onDelete={() => handleDelete(u)}
                        tus={tus}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && visible.length > 0 && (
            <div className="us-foot">
              <span>
                {tus.showing} {start + 1}–{Math.min(start + size, visible.length)} / {visible.length} {tus.personSuffix}
              </span>
              <div className="us-pager">
                <button
                  type="button"
                  className="us-pg"
                  onClick={() => setPage(current - 1)}
                  disabled={current === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={15} />
                </button>
                <span>{current} / {pages}</span>
                <button
                  type="button"
                  className="us-pg"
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

      <CreateUserModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => {
          fetchUsers();
          toastr.success(tus.toastCreateSuccessTitle, tus.toastCreateSuccessMsg);
        }}
      />

      <ViewUserModal
        isOpen={Boolean(viewingUser)}
        user={viewingUser}
        onClose={() => setViewingUser(null)}
        onEdit={(usr) => setEditingUser(usr)}
        onDelete={handleDelete}
      />

      <EditUserModal
        isOpen={Boolean(editingUser)}
        user={editingUser}
        onClose={() => setEditingUser(null)}
        onSuccess={() => {
          fetchUsers();
          toastr.success(tus.toastUpdateSuccessTitle, tus.toastUpdateSuccessMsg);
        }}
      />
    </Layout>
  );
}