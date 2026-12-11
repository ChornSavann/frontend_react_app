import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Calendar,
  RefreshCw,
  Search,
  Download,
  X,
  Wallet,
  Layers,
  Tag,
  BarChart3,
  PieChart,
} from "lucide-react";
import Layout from "../../components/Layout";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";
import { categorySpendingReport } from "../../services/reportService";

const PIE_COLORS = [
  "#1f8a7d",
  "#7ac142",
  "#4d9fc2",
  "#d9961b",
  "#d9564a",
  "#8b7fe0",
];
const OTHERS_COLOR = "#9fb5b0";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.csp {
  --bg-page: linear-gradient(180deg, #f4fbf9 0%, #f8fcfa 240px, transparent 100%);
  --surface: #ffffff;
  --surface-2: #f4f9f7;
  --surface-3: #e7f1ed;
  --ink: #0f3733;
  --text: #26514b;
  --muted: #5b7873;
  --line: #e1ece8;
  --line-2: #cfe0db;
  --track: #e8f0ed;
  --grid: #e5efec;
  --axis: #7a9692;
  --teal: #1f8a7d;
  --teal-d: #176f65;
  --mint: #e4f3ee;
  --shadow: 0 1px 0 rgba(15,55,51,.04), 0 8px 18px -16px rgba(14,90,81,.45);
  --shadow-lg: 0 2px 0 rgba(15,55,51,.05), 0 14px 26px -18px rgba(14,90,81,.55);
  --ease: cubic-bezier(.22, 1, .36, 1);
  --spring: cubic-bezier(.34, 1.35, .64, 1);
  --r-lg: 10px;
  --r-md: 8px;
  --r-sm: 5px;
  position: relative;
  min-height: calc(100vh - 72px);
  padding: 24px 28px 42px;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  color: var(--ink);
  background: var(--bg-page);
  text-align: left;
  font-size: 13.5px;
  line-height: 1.55;
  color-scheme: light;
}
html.dark .csp, body.dark .csp, [data-theme="dark"] .csp, .dark .csp {
  --bg-page: linear-gradient(180deg, #0d1c1a 0%, #0b1514 240px, #0b1514 100%);
  --surface: #11211f;
  --surface-2: #162926;
  --surface-3: #1c3330;
  --ink: #ecfdf5;
  --text: #bfe0d8;
  --muted: #8ca8a3;
  --line: #1f3834;
  --line-2: #2a4944;
  --track: #1f3834;
  --grid: #1e3632;
  --axis: #84a39e;
  --teal: #2dd4bf;
  --teal-d: #5eead4;
  --mint: rgba(45,212,191,.14);
  --shadow: 0 2px 6px rgba(0,0,0,.28), 0 16px 30px -22px rgba(0,0,0,.72);
  --shadow-lg: 0 8px 18px rgba(0,0,0,.36), 0 22px 38px -22px rgba(0,0,0,.82);
  color-scheme: dark;
}
.csp *, .csp *::before, .csp *::after { box-sizing: border-box; }
.csp h2, .csp h3, .csp p { margin: 0; font-family: inherit; }
.csp button:focus-visible, .csp input:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

.csp-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.csp-head-l { display: flex; align-items: center; gap: 12px; }
.csp-head-ico {
  width: 44px;
  height: 44px;
  border-radius: var(--r-md);
  flex-shrink: 0;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65);
  box-shadow: 0 10px 18px -10px rgba(23,111,101,.6), inset 0 1px 0 rgba(255,255,255,.3);
}
.csp-title { font-size: 20px; line-height: 1.4; font-weight: 800; letter-spacing: -0.25px; color: var(--ink); }
.csp-sub { margin-top: 1px; color: var(--muted); font-size: 13px; }
.csp-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

.csp-seg {
  display: inline-flex;
  align-items: center;
  padding: 3px;
  border-radius: var(--r-md);
  background: var(--surface-2);
  border: 1px solid var(--line-2);
  box-shadow: var(--shadow);
}
.csp-seg button {
  all: unset;
  cursor: pointer;
  height: 30px;
  padding: 0 12px;
  border-radius: var(--r-sm);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--muted);
  transition: background-color .18s, color .18s;
}
.csp-seg button.active {
  background: var(--surface);
  color: var(--teal-d);
  box-shadow: 0 1px 3px rgba(15,55,51,.08);
}

.csp-date {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 12px;
  border-radius: var(--r-md);
  background: var(--surface);
  border: 1.5px solid var(--line-2);
  color: var(--ink);
  box-shadow: var(--shadow);
}
.csp-date > svg { color: var(--teal); flex-shrink: 0; }
.csp-date input[type="date"] {
  border: 0;
  background: transparent;
  color: var(--ink);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  outline: none;
  cursor: pointer;
}

.csp-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 38px;
  padding: 0 14px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: var(--r-md);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
  background: var(--surface);
  border: 1px solid var(--line-2);
  box-shadow: var(--shadow);
  transition: transform .2s var(--ease), background-color .2s, color .2s, border-color .2s;
}
.csp-btn:hover:not(:disabled) {
  background: var(--mint);
  border-color: var(--teal);
  color: var(--teal-d);
  transform: translateY(-1px);
}
.csp-btn:disabled { opacity: .55; cursor: not-allowed; }
.csp-spin { animation: csp-rot .8s linear infinite; }

.csp-tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 18px; }
.csp-tile {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px 18px;
  border-radius: var(--r-lg);
  background: var(--surface);
  border: 1px solid var(--line);
  border-left: 4px solid var(--teal);
  box-shadow: var(--shadow);
  cursor: pointer;
  transition: transform .18s var(--ease), border-color .18s;
}
.csp-tile:hover { transform: translateY(-1px); }
.csp-tile.selected { border-color: var(--teal); box-shadow: var(--shadow-lg); }
.csp-tile.hero {
  border-color: transparent;
  border-left-color: #c8f169;
  color: #fff;
  background:
    radial-gradient(220px 110px at 100% 0%, rgba(200,241,105,.2), transparent 65%),
    linear-gradient(150deg, #19917f 0%, #0e5a51 60%, #0b463f 100%);
}
.csp-tile.hero span { color: rgba(255,255,255,.82); }
.csp-tile.hero b { color: #fff; }
.csp-t-ico {
  width: 42px;
  height: 42px;
  border-radius: var(--r-md);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.csp-t-ico.teal { background: rgba(255,255,255,.18); color: #fff; }
.csp-t-ico.mint { background: var(--mint); color: var(--teal-d); }
.csp-tile span { display: block; font-size: 12.5px; font-weight: 600; color: var(--muted); }
.csp-tile b { display: block; margin-top: 1px; font-size: 20px; font-weight: 800; line-height: 1.25; font-variant-numeric: tabular-nums; }

.csp-charts {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  gap: 14px;
  margin-bottom: 18px;
}
.csp-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  padding: 18px 20px;
  border-radius: var(--r-lg);
  background: var(--surface);
  border: 1px solid var(--line);
  border-top: 3px solid var(--teal);
  box-shadow: var(--shadow);
}
.csp-chead { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.csp-ctitle { display: inline-flex; align-items: center; gap: 9px; font-size: 14.5px; font-weight: 700; color: var(--ink); }
.csp-ctitle > span { width: 30px; height: 30px; border-radius: var(--r-sm); display: grid; place-items: center; background: var(--mint); color: var(--teal-d); }
.csp-csub { font-size: 10.5px; font-weight: 700; padding: 3px 10px; border-radius: var(--r-sm); background: var(--surface-3); color: var(--muted); border: 1px solid var(--line); text-transform: uppercase; letter-spacing: .3px; }

.csp-vbar-svg { display: block; width: 100%; height: auto; overflow: visible; }
.csp-vbar-grid { stroke: var(--grid); }
.csp-vbar-axis { font-size: 10.5px; fill: var(--axis); font-family: inherit; font-variant-numeric: tabular-nums; }
.csp-vbar-val { font-size: 10.5px; font-weight: 800; fill: var(--ink); font-family: inherit; font-variant-numeric: tabular-nums; }

@keyframes csp-pie-in {
  from { opacity: 0; transform: rotate(-140deg) scale(0.88); }
  to { opacity: 1; transform: rotate(0deg) scale(1); }
}
.csp-pie-wrap { display: flex; align-items: center; justify-content: center; gap: 18px; flex-wrap: wrap; flex: 1; }
.csp-pie-box { position: relative; width: 156px; height: 156px; flex-shrink: 0; }
.csp-pie-box svg { width: 100%; height: 100%; overflow: visible; }
.csp-pie-wheel { transform-origin: 78px 78px; animation: csp-pie-in .75s var(--ease) both; }
.csp-pie-empty { fill: var(--track); }
.csp-pie-hole { fill: var(--surface); stroke: var(--line); stroke-width: 1; }
.csp-pie-slice-g { cursor: pointer; transform-origin: 78px 78px; transition: transform .22s var(--spring), opacity .18s ease; }
.csp-pie-slice-g:hover, .csp-pie-slice-g.active { transform: scale(1.03); }
.csp-pie-slice { stroke: var(--surface); stroke-width: 2; stroke-linejoin: round; }
.csp-pie-pct {
  fill: #ffffff;
  font-size: 11px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
  text-shadow: 0 1px 2px rgba(0,0,0,.35);
}
.csp-pie-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0 38px;
  pointer-events: none;
}
.csp-pie-center b { font-size: 14.5px; font-weight: 800; line-height: 1.15; font-variant-numeric: tabular-nums; color: var(--ink); }
.csp-pie-center span { font-size: 11px; font-weight: 600; color: var(--muted); max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.csp-pie-legend { flex: 1; min-width: 175px; display: grid; gap: 4px; }
.csp-leg-row {
  display: grid;
  grid-template-columns: 9px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  padding: 5px 8px;
  border-radius: var(--r-sm);
  font-size: 12.5px;
  cursor: pointer;
  transition: background .15s, opacity .18s;
}
.csp-leg-row:hover, .csp-leg-row.on { background: var(--surface-2); }
.csp-leg-row.dim { opacity: .45; }
.csp-dot { width: 9px; height: 9px; border-radius: 0; }
.csp-leg-name { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.csp-leg-val { font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; }
.csp-leg-val small { font-weight: 600; font-size: 11px; color: var(--muted); margin-left: 4px; }

.csp-panel {
  border-radius: var(--r-lg);
  background: var(--surface);
  border: 1px solid var(--line);
  border-top: 3px solid var(--teal);
  overflow: hidden;
  box-shadow: var(--shadow);
}
.csp-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 18px;
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
}
.csp-search { position: relative; display: flex; align-items: center; width: 290px; max-width: 100%; }
.csp-search > svg { position: absolute; left: 12px; color: var(--muted); pointer-events: none; }
.csp-search input {
  width: 100%;
  height: 38px;
  padding: 0 34px 0 36px;
  font: inherit;
  font-size: 13px;
  color: var(--ink);
  background: var(--surface);
  border: 1.5px solid var(--line-2);
  border-radius: var(--r-md);
  outline: none;
}
.csp-search input:focus { border-color: var(--teal); }
.csp-x { all: unset; cursor: pointer; position: absolute; right: 7px; width: 24px; height: 24px; display: grid; place-items: center; border-radius: var(--r-sm); color: var(--muted); }
.csp-x:hover { background: var(--mint); color: var(--teal-d); }
.csp-pill { font-size: 12px; font-weight: 700; padding: 3px 11px; border-radius: var(--r-sm); background: var(--mint); color: var(--teal-d); font-variant-numeric: tabular-nums; }

.csp-tablewrap { overflow-x: auto; }
.csp-table { width: 100%; min-width: 640px; border-collapse: collapse; text-align: left; }
.csp-table thead th {
  padding: 10px 16px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: .6px;
  text-transform: uppercase;
  color: var(--muted);
  background: var(--surface-2);
  border-bottom: 2px solid var(--line-2);
  white-space: nowrap;
}
.csp-table tbody tr { border-bottom: 1px solid var(--line); transition: background-color .16s ease; }
.csp-table tbody tr:last-child { border-bottom: 0; }
.csp-table tbody tr:hover { background: var(--surface-2); box-shadow: inset 3px 0 0 var(--teal); }
.csp-table tbody td { padding: 11px 16px; font-size: 13.5px; vertical-align: middle; }

.csp-cat { display: flex; align-items: center; gap: 11px; }
.csp-av {
  position: relative;
  width: 38px;
  height: 38px;
  border-radius: var(--r-md);
  flex-shrink: 0;
  overflow: hidden;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 14px;
  font-weight: 800;
  background: linear-gradient(145deg, #2aa595, #176f65);
}
.csp-av img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }

.csp-prog { display: flex; flex-direction: column; gap: 5px; min-width: 150px; }
.csp-bar { width: 100%; height: 6px; background: var(--track); overflow: hidden; }
.csp-bar > i { display: block; height: 100%; background: linear-gradient(90deg, #1f8a7d, #7ac142); }
.csp-amt { font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; }
.csp-qty { font-variant-numeric: tabular-nums; color: var(--text); font-weight: 600; }
.csp-empty { padding: 48px 20px; text-align: center; color: var(--muted); }
.csp-empty b { display: block; color: var(--ink); font-size: 15px; margin-bottom: 4px; }

@keyframes csp-rot { to { transform: rotate(360deg); } }
@media (max-width: 1200px) { .csp-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 1100px) { .csp-charts { grid-template-columns: 1fr; } }
@media (max-width: 720px) {
  .csp { padding: 18px 14px 34px; }
  .csp-tiles { grid-template-columns: 1fr; }
  .csp-search { width: 100%; }
}
`;

const toNum = (v) => (Number.isNaN(Number(v)) ? 0 : Number(v));
const fmtMoney = (n) =>
  toNum(n).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const fmtQty = (n) => String(Number(toNum(n).toFixed(3)));
const csvCell = (x) => {
  let v = String(x ?? "");
  if (/^[=+\-@\t\r]/.test(v) && Number.isNaN(Number(v))) v = `'${v}`;
  return `"${v.replace(/"/g, '""')}"`;
};

function CategoryThumb({ name, src }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  return (
    <span className="csp-av">
      {(name || "?").trim().charAt(0).toUpperCase()}
      {src && !bad && (
        <img src={src} alt="" loading="lazy" onError={() => setBad(true)} />
      )}
    </span>
  );
}

function SpendingBarChart({ items = [], unitLabel = "units" }) {
  const W = 540;
  const L = 48;
  const R = 12;
  const T = 22;
  const PLOT_H = 140;
  const MAX_CHARS = 16;
  const ANGLE = -35;

  const n = Math.max(items.length, 1);
  const plotW = W - L - R;
  const slot = plotW / n;
  const longest = Math.max(
    1,
    ...items.map((x) =>
      Math.min(String(x.category_name || "").length, MAX_CHARS),
    ),
  );
  const rotate = longest * 6.4 > slot - 8;
  const B = rotate ? 64 : 30;
  const H = T + PLOT_H + B;
  const baseY = T + PLOT_H;

  const maxVal = Math.max(1, ...items.map((x) => toNum(x.display_spent)));
  const ticks = [0, maxVal / 2, maxVal];
  const yOf = (v) => T + PLOT_H * (1 - v / maxVal);
  const barW = Math.min(46, Math.max(18, slot * 0.52));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="csp-vbar-svg"
      role="img"
      aria-label="Spending by category"
    >
      <defs>
        <linearGradient id="csp-bar-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7ac142" />
          <stop offset="100%" stopColor="#1f8a7d" />
        </linearGradient>
      </defs>

      {ticks.map((t, i) => {
        const gy = yOf(t);
        return (
          <g key={i}>
            <line
              x1={L}
              x2={W - R}
              y1={gy}
              y2={gy}
              className="csp-vbar-grid"
              strokeDasharray={i === 0 ? undefined : "3 4"}
            />
            <text
              x={L - 8}
              y={gy + 3.5}
              textAnchor="end"
              className="csp-vbar-axis"
            >
              {t === 0 ? "0" : Math.round(t).toLocaleString("en-US")}
            </text>
          </g>
        );
      })}

      {items.map((item, i) => {
        const name = String(item.category_name || "-");
        const val = toNum(item.display_spent);
        const bh = val > 0 ? Math.max(4, (val / maxVal) * PLOT_H) : 0;
        const bx = L + slot * i + (slot - barW) / 2;
        const by = baseY - bh;
        const shortName =
          name.length > MAX_CHARS ? `${name.slice(0, MAX_CHARS - 1)}…` : name;
        const centerX = bx + barW / 2;
        const labelY = baseY + (rotate ? 14 : 18);

        return (
          <g key={item.category_id ?? i}>
            <title>{`${name}: $${fmtMoney(val)} (${fmtQty(item.display_qty)} ${unitLabel})`}</title>
            {bh > 0 && (
              <rect
                x={bx}
                y={by}
                width={barW}
                height={bh}
                rx="0"
                fill="url(#csp-bar-grad)"
              />
            )}
            <text
              x={centerX}
              y={Math.max(12, by - 5)}
              textAnchor="middle"
              className="csp-vbar-val"
            >
              {val > 0 ? `$${fmtMoney(val)}` : "$0.00"}
            </text>
            <text
              x={rotate ? centerX + 4 : centerX}
              y={labelY}
              textAnchor={rotate ? "end" : "middle"}
              transform={
                rotate ? `rotate(${ANGLE} ${centerX + 4} ${labelY})` : undefined
              }
              className="csp-vbar-axis"
              style={{ fontSize: 11.5, fontWeight: 600 }}
            >
              {shortName}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function SpendingPieChart({
  segments = [],
  centerTop = "",
  centerBottom = "",
  spinKey = 0,
}) {
  const [active, setActive] = useState(null);
  const [clickSpin, setClickSpin] = useState(0);

  const cx = 78;
  const cy = 78;
  const outerR = 71;
  const innerR = 28;
  const midR = (outerR + innerR) / 2;

  const total = segments.reduce((s, x) => s + Math.max(toNum(x.value), 0), 0);
  const normBase = total > 0 ? total : 100;

  const polar = (angleDeg, radius) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  const makeSlice = (startDeg, endDeg) => {
    const sweep = Math.min(endDeg - startDeg, 359.999);
    const largeArc = sweep > 180 ? 1 : 0;
    const p1 = polar(startDeg, outerR);
    const p2 = polar(startDeg + sweep, outerR);
    const p3 = polar(startDeg + sweep, innerR);
    const p4 = polar(startDeg, innerR);

    return [
      `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
      `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
      `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
      "Z",
    ].join(" ");
  };

  let curDeg = 0;
  const slices = segments.map((seg, idx) => {
    const val = Math.max(toNum(seg.value), 0);
    const spanDeg = (val / normBase) * 360;
    const startDeg = curDeg;
    const endDeg = startDeg + spanDeg;
    const midDeg = startDeg + spanDeg / 2;
    const pct = total > 0 ? (val / total) * 100 : 0;
    const labelPos = polar(midDeg, midR);
    curDeg = endDeg;

    return {
      ...seg,
      idx,
      val,
      pct,
      spanDeg,
      path: makeSlice(startDeg, endDeg),
      labelPos,
    };
  });

  const act = active !== null ? slices[active] : null;
  const toggleSlice = (idx) => {
    setActive((prev) => (prev === idx ? null : idx));
    setClickSpin((k) => k + 1);
  };

  return (
    <div className="csp-pie-wrap">
      <div className="csp-pie-box">
        <svg
          viewBox="0 0 156 156"
          role="img"
          aria-label={`${centerTop} ${centerBottom}`}
          onMouseLeave={() => setActive(null)}
        >
          <circle cx={cx} cy={cy} r={outerR} className="csp-pie-empty" />
          <g key={`${spinKey}-${clickSpin}`} className="csp-pie-wheel">
            {slices.map((s) => {
              if (s.spanDeg <= 0.2) return null;
              const isHovered = active === s.idx;
              const showPct = s.spanDeg >= 24;
              return (
                <g
                  key={s.label}
                  className={`csp-pie-slice-g${isHovered ? " active" : ""}`}
                  onMouseEnter={() => setActive(s.idx)}
                  onClick={() => toggleSlice(s.idx)}
                  style={{ opacity: active !== null && !isHovered ? 0.65 : 1 }}
                >
                  <path d={s.path} fill={s.color} className="csp-pie-slice" />
                  {showPct && (
                    <text
                      x={s.labelPos.x.toFixed(2)}
                      y={(s.labelPos.y + 4).toFixed(2)}
                      textAnchor="middle"
                      className="csp-pie-pct"
                    >
                      {Math.round(s.pct)}%
                    </text>
                  )}
                </g>
              );
            })}
          </g>
          <circle cx={cx} cy={cy} r={innerR} className="csp-pie-hole" />
        </svg>
        <div className="csp-pie-center">
          <b>{act ? `${Math.round(act.pct)}%` : centerTop}</b>
          <span title={act ? act.label : centerBottom}>
            {act ? act.label : centerBottom}
          </span>
        </div>
      </div>

      <div className="csp-pie-legend">
        {slices.map((s) => (
          <div
            key={s.label}
            className={`csp-leg-row${active === s.idx ? " on" : ""}${active !== null && active !== s.idx ? " dim" : ""}`}
            onMouseEnter={() => setActive(s.idx)}
            onMouseLeave={() => setActive(null)}
            onClick={() => toggleSlice(s.idx)}
          >
            <i className="csp-dot" style={{ background: s.color }} />
            <span className="csp-leg-name" title={s.label}>
              {s.label}
            </span>
            <span className="csp-leg-val">
              ${fmtMoney(s.val)}
              <small>{Math.round(s.pct)}%</small>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CategorySpendingPage() {
  const { t, lang } = useTranslation();
  const isKm = lang === "km" || lang === "kh";
  const tr = (km, en) => (isKm ? km : en);
  const tc = t.categorySpending || {};

  const [mode, setMode] = useState("daily"); // 'daily' | 'all'
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [rows, setRows] = useState([]);
  const [dailyTotal, setDailyTotal] = useState(0);
  const [overallTotal, setOverallTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [spinKey, setSpinKey] = useState(0);
  const reqId = useRef(0);

  const fetchSpending = async (targetDate = date) => {
    const id = ++reqId.current;
    try {
      setLoading(true);
      const raw = await categorySpendingReport({ date: targetDate });
      if (id !== reqId.current) return;

      const payload =
        raw?.data && !Array.isArray(raw.data) ? raw.data : raw || {};
      const list = Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(raw)
          ? raw
          : [];
      const computedDaily = list.reduce(
        (sum, item) => sum + toNum(item.total_spent),
        0,
      );
      const computedOverall = list.reduce(
        (sum, item) => sum + toNum(item.overall_spent ?? item.total_spent),
        0,
      );

      setRows(list);
      setDailyTotal(
        payload.daily_total !== undefined
          ? toNum(payload.daily_total)
          : payload.grand_total !== undefined
            ? toNum(payload.grand_total)
            : computedDaily,
      );
      setOverallTotal(
        payload.overall_total !== undefined
          ? toNum(payload.overall_total)
          : computedOverall,
      );
      setSpinKey((k) => k + 1);
    } catch (err) {
      if (id !== reqId.current) return;
      console.error("Error loading category spending:", err);
      toastr.error(
        tc.toastErrorTitle || "Error",
        err?.message || tc.toastErrorMsg || "Failed to load category spending",
      );
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpending(date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  const activeTotal = mode === "all" ? overallTotal : dailyTotal;

  const displayRows = useMemo(() => {
    return rows.map((r) => ({
      ...r,
      display_spent:
        mode === "all"
          ? r.overall_spent !== undefined
            ? toNum(r.overall_spent)
            : toNum(r.total_spent)
          : toNum(r.total_spent),
      display_qty:
        mode === "all"
          ? r.overall_qty !== undefined
            ? toNum(r.overall_qty)
            : toNum(r.total_qty)
          : toNum(r.total_qty),
    }));
  }, [rows, mode]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...displayRows].sort(
      (a, b) => toNum(b.display_spent) - toNum(a.display_spent),
    );
    if (!q) return sorted;
    return sorted.filter((r) =>
      String(r.category_name || "")
        .toLowerCase()
        .includes(q),
    );
  }, [displayRows, search]);

  const topCategory = useMemo(() => {
    if (!displayRows.length) return "-";
    const sorted = [...displayRows].sort(
      (a, b) => toNum(b.display_spent) - toNum(a.display_spent),
    );
    return toNum(sorted[0].display_spent) > 0 ? sorted[0].category_name : "-";
  }, [displayRows]);

  const pieSegments = useMemo(() => {
    const positive = [...filtered]
      .filter((x) => toNum(x.display_spent) > 0)
      .sort((a, b) => toNum(b.display_spent) - toNum(a.display_spent));
    const topFive = positive.slice(0, 5);
    const segs = topFive.map((item, idx) => ({
      label: item.category_name || "-",
      value: toNum(item.display_spent),
      color: PIE_COLORS[idx % PIE_COLORS.length],
    }));
    const rest = positive
      .slice(5)
      .reduce((s, x) => s + toNum(x.display_spent), 0);
    if (rest > 0) {
      segs.push({
        label: tr("ផ្សេងៗ", "Others"),
        value: rest,
        color: OTHERS_COLOR,
      });
    }
    return segs;
  }, [filtered, isKm]);

  const pieTotal = useMemo(
    () => pieSegments.reduce((s, x) => s + toNum(x.value), 0),
    [pieSegments],
  );

  const exportCsv = () => {
    const headers = [
      tc.colIndex || "#",
      mode === "all" ? "Scope" : "Date",
      tc.colCategory || "Category",
      tc.colQuantity || "Total Quantity",
      tc.colTotalSpent || "Total Spent",
    ];
    const body = filtered.map((r, i) => [
      i + 1,
      mode === "all" ? "All Time" : date,
      r.category_name || "",
      fmtQty(r.display_qty),
      toNum(r.display_spent).toFixed(2),
    ]);
    const csv =
      "\uFEFF" +
      [headers, ...body].map((r) => r.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tc.filePrefix || "category-spending"}-${mode === "all" ? "all" : date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="csp">
        <div className="csp-top">
          <div className="csp-head-l">
            <div className="csp-head-ico">
              <Wallet size={22} strokeWidth={1.9} />
            </div>
            <div>
              <h2 className="csp-title">
                {mode === "all"
                  ? tr(
                      "ចំណាយទិញស្តុកទាំងអស់តាម Category",
                      "All-Time Spending by Category",
                    )
                  : tc.heading || "Daily Spending by Category"}
              </h2>
              <p className="csp-sub">
                {mode === "all"
                  ? tr(
                      "ពិនិត្យចំណាយទិញចូលសរុបទាំងអស់តាមប្រភេទទំនិញ",
                      "View total purchase spending across all time by category",
                    )
                  : tc.subHeading ||
                    "View daily purchase spending broken down by category"}
              </p>
            </div>
          </div>

          <div className="csp-actions">
            <div className="csp-seg" role="group" aria-label="View mode">
              <button
                type="button"
                className={mode === "daily" ? "active" : ""}
                onClick={() => {
                  setMode("daily");
                  setSpinKey((k) => k + 1);
                }}
              >
                {tr("ប្រចាំថ្ងៃ", "Daily")}
              </button>
              <button
                type="button"
                className={mode === "all" ? "active" : ""}
                onClick={() => {
                  setMode("all");
                  setSpinKey((k) => k + 1);
                }}
              >
                {tr("ទាំងអស់", "All Time")}
              </button>
            </div>

            {mode === "daily" && (
              <label className="csp-date">
                <Calendar size={15} />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  aria-label={tc.selectDate || "Select report date"}
                />
              </label>
            )}

            <button
              type="button"
              className="csp-btn"
              onClick={exportCsv}
              disabled={filtered.length === 0}
            >
              <Download size={14} />
              {tc.exportCsv || "Export CSV"}
            </button>
            <button
              type="button"
              className="csp-btn"
              onClick={() => fetchSpending(date)}
              disabled={loading}
            >
              <RefreshCw size={14} className={loading ? "csp-spin" : ""} />
              {tc.refresh || "Refresh"}
            </button>
          </div>
        </div>

        <div className="csp-tiles">
          <div
            className={`csp-tile hero${mode === "daily" ? " selected" : ""}`}
            onClick={() => setMode("daily")}
          >
            <div className="csp-t-ico teal">
              <Wallet size={20} strokeWidth={1.9} />
            </div>
            <div>
              <span>{tr("ចំណាយប្រចាំថ្ងៃ", "Daily Spending")}</span>
              <b>${fmtMoney(dailyTotal)}</b>
            </div>
          </div>

          <div
            className={`csp-tile${mode === "all" ? " selected" : ""}`}
            onClick={() => setMode("all")}
          >
            <div className="csp-t-ico mint">
              <Wallet size={20} strokeWidth={1.9} />
            </div>
            <div>
              <span>{tr("ចំណាយសរុបទាំងអស់", "Overall Total Spending")}</span>
              <b>${fmtMoney(overallTotal)}</b>
            </div>
          </div>

          <div className="csp-tile">
            <div className="csp-t-ico mint">
              <Layers size={20} strokeWidth={1.9} />
            </div>
            <div>
              <span>{tc.tileCategories || "Categories"}</span>
              <b>{rows.length.toLocaleString("en-US")}</b>
            </div>
          </div>

          <div className="csp-tile">
            <div className="csp-t-ico mint">
              <Tag size={20} strokeWidth={1.9} />
            </div>
            <div style={{ minWidth: 0 }}>
              <span>{tc.tileTopCategory || "Highest Spending Category"}</span>
              <b
                title={topCategory}
                style={{
                  fontSize: 16.5,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {topCategory}
              </b>
            </div>
          </div>
        </div>

        {!loading && filtered.length > 0 && (
          <div className="csp-charts">
            <section className="csp-card">
              <div className="csp-chead">
                <span className="csp-ctitle">
                  <span>
                    <BarChart3 size={16} />
                  </span>
                  {tc.chartTitle || "Spending Chart by Category"}
                </span>
                <span className="csp-csub">
                  {mode === "all" ? tr("ទាំងអស់", "ALL TIME") : date}
                </span>
              </div>
              <SpendingBarChart
                items={filtered}
                unitLabel={tc.unitLabel || "units"}
              />
            </section>

            <section className="csp-card">
              <div className="csp-chead">
                <span className="csp-ctitle">
                  <span>
                    <PieChart size={16} />
                  </span>
                  {tr(
                    "សមាមាត្រចំណាយតាម Category",
                    "Spending Share by Category",
                  )}
                </span>
                <span className="csp-csub">
                  {tr("កំពូល ៥ មុខ", "Top 5 share")}
                </span>
              </div>
              <SpendingPieChart
                segments={pieSegments}
                centerTop={`$${Math.round(pieTotal).toLocaleString("en-US")}`}
                centerBottom={tr("សរុបចំណាយ", "Total Spent")}
                spinKey={spinKey}
              />
            </section>
          </div>
        )}

        <section className="csp-panel">
          <div className="csp-tools">
            <div className="csp-search">
              <Search size={15} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tc.searchPlaceholder || "Search category name..."}
                aria-label={tc.searchPlaceholder || "Search category"}
              />
              {search && (
                <button
                  type="button"
                  className="csp-x"
                  onClick={() => setSearch("")}
                  aria-label={tc.clearSearch || "Clear search"}
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <span className="csp-pill">
              {filtered.length} {tc.categoriesCount || "categories"}
            </span>
          </div>

          <div className="csp-tablewrap">
            {loading ? (
              <div className="csp-empty">
                {tc.loading || "Loading spending data..."}
              </div>
            ) : filtered.length === 0 ? (
              <div className="csp-empty">
                <b>{tc.emptyTitle || "No spending records found"}</b>
                <div>
                  {tc.emptyHint || "Try another date or search keyword"}
                </div>
              </div>
            ) : (
              <table className="csp-table">
                <thead>
                  <tr>
                    <th style={{ width: 56 }}>{tc.colIndex || "#"}</th>
                    <th>{tc.colCategory || "Category"}</th>
                    <th style={{ width: 150 }}>
                      {tc.colQuantity || "Quantity"}
                    </th>
                    <th style={{ width: 180 }}>{tc.colShare || "Share"}</th>
                    <th style={{ textAlign: "right", width: 160 }}>
                      {tc.colTotalSpent || "Total Spent"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, idx) => {
                    const spent = toNum(item.display_spent);
                    const pct =
                      activeTotal > 0
                        ? Math.min(100, Math.round((spent / activeTotal) * 100))
                        : 0;
                    return (
                      <tr key={item.category_id ?? idx}>
                        <td>{idx + 1}</td>
                        <td>
                          <div className="csp-cat">
                            <CategoryThumb
                              name={item.category_name}
                              src={item.category_image}
                            />
                            <b>{item.category_name || "-"}</b>
                          </div>
                        </td>
                        <td className="csp-qty">
                          {fmtQty(item.display_qty)} {tc.unitLabel || "units"}
                        </td>
                        <td>
                          <div className="csp-prog">
                            <span
                              style={{
                                fontSize: 12,
                                fontWeight: 700,
                                color: "var(--muted)",
                              }}
                            >
                              {pct}%
                            </span>
                            <div className="csp-bar">
                              <i style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </td>
                        <td style={{ textAlign: "right" }} className="csp-amt">
                          ${fmtMoney(spent)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </Layout>
  );
}
