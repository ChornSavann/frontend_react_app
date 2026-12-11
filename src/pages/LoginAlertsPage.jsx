// src/pages/LoginAlertsPage.jsx
import React, { useEffect, useState, useMemo, useRef } from "react";
import {
  ShieldCheck,
  RefreshCw,
  Clock,
  Mail,
  Search,
  Monitor,
  Globe,
  UserCheck,
  LogIn,
  LogOut,
  CalendarCheck,
  X,
} from "lucide-react";
import Layout from "../components/Layout";
import { useTranslation } from "../utils/translations";
import { getAlertLogs } from "../services/alertLogService";

/* ---------- hooks ---------- */
function useCountUp(target, duration = 900) {
  const [v, setV] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) {
      setV(target);
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration);
      const e = 1 - Math.pow(1 - p, 3);
      setV(Math.round(a + (target - a) * e));
      if (p < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

/* ---------- gauge: sweeps from 0 on mount ---------- */
function GaugeDial({ percent = 50, color = "#14b8a6" }) {
  const target = Math.max(0, Math.min(100, Number(percent) || 0));
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const id = setTimeout(() => setPct(target), 120);
    return () => clearTimeout(id);
  }, [target]);

  const cx = 32,
    cy = 32,
    r = 24;
  const C = 2 * Math.PI * r;
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const rad = ((i * 15 - 90) * Math.PI) / 180;
    return {
      key: i,
      x1: cx + (r - 5.6) * Math.cos(rad),
      y1: cy + (r - 5.6) * Math.sin(rad),
      x2: cx + (r - 2.3) * Math.cos(rad),
      y2: cy + (r - 2.3) * Math.sin(rad),
    };
  });
  const angle = -130 + (pct / 100) * 260;
  const shown = useCountUp(target, 1000);

  return (
    <div className="la-gauge" aria-hidden="true">
      <svg viewBox="0 0 64 64" className="la-gauge-svg">
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          className="la-gauge-track"
          strokeWidth="4.8"
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="4.8"
          strokeDasharray={`${(pct / 100) * C} ${C}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{
            transition: "stroke-dasharray 1.1s cubic-bezier(.22,1,.36,1)",
            filter: `drop-shadow(0 0 3px ${color}88)`,
          }}
        />
        {ticks.map((t) => (
          <line
            key={t.key}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            className="la-gauge-tick"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        ))}
        <line
          x1={cx}
          y1={cy}
          x2={cx}
          y2={cy - 14.5}
          stroke={color}
          strokeWidth="2.1"
          strokeLinecap="round"
          style={{
            transformOrigin: `${cx}px ${cy}px`,
            transform: `rotate(${angle}deg)`,
            transition: "transform 1.1s cubic-bezier(.34,1.45,.64,1)",
          }}
        />
        <circle
          cx={cx}
          cy={cy}
          r="4.2"
          fill="var(--surface)"
          stroke={color}
          strokeWidth="2.1"
        />
      </svg>
      <span className="la-gauge-pct">{shown}%</span>
    </div>
  );
}

const getInitials = (name, fallback = "U") => {
  const clean = String(name || fallback).trim();
  if (!clean) return fallback;
  const parts = clean.split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : clean.slice(0, 2).toUpperCase();
};

const css = `
.la-wrap {
  --surface:#fff; --surface-2:#f5faf8; --surface-3:#e8f2ee;
  --ink:#0e3430; --text:#244f49; --muted:#627d78;
  --teal:#149b8b; --teal-d:#0f766e; --mint:#e3f4ef; --line:#e2ece8;
  --gauge-track:#e6ecea; --gauge-tick:#cdd8d4;
  --ease:cubic-bezier(.22,1,.36,1);
  position:relative; min-height:calc(100vh - 72px); padding:26px 32px 44px;
  color:var(--ink); overflow:hidden;
  font-family:'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
}
html.dark .la-wrap, body.dark .la-wrap, [data-theme="dark"] .la-wrap, .dark .la-wrap {
  --surface:#11211f; --surface-2:#162926; --surface-3:#1c3330;
  --ink:#ecfdf5; --text:#cce7e1; --muted:#8ca8a3;
  --teal:#2dd4bf; --teal-d:#34d399; --mint:rgba(45,212,191,.16); --line:#1f3834;
  --gauge-track:#1f3834; --gauge-tick:#2c4a45;
}
.la-wrap *, .la-wrap *::before, .la-wrap *::after { box-sizing:border-box; }

.la-wrap::before, .la-wrap::after {
  content:""; position:absolute; z-index:0; pointer-events:none; border-radius:50%; filter:blur(70px); opacity:.5;
}
.la-wrap::before { width:340px; height:340px; top:-120px; right:-60px; background:rgba(20,184,166,.22); animation:la-drift 14s ease-in-out infinite alternate; }
.la-wrap::after  { width:280px; height:280px; bottom:-100px; left:-80px; background:rgba(56,189,248,.16); animation:la-drift 18s ease-in-out infinite alternate-reverse; }
@keyframes la-drift { to { transform:translate(-50px,40px) scale(1.15); } }
.la-wrap > * { position:relative; z-index:1; }

.la-in { opacity:0; transform:translateY(14px); animation:la-up .6s var(--ease) forwards; animation-delay:var(--d,0ms); }
@keyframes la-up { to { opacity:1; transform:none; } }

.la-head { display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap; margin-bottom:22px; }
.la-title-box { display:flex; align-items:center; gap:14px; }
.la-icon-badge {
  position:relative; width:52px; height:52px; border-radius:16px; display:grid; place-items:center; color:#fff; flex-shrink:0;
  background:linear-gradient(145deg,#1fb09e,#0f766e);
  box-shadow:0 14px 24px -12px rgba(15,118,110,.7);
}
.la-icon-badge::after {
  content:""; position:absolute; inset:-5px; border-radius:20px; border:2px solid var(--teal); opacity:0;
  animation:la-ring 2.8s ease-out infinite;
}
@keyframes la-ring { 0%{transform:scale(.88);opacity:.55} 100%{transform:scale(1.2);opacity:0} }
.la-title { margin:0; font-size:22px; font-weight:800; letter-spacing:-.3px; color:var(--ink); }
.la-sub { margin:4px 0 0; font-size:13px; color:var(--muted); }

.la-actions { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.la-filter-group { position:relative; display:inline-grid; grid-template-columns:repeat(3,auto); padding:3px; border-radius:12px; background:var(--surface); border:1px solid var(--line); }
.la-filter-slider {
  position:absolute; top:3px; bottom:3px; left:3px; width:calc((100% - 6px)/3); border-radius:9px;
  background:var(--mint); box-shadow:inset 0 0 0 1px rgba(20,155,139,.25);
  transform:translateX(calc(var(--i,0) * 100%)); transition:transform .35s var(--ease);
}
.la-filter-tab {
  all:unset; cursor:pointer; position:relative; z-index:1; text-align:center; height:30px; line-height:30px; padding:0 13px;
  font-size:12px; font-weight:700; color:var(--muted); transition:color .2s;
}
.la-filter-tab:hover { color:var(--ink); }
.la-filter-tab.active { color:var(--teal-d); }
.la-filter-tab:focus-visible, .la-btn:focus-visible { outline:2px solid var(--teal); outline-offset:2px; }

.la-search-box { position:relative; display:flex; align-items:center; }
.la-search-ico { position:absolute; left:12px; color:var(--muted); pointer-events:none; transition:color .2s; }
.la-search-box:focus-within .la-search-ico { color:var(--teal); }
.la-search {
  height:38px; width:200px; padding:0 30px 0 34px; border-radius:12px; border:1px solid var(--line);
  background:var(--surface); color:var(--ink); font-family:inherit; font-size:13px; outline:none;
  transition:width .35s var(--ease), border-color .15s, box-shadow .15s;
}
.la-search::placeholder { color:var(--muted); }
.la-search:focus { width:260px; border-color:var(--teal); box-shadow:0 0 0 4px rgba(20,155,139,.14); }
.la-clear-btn { all:unset; cursor:pointer; position:absolute; right:8px; width:20px; height:20px; border-radius:99px; display:grid; place-items:center; color:var(--muted); animation:la-pop .25s var(--ease); }
.la-clear-btn:hover { background:var(--surface-3); color:var(--ink); }
@keyframes la-pop { from{transform:scale(.4);opacity:0} }

.la-btn {
  all:unset; cursor:pointer; height:38px; padding:0 15px; border-radius:12px; display:inline-flex; align-items:center; gap:7px;
  font-size:13px; font-weight:700; background:var(--surface); border:1px solid var(--line); color:var(--ink);
  transition:background .15s,color .15s,border-color .15s,transform .15s var(--ease),box-shadow .15s;
}
.la-btn:hover:not(:disabled) { background:var(--mint); border-color:var(--teal); color:var(--teal-d); transform:translateY(-1px); box-shadow:0 8px 16px -10px rgba(15,118,110,.5); }
.la-btn:active:not(:disabled) { transform:scale(.97); }
.la-btn:disabled { opacity:.65; cursor:not-allowed; }

.la-stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:16px; margin-bottom:22px; }
.la-stat-card {
  position:relative; overflow:hidden; display:flex; align-items:center; justify-content:space-between; gap:12px;
  padding:15px 16px; border-radius:20px; border:1px solid var(--line);
  background:linear-gradient(180deg,var(--surface),var(--surface-2));
  box-shadow:0 12px 28px -24px rgba(14,52,48,.45);
  transition:transform .25s var(--ease), border-color .25s, box-shadow .25s;
}
.la-stat-card::after {
  content:""; position:absolute; inset:0; background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.35) 50%,transparent 65%);
  transform:translateX(-120%); transition:transform .8s var(--ease); pointer-events:none;
}
.la-stat-card:hover { transform:translateY(-4px); border-color:rgba(20,155,139,.4); box-shadow:0 20px 34px -22px rgba(14,52,48,.55); }
.la-stat-card:hover::after { transform:translateX(120%); }
.la-stat-left { display:flex; align-items:center; gap:13px; min-width:0; }
.la-gauge { position:relative; width:62px; height:66px; flex-shrink:0; display:flex; flex-direction:column; align-items:center; }
.la-gauge-svg { width:58px; height:58px; display:block; }
.la-gauge-track { stroke:var(--gauge-track); }
.la-gauge-tick { stroke:var(--gauge-tick); }
.la-gauge-pct {
  margin-top:-5px; font-size:11px; font-weight:800; color:var(--ink); font-variant-numeric:tabular-nums; line-height:1.1;
  background:var(--surface); padding:1px 5px; border-radius:6px; border:1px solid var(--line);
}
.la-stat-meta { min-width:0; }
.la-stat-lbl { font-size:13.5px; font-weight:700; color:var(--ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.la-stat-val { margin-top:4px; font-size:14px; font-weight:800; font-variant-numeric:tabular-nums; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.la-stat-ico { width:42px; height:42px; border-radius:14px; display:grid; place-items:center; flex-shrink:0; transition:transform .4s var(--ease); }
.la-stat-card:hover .la-stat-ico { transform:rotate(-10deg) scale(1.12); }
.la-ico-teal { background:#e2f5f1; color:#129484; }
.la-ico-lime { background:#eef8e2; color:#5a9e19; }
.la-ico-amber { background:#fdf1df; color:#c97a16; }
.la-ico-sky { background:#e5f2fd; color:#2684d4; }
html.dark .la-ico-teal, body.dark .la-ico-teal, .dark .la-ico-teal { background:rgba(20,184,166,.16); color:#5eead4; }
html.dark .la-ico-lime, body.dark .la-ico-lime, .dark .la-ico-lime { background:rgba(132,204,22,.16); color:#bef264; }
html.dark .la-ico-amber, body.dark .la-ico-amber, .dark .la-ico-amber { background:rgba(245,158,11,.16); color:#fcd34d; }
html.dark .la-ico-sky, body.dark .la-ico-sky, .dark .la-ico-sky { background:rgba(56,189,248,.16); color:#7dd3fc; }

.la-card {
  background:var(--surface); border:1px solid var(--line); border-radius:20px; padding:6px 18px 14px; overflow-x:auto;
  box-shadow:0 12px 28px -24px rgba(14,52,48,.4);
}
.la-table { width:100%; border-collapse:collapse; font-size:13.5px; }
.la-table th {
  text-align:left; font-size:11.5px; font-weight:700; letter-spacing:.4px; color:var(--muted);
  padding:14px 10px 12px; border-bottom:1px solid var(--line); white-space:nowrap;
}
.la-table td { padding:12px 10px; border-bottom:1px solid var(--line); vertical-align:middle; color:var(--text); }
.la-table tr:last-child td { border-bottom:0; }
.la-row { opacity:0; transform:translateX(-10px); animation:la-row .5s var(--ease) forwards; animation-delay:calc(var(--r,0) * 45ms + 350ms); transition:background .15s; }
@keyframes la-row { to { opacity:1; transform:none; } }
.la-row:hover { background:linear-gradient(90deg,var(--mint),transparent 70%); }
.la-row td:first-child { box-shadow:inset 0 0 0 var(--teal); transition:box-shadow .2s; }
.la-row:hover td:first-child { box-shadow:inset 3px 0 0 var(--teal); }

.la-user-cell { display:inline-flex; align-items:center; gap:10px; }
.la-avatar {
  width:34px; height:34px; border-radius:11px; display:grid; place-items:center; font-size:11.5px; font-weight:800;
  background:var(--mint); color:var(--teal-d); border:1px solid rgba(20,155,139,.22); flex-shrink:0;
  transition:transform .3s var(--ease);
}
.la-row:hover .la-avatar { transform:scale(1.1) rotate(-4deg); }
.la-username { font-weight:700; color:var(--ink); }
.la-role { display:inline-block; margin-left:6px; padding:1.5px 7px; border-radius:6px; font-size:11px; font-weight:700; background:var(--surface-3); color:var(--text); }
.la-pill { display:inline-flex; align-items:center; gap:6px; padding:4px 11px; border-radius:999px; font-size:11.5px; font-weight:700; background:var(--mint); color:var(--teal-d); }
.la-pill::before { content:""; width:6px; height:6px; border-radius:50%; background:currentColor; animation:la-blink 1.8s ease-in-out infinite; }
@keyframes la-blink { 0%,100%{box-shadow:0 0 0 0 currentColor} 50%{box-shadow:0 0 0 4px transparent;opacity:.5} }
.la-pill.logout { background:#fdf1df; color:#b45309; }
html.dark .la-pill.logout, body.dark .la-pill.logout, .dark .la-pill.logout { background:rgba(245,158,11,.18); color:#fcd34d; }
.la-mono { font-variant-numeric:tabular-nums; }
.la-meta-sub { display:block; font-size:11.5px; color:var(--muted); margin-top:2px; }
.la-empty { text-align:center; color:var(--muted); padding:34px 10px; font-size:13.5px; }

.la-skel { height:14px; border-radius:7px; background:linear-gradient(90deg,var(--surface-3) 25%,var(--surface-2) 50%,var(--surface-3) 75%); background-size:200% 100%; animation:la-shim 1.2s linear infinite; }
@keyframes la-shim { to { background-position:-200% 0; } }
.la-spin { animation:la-rot .8s linear infinite; }
@keyframes la-rot { to { transform:rotate(360deg); } }

@media (max-width:1200px) { .la-stats { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media (max-width:720px) {
  .la-wrap { padding:20px 16px 36px; }
  .la-stats { grid-template-columns:1fr; }
  .la-search, .la-search:focus { width:100%; }
  .la-search-box { width:100%; }
}
@media (prefers-reduced-motion:reduce) {
  .la-wrap *, .la-wrap *::before, .la-wrap *::after { animation-duration:.01ms !important; animation-iteration-count:1 !important; transition-duration:.01ms !important; }
  .la-in, .la-row { opacity:1; transform:none; }
}
`;

const FALLBACK_LA = {
  pageTitle: "ប្រវត្តិការចូលប្រព័ន្ធ (Login Alerts)",
  pageSubtitle: "តាមដានសកម្មភាព Login / Logout និងការជូនដំណឹងតាម Telegram",
  filterAll: "ទាំងអស់",
  filterLogin: "LOGIN",
  filterLogout: "LOGOUT",
  searchPlaceholder: "ស្វែងរកឈ្មោះ, អ៊ីមែល...",
  refresh: "ផ្ទុកឡើងវិញ",
  activeUsers: "កំពុងអនឡាញ",
  loginLabel: "ចូលប្រព័ន្ធ (LOGIN)",
  logoutLabel: "ចាកចេញ (LOGOUT)",
  todayActivity: "សកម្មភាពថ្ងៃនេះ",
  accountsUnit: "គណនី",
  logsUnit: "កំណត់ត្រា",
  colUser: "អ្នកប្រើប្រាស់",
  colEmail: "អ៊ីមែល",
  colDeviceIp: "ឧបករណ៍ / IP",
  colAction: "សកម្មភាព",
  colTime: "កាលបរិច្ឆេទ និងម៉ោង",
  emptyRecords: "មិនទាន់មានទិន្នន័យសកម្មភាពទេ",
  defaultUser: "User",
  defaultDevice: "Browser",
};

export default function LoginAlertsPage() {
  const { lang, t } = useTranslation();
  const isKm = lang === "km" || lang === "kh";
  const la = t?.loginAlerts || FALLBACK_LA;

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const list = await getAlertLogs();
      setLogs(Array.isArray(list) ? list : []);
    } catch (e) {
      console.warn("Failed to load alert logs:", e);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((row) => {
      const a = String(row.action || "LOGIN").toUpperCase();
      if (actionFilter === "LOGIN" && a === "LOGOUT") return false;
      if (actionFilter === "LOGOUT" && a !== "LOGOUT") return false;
      if (!q) return true;
      return ["name", "email", "role", "ip_address", "device"].some((k) =>
        String(row[k] || "")
          .toLowerCase()
          .includes(q),
      );
    });
  }, [logs, query, actionFilter]);

  const stats = useMemo(() => {
    const total = logs.length || 1;
    const allUsers = new Set(
      logs.map((r) => r.user_id ?? r.email ?? r.name).filter(Boolean),
    );
    const onlineUsers = new Set(
      logs
        .filter((r) => String(r.action || "LOGIN").toUpperCase() !== "LOGOUT")
        .map((r) => r.user_id ?? r.email ?? r.name)
        .filter(Boolean),
    );

    const activeCount = onlineUsers.size;
    const totalAccounts = Math.max(allUsers.size, activeCount, 1);

    const loginLogs = logs.filter(
      (r) => String(r.action || "LOGIN").toUpperCase() !== "LOGOUT",
    );
    const logoutLogs = logs.filter(
      (r) => String(r.action || "").toUpperCase() === "LOGOUT",
    );
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayLogs = logs.filter((r) =>
      String(r.timestamp || "").startsWith(todayStr),
    );
    const pct = (n) => (logs.length > 0 ? Math.round((n / total) * 100) : 0);

    return {
      onlineText: `${activeCount} / ${totalAccounts} ${la.accountsUnit}`,
      onlinePct:
        totalAccounts > 0 ? Math.round((activeCount / totalAccounts) * 100) : 0,
      loginCount: loginLogs.length,
      loginPct: pct(loginLogs.length),
      logoutCount: logoutLogs.length,
      logoutPct: pct(logoutLogs.length),
      todayText: `${todayLogs.length} / ${logs.length}`,
      todayPct: pct(todayLogs.length),
    };
  }, [logs, la.accountsUnit]);

  const cards = [
    {
      lbl: la.activeUsers,
      val: stats.onlineText,
      pct: stats.onlinePct,
      color: "#14b8a6",
      txt: "#129484",
      ico: <UserCheck size={19} strokeWidth={2} />,
      cls: "teal",
    },
    {
      lbl: la.loginLabel,
      val: `${stats.loginCount} ${la.logsUnit}`,
      pct: stats.loginPct,
      color: "#84cc16",
      txt: "#5a9e19",
      ico: <LogIn size={19} strokeWidth={2} />,
      cls: "lime",
    },
    {
      lbl: la.logoutLabel,
      val: `${stats.logoutCount} ${la.logsUnit}`,
      pct: stats.logoutPct,
      color: "#f59e0b",
      txt: "#c97a16",
      ico: <LogOut size={19} strokeWidth={2} />,
      cls: "amber",
    },
    {
      lbl: la.todayActivity,
      val: stats.todayText,
      pct: stats.todayPct,
      color: "#38bdf8",
      txt: "#2684d4",
      ico: <CalendarCheck size={19} strokeWidth={2} />,
      cls: "sky",
    },
  ];

  const tabs = [
    { key: "ALL", label: la.filterAll },
    { key: "LOGIN", label: la.filterLogin },
    { key: "LOGOUT", label: la.filterLogout },
  ];
  const tabIndex = tabs.findIndex((item) => item.key === actionFilter);

  return (
    <Layout>
      <style>{css}</style>
      <div className="la-wrap">
        <div className="la-head la-in">
          <div className="la-title-box">
            <div className="la-icon-badge">
              <ShieldCheck size={24} strokeWidth={2.1} />
            </div>
            <div>
              <h2 className="la-title">{la.pageTitle}</h2>
              <p className="la-sub">{la.pageSubtitle}</p>
            </div>
          </div>

          <div className="la-actions">
            <div
              className="la-filter-group"
              role="tablist"
              style={{ "--i": tabIndex }}
            >
              <span className="la-filter-slider" />
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={actionFilter === tab.key}
                  className={`la-filter-tab ${actionFilter === tab.key ? "active" : ""}`}
                  onClick={() => setActionFilter(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="la-search-box">
              <Search size={15} className="la-search-ico" />
              <input
                type="text"
                className="la-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={la.searchPlaceholder}
              />
              {query && (
                <button
                  type="button"
                  className="la-clear-btn"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <button className="la-btn" onClick={fetchLogs} disabled={loading}>
              <RefreshCw size={15} className={loading ? "la-spin" : ""} />
              {la.refresh}
            </button>
          </div>
        </div>

        <div className="la-stats">
          {cards.map((c, i) => (
            <div
              className="la-stat-card la-in"
              style={{ "--d": `${120 + i * 90}ms` }}
              key={c.lbl}
            >
              <div className="la-stat-left">
                <GaugeDial percent={c.pct} color={c.color} />
                <div className="la-stat-meta">
                  <div className="la-stat-lbl">{c.lbl}</div>
                  <div className="la-stat-val" style={{ color: c.txt }}>
                    {c.val}
                  </div>
                </div>
              </div>
              <div className={`la-stat-ico la-ico-${c.cls}`}>{c.ico}</div>
            </div>
          ))}
        </div>

        <div className="la-card la-in" style={{ "--d": "450ms" }}>
          <table className="la-table">
            <thead>
              <tr>
                <th>{la.colUser}</th>
                <th>{la.colEmail}</th>
                <th>{la.colDeviceIp}</th>
                <th>{la.colAction}</th>
                <th>{la.colTime}</th>
              </tr>
            </thead>
            <tbody key={`${actionFilter}-${loading}`}>
              {loading ? (
                [0, 1, 2, 3, 4].map((n) => (
                  <tr key={n}>
                    {[0, 1, 2, 3, 4].map((m) => (
                      <td key={m}>
                        <div
                          className="la-skel"
                          style={{ width: `${60 + ((n + m) % 3) * 15}%` }}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="la-empty">
                    {la.emptyRecords}
                  </td>
                </tr>
              ) : (
                filteredLogs.map((row, idx) => {
                  const actionUpper = String(
                    row.action || "LOGIN",
                  ).toUpperCase();
                  const isLogout = actionUpper === "LOGOUT";
                  return (
                    <tr
                      key={row.id ?? idx}
                      className="la-row"
                      style={{ "--r": Math.min(idx, 14) }}
                    >
                      <td>
                        <div className="la-user-cell">
                          <span className="la-avatar">
                            {getInitials(row.name, la.defaultUser)}
                          </span>
                          <span>
                            <span className="la-username">
                              {row.name || la.defaultUser}
                            </span>
                            {row.role && (
                              <span className="la-role">{row.role}</span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            color: "var(--muted)",
                          }}
                        >
                          <Mail size={14} />
                          {row.email || "-"}
                        </span>
                      </td>
                      <td>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            fontWeight: 600,
                            fontSize: 12.5,
                            color: "var(--ink)",
                          }}
                        >
                          <Monitor size={13} />
                          {row.device || la.defaultDevice}
                        </span>
                        {row.ip_address && (
                          <span className="la-meta-sub la-mono">
                            <Globe
                              size={11}
                              style={{
                                display: "inline",
                                verticalAlign: "-1px",
                                marginRight: 4,
                              }}
                            />
                            {row.ip_address}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className={`la-pill ${isLogout ? "logout" : ""}`}>
                          {actionUpper}
                        </span>
                      </td>
                      <td>
                        <span
                          className="la-mono"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            color: "var(--muted)",
                            fontSize: 13,
                          }}
                        >
                          <Clock size={14} />
                          {row.timestamp
                            ? new Date(row.timestamp).toLocaleString(
                                isKm ? "km-KH" : "en-GB",
                              )
                            : "-"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}