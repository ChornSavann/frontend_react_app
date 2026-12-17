import React, { useState, useEffect, useMemo } from "react";
import {
  Save,
  Users,
  Shield,
  Search,
  CheckCircle2,
  XCircle,
  Loader2,
  CheckSquare,
  Square,
  MinusSquare,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  X,
} from "lucide-react";
import Layout from "../components/Layout";
import ToastrContainer, { toastr } from "../components/Toastr";
import api from "../services/api";
import { MENUS, ALL_MENU_PATHS } from "../config/menuConfig";
import { useTranslation } from "../utils/translations";

const assignStyles = `
.asg-page, .asg-page * { box-sizing: border-box; }

.asg-page {
  --bg: #f1f7f5;
  --surface: #ffffff;
  --surface-2: #f6fbf9;
  --surface-hover: #edf6f3;
  --ink: #0b2f2b;
  --text: #23524c;
  --muted: #5f7f79;
  --line: #e0ece8;
  --line-2: #c9ddd5;
  --teal: #1f8a7d;
  --teal-d: #14685e;
  --teal-grad: linear-gradient(135deg, #25a898 0%, #14685e 100%);
  --mint: #e3f4ee;
  --mint-border: rgba(31, 138, 125, 0.25);
  --danger: #be123c;
  --danger-bg: #ffe6e9;
  --danger-border: #fb7185;
  --warn-bg: #fff3dc;
  --warn-fg: #a84b08;
  --warn-bd: #f5b041;
  --shadow-sm: 0 1px 2px rgba(11,47,43,.04), 0 6px 16px -12px rgba(11,47,43,.28);
  --shadow-lg: 0 4px 16px rgba(11,47,43,.08), 0 16px 32px -16px rgba(11,47,43,.45);
  --ease: cubic-bezier(.22,1,.36,1);
  --spring: cubic-bezier(.34,1.45,.64,1);

  position: relative;
  min-height: calc(100vh - 64px);
  background: var(--bg);
  color: var(--ink);
  padding: 14px 18px 28px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  font-size: 12.5px;
  line-height: 1.45;
}

html.dark .asg-page, body.dark .asg-page, .dark .asg-page, [data-theme="dark"] .asg-page {
  --bg: #081917;
  --surface: #0e2623;
  --surface-2: #13322e;
  --surface-hover: #183e39;
  --ink: #ecfdf5;
  --text: #cce7e1;
  --muted: #84aba3;
  --line: #1c3f3a;
  --line-2: #27544e;
  --teal: #25a898;
  --teal-d: #5eead4;
  --mint: rgba(37, 168, 152, 0.16);
  --mint-border: rgba(94, 234, 212, 0.3);
  --danger: #fda4af;
  --danger-bg: rgba(225, 29, 72, 0.18);
  --danger-border: rgba(251, 113, 133, 0.35);
  --warn-bg: rgba(245, 158, 11, 0.16);
  --warn-fg: #fcd34d;
  --warn-bd: rgba(245, 158, 11, 0.4);
  --shadow-sm: 0 4px 16px -4px rgba(0,0,0,.5);
  --shadow-lg: 0 8px 20px rgba(0,0,0,.45), 0 18px 36px -18px rgba(0,0,0,.8);
}
  .asg-page {
  ...
  width: 100%;
  min-height: calc(100vh - 64px);
  ...
}

.asg-container {
  width: 100%;
  max-width: 100%;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.asg-in { animation: asg-up .45s var(--ease) both; animation-delay: calc(var(--d, 0) * 50ms); }
@keyframes asg-up { from { opacity: 0; transform: translate3d(0,10px,0); } to { opacity: 1; transform: none; } }

/* ---------- compact header ---------- */
.asg-header {
  display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;
  background: var(--surface); border: 1px solid var(--line); padding: 11px 16px; border-radius: 14px; box-shadow: var(--shadow-sm);
}
.asg-title-wrap { display: flex; align-items: center; gap: 10px; min-width: 0; }
.asg-icon-box {
  width: 36px; height: 36px; border-radius: 10px; background: var(--teal-grad); color: #fff;
  display: grid; place-items: center; flex-shrink: 0; box-shadow: 0 6px 12px -6px rgba(20,104,94,.75);
}
.asg-title { margin: 0; font-size: 15px; font-weight: 800; color: var(--ink); line-height: 1.3; }
.asg-subtitle { margin: 1px 0 0; font-size: 11.5px; color: var(--muted); }

.asg-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
.asg-btn {
  position: relative; overflow: hidden; display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  height: 33px; padding: 0 12px; border-radius: 9px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer;
  border: 1.2px solid var(--line-2); background: var(--surface-2); color: var(--text);
  transition: transform .2s var(--ease), background-color .15s, border-color .15s, color .15s;
}
.asg-btn:hover:not(:disabled) { background: var(--mint); border-color: var(--teal); color: var(--teal-d); }
.asg-btn:active:not(:disabled) { transform: scale(.97); }
.asg-btn:disabled { opacity: .55; cursor: not-allowed; }
.asg-btn:focus-visible, .asg-tab:focus-visible, .asg-user-item:focus-visible, .asg-group-head:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.asg-btn-danger { background: var(--danger-bg); border-color: var(--danger-border); color: var(--danger); }
.asg-btn-danger:hover:not(:disabled) { background: #e11d48; border-color: #e11d48; color: #fff; }
.asg-btn-primary { background: var(--teal-grad); border-color: transparent; color: #fff; padding: 0 15px; box-shadow: 0 6px 14px -6px rgba(20,104,94,.85); }
.asg-btn-primary:hover:not(:disabled) { filter: brightness(1.06); color: #fff; background: var(--teal-grad); }
.asg-spin { animation: asg-rot .8s linear infinite; }
@keyframes asg-rot { to { transform: rotate(360deg); } }

/* ---------- layout ---------- */
.asg-layout { display: grid; grid-template-columns: 255px minmax(0, 1fr); gap: 14px; align-items: start; }
.asg-layout > * { min-width: 0; }

/* ---------- compact sidebar ---------- */
.asg-sidebar {
  background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 12px;
  box-shadow: var(--shadow-sm); position: sticky; top: 72px;
}
.asg-side-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 9px; }
.asg-side-title { display: flex; align-items: center; gap: 6px; margin: 0; font-size: 13px; font-weight: 800; color: var(--ink); }
.asg-badge { font-size: 10.5px; font-weight: 800; padding: 2px 8px; border-radius: 99px; background: var(--mint); color: var(--teal-d); border: 1px solid var(--mint-border); font-variant-numeric: tabular-nums; }

.asg-search { position: relative; width: 100%; margin-bottom: 9px; }
.asg-search > svg { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--muted); pointer-events: none; }
.asg-search:focus-within > svg { color: var(--teal); }
.asg-search input {
  width: 100%; height: 34px; padding: 0 28px 0 30px; border-radius: 9px; border: 1.2px solid var(--line-2);
  background: var(--surface-2); color: var(--ink); font: inherit; font-size: 12px; outline: none;
  transition: border-color .2s, box-shadow .2s, background-color .2s;
}
.asg-search input::placeholder { color: var(--muted); }
.asg-search input:focus { background: var(--surface); border-color: var(--teal); box-shadow: 0 0 0 3px rgba(31,138,125,.12); }
.asg-search-x { position: absolute; right: 5px; top: 50%; transform: translateY(-50%); width: 22px; height: 22px; border-radius: 6px; border: 0; background: transparent; color: var(--muted); cursor: pointer; display: grid; place-items: center; }
.asg-search-x:hover { background: var(--mint); color: var(--teal-d); }

.asg-user-list { display: flex; flex-direction: column; gap: 6px; max-height: calc(100vh - 220px); overflow-y: auto; padding: 1px; }
.asg-user-item {
  width: 100%; display: flex; flex-direction: column; gap: 5px; text-align: left; padding: 8px 10px; border-radius: 11px;
  border: 1.2px solid var(--line); background: var(--surface-2); cursor: pointer; font-family: inherit; color: inherit;
  transition: border-color .15s, background-color .15s;
}
.asg-user-item:hover { border-color: var(--teal); background: var(--surface-hover); }
.asg-user-item.active { background: var(--teal-grad); border-color: transparent; color: #fff; box-shadow: 0 8px 16px -10px rgba(20,104,94,.8); }
.asg-user-top { display: flex; align-items: center; gap: 8px; }
.asg-avatar { width: 30px; height: 30px; border-radius: 8px; background: var(--mint); color: var(--teal-d); font-weight: 800; font-size: 12px; display: grid; place-items: center; flex-shrink: 0; }
.asg-user-item.active .asg-avatar { background: rgba(255,255,255,.22); color: #fff; }
.asg-user-meta { min-width: 0; flex: 1; }
.asg-user-name { font-weight: 700; font-size: 12.5px; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.asg-user-item.active .asg-user-name { color: #fff; }
.asg-user-sub { font-size: 10.5px; color: var(--muted); margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.asg-user-item.active .asg-user-sub { color: rgba(255,255,255,.9); }
.asg-role-tag { display: inline-block; font-size: 9.5px; font-weight: 800; padding: 0 5px; border-radius: 4px; background: var(--mint); color: var(--teal-d); margin-right: 4px; }
.asg-user-item.active .asg-role-tag { background: rgba(255,255,255,.22); color: #fff; }
.asg-mini { display: flex; align-items: center; gap: 6px; font-size: 10px; font-weight: 700; color: var(--muted); font-variant-numeric: tabular-nums; }
.asg-user-item.active .asg-mini { color: rgba(255,255,255,.9); }
.asg-mini-bar { flex: 1; height: 4px; border-radius: 99px; background: var(--line-2); overflow: hidden; }
.asg-user-item.active .asg-mini-bar { background: rgba(255,255,255,.25); }
.asg-mini-bar i { display: block; height: 100%; border-radius: 99px; background: var(--teal); transition: width .35s var(--ease); }
.asg-user-item.active .asg-mini-bar i { background: #fff; }

/* ---------- main column ---------- */
.asg-main { display: flex; flex-direction: column; gap: 11px; }

/* compact selected user summary */
.asg-summary {
  display: grid; grid-template-columns: auto minmax(0, 1fr) minmax(170px, 230px); gap: 12px; align-items: center;
  padding: 11px 16px; border-radius: 14px; color: #fff;
  background: linear-gradient(135deg, #25a898 0%, #11655b 100%);
  box-shadow: 0 12px 24px -14px rgba(17,101,91,.8);
}
.asg-sum-av { width: 40px; height: 40px; border-radius: 11px; background: rgba(255,255,255,.2); display: grid; place-items: center; font-size: 16px; font-weight: 800; }
.asg-sum-name { font-size: 14.5px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.asg-sum-mail { font-size: 11px; opacity: .9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.asg-sum-prog { display: grid; gap: 5px; }
.asg-sum-row { display: flex; align-items: baseline; justify-content: space-between; font-weight: 800; font-variant-numeric: tabular-nums; }
.asg-sum-row b { font-size: 16px; }
.asg-sum-row span { font-size: 11px; font-weight: 700; opacity: .92; }
.asg-sum-bar { height: 6px; border-radius: 99px; background: rgba(255,255,255,.25); overflow: hidden; }
.asg-sum-bar i { display: block; height: 100%; border-radius: 99px; background: #fff; transition: width .45s var(--ease); }

/* compact toolbar */
.asg-toolbar {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
  padding: 8px 12px; background: var(--surface); border: 1px solid var(--line); border-radius: 13px; box-shadow: var(--shadow-sm);
}
.asg-tabs { display: flex; align-items: center; gap: 3px; padding: 3px; border-radius: 10px; background: var(--surface-2); border: 1px solid var(--line); }
.asg-tab {
  height: 28px; padding: 0 10px; border-radius: 7px; font-family: inherit; font-size: 11.5px; font-weight: 700; border: 0;
  background: transparent; color: var(--muted); cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
  transition: background-color .2s, color .2s;
}
.asg-tab:hover { color: var(--teal-d); }
.asg-tab.active { background: var(--teal-grad); color: #fff; }
.asg-tab em { font-style: normal; font-size: 10px; font-weight: 800; padding: 0 6px; border-radius: 99px; background: var(--mint); color: var(--teal-d); font-variant-numeric: tabular-nums; }
.asg-tab.active em { background: rgba(255,255,255,.25); color: #fff; }
.asg-tool-r { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.asg-tool-r .asg-search { margin-bottom: 0; width: 205px; }
.asg-btn-sm { height: 34px; padding: 0 10px; font-size: 11.5px; }

/* ---------- compact group cards ---------- */
.asg-groups { display: flex; flex-direction: column; gap: 10px; }
.asg-group { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; box-shadow: var(--shadow-sm); overflow: hidden; }
.asg-group:hover { border-color: rgba(31,138,125,.3); }
.asg-group-top { display: flex; align-items: center; gap: 8px; padding: 8px 12px; background: linear-gradient(180deg, var(--mint), transparent); }
.asg-group-head { flex: 1; min-width: 0; display: flex; align-items: center; gap: 9px; text-align: left; border: 0; background: transparent; cursor: pointer; font-family: inherit; color: inherit; padding: 1px; border-radius: 8px; }
.asg-group-ico { width: 30px; height: 30px; border-radius: 9px; background: var(--surface); color: var(--teal-d); display: grid; place-items: center; flex-shrink: 0; box-shadow: inset 0 0 0 1.2px var(--mint-border); }
.asg-group-info { min-width: 0; flex: 1; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.asg-group-name { font-size: 13px; font-weight: 800; color: var(--ink); }
.asg-group-meta { display: flex; align-items: center; gap: 7px; font-size: 11px; font-weight: 700; color: var(--muted); font-variant-numeric: tabular-nums; }
.asg-group-bar { width: 64px; height: 4px; border-radius: 99px; background: var(--line-2); overflow: hidden; }
.asg-group-bar i { display: block; height: 100%; border-radius: 99px; background: var(--teal-grad); transition: width .35s var(--ease); }
.asg-chev { color: var(--muted); transition: transform .3s var(--ease); flex-shrink: 0; }
.asg-group.open .asg-chev { transform: rotate(180deg); }
.asg-mod-toggle {
  display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; height: 28px; padding: 0 10px; border-radius: 8px;
  font-family: inherit; font-size: 11px; font-weight: 700; color: var(--teal-d); background: var(--surface);
  border: 1.2px solid var(--mint-border); cursor: pointer; transition: background-color .15s, color .15s;
}
.asg-mod-toggle:hover { background: var(--teal); border-color: var(--teal); color: #fff; }

.asg-group-body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .32s var(--ease); }
.asg-group.open .asg-group-body { grid-template-rows: 1fr; }
.asg-group-inner { overflow: hidden; min-height: 0; }
.asg-items { display: grid; grid-template-columns: repeat(auto-fill, minmax(225px, 1fr)); gap: 7px; padding: 8px 12px 12px; }

/* compact page item */
.asg-item {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 10px; border-radius: 10px;
  border: 1.2px solid var(--line); background: var(--surface-2); cursor: pointer; user-select: none;
  transition: border-color .15s, background-color .15s;
}
.asg-item:hover { border-color: var(--teal); }
.asg-item.on { background: var(--mint); border-color: var(--mint-border); box-shadow: inset 2.5px 0 0 var(--teal); }
.asg-item-txt { min-width: 0; }
.asg-item-name { font-size: 12px; font-weight: 700; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.asg-item.on .asg-item-name { color: var(--teal-d); }
.asg-path-code { display: inline-block; max-width: 100%; margin-top: 2px; font-size: 10px; color: var(--muted); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; background: var(--surface); padding: 0 5px; border-radius: 4px; border: 1px solid var(--line); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; vertical-align: top; }

/* compact switch */
.asg-switch { position: relative; display: inline-block; width: 34px; height: 19px; flex-shrink: 0; }
.asg-switch input { opacity: 0; width: 0; height: 0; position: absolute; }
.asg-slider { position: absolute; inset: 0; border-radius: 99px; background: var(--line-2); transition: background-color .22s var(--ease); }
.asg-slider::before { content: ""; position: absolute; width: 15px; height: 15px; left: 2px; top: 2px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.22); transition: transform .25s var(--spring); }
.asg-switch input:checked + .asg-slider { background: var(--teal-grad); }
.asg-switch input:checked + .asg-slider::before { transform: translateX(15px); }
.asg-switch input:focus-visible + .asg-slider { outline: 2px solid var(--teal); outline-offset: 2px; }

.asg-empty { padding: 32px 16px; text-align: center; background: var(--surface); border: 1px dashed var(--line-2); border-radius: 14px; color: var(--muted); }
.asg-empty b { display: block; color: var(--ink); font-size: 13.5px; margin-bottom: 3px; }
.asg-loading { text-align: center; padding: 20px 10px; color: var(--muted); font-size: 12px; }

/* ---------- compact unsaved bar ---------- */
.asg-savebar {
  position: sticky; bottom: 12px; z-index: 20; display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  padding: 9px 12px 9px 14px; border-radius: 14px; background: var(--surface); border: 1.3px solid var(--warn-bd);
  box-shadow: var(--shadow-lg); animation: asg-bar .35s var(--spring);
}
@keyframes asg-bar { from { opacity: 0; transform: translateY(20px) scale(.98); } to { opacity: 1; transform: none; } }
.asg-save-msg { display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 12px; color: var(--warn-fg); }
.asg-save-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--warn-bd); animation: asg-blink 1.6s ease-in-out infinite; }
@keyframes asg-blink { 50% { opacity: .3; } }
.asg-save-msg small { display: block; font-size: 10.5px; font-weight: 600; color: var(--muted); }
.asg-save-actions { display: flex; align-items: center; gap: 6px; }

/* ---------- responsive ---------- */
@media (max-width: 960px) {
  .asg-page { padding: 12px 10px 24px; }
  .asg-layout { grid-template-columns: minmax(0, 1fr); }
  .asg-sidebar { position: static; }
  .asg-user-list { flex-direction: row; max-height: none; overflow-x: auto; overflow-y: hidden; padding-bottom: 4px; }
  .asg-user-item { min-width: 195px; width: 195px; flex-shrink: 0; }
  .asg-summary { grid-template-columns: auto minmax(0, 1fr); }
  .asg-sum-prog { grid-column: 1 / -1; }
}
@media (max-width: 600px) {
  .asg-actions { width: 100%; }
  .asg-actions .asg-btn { flex: 1 1 auto; }
  .asg-tool-r, .asg-tool-r .asg-search { width: 100%; }
  .asg-tabs { width: 100%; }
  .asg-tab { flex: 1; justify-content: center; padding: 0 5px; }
  .asg-items { grid-template-columns: minmax(0, 1fr); }
  .asg-mod-toggle span { display: none; }
}
`;

const ASSIGN_TEXT = {
  en: {
    title: "Assign Page Permissions",
    subtitle: "Select a user on the left and toggle allowed pages",
    enableAll: "Enable All",
    disableAll: "Disable All",
    save: "Save",
    saving: "Saving...",
    selectUser: "Select User",
    peopleUnit: "users",
    searchUser: "Search name or email...",
    loading: "Loading data...",
    noUserFound: "No users found",
    editingFor: "Editing permissions for",
    enabledPages: "Enabled {enabled} / {total} Pages",
    tabAll: "All",
    tabEnabled: "Enabled",
    tabDisabled: "Disabled",
    searchPage: "Search page name...",
    expandAll: "Expand",
    collapseAll: "Collapse",
    noPageFound: "No pages match your search",
    noPageHint: "Try changing your search keyword or filter",
    selectAll: "Select All",
    deselectAll: "Deselect All",
    unsavedTitle: "Unsaved changes ({count} pages)",
    unsavedSub: "For {name} · Click Save to apply",
    discard: "Discard",
    fetchError: "Failed to load user list",
    saveSuccessTitle: "Success",
    saveSuccessMsg: "Page permissions saved successfully!",
    saveErrorTitle: "Failed",
    saveErrorMsg: "Failed to save page permissions",
  },
  km: {
    title: "កំណត់សិទ្ធិប្រើប្រាស់ទំព័រ",
    subtitle: "ជ្រើសរើស User ខាងឆ្វេង រួចបើក/បិទ Page ដែលអនុញ្ញាតឲ្យចូលប្រើ",
    enableAll: "បើកទាំងអស់",
    disableAll: "បិទទាំងអស់",
    save: "រក្សាទុក",
    saving: "កំពុងរក្សាទុក...",
    selectUser: "ជ្រើសរើស User",
    peopleUnit: "នាក់",
    searchUser: "ស្វែងរកឈ្មោះ ឬ Email...",
    loading: "កំពុងទាញទិន្នន័យ...",
    noUserFound: "រកមិនឃើញ User",
    editingFor: "កំពុងកែប្រែសិទ្ធិសម្រាប់",
    enabledPages: "បានបើក {enabled} / {total} Pages",
    tabAll: "ទាំងអស់",
    tabEnabled: "បានបើក",
    tabDisabled: "បានបិទ",
    searchPage: "ស្វែងរកឈ្មោះ Page...",
    expandAll: "ពង្រីក",
    collapseAll: "បង្រួម",
    noPageFound: "រកមិនឃើញ Page ត្រូវនឹងការស្វែងរក",
    noPageHint: "សាកល្បងប្តូរពាក្យស្វែងរក ឬតម្រង",
    selectAll: "រើសទាំងអស់",
    deselectAll: "ដកទាំងអស់",
    unsavedTitle: "មានការកែប្រែមិនទាន់រក្សាទុក ({count} Page)",
    unsavedSub: "សម្រាប់ {name} · សូមចុច Save ដើម្បីអនុវត្ត",
    discard: "ត្រឡប់ដើម",
    fetchError: "មិនអាចទាញបញ្ជី User បានទេ",
    saveSuccessTitle: "ជោគជ័យ",
    saveSuccessMsg: "បានរក្សាទុកសិទ្ធិប្រើប្រាស់ Page រួចរាល់!",
    saveErrorTitle: "បរាជ័យ",
    saveErrorMsg: "មានបញ្ហាក្នុងការរក្សាទុកសិទ្ធិ",
  },
};

const resolvePages = (user) => {
  let pages = user?.allowed_pages;
  if (typeof pages === "string") {
    try {
      pages = JSON.parse(pages);
    } catch {
      pages = [];
    }
  }
  if (!Array.isArray(pages)) {
    pages = Number(user?.role_id) === 1 ? ALL_MENU_PATHS : ["/dashboard"];
  }
  return pages;
};

const countEnabled = (pages) =>
  ALL_MENU_PATHS.filter((p) => pages.includes(p)).length;

export default function AssignPage() {
  const { t, lang } = useTranslation();
  const currentLang = (
    lang ||
    localStorage.getItem("app_lang") ||
    "en"
  ).toLowerCase();
  const tr = {
    ...(currentLang.startsWith("km") ? ASSIGN_TEXT.km : ASSIGN_TEXT.en),
    ...(t?.assignPage || {}),
  };

  const getMenuLabel = (m) => t?.sidebar?.menus?.[m.key] || m.name;
  const getSubLabel = (s) => t?.sidebar?.subItems?.[s.path] || s.name;

  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [allowedPaths, setAllowedPaths] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [pageFilter, setPageFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [collapsed, setCollapsed] = useState({});

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const res = await api.get("/getuser");
        const list = res?.data?.data || res?.data || [];
        setUsers(list);
        if (list.length > 0) {
          handleSelectUser(list[0]);
        }
      } catch (err) {
        toastr.error("Error", tr.fetchError || "Failed to load user list");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleSelectUser = (user) => {
    setSelectedUserId(String(user.id));
    setAllowedPaths(resolvePages(user));
  };

  const togglePath = (path) => {
    setAllowedPaths((prev) =>
      prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path],
    );
  };

  const toggleGroup = (menu) => {
    const groupPaths = menu.subItems
      ? menu.subItems.map((s) => s.path)
      : [menu.path];
    const isAllChecked = groupPaths.every((p) => allowedPaths.includes(p));

    if (isAllChecked) {
      setAllowedPaths((prev) => prev.filter((p) => !groupPaths.includes(p)));
    } else {
      setAllowedPaths((prev) => Array.from(new Set([...prev, ...groupPaths])));
    }
  };

  const handleSave = async () => {
    if (!selectedUserId) return;
    try {
      setSaving(true);
      await api.put(`/users/${selectedUserId}/permissions`, {
        allowed_pages: allowedPaths,
      });

      setUsers((prev) =>
        prev.map((u) =>
          String(u.id) === String(selectedUserId)
            ? { ...u, allowed_pages: allowedPaths }
            : u,
        ),
      );

      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
      if (String(currentUser.id) === String(selectedUserId)) {
        currentUser.allowed_pages = allowedPaths;
        localStorage.setItem("user", JSON.stringify(currentUser));
        window.dispatchEvent(new Event("permissions-updated"));
      }

      toastr.success(tr.saveSuccessTitle, tr.saveSuccessMsg);
    } catch (err) {
      toastr.error(tr.saveErrorTitle, tr.saveErrorMsg);
    } finally {
      setSaving(false);
    }
  };

  const selectedUserObj = useMemo(
    () => users.find((u) => String(u.id) === String(selectedUserId)) || null,
    [users, selectedUserId],
  );

  const dirtyCount = useMemo(() => {
    if (!selectedUserObj) return 0;
    const saved = new Set(resolvePages(selectedUserObj));
    const now = new Set(allowedPaths);
    let diff = 0;
    now.forEach((p) => {
      if (!saved.has(p)) diff += 1;
    });
    saved.forEach((p) => {
      if (!now.has(p)) diff += 1;
    });
    return diff;
  }, [selectedUserObj, allowedPaths]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q),
    );
  }, [users, searchTerm]);

  const filteredMenus = useMemo(() => {
    const q = pageFilter.trim().toLowerCase();
    return MENUS.map((menu) => {
      const items = menu.subItems
        ? menu.subItems
        : [{ name: menu.name, path: menu.path }];

      const menuLabel = getMenuLabel(menu).toLowerCase();

      const matchedItems = items.filter((it) => {
        const subLabel = getSubLabel(it).toLowerCase();
        const matchText =
          !q ||
          it.name.toLowerCase().includes(q) ||
          subLabel.includes(q) ||
          it.path.toLowerCase().includes(q) ||
          menu.name.toLowerCase().includes(q) ||
          menuLabel.includes(q);

        const isChecked = allowedPaths.includes(it.path);
        const matchStatus =
          statusFilter === "all" ||
          (statusFilter === "enabled" && isChecked) ||
          (statusFilter === "disabled" && !isChecked);

        return matchText && matchStatus;
      });

      if (matchedItems.length === 0) return null;
      return { ...menu, displayItems: matchedItems };
    }).filter(Boolean);
  }, [pageFilter, statusFilter, allowedPaths, t]);

  const total = ALL_MENU_PATHS.length;
  const enabled = countEnabled(allowedPaths);
  const enabledPct = total > 0 ? Math.round((enabled / total) * 100) : 0;
  const isFiltering = pageFilter.trim() !== "" || statusFilter !== "all";

  const setAllGroups = (open) => {
    const next = {};
    MENUS.forEach((m) => {
      next[m.key] = !open;
    });
    setCollapsed(next);
  };

  const handleDiscard = () => {
    if (selectedUserObj) setAllowedPaths(resolvePages(selectedUserObj));
  };

  return (
    <Layout>
      <ToastrContainer />
      <style>{assignStyles}</style>

      <div className="asg-page">
        <div className="asg-container">
          {/* Header */}
          <div className="asg-header asg-in" style={{ "--d": 0 }}>
            <div className="asg-title-wrap">
              <div className="asg-icon-box">
                <Shield size={18} />
              </div>
              <div style={{ minWidth: 0 }}>
                <h2 className="asg-title">{tr.title}</h2>
                <p className="asg-subtitle">{tr.subtitle}</p>
              </div>
            </div>

            <div className="asg-actions">
              <button
                type="button"
                className="asg-btn"
                onClick={() => setAllowedPaths(ALL_MENU_PATHS)}
              >
                <CheckCircle2 size={14} color="#1f8a7d" />
                <span>{tr.enableAll}</span>
              </button>

              <button
                type="button"
                className="asg-btn asg-btn-danger"
                onClick={() => setAllowedPaths(["/dashboard"])}
              >
                <XCircle size={14} />
                <span>{tr.disableAll}</span>
              </button>

              <button
                type="button"
                className="asg-btn asg-btn-primary"
                onClick={handleSave}
                disabled={saving || !selectedUserId}
              >
                {saving ? (
                  <Loader2 size={14} className="asg-spin" />
                ) : (
                  <Save size={14} />
                )}
                <span>{saving ? tr.saving : tr.save}</span>
              </button>
            </div>
          </div>

          {/* Main 2-Column Layout */}
          <div className="asg-layout">
            {/* Left Sidebar: Users */}
            <aside className="asg-sidebar asg-in" style={{ "--d": 1 }}>
              <div className="asg-side-head">
                <h3 className="asg-side-title">
                  <Users size={14} color="var(--teal-d)" />
                  <span>{tr.selectUser}</span>
                </h3>
                <span className="asg-badge">
                  {users.length} {tr.peopleUnit}
                </span>
              </div>

              <div className="asg-search">
                <Search size={13} />
                <input
                  type="text"
                  placeholder={tr.searchUser}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="asg-search-x"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {loading ? (
                <div className="asg-loading">
                  <Loader2
                    size={18}
                    className="asg-spin"
                    style={{ margin: "0 auto 4px", color: "var(--teal)" }}
                  />
                  {tr.loading}
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="asg-loading">{tr.noUserFound}</div>
              ) : (
                <div className="asg-user-list">
                  {filteredUsers.map((u) => {
                    const active = String(u.id) === String(selectedUserId);
                    const roleLabel =
                      u.role?.name ||
                      (Number(u.role_id) === 1 ? "Admin" : "Staff");
                    const pages = active ? allowedPaths : resolvePages(u);
                    const cnt = countEnabled(pages);
                    const pct = total > 0 ? Math.round((cnt / total) * 100) : 0;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => handleSelectUser(u)}
                        className={`asg-user-item${active ? " active" : ""}`}
                        aria-pressed={active}
                      >
                        <div className="asg-user-top">
                          <div className="asg-avatar">
                            {(u.name || "U").charAt(0).toUpperCase()}
                          </div>
                          <div className="asg-user-meta">
                            <div className="asg-user-name">{u.name}</div>
                            <div className="asg-user-sub">
                              <span className="asg-role-tag">{roleLabel}</span>
                              {u.email}
                            </div>
                          </div>
                        </div>
                        <div className="asg-mini">
                          <div className="asg-mini-bar">
                            <i style={{ width: `${pct}%` }} />
                          </div>
                          <span>
                            {cnt}/{total}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </aside>

            {/* Right: summary + toolbar + groups */}
            <div className="asg-main">
              {/* Selected user summary */}
              <div className="asg-summary asg-in" style={{ "--d": 2 }}>
                <div className="asg-sum-av">
                  {(selectedUserObj?.name || "?").charAt(0).toUpperCase()}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{ fontSize: 10.5, fontWeight: 700, opacity: 0.85 }}
                  >
                    {tr.editingFor}
                  </div>
                  <div className="asg-sum-name">
                    {selectedUserObj?.name || "---"}
                  </div>
                  <div className="asg-sum-mail">
                    {selectedUserObj?.email || ""}
                  </div>
                </div>
                <div className="asg-sum-prog">
                  <div className="asg-sum-row">
                    <b>{enabledPct}%</b>
                    <span>
                      {tr.enabledPages
                        .replace("{enabled}", enabled)
                        .replace("{total}", total)}
                    </span>
                  </div>
                  <div className="asg-sum-bar">
                    <i style={{ width: `${enabledPct}%` }} />
                  </div>
                </div>
              </div>

              {/* Toolbar */}
              <div className="asg-toolbar asg-in" style={{ "--d": 3 }}>
                <div
                  className="asg-tabs"
                  role="tablist"
                  aria-label="Filter pages"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === "all"}
                    className={`asg-tab${statusFilter === "all" ? " active" : ""}`}
                    onClick={() => setStatusFilter("all")}
                  >
                    {tr.tabAll} <em>{total}</em>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === "enabled"}
                    className={`asg-tab${statusFilter === "enabled" ? " active" : ""}`}
                    onClick={() => setStatusFilter("enabled")}
                  >
                    {tr.tabEnabled} <em>{enabled}</em>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === "disabled"}
                    className={`asg-tab${statusFilter === "disabled" ? " active" : ""}`}
                    onClick={() => setStatusFilter("disabled")}
                  >
                    {tr.tabDisabled} <em>{total - enabled}</em>
                  </button>
                </div>

                <div className="asg-tool-r">
                  <div className="asg-search">
                    <Search size={13} />
                    <input
                      type="text"
                      placeholder={tr.searchPage}
                      value={pageFilter}
                      onChange={(e) => setPageFilter(e.target.value)}
                    />
                    {pageFilter && (
                      <button
                        type="button"
                        className="asg-search-x"
                        onClick={() => setPageFilter("")}
                        aria-label="Clear search"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    className="asg-btn asg-btn-sm"
                    onClick={() => setAllGroups(true)}
                  >
                    <ChevronDown size={13} />
                    <span>{tr.expandAll}</span>
                  </button>
                  <button
                    type="button"
                    className="asg-btn asg-btn-sm"
                    onClick={() => setAllGroups(false)}
                  >
                    <ChevronUp size={13} />
                    <span>{tr.collapseAll}</span>
                  </button>
                </div>
              </div>

              {/* Groups */}
              {filteredMenus.length === 0 ? (
                <div className="asg-empty">
                  <b>{tr.noPageFound}</b>
                  {tr.noPageHint}
                </div>
              ) : (
                <div className="asg-groups">
                  {filteredMenus.map((menu) => {
                    const Icon = menu.icon;
                    const allGroupItems = menu.subItems
                      ? menu.subItems
                      : [{ name: menu.name, path: menu.path }];

                    const checkedCount = allGroupItems.filter((it) =>
                      allowedPaths.includes(it.path),
                    ).length;
                    const allChecked =
                      allGroupItems.length > 0 &&
                      checkedCount === allGroupItems.length;
                    const someChecked = checkedCount > 0 && !allChecked;
                    const gPct = allGroupItems.length
                      ? Math.round((checkedCount / allGroupItems.length) * 100)
                      : 0;
                    const open = isFiltering || !collapsed[menu.key];

                    return (
                      <section
                        key={menu.key}
                        className={`asg-group${open ? " open" : ""}`}
                      >
                        <div className="asg-group-top">
                          <button
                            type="button"
                            className="asg-group-head"
                            aria-expanded={open}
                            onClick={() =>
                              setCollapsed((prev) => ({
                                ...prev,
                                [menu.key]: !prev[menu.key],
                              }))
                            }
                          >
                            <span className="asg-group-ico">
                              {Icon ? <Icon size={15} /> : <Shield size={15} />}
                            </span>
                            <span className="asg-group-info">
                              <span className="asg-group-name">
                                {getMenuLabel(menu)}
                              </span>
                              <span className="asg-group-meta">
                                <span>
                                  {checkedCount}/{allGroupItems.length}
                                </span>
                                <span className="asg-group-bar">
                                  <i style={{ width: `${gPct}%` }} />
                                </span>
                              </span>
                            </span>
                            <ChevronDown size={15} className="asg-chev" />
                          </button>

                          <button
                            type="button"
                            className="asg-mod-toggle"
                            onClick={() => toggleGroup(menu)}
                          >
                            {allChecked ? (
                              <CheckSquare size={12} />
                            ) : someChecked ? (
                              <MinusSquare size={12} />
                            ) : (
                              <Square size={12} />
                            )}
                            <span>
                              {allChecked ? tr.deselectAll : tr.selectAll}
                            </span>
                          </button>
                        </div>

                        <div className="asg-group-body">
                          <div className="asg-group-inner">
                            <div className="asg-items">
                              {menu.displayItems.map((sub) => {
                                const checked = allowedPaths.includes(sub.path);
                                return (
                                  <label
                                    key={sub.path}
                                    className={`asg-item${checked ? " on" : ""}`}
                                  >
                                    <div className="asg-item-txt">
                                      <div className="asg-item-name">
                                        {getSubLabel(sub)}
                                      </div>
                                      <span className="asg-path-code">
                                        {sub.path}
                                      </span>
                                    </div>
                                    <span className="asg-switch">
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => togglePath(sub.path)}
                                      />
                                      <span className="asg-slider" />
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </section>
                    );
                  })}
                </div>
              )}

              {/* Unsaved changes bar */}
              {dirtyCount > 0 && (
                <div className="asg-savebar" role="status">
                  <div className="asg-save-msg">
                    <span className="asg-save-dot" />
                    <div>
                      {tr.unsavedTitle.replace("{count}", dirtyCount)}
                      <small>
                        {tr.unsavedSub.replace(
                          "{name}",
                          selectedUserObj?.name || "User",
                        )}
                      </small>
                    </div>
                  </div>
                  <div className="asg-save-actions">
                    <button
                      type="button"
                      className="asg-btn"
                      onClick={handleDiscard}
                      disabled={saving}
                    >
                      <RotateCcw size={13} />
                      <span>{tr.discard}</span>
                    </button>
                    <button
                      type="button"
                      className="asg-btn asg-btn-primary"
                      onClick={handleSave}
                      disabled={saving || !selectedUserId}
                    >
                      {saving ? (
                        <Loader2 size={13} className="asg-spin" />
                      ) : (
                        <Save size={13} />
                      )}
                      <span>{saving ? tr.saving : tr.save}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
