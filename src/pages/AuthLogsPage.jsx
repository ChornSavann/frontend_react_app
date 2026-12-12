import React, { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  ShieldCheck,
  LogIn,
  LogOut,
  Search,
  RefreshCw,
  Download,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  Mail,
  Phone,
  Clock,
  Calendar,
  UserCheck,
  UserX,
  KeyRound,
  Activity,
  Loader2,
  CalendarDays,
  CircleDot,
  RotateCcw,
} from "lucide-react";
import Layout from "../components/Layout";
import RingStat from "../components/RingStat ";
import { getAuthLogs, forceLogoutUser } from "../services/authLogService";
import { resolveProductImage } from "../services/api";
import ToastrContainer, { toastr } from "../components/Toastr";
import { useTranslation } from "../utils/translations";

const PAGE_SIZE = 10;

const css = `
.al, .al-portal {
  --bg-page: transparent;
  --surface: #ffffff;
  --surface-2: #f6faf9;
  --surface-3: #eef5f3;
  --ink: #0f1f1d;
  --muted: #5f7875;
  --line: #e2ece9;
  --line-hover: #cbe0da;
  --teal: #0f766e;
  --teal-d: #0b5e58;
  --teal-soft: rgba(15, 118, 110, 0.11);
}

html.dark .al, html.dark .al-portal,
body.dark .al, body.dark .al-portal,
[data-theme="dark"] .al, [data-theme="dark"] .al-portal,
.dark .al, .dark .al-portal {
  --bg-page: #0b1514;
  --surface: #11211f;
  --surface-2: #152825;
  --surface-3: #1b322f;
  --ink: #ecfdf5;
  --muted: #8da9a4;
  --line: #1e3733;
  --line-hover: #2b4c47;
  --teal: #2dd4bf;
  --teal-d: #34d399;
  --teal-soft: rgba(45, 212, 191, 0.15);
  color-scheme: dark;
}

.al {
  min-height: calc(100vh - 72px);
  padding: 22px 24px 30px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: var(--ink);
  background: var(--bg-page);
  text-align: left;
  font-size: 13px;
}
.al *, .al *::before, .al *::after,
.al-portal *, .al-portal *::before, .al-portal *::after {
  box-sizing: border-box;
}
.al h2, .al h3, .al h4, .al p,
.al-portal h2, .al-portal h3, .al-portal h4, .al-portal p { margin: 0; font-family: inherit; }
.al button:focus-visible, .al select:focus-visible, .al input:focus-visible,
.al-portal button:focus-visible {
  outline: 2px solid var(--teal);
  outline-offset: 2px;
}

/* Header */
.al-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.al-title-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
}
.al-head-ico {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(135deg, #149187, #0b5e58);
  box-shadow: 0 8px 18px -6px rgba(15, 118, 110, 0.45);
  flex-shrink: 0;
}
.al-top h2 {
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.4px;
  color: var(--ink);
  display: flex;
  align-items: center;
  gap: 8px;
}
.al-top h2 small {
  font-size: 12px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 99px;
  background: var(--teal-soft);
  color: var(--teal);
}
.al-top p {
  margin-top: 3px;
  color: var(--muted);
  font-size: 12.5px;
  line-height: 1.5;
}

.al-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.al-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 39px;
  padding: 0 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  border-radius: 11px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink);
  background: var(--surface);
  border: 1px solid var(--line);
  transition: transform .15s ease, box-shadow .15s ease, border-color .15s ease, background .15s ease;
}
.al-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(12, 37, 38, 0.08);
  border-color: var(--line-hover);
  background: var(--surface-2);
}
.al-btn.primary {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(135deg, #12877d, #0b5e58);
  box-shadow: 0 6px 16px -4px rgba(15, 118, 110, 0.4);
}
.al-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #169a8f, #0d6e67);
}
.al-btn.danger {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(135deg, #e11d48, #be123c);
  box-shadow: 0 6px 16px -4px rgba(225, 29, 72, 0.35);
}
.al-btn.danger:hover:not(:disabled) {
  background: linear-gradient(135deg, #f43f5e, #e11d48);
}
.al-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.al-spin { animation: al-rot .8s linear infinite; }

.al-err {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #fff1f0;
  color: #b42318;
  border: 1px solid #fecdca;
  padding: 11px 15px;
  border-radius: 13px;
  margin-bottom: 14px;
  font-size: 12.5px;
}
html.dark .al-err, body.dark .al-err, .dark .al-err {
  background: rgba(239, 68, 68, 0.14);
  color: #fca5a5;
  border-color: rgba(239, 68, 68, 0.32);
}
.al-err button { all: unset; cursor: pointer; font-weight: 700; text-decoration: underline; }

/* Main Panel */
.al-panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 8px 24px -12px rgba(12, 37, 38, 0.06);
  animation: al-up .45s cubic-bezier(.2, .7, .2, 1) 140ms backwards;
}

.al-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}
.al-left, .al-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.al-search {
  position: relative;
  display: flex;
  align-items: center;
  width: 300px;
  max-width: 100%;
}
.al-search > svg {
  position: absolute;
  left: 12px;
  color: var(--muted);
  pointer-events: none;
}
.al-search input {
  all: unset;
  box-sizing: border-box;
  width: 100%;
  height: 37px;
  padding: 0 34px 0 36px;
  font-size: 12.5px;
  color: var(--ink);
  background: var(--surface-3);
  border: 1.5px solid transparent;
  border-radius: 11px;
  transition: background .15s, border-color .15s, box-shadow .15s;
}
.al-search input::placeholder { color: var(--muted); }
.al-search input:focus {
  background: var(--surface);
  border-color: var(--teal);
  box-shadow: 0 0 0 3px var(--teal-soft);
}
.al-x {
  all: unset;
  cursor: pointer;
  position: absolute;
  right: 6px;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  color: var(--muted);
}
.al-x:hover { background: var(--line); color: var(--ink); }

.al-seg {
  display: flex;
  gap: 3px;
  padding: 3px;
  background: var(--surface-3);
  border-radius: 11px;
  flex-wrap: wrap;
}
.al-sb {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  color: var(--muted);
  transition: background .15s, color .15s;
}
.al-sb:hover { color: var(--ink); }
.al-sb.on {
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 2px 6px rgba(12, 37, 38, 0.08);
}
.al-sb i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.22);
}
.al-sb-cnt {
  padding: 1px 6px;
  border-radius: 99px;
  font-size: 10.5px;
  background: rgba(106, 130, 128, 0.14);
  color: var(--muted);
}
.al-sb.on .al-sb-cnt {
  background: var(--teal-soft);
  color: var(--teal);
}

.al-select {
  height: 37px;
  max-width: 185px;
  padding: 0 28px 0 12px;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink);
  background: var(--surface-3) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236a8280' stroke-width='3' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 10px center;
  border: 1.5px solid transparent;
  border-radius: 11px;
  appearance: none;
  cursor: pointer;
}
.al-select:hover { border-color: var(--line-hover); }

/* Table */
.al-tablewrap { overflow-x: auto; }
.al-gridwrap { min-width: 1040px; }
.al-head, .al-row {
  display: grid;
  grid-template-columns: 82px minmax(215px, 1.45fr) minmax(185px, 1.2fr) 150px 125px 155px 96px;
  gap: 12px;
  align-items: center;
  padding: 0 20px;
}
.al-head {
  height: 40px;
  font-size: 11px;
  font-weight: 800;
  color: var(--muted);
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
  text-transform: uppercase;
  letter-spacing: 0.3px;
}
.al-row {
  min-height: 68px;
  padding-top: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--line);
  transition: background .14s ease;
  animation: al-slide .3s cubic-bezier(.2, .7, .2, 1) calc(var(--i) * 20ms) backwards;
}
.al-row:last-child { border-bottom: 0; }
.al-row:hover { background: var(--surface-2); }

.al-logid {
  all: unset;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--surface-3);
  border: 1px solid var(--line);
  font-weight: 800;
  font-size: 12px;
  color: var(--teal);
  transition: all .15s ease;
  font-variant-numeric: tabular-nums;
}
.al-logid:hover {
  background: var(--teal);
  color: #fff;
  border-color: var(--teal);
}

.al-user {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  cursor: pointer;
}
.al-avwrap { position: relative; flex-shrink: 0; }
.al-avatar {
  position: relative;
  width: 42px;
  height: 42px;
  border-radius: 13px;
  overflow: hidden;
  background: linear-gradient(145deg, #1ca396, #0b5e58);
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 15px;
  border: 1.5px solid var(--line-hover);
}
.al-avatar img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: #fff;
}
.al-avatar.lg { width: 64px; height: 64px; border-radius: 18px; font-size: 24px; }
.al-dot {
  position: absolute;
  right: -3px;
  bottom: -3px;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #22c55e;
  border: 2.5px solid var(--surface);
}
.al-dot::after {
  content: '';
  position: absolute;
  inset: -3px;
  border-radius: 50%;
  border: 2px solid #22c55e;
  opacity: 0;
  animation: al-ping 2.1s ease-out infinite;
}

.al-uinfo { min-width: 0; flex: 1; }
.al-uinfo b {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.al-usub {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--muted);
  margin-top: 2px;
  font-weight: 600;
}
.al-presence {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 7px;
  border-radius: 99px;
  font-size: 10.5px;
  font-weight: 700;
}
.al-presence.on {
  background: rgba(34, 197, 94, 0.14);
  color: #15803d;
}
.al-presence.off {
  background: var(--surface-3);
  color: var(--muted);
}
html.dark .al-presence.on, .dark .al-presence.on { color: #4ade80; }

.al-contact { display: grid; gap: 3px; min-width: 0; font-size: 12px; }
.al-contact div {
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.al-contact div.sub { color: var(--muted); font-size: 11.5px; }
.al-contact svg { flex-shrink: 0; color: var(--muted); }

.al-role { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.al-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 700;
  background: var(--surface-3);
  color: var(--ink);
  border: 1px solid var(--line);
  width: fit-content;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.al-pill.r1 { background: rgba(139, 92, 246, 0.13); color: #7c3aed; border-color: rgba(139, 92, 246, 0.28); }
.al-pill.r2 { background: rgba(59, 130, 246, 0.13); color: #2563eb; border-color: rgba(59, 130, 246, 0.28); }
.al-pill.r3 { background: var(--teal-soft); color: var(--teal-d); border-color: rgba(15, 118, 110, 0.25); }
html.dark .al-pill.r1, .dark .al-pill.r1 { color: #c4b5fd; }
html.dark .al-pill.r2, .dark .al-pill.r2 { color: #60a5fa; }
.al-roledesc { font-size: 10.5px; color: var(--muted); padding-left: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.al-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 800;
  width: fit-content;
  letter-spacing: 0.25px;
  text-transform: uppercase;
}
.al-badge.login { background: #e7f8ee; color: #15803d; border: 1px solid #bbf7d0; }
.al-badge.logout { background: #fff4e0; color: #b45309; border: 1px solid #fde68a; }
.al-badge.other { background: #e3eeff; color: #2563eb; border: 1px solid #bfdbfe; }
html.dark .al-badge.login, .dark .al-badge.login { background: rgba(34, 197, 94, 0.18); color: #4ade80; border-color: rgba(34, 197, 94, 0.32); }
html.dark .al-badge.logout, .dark .al-badge.logout { background: rgba(245, 158, 11, 0.18); color: #fbbf24; border-color: rgba(245, 158, 11, 0.32); }
html.dark .al-badge.other, .dark .al-badge.other { background: rgba(59, 130, 246, 0.18); color: #60a5fa; border-color: rgba(59, 130, 246, 0.32); }

.al-time { font-size: 12px; line-height: 1.4; font-variant-numeric: tabular-nums; }
.al-time small { display: block; font-size: 11px; color: var(--muted); }

.al-acts { display: flex; justify-content: flex-end; gap: 6px; }
.al-ib {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--muted);
  transition: transform .14s ease, background .14s ease, color .14s ease, border-color .14s ease;
}
.al-ib:hover:not(:disabled) {
  transform: translateY(-1px);
  background: var(--teal-soft);
  color: var(--teal);
  border-color: var(--teal);
}
.al-ib.force {
  color: #e11d48;
  border-color: rgba(225, 29, 72, 0.25);
  background: rgba(225, 29, 72, 0.06);
}
.al-ib.force:hover:not(:disabled) {
  background: #e11d48;
  color: #fff;
  border-color: #e11d48;
}
.al-ib:disabled { opacity: 0.35; cursor: not-allowed; }

.al-empty { padding: 54px 20px; text-align: center; color: var(--muted); }
.al-empty b { display: block; color: var(--ink); font-size: 14.5px; margin-bottom: 4px; }
.al-empty-btn {
  margin-top: 14px;
  all: unset;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 35px;
  padding: 0 14px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 700;
  color: var(--teal);
  background: var(--teal-soft);
}
.al-empty-btn:hover { background: var(--teal); color: #fff; }

.al-skel {
  height: 68px;
  margin: 0 20px;
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  gap: 14px;
}
.al-skel i {
  display: block;
  height: 12px;
  border-radius: 6px;
  background: linear-gradient(90deg, var(--surface-3), var(--surface-2), var(--surface-3));
  background-size: 200% 100%;
  animation: al-shine 1.3s linear infinite;
}

.al-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 20px;
  border-top: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--muted);
  font-size: 12px;
}
.al-foot b { color: var(--ink); }
.al-pager { display: flex; align-items: center; gap: 6px; }
.al-pg {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  width: 31px;
  height: 31px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  transition: background .15s;
}
.al-pg:hover:not(:disabled) { background: var(--surface-3); }
.al-pg:disabled { opacity: 0.4; cursor: not-allowed; }
.al-pager span { min-width: 60px; text-align: center; font-weight: 700; color: var(--ink); }

/* Modals */
.al-ovl {
  position: fixed;
  inset: 0;
  z-index: 2200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(8, 26, 24, 0.62);
  backdrop-filter: blur(5px);
  animation: al-fade .18s ease;
}
.al-modal {
  width: 100%;
  max-width: 560px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  background: var(--surface-2);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 28px 64px -18px rgba(10, 35, 32, 0.45);
  animation: al-pop .22s cubic-bezier(.2, .8, .2, 1);
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', sans-serif;
  text-align: left;
  font-size: 13px;
}
.al-modal.confirm { max-width: 400px; background: var(--surface); }

.al-mhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 15px 20px;
  color: #fff;
  background: linear-gradient(135deg, #1aa392 0%, #0f6b61 100%);
}
.al-mhead h3 {
  font-size: 15.5px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: #fff;
}
.al-mhead-id {
  padding: 2px 8px;
  border-radius: 99px;
  font-size: 12px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.18);
}
.al-mclose {
  all: unset;
  cursor: pointer;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
  display: grid;
  place-items: center;
  transition: background .15s ease, transform .15s ease;
}
.al-mclose:hover { background: rgba(255, 255, 255, 0.26); transform: scale(1.05); }

.al-mbody { padding: 16px 20px 20px; display: grid; gap: 14px; overflow-y: auto; }
.al-banner {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 16px;
  background: var(--surface);
  border: 1px solid var(--line);
}
.al-banner-info { min-width: 0; flex: 1; }
.al-banner h4 { font-size: 16px; font-weight: 800; margin-bottom: 2px; color: var(--ink); }
.al-banner p {
  margin: 2px 0 9px;
  color: var(--muted);
  font-size: 12.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.al-chips { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }

.al-mstats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.al-mstat {
  padding: 11px 13px;
  border-radius: 14px;
  background: var(--surface);
  border: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.al-mstat span { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--muted); font-weight: 600; }
.al-mstat b { font-size: 13px; font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; }

.al-card {
  padding: 13px 15px;
  border-radius: 16px;
  background: var(--surface);
  border: 1px solid var(--line);
}
.al-ctitle {
  margin-bottom: 10px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 800;
  color: var(--teal);
  text-transform: uppercase;
  letter-spacing: 0.4px;
}
.al-kv {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--line);
  font-size: 12.5px;
}
.al-kv:last-child { border-bottom: 0; padding-bottom: 2px; }
.al-kv span { color: var(--muted); font-weight: 600; }
.al-kv b { text-align: right; font-weight: 700; color: var(--ink); word-break: break-all; font-variant-numeric: tabular-nums; }

.al-tl { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.al-tl li { position: relative; display: flex; align-items: center; gap: 11px; padding: 4px 0; }
.al-tl li::before { content: ''; position: absolute; left: 14px; top: 0; bottom: 0; width: 2px; background: var(--line); }
.al-tl li:first-child::before { top: 50%; }
.al-tl li:last-child::before { bottom: 50%; }
.al-tl i {
  position: relative;
  z-index: 1;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  font-style: normal;
  border: 2px solid var(--surface);
}
.al-tl i.in { background: #dcfce7; color: #15803d; }
.al-tl i.out { background: #ffedd5; color: #c2410c; }
.al-tl i.oth { background: #dbeafe; color: #1d4ed8; }
html.dark .al-tl i.in, .dark .al-tl i.in { background: rgba(34, 197, 94, 0.2); color: #4ade80; }
html.dark .al-tl i.out, .dark .al-tl i.out { background: rgba(245, 158, 11, 0.2); color: #fbbf24; }
.al-tl-body { flex: 1; min-width: 0; }
.al-tl-body b { display: block; font-size: 12.5px; font-weight: 700; color: var(--ink); }
.al-tl-body small { display: block; color: var(--muted); font-size: 11.5px; font-variant-numeric: tabular-nums; }
.al-tl li em {
  margin-left: auto;
  font-style: normal;
  padding: 3px 9px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 700;
  background: var(--teal-soft);
  color: var(--teal-d);
  white-space: nowrap;
}

.al-mfoot {
  padding: 12px 20px;
  background: var(--surface);
  border-top: 1px solid var(--line);
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
}
.al-confirm { padding: 24px 22px 10px; text-align: center; }
.al-confirm .ico {
  width: 56px;
  height: 56px;
  margin: 0 auto 12px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: rgba(225, 29, 72, 0.12);
  color: #e11d48;
}
.al-confirm h4 { font-size: 17px; font-weight: 800; margin-bottom: 6px; }
.al-confirm p { color: var(--muted); line-height: 1.65; font-size: 13px; }
.al-confirm b { color: var(--ink); }

@keyframes al-up { from { opacity: 0; transform: translateY(10px); } }
@keyframes al-slide { from { opacity: 0; transform: translateX(-6px); } }
@keyframes al-shine { to { background-position: -200% 0; } }
@keyframes al-rot { to { transform: rotate(360deg); } }
@keyframes al-fade { from { opacity: 0; } }
@keyframes al-pop { from { opacity: 0; transform: translateY(12px) scale(.97); } }
@keyframes al-ping { 0% { transform: scale(.8); opacity: .8; } 100% { transform: scale(1.8); opacity: 0; } }

@media (max-width: 720px) {
  .al { padding: 14px; }
  .al-search, .al-left { width: 100%; }
  .al-mstats { grid-template-columns: 1fr; }
  .al-banner { flex-direction: column; align-items: flex-start; }
}
@media (prefers-reduced-motion: reduce) {
  .al-panel, .al-row, .al-skel i, .al-dot::after, .al-modal { animation: none !important; }
}

/* ============ DARK MODE FIXES (design មិនប្តូរ) ============ */
html.dark .al, body.dark .al, [data-theme="dark"] .al, .dark .al {
  background: var(--bg-page);
}
html.dark .al-panel, .dark .al-panel { box-shadow: 0 10px 28px -14px rgba(0, 0, 0, 0.7); }
html.dark .al-btn:hover:not(:disabled), .dark .al-btn:hover:not(:disabled) { box-shadow: 0 8px 18px rgba(0, 0, 0, 0.45); }
html.dark .al-sb.on, .dark .al-sb.on { box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5); }
html.dark .al-modal, .dark .al-modal { box-shadow: 0 28px 64px -18px rgba(0, 0, 0, 0.85); }
html.dark .al-ovl, .dark .al-ovl { background: rgba(2, 10, 9, 0.72); }
html.dark .al-avatar img, .dark .al-avatar img { background: var(--surface-3); }
html.dark .al-pill.r3, .dark .al-pill.r3 { border-color: rgba(45, 212, 191, 0.3); }
html.dark .al-pill.r1, .dark .al-pill.r1 { background: rgba(167, 139, 250, 0.16); border-color: rgba(167, 139, 250, 0.32); }
html.dark .al-pill.r2, .dark .al-pill.r2 { background: rgba(96, 165, 250, 0.16); border-color: rgba(96, 165, 250, 0.32); }
html.dark .al-tl i.oth, .dark .al-tl i.oth { background: rgba(96, 165, 250, 0.2); color: #93c5fd; }
html.dark .al-presence.off, .dark .al-presence.off { background: rgba(140, 168, 163, 0.14); }
html.dark .al-confirm .ico, .dark .al-confirm .ico { background: rgba(244, 63, 94, 0.16); color: #fb7185; }
html.dark .al-ib.force, .dark .al-ib.force { color: #fb7185; border-color: rgba(251, 113, 133, 0.3); background: rgba(251, 113, 133, 0.08); }
html.dark .al-ib.force:hover:not(:disabled), .dark .al-ib.force:hover:not(:disabled) { background: #e11d48; color: #fff; border-color: #e11d48; }
html.dark .al-err button, .dark .al-err button { color: #fecaca; }
html.dark .al-select, .dark .al-select {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238da9a4' stroke-width='3' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
}
html.dark .al-select option, .dark .al-select option { background: #11211f; color: #ecfdf5; }
`;

const tsOf = (l) =>
  new Date(
    String(l.timestamp || l.created_at || "").replace(" ", "T"),
  ).getTime() ||
  Number(l.id) ||
  0;

const upper = (s) => String(s || "").toUpperCase();

const fmtDateParts = (val) => {
  if (!val) return { date: "-", time: "" };
  const d = new Date(String(val).replace(" ", "T"));
  if (Number.isNaN(d.getTime())) {
    const [dt, tm] = String(val).split(" ");
    return { date: dt || val, time: tm || "" };
  }
  return {
    date: d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    time: d.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  };
};

const resolveUserAvatar = (user) => {
  if (!user) return "";
  if (user.image_url) return user.image_url;
  if (user.image) return resolveProductImage(user);
  return "";
};

const getRoleInfo = (user, fallbackRole, isKm) => {
  const roleObj = user?.role || fallbackRole || null;
  const rId = Number(user?.role_id ?? roleObj?.id ?? 0);
  const roleName = roleObj?.name || roleObj?.role_name || roleObj?.title || "";
  const roleDesc = roleObj?.description || "";
  let cls = "r3";
  if (rId === 1 || /super|admin/i.test(roleName)) cls = "r1";
  else if (rId === 2) cls = "r2";

  if (roleName)
    return {
      id: rId || null,
      text: roleName,
      description: roleDesc,
      cls,
      roleObj,
    };
  if (rId === 1)
    return {
      id: 1,
      text: isKm ? "អ្នកគ្រប់គ្រង (Admin)" : "Admin",
      description: "",
      cls: "r1",
      roleObj,
    };
  if (rId === 2)
    return {
      id: 2,
      text: isKm ? "អ្នកប្រើប្រាស់ (User)" : "User",
      description: "",
      cls: "r2",
      roleObj,
    };
  if (rId === 3)
    return {
      id: 3,
      text: isKm ? "បុគ្គលិក (Role #3)" : "Role #3",
      description: "",
      cls: "r3",
      roleObj,
    };
  return {
    id: rId || null,
    text: rId ? `Role #${rId}` : "N/A",
    description: "",
    cls: "",
    roleObj,
  };
};

function UserAvatar({ user, sizeClass = "", online }) {
  const [imgErr, setImgErr] = useState(false);
  const src = resolveUserAvatar(user);
  const initial = (user?.name || "U").trim().charAt(0).toUpperCase();
  return (
    <div className="al-avwrap">
      <div className={`al-avatar ${sizeClass}`}>
        <span>{initial}</span>
        {src && !imgErr && (
          <img src={src} alt="" onError={() => setImgErr(true)} />
        )}
      </div>
      {online && <span className="al-dot" title="Online" />}
    </div>
  );
}

export default function AuthLogsPage() {
  const { lang, t } = useTranslation();
  const isKm = lang === "km" || lang === "kh";
  const tal = t?.authLogs || {};
  const tr = (key, kmText, enText) => tal[key] || (isKm ? kmText : enText);

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [query, setQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [viewLog, setViewLog] = useState(null);
  const [targetForceUser, setTargetForceUser] = useState(null);
  const [forcingLogout, setForcingLogout] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    if (!viewLog && !targetForceUser) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (targetForceUser) {
        if (!forcingLogout) setTargetForceUser(null);
      } else {
        setViewLog(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewLog, targetForceUser, forcingLogout]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await getAuthLogs();
      const list = Array.isArray(res)
        ? res
        : res?.data?.data || res?.data || [];
      setLogs(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Error fetching auth logs:", err);
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        tr(
          "fetchError",
          "មិនអាចទាញយកប្រវត្តិចូលប្រព័ន្ធបានទេ",
          "Failed to load auth logs",
        );
      setErrorMsg(msg);
      toastr.error(tr("errorTitle", "បរាជ័យ", "Error"), msg);
    } finally {
      setLoading(false);
    }
  };

  const openForceLogout = (logItem) => {
    const uid = logItem?.user_id ?? logItem?.user?.id;
    if (!uid) return;
    setTargetForceUser({
      id: uid,
      name: logItem?.user?.name || `User #${uid}`,
      email: logItem?.user?.email || "",
    });
  };

  const handleConfirmForceLogout = async () => {
    if (!targetForceUser?.id || forcingLogout) return;
    try {
      setForcingLogout(true);
      const data = await forceLogoutUser(targetForceUser.id);
      const successMsg =
        data?.message ||
        (isKm
          ? `បានបង្ខំ ${targetForceUser.name} ចាកចេញពីប្រព័ន្ធដោយជោគជ័យ`
          : `Forced ${targetForceUser.name} to log out`);
      toastr.success(isKm ? "ជោគជ័យ" : "Success", successMsg);
      if (
        viewLog &&
        (viewLog.user_id ?? viewLog.user?.id) === targetForceUser.id
      ) {
        setViewLog(null);
      }
      setTargetForceUser(null);
      await fetchLogs();
    } catch (err) {
      toastr.error(
        isKm ? "បរាជ័យ" : "Error",
        err?.response?.data?.message ||
          err?.message ||
          (isKm ? "បរាជ័យក្នុងការបង្ខំ Logout" : "Failed to force logout user"),
      );
    } finally {
      setForcingLogout(false);
    }
  };

  const latestByUser = useMemo(() => {
    const m = new Map();
    logs.forEach((l) => {
      const uid = l.user_id ?? l.user?.id;
      if (uid === undefined || uid === null) return;
      const tt = tsOf(l);
      const prev = m.get(uid);
      if (
        !prev ||
        tt > prev.t ||
        (tt === prev.t && Number(l.id) > Number(prev.log.id))
      ) {
        m.set(uid, { t: tt, log: l });
      }
    });
    return m;
  }, [logs]);

  const isOnlineRow = (l) => {
    const uid = l.user_id ?? l.user?.id;
    const e = latestByUser.get(uid);
    return Boolean(e && e.log.id === l.id && upper(e.log.action) === "LOGIN");
  };

  const isUserCurrentlyOnline = (uid) => {
    const e = latestByUser.get(uid);
    return Boolean(e && upper(e.log.action) === "LOGIN");
  };

  const roleOptions = useMemo(() => {
    const map = new Map();
    logs.forEach((l) => {
      const info = getRoleInfo(l.user, l.role, isKm);
      if (info.text && info.text !== "N/A") map.set(info.text, info.text);
    });
    return Array.from(map.values());
  }, [logs, isKm]);

  const stats = useMemo(() => {
    let loginCount = 0;
    let logoutCount = 0;
    let today = 0;
    const uniqueUsers = new Set();
    const todayStr = new Date().toDateString();

    logs.forEach((l) => {
      const act = upper(l.action);
      if (act === "LOGIN") loginCount += 1;
      else if (act === "LOGOUT") logoutCount += 1;
      if (l.user_id || l.user?.id)
        uniqueUsers.add(String(l.user_id ?? l.user?.id));
      const d = new Date(
        String(l.timestamp || l.created_at || "").replace(" ", "T"),
      );
      if (!Number.isNaN(d.getTime()) && d.toDateString() === todayStr)
        today += 1;
    });

    let online = 0;
    latestByUser.forEach((e) => {
      if (upper(e.log.action) === "LOGIN") online += 1;
    });

    return {
      total: logs.length,
      loginCount,
      logoutCount,
      uniqueUsers: uniqueUsers.size,
      online,
      today,
    };
  }, [logs, latestByUser]);

  const pct = (a, b) => (b > 0 ? (a / b) * 100 : 0);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = logs.filter((l) => {
      const act = upper(l.action);
      const matchAction =
        actionFilter === "ALL" ||
        (actionFilter === "ONLINE" ? isOnlineRow(l) : act === actionFilter);
      const u = l.user || {};
      const roleInfo = getRoleInfo(u, l.role, isKm);
      const matchRole = roleFilter === "ALL" || roleInfo.text === roleFilter;
      const matchSearch =
        !q ||
        [
          l.id,
          l.user_id,
          l.action,
          l.timestamp,
          u.name,
          u.email,
          u.phone,
          u.role_id,
          roleInfo.text,
          roleInfo.description,
        ].some((val) =>
          String(val ?? "")
            .toLowerCase()
            .includes(q),
        );
      return matchAction && matchRole && matchSearch;
    });

    return [...list].sort((a, b) =>
      sort === "oldest" ? tsOf(a) - tsOf(b) : tsOf(b) - tsOf(a),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logs, query, actionFilter, roleFilter, sort, isKm, latestByUser]);

  const hasActiveFilter =
    Boolean(query.trim()) || actionFilter !== "ALL" || roleFilter !== "ALL";

  const clearAllFilters = () => {
    setQuery("");
    setActionFilter("ALL");
    setRoleFilter("ALL");
    setPage(1);
  };

  const pages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = filteredLogs.slice(start, start + PAGE_SIZE);
  const reset = (fn) => (v) => {
    fn(v);
    setPage(1);
  };

  const exportCsv = () => {
    const lines = [
      [
        "Log ID",
        "User ID",
        "User Name",
        "Email",
        "Phone",
        "Role ID",
        "Role Name",
        "Role Description",
        "Action",
        "Timestamp",
      ],
      ...filteredLogs.map((l) => {
        const r = getRoleInfo(l.user, l.role, isKm);
        return [
          l.id,
          l.user_id ?? l.user?.id ?? "",
          l.user?.name || "-",
          l.user?.email || "-",
          l.user?.phone || "-",
          l.user?.role_id ?? r.id ?? "",
          r.text,
          r.description || "-",
          l.action || "-",
          l.timestamp || "",
        ];
      }),
    ];
    const csv =
      "\uFEFF" +
      lines
        .map((r) =>
          r.map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`).join(","),
        )
        .join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "auth-logs-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const vInfo = viewLog ? getRoleInfo(viewLog.user, viewLog.role, isKm) : null;
  const vUid = viewLog ? (viewLog.user_id ?? viewLog.user?.id) : null;
  const vHistory = useMemo(() => {
    if (!viewLog || vUid === null || vUid === undefined) return [];
    return logs
      .filter((l) => (l.user_id ?? l.user?.id) === vUid)
      .sort((a, b) => tsOf(b) - tsOf(a));
  }, [logs, viewLog, vUid]);
  const lastIn = vHistory.find((l) => upper(l.action) === "LOGIN");
  const lastOut = vHistory.find((l) => upper(l.action) === "LOGOUT");
  const vOnline = vHistory.length > 0 && upper(vHistory[0].action) === "LOGIN";
  const fmtShort = (l) => {
    if (!l) return "-";
    const d = fmtDateParts(l.timestamp || l.created_at);
    return `${d.date} ${d.time.slice(0, 5)}`;
  };

  const confirmModal = targetForceUser && (
    <div className="al-portal">
      <div
        className="al-ovl"
        onClick={() => !forcingLogout && setTargetForceUser(null)}
      >
        <div
          className="al-modal confirm"
          role="alertdialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="al-confirm">
            <div className="ico">
              <UserX size={26} />
            </div>
            <h4>{isKm ? "បញ្ជាក់បង្ខំ Logout" : "Confirm force logout"}</h4>
            <p>
              {isKm ? "តើអ្នកយល់ព្រមបង្ខំឱ្យ " : "Force "}
              <b>{targetForceUser.name}</b>
              {targetForceUser.email ? ` (${targetForceUser.email})` : ""}
              {isKm
                ? " ចាកចេញពីប្រព័ន្ធភ្លាមៗ (Token នឹងត្រូវលុបចោល) មែនទេ?"
                : " to log out immediately and revoke the active session?"}
            </p>
          </div>
          <div
            className="al-mfoot"
            style={{
              background: "transparent",
              borderTop: 0,
              justifyContent: "stretch",
            }}
          >
            <button
              type="button"
              className="al-btn"
              style={{ flex: 1 }}
              onClick={() => setTargetForceUser(null)}
              disabled={forcingLogout}
              autoFocus
            >
              {isKm ? "បោះបង់" : "Cancel"}
            </button>
            <button
              type="button"
              className="al-btn danger"
              style={{ flex: 1 }}
              onClick={handleConfirmForceLogout}
              disabled={forcingLogout}
            >
              {forcingLogout ? (
                <>
                  <Loader2 size={15} className="al-spin" />
                  {isKm ? "កំពុងដំណើរការ..." : "Processing..."}
                </>
              ) : (
                <>
                  <UserX size={15} />
                  {isKm ? "បង្ខំ Logout" : "Force logout"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const detailModal = viewLog && (
    <div className="al-portal">
      <div className="al-ovl" onClick={() => setViewLog(null)}>
        <div
          className="al-modal"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="al-mhead">
            <h3>
              <ShieldCheck size={18} />{" "}
              {tr("modalTitle", "ព័ត៌មានលម្អិតនៃសកម្មភាព", "Auth log details")}{" "}
              <span className="al-mhead-id">#{viewLog.id}</span>
            </h3>
            <button
              type="button"
              className="al-mclose"
              onClick={() => setViewLog(null)}
              aria-label="Close"
            >
              <X size={17} />
            </button>
          </div>

          <div className="al-mbody">
            <div className="al-banner">
              <UserAvatar user={viewLog.user} sizeClass="lg" online={vOnline} />
              <div className="al-banner-info">
                <h4>{viewLog.user?.name || `User #${vUid}`}</h4>
                <p>{viewLog.user?.email || "-"}</p>
                <div className="al-chips">
                  <span className={`al-pill ${vInfo.cls}`}>
                    <KeyRound size={11} />
                    {vInfo.text}
                  </span>
                  <span
                    className={`al-badge ${
                      upper(viewLog.action) === "LOGIN"
                        ? "login"
                        : upper(viewLog.action) === "LOGOUT"
                          ? "logout"
                          : "other"
                    }`}
                  >
                    {upper(viewLog.action) === "LOGIN" ? (
                      <LogIn size={12} />
                    ) : (
                      <LogOut size={12} />
                    )}
                    {upper(viewLog.action)}
                  </span>
                  {vOnline && (
                    <span className="al-badge login">
                      <CircleDot size={12} />
                      {isKm ? "កំពុងអនឡាញ" : "Online now"}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="al-mstats">
              <div className="al-mstat">
                <span>
                  <Activity size={13} />{" "}
                  {isKm ? "សកម្មភាពសរុប" : "Total activity"}
                </span>
                <b>{vHistory.length}</b>
              </div>
              <div className="al-mstat">
                <span>
                  <LogIn size={13} /> {isKm ? "ចូលចុងក្រោយ" : "Last login"}
                </span>
                <b>{fmtShort(lastIn)}</b>
              </div>
              <div className="al-mstat">
                <span>
                  <LogOut size={13} /> {isKm ? "ចេញចុងក្រោយ" : "Last logout"}
                </span>
                <b>{fmtShort(lastOut)}</b>
              </div>
            </div>

            <div className="al-card">
              <div className="al-ctitle">
                <Clock size={13} />{" "}
                {isKm ? "សកម្មភាពថ្មីៗរបស់អ្នកប្រើនេះ" : "Recent activity"}
              </div>
              <ul className="al-tl">
                {vHistory.slice(0, 6).map((l) => {
                  const a = upper(l.action);
                  const d = fmtDateParts(l.timestamp || l.created_at);
                  return (
                    <li key={l.id}>
                      <i
                        className={
                          a === "LOGIN" ? "in" : a === "LOGOUT" ? "out" : "oth"
                        }
                      >
                        {a === "LOGIN" ? (
                          <LogIn size={13} />
                        ) : (
                          <LogOut size={13} />
                        )}
                      </i>
                      <div className="al-tl-body">
                        <b>{a}</b>
                        <small>
                          {d.date} · {d.time}
                        </small>
                      </div>
                      {l.id === viewLog.id && (
                        <em>{isKm ? "កំណត់ត្រានេះ" : "This record"}</em>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="al-card">
              <div className="al-ctitle">
                <UserCheck size={13} />{" "}
                {tr("userInfoSection", "គណនីអ្នកប្រើប្រាស់", "Account")}
              </div>
              <div className="al-kv">
                <span>User ID</span>
                <b>#{vUid ?? "-"}</b>
              </div>
              <div className="al-kv">
                <span>{tr("colPhone", "លេខទូរស័ព្ទ", "Phone")}</span>
                <b>{viewLog.user?.phone || "-"}</b>
              </div>
              <div className="al-kv">
                <span>{isKm ? "តួនាទី" : "Role"}</span>
                <b>
                  {vInfo.text}
                  {vInfo.id ? ` (#${vInfo.id})` : ""}
                </b>
              </div>
              {vInfo.roleObj?.description && (
                <div className="al-kv">
                  <span>{isKm ? "ការពិពណ៌នាតួនាទី" : "Role description"}</span>
                  <b>{vInfo.roleObj.description}</b>
                </div>
              )}
              <div className="al-kv">
                <span>
                  {tr("colTimestamp", "ពេលវេលានៃកំណត់ត្រា", "Record time")}
                </span>
                <b>{viewLog.timestamp}</b>
              </div>
            </div>
          </div>

          <div className="al-mfoot">
            {vUid && (
              <button
                type="button"
                className="al-btn danger"
                onClick={() => openForceLogout(viewLog)}
              >
                <UserX size={15} />
                {isKm ? "បង្ខំ Logout" : "Force logout"}
              </button>
            )}
            <button
              type="button"
              className="al-btn primary"
              onClick={() => setViewLog(null)}
            >
              {tr("closeBtn", "បិទផ្ទាំង", "Close")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="al">
        <div className="al-top">
          <div className="al-title-wrap">
            <div className="al-head-ico">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h2>
                {tr(
                  "heading",
                  "ប្រវត្តិចូល/ចេញប្រព័ន្ធ",
                  "Authentication Logs",
                )}
                {isKm && <small>Auth Logs</small>}
              </h2>
              <p>
                {tr(
                  "subHeading",
                  "តាមដានសកម្មភាព LOGIN / LOGOUT និងអនុញ្ញាតឱ្យ Admin បង្ខំ User ចាកចេញពីប្រព័ន្ធបាន",
                  "Monitor login/logout activity and force log out active users as admin",
                )}
              </p>
            </div>
          </div>

          <div className="al-actions">
            <button
              className="al-btn"
              onClick={exportCsv}
              disabled={filteredLogs.length === 0}
            >
              <Download size={15} />{" "}
              {tr("exportCsv", "ទាញយក CSV", "Export CSV")}
            </button>
            <button
              className="al-btn primary"
              onClick={fetchLogs}
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? "al-spin" : ""} />{" "}
              {tr("refresh", "ផ្ទុកឡើងវិញ", "Refresh")}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="al-err" role="alert">
            <span>{errorMsg}</span>
            <button onClick={fetchLogs}>
              {tr("tryAgain", "ព្យាយាមម្ដងទៀត", "Try Again")}
            </button>
          </div>
        )}

        <div className="rs-grid">
          <RingStat
            percent={pct(stats.online, stats.uniqueUsers)}
            title={isKm ? "កំពុងអនឡាញ" : "Online now"}
            status={`${stats.online} / ${stats.uniqueUsers} ${isKm ? "គណនី" : "users"}`}
            tone="teal"
            icon={UserCheck}
            delay={0}
          />
          <RingStat
            percent={pct(stats.loginCount, stats.total)}
            title={tr("statLogin", "ចូលប្រព័ន្ធ (LOGIN)", "Logins")}
            status={`${stats.loginCount} ${isKm ? "កំណត់ត្រា" : "records"}`}
            tone="lime"
            icon={LogIn}
            delay={70}
          />
          <RingStat
            percent={pct(stats.logoutCount, stats.total)}
            title={tr("statLogout", "ចាកចេញ (LOGOUT)", "Logouts")}
            status={`${stats.logoutCount} ${isKm ? "កំណត់ត្រា" : "records"}`}
            tone="amber"
            icon={LogOut}
            delay={140}
          />
          <RingStat
            percent={pct(stats.today, stats.total)}
            title={isKm ? "សកម្មភាពថ្ងៃនេះ" : "Today"}
            status={`${stats.today} / ${stats.total}`}
            tone="blue"
            icon={CalendarDays}
            delay={210}
          />
        </div>

        <section className="al-panel">
          <div className="al-tools">
            <div className="al-left">
              <div className="al-search">
                <Search size={15} />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => reset(setQuery)(e.target.value)}
                  placeholder={tr(
                    "searchPlaceholder",
                    "ស្វែងរកឈ្មោះ អ៊ីមែល ទូរស័ព្ទ តួនាទី ឬសកម្មភាព...",
                    "Search name, email, phone, role, or action...",
                  )}
                  aria-label="Search logs"
                />
                {query && (
                  <button
                    className="al-x"
                    onClick={() => reset(setQuery)("")}
                    aria-label="Clear"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div
                className="al-seg"
                role="group"
                aria-label="Filter by action"
              >
                {[
                  {
                    key: "ALL",
                    label: isKm ? "ទាំងអស់" : "All",
                    count: stats.total,
                  },
                  { key: "LOGIN", label: "LOGIN", count: stats.loginCount },
                  { key: "LOGOUT", label: "LOGOUT", count: stats.logoutCount },
                  {
                    key: "ONLINE",
                    label: isKm ? "អនឡាញ" : "Online",
                    count: stats.online,
                    dot: true,
                  },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`al-sb${actionFilter === f.key ? " on" : ""}`}
                    aria-pressed={actionFilter === f.key}
                    onClick={() => reset(setActionFilter)(f.key)}
                  >
                    {f.dot && <i />}
                    {f.label}
                    <span className="al-sb-cnt">{f.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="al-right">
              {roleOptions.length > 0 && (
                <select
                  className="al-select"
                  value={roleFilter}
                  onChange={(e) => reset(setRoleFilter)(e.target.value)}
                  aria-label="Filter by role"
                >
                  <option value="ALL">
                    {isKm ? "គ្រប់តួនាទី" : "All roles"}
                  </option>
                  {roleOptions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              )}
              <select
                className="al-select"
                value={sort}
                onChange={(e) => reset(setSort)(e.target.value)}
                aria-label="Sort"
              >
                <option value="newest">
                  {isKm ? "ថ្មីបំផុតមុន" : "Newest first"}
                </option>
                <option value="oldest">
                  {isKm ? "ចាស់បំផុតមុន" : "Oldest first"}
                </option>
              </select>
            </div>
          </div>

          <div className="al-tablewrap">
            <div className="al-gridwrap">
              <div className="al-head">
                <span>Log ID</span>
                <span>{isKm ? "អ្នកប្រើប្រាស់" : "User"}</span>
                <span>{isKm ? "អ៊ីមែល & ទូរស័ព្ទ" : "Email & phone"}</span>
                <span>{isKm ? "តួនាទី" : "Role"}</span>
                <span>{isKm ? "សកម្មភាព" : "Action"}</span>
                <span>{isKm ? "ពេលវេលា" : "Timestamp"}</span>
                <span style={{ textAlign: "right" }}>
                  {isKm ? "គ្រប់គ្រង" : "Actions"}
                </span>
              </div>

              {loading ? (
                [0, 1, 2, 3, 4].map((i) => (
                  <div className="al-skel" key={i}>
                    <i style={{ width: 42, height: 42, borderRadius: 13 }} />
                    <i style={{ width: "28%" }} />
                    <i style={{ width: "22%" }} />
                  </div>
                ))
              ) : rows.length === 0 ? (
                <div className="al-empty">
                  <b>
                    {logs.length === 0
                      ? tr(
                          "emptyNoData",
                          "មិនទាន់មានទិន្នន័យប្រវត្តិចូលប្រព័ន្ធទេ",
                          "No authentication logs yet",
                        )
                      : tr(
                          "emptyNoResult",
                          "រកមិនឃើញទិន្នន័យដែលអ្នកស្វែងរកទេ",
                          "No matching logs found",
                        )}
                  </b>
                  <div>
                    {tr(
                      "emptyHint",
                      "រាល់សកម្មភាព LOGIN និង LOGOUT នឹងបង្ហាញនៅទីនេះ",
                      "User login and logout records will appear here",
                    )}
                  </div>
                  {hasActiveFilter && (
                    <button
                      type="button"
                      className="al-empty-btn"
                      onClick={clearAllFilters}
                    >
                      <RotateCcw size={13} />
                      {isKm ? "សម្អាត Filter" : "Reset filters"}
                    </button>
                  )}
                </div>
              ) : (
                <div key={`${actionFilter}-${roleFilter}-${sort}-${current}`}>
                  {rows.map((l, idx) => {
                    const u = l.user || {};
                    const uid = l.user_id ?? u.id;
                    const act = upper(l.action);
                    const dt = fmtDateParts(l.timestamp || l.created_at);
                    const roleInfo = getRoleInfo(u, l.role, isKm);
                    const online = isOnlineRow(l);
                    const canForce = Boolean(uid) && isUserCurrentlyOnline(uid);

                    return (
                      <div
                        className="al-row"
                        key={l.id ?? idx}
                        style={{ "--i": idx }}
                      >
                        <div>
                          <button
                            type="button"
                            className="al-logid"
                            onClick={() => setViewLog(l)}
                          >
                            #{l.id}
                          </button>
                        </div>

                        <div className="al-user" onClick={() => setViewLog(l)}>
                          <UserAvatar user={u} online={online} />
                          <div className="al-uinfo">
                            <b title={u.name}>{u.name || `User #${uid}`}</b>
                            <div className="al-usub">
                              <span>#{uid ?? "-"}</span>
                              {online ? (
                                <span className="al-presence on">
                                  ● {isKm ? "អនឡាញ" : "Online"}
                                </span>
                              ) : (
                                <span className="al-presence off">
                                  ○ {isKm ? "ចេញហើយ" : "Offline"}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="al-contact">
                          <div title={u.email}>
                            <Mail size={13} />
                            <span>{u.email || "-"}</span>
                          </div>
                          <div className="sub">
                            <Phone size={13} />
                            <span>{u.phone || "-"}</span>
                          </div>
                        </div>

                        <div className="al-role">
                          <span
                            className={`al-pill ${roleInfo.cls}`}
                            title={roleInfo.description || roleInfo.text}
                          >
                            <KeyRound size={11} />
                            {roleInfo.text}
                          </span>
                          {roleInfo.description &&
                            roleInfo.description !== roleInfo.text && (
                              <span
                                className="al-roledesc"
                                title={roleInfo.description}
                              >
                                {roleInfo.description}
                              </span>
                            )}
                        </div>

                        <div>
                          <span
                            className={`al-badge ${act === "LOGIN" ? "login" : act === "LOGOUT" ? "logout" : "other"}`}
                          >
                            {act === "LOGIN" ? (
                              <LogIn size={13} strokeWidth={2.4} />
                            ) : (
                              <LogOut size={13} strokeWidth={2.4} />
                            )}
                            {act || "-"}
                          </span>
                        </div>

                        <div className="al-time">
                          <div>
                            <Calendar
                              size={12}
                              style={{
                                verticalAlign: -1,
                                marginRight: 5,
                                color: "var(--teal)",
                              }}
                            />
                            {dt.date}
                          </div>
                          {dt.time && (
                            <small>
                              <Clock
                                size={11}
                                style={{ verticalAlign: -1, marginRight: 5 }}
                              />
                              {dt.time}
                            </small>
                          )}
                        </div>

                        <div className="al-acts">
                          <button
                            type="button"
                            className="al-ib"
                            title={isKm ? "មើលព័ត៌មានលម្អិត" : "View details"}
                            aria-label="View details"
                            onClick={() => setViewLog(l)}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            className="al-ib force"
                            disabled={!canForce}
                            title={
                              canForce
                                ? isKm
                                  ? "បង្ខំ User នេះ Logout ចេញ"
                                  : "Force logout user"
                                : isKm
                                  ? "User មិនទាន់អនឡាញទេ"
                                  : "User is not online"
                            }
                            aria-label="Force logout"
                            onClick={() => openForceLogout(l)}
                          >
                            <UserX size={15} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {!loading && filteredLogs.length > 0 && (
            <div className="al-foot">
              <span>
                {isKm ? "បង្ហាញ" : "Showing"}{" "}
                <b>
                  {start + 1}–{Math.min(start + PAGE_SIZE, filteredLogs.length)}
                </b>{" "}
                {isKm ? "នៃ" : "of"} <b>{filteredLogs.length}</b>
              </span>
              <div className="al-pager">
                <button
                  className="al-pg"
                  onClick={() => setPage(current - 1)}
                  disabled={current === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>
                <span>
                  {current} / {pages}
                </span>
                <button
                  className="al-pg"
                  onClick={() => setPage(current + 1)}
                  disabled={current === pages}
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </section>

        {detailModal && createPortal(detailModal, document.body)}
        {confirmModal && createPortal(confirmModal, document.body)}
      </div>
    </Layout>
  );
}
