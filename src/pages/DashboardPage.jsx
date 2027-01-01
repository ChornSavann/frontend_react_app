// src/pages/DashboardPage.jsx
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  DollarSign,
  ShoppingCart,
  Users,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Crown,
  UserPlus,
  Package,
  History,
  RefreshCw,
  LayoutDashboard,
  AlertTriangle,
  Store,
  Banknote,
  QrCode,
  CreditCard,
  Landmark,
  Boxes,
  Layers,
} from "lucide-react";
import Layout from "../components/Layout";
import {
  getDashboardAnalytics,
  getTodayPaymentSummary,
} from "../services/dashboardService";
import { listproduct } from "../services/productService";
import { getLowStockReports } from "../services/reportService";
import ToastrContainer, { toastr } from "../components/Toastr";
import { useTranslation } from "../utils/translations";

const money = (n) =>
  `$${Number(n || 0).toLocaleString("en-US", {
    minimumFractionDigits: Number(n) % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;

const shortMoney = (n) => {
  const num = Number(n || 0);
  if (num >= 1000) return `$${(num / 1000).toFixed(1)}k`;
  return `$${num.toFixed(0)}`;
};

const smooth = (pts) =>
  pts
    .map((p, i) => {
      if (i === 0) return `M${p[0]},${p[1]}`;
      const q = pts[i - 1];
      const cx = (q[0] + p[0]) / 2;
      return `C${cx},${q[1]} ${cx},${p[1]} ${p[0]},${p[1]}`;
    })
    .join(" ");

function useCountUp(target, decimals = 0, duration = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const cleanTarget = Number(target || 0);
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setV(cleanTarget);
      return undefined;
    }
    let raf;
    let start;
    const tick = (t) => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / duration, 1);
      setV(cleanTarget * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function Sparkline({ data = [], color }) {
  const safeData = data.length >= 2 ? data : [0, 0, 0, 0, 0, 0, 0, 0];
  const W = 72;
  const H = 26;
  const min = Math.min(...safeData);
  const max = Math.max(...safeData);
  const pts = safeData.map((v, i) => [
    (i * (W - 4)) / (safeData.length - 1) + 2,
    H - 3 - ((v - min) / (max - min || 1)) * (H - 6),
  ]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="db-spark" aria-hidden="true">
      <path
        d={smooth(pts)}
        fill="none"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        pathLength="1"
        className="db-draw"
      />
    </svg>
  );
}

function Kpi({ k, index, td }) {
  const Icon = k.icon;
  const up = k.change >= 0;
  const Arrow = up ? ArrowUpRight : ArrowDownRight;
  const shown = useCountUp(k.target, k.decimals);
  const hero = k.tone === "dark";

  return (
    <div
      className={`db-card c3 db-kpi${hero ? " hero" : ""}`}
      style={{ "--d": `${index * 45}ms` }}
    >
      <div className="db-kpi-top">
        <div className="db-kpi-head">
          <div className={`db-chip tone-${k.tone}`}>
            <Icon size={16} strokeWidth={2.1} />
          </div>
          <span className="db-kpi-label">{k.label}</span>
        </div>
        <div
          className={`db-delta-pill ${up ? "up" : "down"}`}
          title={td.vsLastMonth}
        >
          <Arrow size={12} strokeWidth={2.5} />
          <span>{Math.abs(k.change)}%</span>
        </div>
      </div>

      <div className="db-kpi-bot">
        <div className="db-kpi-valwrap">
          <b className="db-kpi-val">
            {k.prefix}
            {shown}
          </b>
          <em className="db-kpi-sub">{td.vsLastMonth}</em>
        </div>
        <Sparkline
          data={k.spark}
          color={hero ? "#c8f169" : up ? "#1f8a7d" : "#e15b4f"}
        />
      </div>
    </div>
  );
}

function TrendChart({ range, trendLabels = [], trendValues = [] }) {
  const labels = range === 6 ? trendLabels.slice(-6) : trendLabels;
  const values = range === 6 ? trendValues.slice(-6) : trendValues;
  const safeValues = values.length > 1 ? values : [0, 0, 0, 0, 0, 0];
  const safeLabels =
    labels.length > 1 ? labels : ["-", "-", "-", "-", "-", "-"];

  const W = 560;
  const H = 200;
  const L = 48;
  const R = 14;
  const T = 16;
  const B = 26;
  const rawMax = Math.max(...safeValues, 10);
  const max = Math.ceil(rawMax * 1.15);
  const ticks = [0, Math.round(max / 3), Math.round((max * 2) / 3), max];

  const [hover, setHover] = useState(null);
  const x = (i) => L + (i * (W - L - R)) / (safeValues.length - 1);
  const y = (v) => T + (H - T - B) * (1 - v / (max || 1));
  const pts = safeValues.map((v, i) => [x(i), y(v)]);
  const line = smooth(pts);
  const area = `${line} L${x(safeValues.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setHover(
      Math.max(
        0,
        Math.min(
          safeValues.length - 1,
          Math.round(((px - L) / (W - L - R)) * (safeValues.length - 1)),
        ),
      ),
    );
  };
  const idx = hover ?? safeValues.length - 1;
  const tx = Math.max(L, Math.min(W - R - 86, x(idx) - 43));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="db-svg"
      role="img"
      aria-label="Sales trend"
      onMouseMove={onMove}
      onMouseLeave={() => setHover(null)}
    >
      <defs>
        <linearGradient id="db-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--teal)" stopOpacity=".28" />
          <stop offset="1" stopColor="var(--teal)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((t, idxT) => (
        <g key={idxT}>
          <line
            x1={L}
            x2={W - R}
            y1={y(t)}
            y2={y(t)}
            className="db-gridline"
            strokeDasharray="3 5"
          />
          <text x={L - 8} y={y(t) + 4} textAnchor="end" className="db-axis">
            {t === 0 ? "0" : shortMoney(t)}
          </text>
        </g>
      ))}
      <path d={area} fill="url(#db-area)" className="db-fade" />
      <path
        d={line}
        fill="none"
        stroke="var(--teal)"
        strokeWidth="2.8"
        strokeLinecap="round"
        pathLength="1"
        className="db-draw slow"
      />
      {safeLabels.map((l, i) => (
        <text
          key={`${l}-${i}`}
          x={x(i)}
          y={H - 7}
          textAnchor="middle"
          className="db-axis"
        >
          {l}
        </text>
      ))}
      <g className="db-tip">
        <line
          x1={x(idx)}
          x2={x(idx)}
          y1={T}
          y2={y(0)}
          stroke="var(--teal)"
          strokeOpacity=".35"
          strokeDasharray="3 4"
        />
        <circle
          cx={x(idx)}
          cy={y(safeValues[idx])}
          r="9"
          fill="var(--teal)"
          opacity=".16"
        />
        <circle
          cx={x(idx)}
          cy={y(safeValues[idx])}
          r="4.5"
          fill="var(--surface)"
          stroke="var(--teal)"
          strokeWidth="2.5"
        />
        <g
          transform={`translate(${tx} ${Math.max(2, y(safeValues[idx]) - 46)})`}
        >
          <rect width="86" height="34" rx="9" fill="#0f3733" />
          <text x="43" y="14" textAnchor="middle" className="db-tip-l">
            {safeLabels[idx]}
          </text>
          <text x="43" y="28" textAnchor="middle" className="db-tip-v">
            {money(safeValues[idx])}
          </text>
        </g>
      </g>
    </svg>
  );
}

function Donut({ categories = [] }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const cx = 85;
  const cy = 85;
  const outerR = 74;
  const innerR = 25;
  const midR = (outerR + innerR) / 2;

  const totalPct = categories.reduce(
    (sum, c) => sum + Math.max(Number(c.pct || 0), 0),
    0,
  );
  const normBase = totalPct > 0 ? totalPct : 100;

  const polarToCartesian = (angleDeg, radius) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  const createSlicePath = (startDeg, endDeg) => {
    const sweep = Math.min(endDeg - startDeg, 359.999);
    const largeArc = sweep > 180 ? 1 : 0;
    const p1 = polarToCartesian(startDeg, outerR);
    const p2 = polarToCartesian(startDeg + sweep, outerR);
    const p3 = polarToCartesian(startDeg + sweep, innerR);
    const p4 = polarToCartesian(startDeg, innerR);

    return [
      `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
      `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
      `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
      "Z",
    ].join(" ");
  };

  let curAngle = 0;
  const slices = categories.map((c, idx) => {
    const rawPct = Number(c.pct || 0);
    const spanDeg = (Math.max(rawPct, 0) / normBase) * 360;
    const startDeg = curAngle;
    const endDeg = startDeg + spanDeg;
    const midDeg = startDeg + spanDeg / 2;
    const labelPos = polarToCartesian(midDeg, midR);
    curAngle = endDeg;

    return {
      ...c,
      idx,
      rawPct,
      spanDeg,
      path: createSlicePath(startDeg, endDeg),
      labelPos,
    };
  });

  const activeSlice = hoverIdx !== null ? slices[hoverIdx] : null;

  return (
    <div className="db-pie-wrap">
      <svg
        viewBox="0 0 170 170"
        className="db-pie-svg"
        role="img"
        aria-label="Sales by category"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <circle cx={cx} cy={cy} r={outerR} className="db-pie-empty" />

        <g className="db-donut-static">
          {slices.map((s) => {
            if (s.spanDeg <= 0.2) return null;
            const isHovered = hoverIdx === s.idx;
            const showPctLabel = s.spanDeg >= 22;
            const pctText = `${Math.round(s.rawPct)}%`;

            return (
              <g
                key={s.name}
                className="db-pie-slice-g"
                onMouseEnter={() => setHoverIdx(s.idx)}
                style={{
                  opacity: hoverIdx !== null && !isHovered ? 0.68 : 1,
                }}
              >
                <path
                  d={s.path}
                  fill={s.color}
                  className="db-pie-slice"
                  style={{
                    opacity: isHovered ? 0.94 : 1,
                  }}
                />
                {showPctLabel && (
                  <text
                    x={s.labelPos.x.toFixed(2)}
                    y={(s.labelPos.y + 4).toFixed(2)}
                    textAnchor="middle"
                    className="db-pie-pct"
                    style={{
                      fontSize: s.spanDeg >= 45 ? "13px" : "10.5px",
                    }}
                  >
                    {pctText}
                  </text>
                )}
              </g>
            );
          })}
        </g>

        <circle cx={cx} cy={cy} r={innerR} className="db-pie-hole" />
      </svg>

      {activeSlice && (
        <div className="db-pie-tooltip">
          <span
            className="db-pie-dot"
            style={{ background: activeSlice.color }}
          />
          <strong>{activeSlice.name}</strong>
          <span>{Number(activeSlice.rawPct).toFixed(1)}%</span>
          <em>{money(activeSlice.amount)}</em>
        </div>
      )}
    </div>
  );
}

function ComboChart({ months = [], sales = [], orders = [] }) {
  const safeMonths =
    months.length > 0
      ? months
      : ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const safeSales = sales.length > 0 ? sales : [0, 0, 0, 0, 0, 0, 0];
  const safeOrders = orders.length > 0 ? orders : [0, 0, 0, 0, 0, 0, 0];

  const W = 460;
  const H = 186;
  const L = 46;
  const R = 36;
  const T = 24;
  const B = 24;
  const plotH = H - T - B;
  const baseY = T + plotH;

  const n = Math.max(safeMonths.length, 1);
  const slot = (W - L - R) / n;
  const cx = (i) => L + slot * i + slot / 2;

  const maxSale = Math.ceil(Math.max(...safeSales, 10) * 1.06);
  const maxOrd = Math.ceil(Math.max(...safeOrders, 5) * 1.08);

  const yO = (v) => T + plotH * (1 - v / (maxOrd || 1));

  const linePts = safeOrders.map((v, i) => [cx(i), yO(Number(v || 0))]);
  const line = smooth(linePts);
  const area = `${line} L${cx(n - 1)},${baseY} L${cx(0)},${baseY} Z`;

  const steps = [0, 1, 2, 3];
  const barW = Math.min(28, Math.max(14, slot * 0.48));

  const [hover, setHover] = useState(null);

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const idx = Math.max(0, Math.min(n - 1, Math.floor((px - L) / slot)));
    setHover(idx);
  };

  const activeIdx = hover ?? n - 1;
  const activeX = cx(activeIdx);
  const activeSale = Number(safeSales[activeIdx] || 0);
  const activeOrder = Number(safeOrders[activeIdx] || 0);
  const activeOrdY = yO(activeOrder);

  const tipW = 116;
  const tipH = 22;
  const tipX = Math.max(L, Math.min(W - R - tipW, activeX - tipW / 2));
  const tipY = 1;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="db-svg db-combo-svg"
      role="img"
      aria-label="Monthly sales versus orders"
      onMouseMove={onMove}
      onMouseLeave={() => setHover(null)}
    >
      <defs>
        <linearGradient id="db-area-soft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--teal)" stopOpacity="0.22" />
          <stop offset="1" stopColor="var(--teal)" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {steps.map((s) => {
        const ratio = s / 3;
        const gy = T + plotH * (1 - ratio);
        const sVal = Math.round(maxSale * ratio);
        const oVal = Math.round(maxOrd * ratio);
        return (
          <g key={s}>
            <line
              x1={L}
              x2={W - R}
              y1={gy}
              y2={gy}
              className="db-gridline"
              strokeWidth="1"
            />
            <text x={L - 8} y={gy + 3.5} textAnchor="end" className="db-axis">
              {sVal === 0 ? "0" : shortMoney(sVal)}
            </text>
            <text
              x={W - R + 8}
              y={gy + 3.5}
              textAnchor="start"
              className="db-axis"
            >
              {oVal}
            </text>
          </g>
        );
      })}

      {hover !== null && (
        <rect
          x={L + slot * hover + 3}
          y={T}
          width={Math.max(slot - 6, 8)}
          height={plotH}
          rx="8"
          fill="var(--teal)"
          opacity="0.08"
        />
      )}

      <path d={area} fill="url(#db-area-soft)" className="db-fade" />

      {safeSales.map((v, i) => {
        const val = Number(v || 0);
        const totalH =
          val > 0 ? Math.max((val / (maxSale || 1)) * plotH, 8) : 0;
        const gap = totalH > 10 ? 1.5 : 0;
        const bottomH = Math.max((totalH - gap) * 0.62, totalH > 0 ? 4 : 0);
        const topH = Math.max(totalH - gap - bottomH, 0);
        const bx = cx(i) - barW / 2;
        const bottomY = baseY - bottomH;
        const topY = bottomY - gap - topH;
        const isActive = hover === i;

        return (
          <g
            key={`${safeMonths[i]}-bar`}
            style={{
              opacity: hover !== null && !isActive ? 0.6 : 1,
              transition: "opacity .16s ease",
            }}
          >
            {totalH > 0 && (
              <rect
                x={bx}
                y={bottomY}
                width={barW}
                height={bottomH}
                rx="3.5"
                className="db-combo-bar-dark db-combo-rect"
                style={{ animationDelay: `${100 + i * 45}ms` }}
              />
            )}
            {topH > 0 && (
              <rect
                x={bx}
                y={topY}
                width={barW}
                height={topH}
                rx="3.5"
                className="db-combo-bar-light db-combo-rect"
                style={{ animationDelay: `${140 + i * 45}ms` }}
              />
            )}
          </g>
        );
      })}

      <path
        d={line}
        fill="none"
        className="db-combo-line db-draw slow"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="1"
      />

      {safeOrders.map((v, i) => {
        const py = yO(Number(v || 0));
        const isActive = hover === i;
        return (
          <g
            key={`${safeMonths[i]}-pt`}
            className="db-fade"
            style={{ animationDelay: `${420 + i * 35}ms` }}
          >
            {isActive && (
              <circle
                cx={cx(i)}
                cy={py}
                r="7.5"
                fill="var(--teal)"
                opacity="0.22"
              />
            )}
            <rect
              x={cx(i) - (isActive ? 4.4 : 3.6)}
              y={py - (isActive ? 4.4 : 3.6)}
              width={isActive ? "8.8" : "7.2"}
              height={isActive ? "8.8" : "7.2"}
              rx="1.5"
              className="db-combo-pt"
              strokeWidth="1.4"
            />
          </g>
        );
      })}

      {safeMonths.map((m, i) => (
        <text
          key={`${m}-${i}`}
          x={cx(i)}
          y={H - 6}
          textAnchor="middle"
          className="db-axis"
          style={{
            fontWeight: hover === i ? 800 : 500,
            fill: hover === i ? "var(--ink)" : "var(--axis-fill)",
          }}
        >
          {m}
        </text>
      ))}

      {hover !== null && (
        <g className="db-tip">
          <line
            x1={activeX}
            x2={activeX}
            y1={tipY + tipH}
            y2={baseY}
            stroke="var(--teal)"
            strokeOpacity="0.45"
            strokeDasharray="3 3"
          />
          <circle
            cx={activeX}
            cy={activeOrdY}
            r="6.5"
            fill="none"
            stroke="var(--teal)"
            strokeWidth="1.6"
          />
          <g transform={`translate(${tipX} ${tipY})`}>
            <rect width={tipW} height={tipH} rx="7" fill="#0f3733" />
            <text
              x={tipW / 2}
              y="14.5"
              textAnchor="middle"
              className="db-tip-v"
              style={{ fontSize: "10px" }}
            >
              {safeMonths[activeIdx]} · {money(activeSale)} · {activeOrder}ord
            </text>
          </g>
        </g>
      )}
    </svg>
  );
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.db {
  --bg-page: transparent;
  --surface: #ffffff;
  --surface-2: #f4f9f7;
  --surface-3: #e7f1ed;
  --ink: #0f3733;
  --text: #26514b;
  --muted: #5b7873;
  --teal: #1f8a7d;
  --teal-d: #176f65;
  --mint: #e4f3ee;
  --line: #e1ece8;
  --line-soft: #eef4f2;
  --track-bg: #edf4f1;
  --axis-fill: #7a9692;
  --grid-stroke: #e5efec;
  --combo-bar-dark: #157065;
  --combo-bar-light: #48b5a5;
  --combo-line: #0f4c45;
  --combo-pt-fill: #0f4c45;
  --combo-pt-stroke: #ffffff;
  --ease: cubic-bezier(.22, 1, .36, 1);
  --ease-spring: cubic-bezier(.34, 1.4, .64, 1);
  --t-fast: .2s;
  --t-med: .38s;
  min-height: calc(100vh - 72px);
 padding: 20px 18px 40px;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  color: var(--ink);
  background: var(--bg-page);
  text-align: left;
  font-size: 14px;
  line-height: 1.6;
  color-scheme: light;
}

html.dark .db,
body.dark .db,
[data-theme="dark"] .db,
.dark .db {
  --bg-page: #0b1514;
  --surface: #11211f;
  --surface-2: #162926;
  --surface-3: #1c3330;
  --ink: #ecfdf5;
  --text: #cce7e1;
  --muted: #8ca8a3;
  --teal: #2dd4bf;
  --teal-d: #34d399;
  --mint: rgba(45, 212, 191, 0.16);
  --line: #1f3834;
  --line-soft: #1b312e;
  --track-bg: #1a302d;
  --axis-fill: #84a39e;
  --grid-stroke: #1e3632;
  --combo-bar-dark: #14b8a6;
  --combo-bar-light: #5eead4;
  --combo-line: #99f6e4;
  --combo-pt-fill: #99f6e4;
  --combo-pt-stroke: #0b1514;
  color-scheme: dark;
}

.db *, .db *::before, .db *::after { box-sizing: border-box; }
.db-combo-svg { cursor: crosshair; }

/* ---------- header ---------- */
.db-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 24px; animation: db-in .6s var(--ease) both; }
.db-titlewrap { display: flex; align-items: center; gap: 14px; }
.db-titleico { width: 52px; height: 52px; border-radius: 17px; flex-shrink: 0; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65); box-shadow: 0 14px 24px -12px rgba(23,111,101,.65), inset 0 1px 0 rgba(255,255,255,.35); }
.db .db-title { margin: 0; font-size: 23px; line-height: 1.5; font-weight: 700; letter-spacing: 0; color: var(--ink); }
.db .db-sub { margin: 2px 0 0; color: var(--muted); font-size: 13.5px; }
.db-top-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

.db-year-select {
  height: 44px;
  padding: 0 14px;
  border-radius: 13px;
  border: 1.5px solid var(--line);
  background: var(--surface);
  color: var(--text);
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  outline: none;
  transition: border-color .2s ease, background-color .2s ease, color .2s ease;
}
.db-year-select:hover { border-color: var(--teal); color: var(--teal-d); }
.db-year-select:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

.db-btn-sec, .db-cta { all: unset; box-sizing: border-box; cursor: pointer; position: relative; overflow: hidden; height: 44px; padding: 0 18px; display: inline-flex; align-items: center; gap: 8px;
  border-radius: 13px; font-family: inherit; font-size: 14px; font-weight: 700; transition: transform var(--t-fast) var(--ease), box-shadow var(--t-med) var(--ease), background-color .25s ease, color .25s ease; }
.db-btn-sec { color: var(--text); background: var(--surface); box-shadow: inset 0 0 0 1.5px var(--line); }
.db-btn-sec:hover:not(:disabled) { background: var(--mint); box-shadow: inset 0 0 0 1.5px var(--teal); color: var(--teal-d); transform: translateY(-1px); }
.db-btn-sec:disabled { opacity: .7; cursor: not-allowed; }
.db-cta { color: #fff; background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 10px 20px -8px rgba(23,111,101,.55); }
.db-cta::after { content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; transform: skewX(-20deg);
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.28), transparent); transition: left .7s ease; }
.db-cta:hover::after { left: 130%; }
.db-cta:hover { transform: translateY(-1px); box-shadow: 0 14px 26px -10px rgba(23,111,101,.6); }
.db-btn-sec:active, .db-cta:active { transform: scale(.97); transition-duration: .08s; }
.db-cta:focus-visible, .db-btn-sec:focus-visible, .db-link:focus-visible, .db-seg-btn:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.db-spin { animation: db-rot .8s linear infinite; }

.db-err { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; padding: 13px 16px; border-radius: 14px;
  background: #fff4f2; color: #b42318; border: 1px solid #fcd5cf; font-size: 14px; animation: db-in .45s var(--ease) both; }
html.dark .db-err, body.dark .db-err, [data-theme="dark"] .db-err, .dark .db-err {
  background: rgba(225, 29, 72, 0.14); color: #fda4af; border-color: rgba(225, 29, 72, 0.3);
}
.db-err button { all: unset; cursor: pointer; font-weight: 700; padding: 5px 12px; border-radius: 9px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }

/* ---------- grid + cards ---------- */
.db-grid { display: grid; grid-template-columns: repeat(12, minmax(0,1fr)); gap: 15px; }
.c3 { grid-column: span 3; } .c4 { grid-column: span 4; } .c5 { grid-column: span 5; } .c6 { grid-column: span 6; } .c12 { grid-column: span 12; }

.db-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 20px;
  padding: 18px 20px;
  min-width: 0;
  position: relative;
  box-shadow: 0 16px 34px -26px rgba(14,90,81,.45);
  transition: transform var(--t-med) var(--ease), border-color var(--t-med) var(--ease), background-color .3s ease;
  animation: db-in .65s var(--ease) var(--d, 0ms) backwards;
  will-change: transform;
}
.db-card::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  box-shadow: 0 26px 44px -26px rgba(14, 90, 81, .6);
  opacity: 0; transition: opacity var(--t-med) var(--ease);
}
.db-card:hover { transform: translate3d(0, -4px, 0); border-color: rgba(31,138,125,.32); }
.db-card:hover::after { opacity: 1; }
.db-kpi.hero:hover { box-shadow: 0 12px 24px -14px rgba(11,70,63,.7); }

.db-cat-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.db-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; gap: 8px; }
.db .db-head h3 { margin: 0; font-size: 15.5px; font-weight: 700; color: var(--ink); display: inline-flex; align-items: center; gap: 7px; }
.db .db-head h3 small { font-size: 12px; font-weight: 500; color: var(--muted); }
.db-link { all: unset; cursor: pointer; font-size: 13px; font-weight: 700; color: var(--teal-d); padding: 2px 8px; border-radius: 8px; transition: background-color .25s ease, transform var(--t-fast) var(--ease); }
.db-link:hover { background: var(--mint); transform: translateX(2px); }

.db-segs { display: flex; gap: 2px; padding: 3px; background: var(--surface-3); border-radius: 11px; }
.db-seg-btn { all: unset; box-sizing: border-box; cursor: pointer; padding: 4px 13px; border-radius: 8px; font-size: 12.5px; font-weight: 700; color: var(--muted); transition: background-color .3s var(--ease), color .25s ease, box-shadow .3s var(--ease); }
.db-seg-btn:hover { color: var(--ink); }
.db-seg-btn.on { background: var(--surface); color: var(--teal-d); box-shadow: 0 3px 8px -4px rgba(14,90,81,.5), 0 0 0 1px var(--line); }

/* KPI */
.db-kpi {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  padding: 13px 16px !important;
  border-radius: 15px !important;
  overflow: hidden;
}
.db-kpi-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.db-kpi-head { display: flex; align-items: center; gap: 9px; min-width: 0; }
.db-chip { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; flex-shrink: 0; transition: transform .5s var(--ease-spring); }
.db-kpi:hover .db-chip { transform: rotate(-8deg) scale(1.12); }
.tone-teal { background: #dff1ea; color: #176f65; }
.tone-blue { background: #e0f0f7; color: #0f6d8f; }
.tone-violet { background: #ece9fb; color: #5b4bc4; }
.tone-amber { background: #fdf1d6; color: #9a6a0a; }
.tone-red { background: #fdeceb; color: #b9382d; }
.tone-green { background: #e6f7ed; color: #15803d; }
.tone-dark { background: rgba(255, 255, 255, 0.16); color: #fff; }

html.dark .tone-teal, body.dark .tone-teal, [data-theme="dark"] .tone-teal, .dark .tone-teal { background: rgba(45, 212, 191, 0.16); color: #5eead4; }
html.dark .tone-blue, body.dark .tone-blue, [data-theme="dark"] .tone-blue, .dark .tone-blue { background: rgba(56, 189, 248, 0.16); color: #7dd3fc; }
html.dark .tone-violet, body.dark .tone-violet, [data-theme="dark"] .tone-violet, .dark .tone-violet { background: rgba(167, 139, 250, 0.16); color: #c4b5fd; }
html.dark .tone-amber, body.dark .tone-amber, [data-theme="dark"] .tone-amber, .dark .tone-amber { background: rgba(251, 191, 36, 0.16); color: #fcd34d; }
html.dark .tone-red, body.dark .tone-red, [data-theme="dark"] .tone-red, .dark .tone-red { background: rgba(248, 113, 113, 0.16); color: #fca5a5; }
html.dark .tone-green, body.dark .tone-green, [data-theme="dark"] .tone-green, .dark .tone-green { background: rgba(74, 222, 128, 0.16); color: #86efac; }

.db-kpi-label { font-size: 12.5px; color: var(--muted); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.db-delta-pill { display: inline-flex; align-items: center; gap: 2px; padding: 2px 7px; border-radius: 99px; font-size: 11px; font-weight: 800; flex-shrink: 0; font-variant-numeric: tabular-nums; transition: transform var(--t-fast) var(--ease); }
.db-kpi:hover .db-delta-pill { transform: translateY(-1px) scale(1.06); }
.db-delta-pill.up { background: #e8f5d6; color: #3f6212; }
.db-delta-pill.down { background: #fdeceb; color: #b9382d; }
html.dark .db-delta-pill.up, body.dark .db-delta-pill.up, [data-theme="dark"] .db-delta-pill.up, .dark .db-delta-pill.up { background: rgba(163, 230, 53, 0.18); color: #bef264; }
html.dark .db-delta-pill.down, body.dark .db-delta-pill.down, [data-theme="dark"] .db-delta-pill.down, .dark .db-delta-pill.down { background: rgba(248, 113, 113, 0.18); color: #fca5a5; }

.db-kpi-bot { display: flex; align-items: flex-end; justify-content: space-between; gap: 8px; }
.db-kpi-valwrap { display: flex; flex-direction: column; min-width: 0; }
.db-kpi-val { font-size: 22px; font-weight: 800; font-variant-numeric: tabular-nums; line-height: 1.15; letter-spacing: -0.4px; }
.db-kpi-sub { font-style: normal; font-size: 11px; color: var(--muted); font-weight: 500; margin-top: 2px; }
.db-spark { width: 72px; height: 26px; flex-shrink: 0; transition: transform var(--t-med) var(--ease); transform-origin: right bottom; }
.db-kpi:hover .db-spark { transform: scale(1.08); }

.db-kpi.hero {
  color: #fff;
  border-color: transparent;
  background: radial-gradient(220px 110px at 100% 0%, rgba(200, 241, 105, 0.2), transparent 65%),
              linear-gradient(145deg, #167a6c 0%, #0d4f47 65%, #093a34 100%);
  box-shadow: 0 12px 24px -14px rgba(11, 70, 63, 0.7);
}
.db-kpi.hero .db-kpi-label, .db-kpi.hero .db-kpi-sub { color: rgba(255, 255, 255, 0.78); }
.db-kpi.hero .db-delta-pill.up { background: rgba(200, 241, 105, 0.22); color: #d9f99d; }
.db-kpi.hero .db-delta-pill.down { background: rgba(255, 201, 193, 0.2); color: #fecaca; }

/* charts */
.db-svg { display: block; width: 100%; height: auto; overflow: visible; }
.db-axis { font-size: 10.5px; fill: var(--axis-fill); font-family: inherit; }
.db-gridline { stroke: var(--grid-stroke); }
.db-tip { transition: opacity .2s ease; }
.db-tip-l { font-size: 10px; fill: #a9cdc6; font-family: inherit; }
.db-tip-v { font-size: 12px; font-weight: 700; fill: #fff; font-family: inherit; }

/* Category Segmented Donut — Static with smooth entrance & hover */
@keyframes db-donut-enter {
  from { opacity: 0; transform: scale(0.92) rotate(-18deg); }
  to   { opacity: 1; transform: scale(1) rotate(0deg); }
}
.db-donut-static {
  transform-origin: 85px 85px;
  animation: db-donut-enter 0.75s var(--ease) backwards;
}

.db-pie-wrap { position: relative; width: 152px; height: 152px; flex-shrink: 0; }
.db-pie-svg { display: block; width: 100%; height: 100%; overflow: visible; }
.db-pie-empty { fill: var(--track-bg); }
.db-pie-hole { fill: var(--surface); stroke: var(--line); stroke-width: 1; transition: fill .2s ease; }
.db-pie-slice-g {
  cursor: pointer;
  transform-origin: 85px 85px;
  transition: transform .3s var(--ease-spring), opacity .25s ease;
}
.db-pie-slice-g:hover { transform: scale(1.04); }
.db-pie-slice {
  stroke: var(--surface);
  stroke-width: 2.2;
  stroke-linejoin: round;
  cursor: pointer;
  transition: opacity .16s ease, stroke .2s ease;
}
.db-pie-pct {
  fill: #ffffff;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
}
.db-pie-tooltip {
  position: absolute;
  left: 50%;
  bottom: -26px;
  transform: translateX(-50%);
  background: #0f3733;
  color: #fff;
  padding: 3px 9px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  box-shadow: 0 8px 16px -6px rgba(0, 0, 0, 0.45);
  z-index: 5;
  pointer-events: none;
  animation: db-pop .28s var(--ease-spring);
}
.db-pie-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.db-pie-tooltip em { font-style: normal; color: #a7f3d0; }

.db-combo-bar-dark { fill: var(--combo-bar-dark); }
.db-combo-bar-light { fill: var(--combo-bar-light); }
.db-combo-line { stroke: var(--combo-line); }
.db-combo-pt { fill: var(--combo-pt-fill); stroke: var(--combo-pt-stroke); transition: all .25s var(--ease); }
.db-combo-rect {
  transform-box: fill-box;
  transform-origin: bottom;
  animation: db-grow .8s var(--ease) backwards;
  transition: filter .25s ease;
  will-change: transform;
}
.db-combo-svg g:hover .db-combo-rect { filter: brightness(1.1); }

.db-split { display: flex; align-items: center; gap: 16px; }
.db-legend { list-style: none; margin: 0; padding: 0; flex: 1; display: grid; gap: 8px; font-size: 13px; }
.db-legend li { display: flex; align-items: center; gap: 8px; transition: transform .25s var(--ease); animation: db-row-in .55s var(--ease) backwards; }
.db-legend li:hover { transform: translateX(2px); }
.db-legend i { width: 9px; height: 9px; border-radius: 3px; flex-shrink: 0; }
.db-legend b { margin-left: auto; font-variant-numeric: tabular-nums; }

.db-bars { display: grid; gap: 13px; }
.db-bar-top { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; margin-bottom: 5px; }
.db-bar-top span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.db-bar-top b { font-variant-numeric: tabular-nums; }
.db-track { height: 8px; border-radius: 99px; background: var(--track-bg); overflow: hidden; }
.db-track i { display: block; height: 100%; width: 100%; border-radius: 99px; background: linear-gradient(90deg, #1f8a7d, #3bb5a4); transform-origin: left; animation: db-fill 1.1s var(--ease) backwards; position: relative; overflow: hidden; }
.db-track i::after {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.38), transparent);
  transform: translateX(-100%); animation: db-shine 2.8s ease-in-out 1.6s infinite;
}

.db-combo-summary {
  margin-top: 6px;
  padding: 8px 12px;
  border-radius: 12px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 10px;
}
.db-combo-col { display: flex; align-items: center; justify-content: center; gap: 7px; min-width: 0; }
.db-combo-lbl { font-size: 12px; font-weight: 700; color: var(--teal-d); white-space: nowrap; }
.db-combo-num { font-size: 15px; font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; white-space: nowrap; }
.db-combo-sep { width: 1px; height: 18px; background: var(--line); }

.db-sum-rows { display: grid; gap: 8px; }
.db-sum-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 6px;
  border-bottom: 1px dashed var(--line);
  font-size: 13px;
  border-radius: 10px;
  transition: background-color .25s ease, transform .3s var(--ease);
  animation: db-row-in .55s var(--ease) backwards;
}
.db-sum-item:last-child { border-bottom: 0; }
.db-sum-item:hover { background: var(--surface-2); transform: translateX(3px); }
.db-sum-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
.db-sum-ico { width: 28px; height: 28px; border-radius: 9px; display: grid; place-items: center; flex-shrink: 0; transition: transform .4s var(--ease-spring); }
.db-sum-item:hover .db-sum-ico { transform: scale(1.15) rotate(-6deg); }
.db-sum-name { font-weight: 600; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.db-sum-right { display: flex; align-items: center; gap: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.db-sum-amt { font-weight: 800; color: var(--ink); }
.db-sum-pct { font-size: 12px; font-weight: 700; color: var(--muted); min-width: 36px; text-align: right; }
.db-sum-foot {
  margin-top: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 800;
}
.db-sum-foot b { font-size: 16px; color: var(--teal-d); font-variant-numeric: tabular-nums; }

.db-low-list { display: grid; gap: 10px; }
.db-low-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 12px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  transition: transform .3s var(--ease), border-color .25s ease, background-color .25s ease;
  animation: db-row-in .55s var(--ease) backwards;
}
.db-low-row:hover { transform: translateX(3px); border-color: var(--teal); }
.db-low-name { font-size: 13px; font-weight: 700; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.db-low-sub { font-size: 11.5px; color: var(--muted); }
.db-low-badge { padding: 2px 9px; border-radius: 99px; font-size: 11px; font-weight: 800; white-space: nowrap; font-variant-numeric: tabular-nums; }
.db-low-badge.out { background: #fdeceb; color: #b9382d; }
.db-low-badge.low { background: #fdf1d6; color: #9a6a0a; }
html.dark .db-low-badge.out, body.dark .db-low-badge.out, [data-theme="dark"] .db-low-badge.out, .dark .db-low-badge.out { background: rgba(248, 113, 113, 0.18); color: #fca5a5; }
html.dark .db-low-badge.low, body.dark .db-low-badge.low, [data-theme="dark"] .db-low-badge.low, .dark .db-low-badge.low { background: rgba(251, 191, 36, 0.18); color: #fcd34d; }

.db-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.db-table th { text-align: left; font-size: 12px; font-weight: 700; color: var(--muted); padding: 0 8px 9px; border-bottom: 1px solid var(--line); }
.db-table td { padding: 10px 8px; border-bottom: 1px solid var(--line-soft); }
.db-table tr:last-child td { border-bottom: 0; padding-bottom: 2px; }
.db-table tbody tr { animation: db-row-in .55s var(--ease) backwards; transition: background-color .25s ease; }
.db-table tbody tr:hover { background: var(--surface-2); }
.db-table .r { text-align: right; font-weight: 800; color: var(--teal-d); font-variant-numeric: tabular-nums; }
.db-who { display: flex; align-items: center; gap: 10px; font-weight: 600; min-width: 0; }
.db-av { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font-size: 12px; font-weight: 800; flex-shrink: 0; transition: transform .4s var(--ease-spring); }
.db-table tbody tr:hover .db-av { transform: scale(1.12); }
.db-oid { color: var(--muted); font-variant-numeric: tabular-nums; }
.db-badge { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px; border-radius: 99px; font-size: 12px; font-weight: 700; background: var(--surface-3); color: var(--muted); }
.db-badge::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.db-badge.completed { background: #e8f5d6; color: #4d7c0f; }
.db-badge.pending { background: #fdf1d6; color: #9a6a0a; }
.db-badge.cancelled { background: #fdeceb; color: #b9382d; }
html.dark .db-badge.completed, body.dark .db-badge.completed, [data-theme="dark"] .db-badge.completed, .dark .db-badge.completed { background: rgba(163, 230, 53, 0.18); color: #bef264; }
html.dark .db-badge.pending, body.dark .db-badge.pending, [data-theme="dark"] .db-badge.pending, .dark .db-badge.pending { background: rgba(251, 191, 36, 0.18); color: #fcd34d; }
html.dark .db-badge.cancelled, body.dark .db-badge.cancelled, [data-theme="dark"] .db-badge.cancelled, .dark .db-badge.cancelled { background: rgba(248, 113, 113, 0.18); color: #fca5a5; }

.db-legend-inline { display: flex; gap: 12px; font-size: 12px; color: var(--muted); }
.db-legend-inline span { display: inline-flex; align-items: center; gap: 5px; }
.db-legend-inline i { width: 9px; height: 9px; border-radius: 3px; background: var(--teal); }
.db-legend-inline i.o { background: var(--combo-line); border-radius: 50%; }

.db-ins { list-style: none; margin: 0; padding: 0; display: grid; gap: 13px; }
.db-ins li { display: flex; gap: 11px; align-items: center; font-size: 13px; line-height: 1.5; transition: transform .3s var(--ease); animation: db-row-in .55s var(--ease) backwards; }
.db-ins li:hover { transform: translateX(3px); }
.db-ins .db-chip { width: 34px; height: 34px; border-radius: 11px; }
.db-empty { color: var(--muted); padding: 14px 0; text-align: center; }

@keyframes db-in {
  from { opacity: 0; transform: translate3d(0, 16px, 0) scale(.985); }
  to   { opacity: 1; transform: none; }
}
@keyframes db-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes db-fade { from { opacity: 0; } }
@keyframes db-grow { from { transform: scaleY(0); } }
@keyframes db-fill { from { transform: scaleX(0); } }
@keyframes db-rot { to { transform: rotate(360deg); } }
@keyframes db-pop { from { opacity: 0; transform: translate(-50%, 6px) scale(.9); } }
@keyframes db-shine { 0%, 60% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
@keyframes db-row-in { from { opacity: 0; transform: translate3d(-10px, 0, 0); } }

.db-draw { stroke-dasharray: 1; animation: db-draw 1s var(--ease) .1s backwards; }
.db-draw.slow { animation-duration: 1.4s; animation-delay: .2s; }
.db-fade { animation: db-fade .9s ease .3s backwards; }

@media (max-width: 1280px) {
  .c3 { grid-column: span 6; } .c4, .c5 { grid-column: span 6; } .c6 { grid-column: span 12; }
}
@media (max-width: 720px) {
  .db { padding: 20px 16px 36px; } .c3, .c4, .c5, .c6 { grid-column: span 12; } .db-split { flex-direction: column; align-items: flex-start; }
  .db-combo-summary { grid-template-columns: 1fr; }
  .db-combo-sep { width: 100%; height: 1px; }
}
@media (prefers-reduced-motion: reduce) {
  .db *, .db *::before, .db *::after {
    animation: none !important;
    transition-duration: .01ms !important;
  }
}
`;

const AV_TONES = [
  ["#dff1ea", "#176f65"],
  ["#e0f0f7", "#0f6d8f"],
  ["#ece9fb", "#5b4bc4"],
  ["#fdf1d6", "#9a6a0a"],
  ["#fdeceb", "#b9382d"],
];

const INSIGHT_ICONS = {
  sales: TrendingUp,
  category: Crown,
  customer: UserPlus,
  product: Package,
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { lang, t } = useTranslation();
  const td = t.dashboard;
  const isKm = lang === "km" || lang === "kh";

  const userName = localStorage.getItem("user_name") || "Admin";
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? td.morning : hour < 18 ? td.afternoon : td.evening;

  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [availableYears, setAvailableYears] = useState([currentYear]);

  const [range, setRange] = useState(12);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [dashboard, setDashboard] = useState(null);
  const [productsList, setProductsList] = useState([]);
  const [lowStockFallback, setLowStockFallback] = useState([]);
  const [refreshTick, setRefreshTick] = useState(0);

  const fetchDashboard = async (yearParam = selectedYear) => {
    try {
      setLoading(true);
      setErrorMsg("");
      const [dashRes, prodRes, lowRes, paySumRes] = await Promise.allSettled([
        getDashboardAnalytics(yearParam),
        listproduct(),
        getLowStockReports(),
        getTodayPaymentSummary(),
      ]);

      if (dashRes.status === "fulfilled") {
        const baseDash = dashRes.value?.data || dashRes.value || {};
        const payData =
          paySumRes.status === "fulfilled"
            ? paySumRes.value?.data?.data || paySumRes.value?.data || null
            : null;

        if (
          Array.isArray(baseDash.available_years) &&
          baseDash.available_years.length > 0
        ) {
          setAvailableYears(baseDash.available_years);
        }

        setDashboard({
          ...baseDash,
          collection_summary: payData || baseDash.collection_summary,
        });
        setRefreshTick((prev) => prev + 1);
      } else {
        throw dashRes.reason;
      }

      if (prodRes.status === "fulfilled") {
        const rawP = prodRes.value;
        const pArr = Array.isArray(rawP)
          ? rawP
          : rawP?.data?.data || rawP?.data || rawP?.products || [];
        setProductsList(Array.isArray(pArr) ? pArr : []);
      }

      if (lowRes.status === "fulfilled") {
        const rawL = lowRes.value;
        const lArr = Array.isArray(rawL)
          ? rawL
          : rawL?.data?.data || rawL?.data || [];
        setLowStockFallback(Array.isArray(lArr) ? lArr : []);
      }
    } catch (err) {
      console.error("Error loading dashboard analytics:", err);
      const msg = err?.message || td.fetchError;
      setErrorMsg(msg);
      toastr.error(td.toastErrorTitle, msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard(selectedYear);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedYear]);

  const kpiData = dashboard?.kpis || {};
  const kpiList = [
    {
      label: td.kpiSales,
      target: kpiData.total_sales?.target ?? 0,
      prefix: "$",
      decimals: 2,
      change: kpiData.total_sales?.change ?? 0,
      icon: DollarSign,
      tone: "dark",
      spark: kpiData.total_sales?.spark || [0, 0, 0, 0, 0, 0, 0, 0],
    },
    {
      label: td.kpiOrders,
      target: kpiData.total_orders?.target ?? 0,
      prefix: "",
      decimals: 0,
      change: kpiData.total_orders?.change ?? 0,
      icon: ShoppingCart,
      tone: "blue",
      spark: kpiData.total_orders?.spark || [0, 0, 0, 0, 0, 0, 0, 0],
    },
    {
      label: td.kpiCustomers,
      target: kpiData.total_customers?.target ?? 0,
      prefix: "",
      decimals: 0,
      change: kpiData.total_customers?.change ?? 0,
      icon: Users,
      tone: "violet",
      spark: kpiData.total_customers?.spark || [0, 0, 0, 0, 0, 0, 0, 0],
    },
    {
      label: td.kpiAvgOrder,
      target: kpiData.avg_order_value?.target ?? 0,
      prefix: "$",
      decimals: 2,
      change: kpiData.avg_order_value?.change ?? 0,
      icon: Receipt,
      tone: "amber",
      spark: kpiData.avg_order_value?.spark || [0, 0, 0, 0, 0, 0, 0, 0],
    },
  ];

  const categories = dashboard?.categories || [];
  const topProducts = dashboard?.top_products || [];
  const recentOrders = dashboard?.recent_orders || [];
  const insights = dashboard?.insights || [];
  const storeSales = dashboard?.store_sales || dashboard?.branches || [];
  const topMax = Math.max(...topProducts.map((p) => Number(p.amount || 0)), 1);
  const storeMax = Math.max(
    ...storeSales.map((s) => Number(s.amount ?? s.total ?? 0)),
    1,
  );

  const productLookup = useMemo(() => {
    const map = {};
    productsList.forEach((p) => {
      if (p?.id !== undefined && p?.id !== null) {
        map[String(p.id)] = p;
      }
    });
    return map;
  }, [productsList]);

  const lowStockItems = useMemo(() => {
    const raw =
      (dashboard?.low_stock || dashboard?.low_stock_items)?.length > 0
        ? dashboard?.low_stock || dashboard?.low_stock_items
        : lowStockFallback;

    if (!Array.isArray(raw)) return [];

    return raw.map((item) => {
      const pid = item?.product_id ?? item?.id;
      const matched =
        pid !== undefined && pid !== null ? productLookup[String(pid)] : null;
      const merged = { ...(matched || {}), ...(item || {}) };
      return {
        ...merged,
        stock_quantity: Number(merged?.stock_quantity ?? 0),
        alert_quantity: Number(merged?.alert_quantity ?? 0),
      };
    });
  }, [dashboard, lowStockFallback, productLookup]);

  const collectionRows = useMemo(() => {
    const colRaw =
      dashboard?.collection_summary || dashboard?.today_collection || null;

    let cashAmt = Number(colRaw?.cash ?? 0);
    let qrAmt = Number(colRaw?.qr ?? colRaw?.khqr ?? 0);
    let cardAmt = Number(colRaw?.card ?? 0);
    let bankAmt = Number(colRaw?.bank_transfer ?? colRaw?.transfer ?? 0);
    let totalCollection = colRaw?.total != null ? Number(colRaw.total) : 0;

    const hasExplicit =
      colRaw &&
      (colRaw.cash != null ||
        colRaw.qr != null ||
        colRaw.khqr != null ||
        colRaw.card != null ||
        colRaw.bank_transfer != null ||
        colRaw.transfer != null ||
        colRaw.total != null);

    if (
      !hasExplicit &&
      Array.isArray(recentOrders) &&
      recentOrders.length > 0
    ) {
      const todayStr = new Date().toISOString().slice(0, 10);
      const todayOrders = recentOrders.filter((o) => {
        const st = String(o.status || "").toLowerCase();
        if (st === "cancelled" || st === "canceled") return false;
        const dt = String(o.created_at || o.date || "");
        return !dt || dt.startsWith(todayStr);
      });
      const sourceOrders = todayOrders.length > 0 ? todayOrders : recentOrders;

      cashAmt = 0;
      qrAmt = 0;
      cardAmt = 0;
      bankAmt = 0;

      sourceOrders.forEach((o) => {
        const amt = Number(o.total ?? o.total_amount ?? 0);
        const m = String(o.payment_method || o.method || "cash").toLowerCase();
        if (m.includes("khqr") || m.includes("bakong") || m.includes("qr")) {
          qrAmt += amt;
        } else if (m.includes("card")) {
          cardAmt += amt;
        } else if (m.includes("bank") || m.includes("transfer")) {
          bankAmt += amt;
        } else {
          cashAmt += amt;
        }
      });
      totalCollection = cashAmt + qrAmt + cardAmt + bankAmt;
    } else if (!totalCollection) {
      totalCollection = cashAmt + qrAmt + cardAmt + bankAmt;
    }

    const denom = Math.max(totalCollection, 1);
    return {
      totalCollection,
      rows: [
        {
          key: "cash",
          label: isKm ? "សាច់ប្រាក់ (Cash)" : "Cash",
          amount: cashAmt,
          pct: Math.round((cashAmt / denom) * 100),
          icon: Banknote,
          tone: "tone-green",
        },
        {
          key: "qr",
          label: isKm ? "KHQR / QR" : "KHQR / QR",
          amount: qrAmt,
          pct: Math.round((qrAmt / denom) * 100),
          icon: QrCode,
          tone: "tone-blue",
        },
        {
          key: "card",
          label: isKm ? "កាត (Card)" : "Card",
          amount: cardAmt,
          pct: Math.round((cardAmt / denom) * 100),
          icon: CreditCard,
          tone: "tone-amber",
        },
        {
          key: "bank",
          label: isKm ? "ផ្ទេរធនាគារ (Bank Transfer)" : "Bank Transfer",
          amount: bankAmt,
          pct: Math.round((bankAmt / denom) * 100),
          icon: Landmark,
          tone: "tone-violet",
        },
      ],
    };
  }, [dashboard, recentOrders, isKm]);

  const stockSummaryRows = useMemo(() => {
    const stockRaw = dashboard?.stock_summary || null;

    const totalItems =
      productsList.length > 0
        ? productsList.length
        : Number(stockRaw?.total_items ?? stockRaw?.total_products ?? 0);

    const outCount = lowStockItems.filter(
      (i) => Number(i.stock_quantity ?? 0) <= Number(i.alert_quantity ?? 0),
    ).length;
    const lowCount = Math.max(0, lowStockItems.length - outCount);

    const totalSoldUnits = Number(stockRaw?.total_sold_units ?? 0);

    const stockValue =
      productsList.length > 0
        ? productsList.reduce((sum, p) => {
            const qty = Math.max(0, Number(p?.stock_quantity ?? 0));
            const price = Math.max(
              0,
              Number(
                (p?.cost_price ?? 0) > 0
                  ? p.cost_price
                  : (p?.selling_price ?? p?.price ?? 0),
              ),
            );
            return sum + qty * price;
          }, 0)
        : Number(stockRaw?.total_value ?? stockRaw?.stock_value ?? 0);

    return [
      {
        key: "total",
        label: isKm ? "ទំនិញសរុប (Total Items)" : "Total Items",
        valueText: totalItems.toLocaleString("en-US"),
        icon: Boxes,
        tone: "tone-blue",
      },
      {
        key: "low",
        label: isKm ? "ជិតអស់ស្តុក (Low Stock)" : "Low Stock",
        valueText: lowCount.toLocaleString("en-US"),
        icon: AlertTriangle,
        tone: "tone-amber",
      },
      {
        key: "out",
        label: isKm ? "អស់ស្តុក (Out of Stock)" : "Out of Stock",
        valueText: outCount.toLocaleString("en-US"),
        icon: Layers,
        tone: "tone-red",
      },
      {
        key: "sold",
        label: isKm ? "លក់ចេញសរុប (Sold Units)" : "Total Sold Units",
        valueText: totalSoldUnits.toLocaleString("en-US"),
        icon: ShoppingCart,
        tone: "tone-green",
      },
      {
        key: "value",
        label: isKm ? "តម្លៃស្តុកសរុប (Stock Value)" : "Total Stock Value",
        valueText: money(stockValue),
        icon: Package,
        tone: "tone-teal",
      },
    ];
  }, [dashboard, productsList, lowStockItems, isKm]);

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="db">
        <div className="db-top">
          <div className="db-titlewrap">
            <div className="db-titleico">
              <LayoutDashboard size={26} strokeWidth={1.9} />
            </div>
            <div>
              <h2 className="db-title">
                {greeting}, {userName}
              </h2>
              <p className="db-sub">{td.subHeading}</p>
            </div>
          </div>
          <div className="db-top-actions">
            <select
              className="db-year-select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              aria-label={isKm ? "ជ្រើសរើសឆ្នាំ" : "Select year"}
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {isKm ? `ឆ្នាំ ${y}` : y}
                </option>
              ))}
            </select>
            <button
              className="db-btn-sec"
              onClick={() => fetchDashboard(selectedYear)}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? "db-spin" : ""} />{" "}
              {td.refresh}
            </button>
            <button
              className="db-cta"
              onClick={() => navigate("/sales-history")}
            >
              <History size={17} /> {td.salesHistoryBtn}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="db-err" role="alert">
            <span>{errorMsg}</span>
            <button onClick={() => fetchDashboard(selectedYear)}>
              {td.tryAgain}
            </button>
          </div>
        )}

        <div className="db-grid">
          {kpiList.map((k, i) => (
            <Kpi key={k.label} k={k} index={i} td={td} />
          ))}

          {/* Sales Trend */}
          <div className="db-card c5" style={{ "--d": "220ms" }}>
            <div className="db-head">
              <h3>{td.salesTrendTitle}</h3>
              <div className="db-segs" role="tablist" aria-label="Range">
                {[6, 12].map((r) => (
                  <button
                    key={r}
                    role="tab"
                    aria-selected={range === r}
                    className={`db-seg-btn${range === r ? " on" : ""}`}
                    onClick={() => setRange(r)}
                  >
                    {r}M
                  </button>
                ))}
              </div>
            </div>
            <TrendChart
              key={`${range}-${dashboard?.trend?.values?.join(",")}`}
              range={range}
              trendLabels={dashboard?.trend?.labels}
              trendValues={dashboard?.trend?.values}
            />
          </div>

          {/* Sales by Category */}
          <div className="db-card c4 db-cat-card" style={{ "--d": "280ms" }}>
            <div className="db-head">
              <h3>{td.salesByCategoryTitle}</h3>
            </div>
            <div className="db-split">
              <Donut
                key={`${refreshTick}-${categories.map((c) => `${c.name}-${c.pct}`).join(",")}`}
                categories={categories}
              />
              <ul className="db-legend">
                {categories.length === 0 ? (
                  <li style={{ color: "var(--muted)" }}>{td.emptyInsights}</li>
                ) : (
                  categories.map((c) => (
                    <li key={c.name}>
                      <i style={{ background: c.color }} />
                      {c.name}
                      <b>{c.pct}%</b>
                    </li>
                  ))
                )}
              </ul>
            </div>
            <div className="db-combo-summary">
              <div className="db-combo-col">
                <span className="db-combo-lbl">
                  {isKm ? "ប្រភេទ" : "Categories"}
                </span>
                <strong className="db-combo-num">{categories.length}</strong>
              </div>
              <div className="db-combo-sep" />
              <div className="db-combo-col">
                <span className="db-combo-lbl">{td.totalSalesLabel}</span>
                <strong className="db-combo-num">
                  {money(
                    dashboard?.category_total ||
                      kpiData.total_sales?.target ||
                      0,
                  )}
                </strong>
              </div>
            </div>
          </div>

          {/* Top 5 Products */}
          <div className="db-card c3" style={{ "--d": "340ms" }}>
            <div className="db-head">
              <h3>{td.topProductsTitle}</h3>
            </div>
            <div className="db-bars">
              {topProducts.length === 0 ? (
                <div className="db-empty">{td.emptyInsights}</div>
              ) : (
                topProducts.map((p, i) => (
                  <div key={p.name}>
                    <div className="db-bar-top">
                      <span title={p.name}>{p.name}</span>
                      <b>{money(p.amount)}</b>
                    </div>
                    <div className="db-track">
                      <i
                        style={{
                          transform: `scaleX(${Number(p.amount) / topMax})`,
                          animationDelay: `${360 + i * 65}ms`,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Sales */}
          <div className="db-card c5" style={{ "--d": "400ms" }}>
            <div className="db-head">
              <h3>{td.recentSalesTitle}</h3>
              <button
                className="db-link"
                onClick={() => navigate("/sales-history")}
              >
                {td.viewAll}
              </button>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table className="db-table">
                <thead>
                  <tr>
                    <th>{td.colCustomer}</th>
                    <th>{td.colOrder}</th>
                    <th>{td.colStatus}</th>
                    <th style={{ textAlign: "right" }}>{td.colTotal}</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="db-empty">
                        {td.emptyRecent}
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((o, i) => {
                      const [bg, fg] = AV_TONES[i % AV_TONES.length];
                      const customer = String(o.customer || td.walkIn);
                      const status = String(o.status || "");
                      return (
                        <tr key={o.id ?? i}>
                          <td>
                            <div className="db-who">
                              <span
                                className="db-av"
                                style={{ background: bg, color: fg }}
                              >
                                {customer.charAt(0).toUpperCase()}
                              </span>
                              {customer}
                            </div>
                          </td>
                          <td className="db-oid">#{String(o.id).slice(-6)}</td>
                          <td>
                            <span className={`db-badge ${status}`}>
                              {status
                                ? status.charAt(0).toUpperCase() +
                                  status.slice(1)
                                : "-"}
                            </span>
                          </td>
                          <td className="r">
                            ${Number(o.total || 0).toFixed(2)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sales vs Orders */}
          <div
            className="db-card c4"
            style={{
              "--d": "460ms",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div className="db-head">
              <h3>{td.salesVsOrdersTitle}</h3>
              <div className="db-legend-inline">
                <span>
                  <i />
                  {td.legendSales}
                </span>
                <span>
                  <i className="o" />
                  {td.legendOrders}
                </span>
              </div>
            </div>

            <ComboChart
              key={`${refreshTick}-${(dashboard?.combo?.sales || []).join(",")}-${(dashboard?.combo?.orders || []).join(",")}`}
              months={dashboard?.combo?.months}
              sales={dashboard?.combo?.sales}
              orders={dashboard?.combo?.orders}
            />

            <div className="db-combo-summary">
              <div className="db-combo-col">
                <span className="db-combo-lbl">{td.legendSales}</span>
                <strong className="db-combo-num">
                  {money(
                    (dashboard?.combo?.sales || []).reduce(
                      (acc, v) => acc + Number(v || 0),
                      0,
                    ),
                  )}
                </strong>
              </div>
              <div className="db-combo-sep" />
              <div className="db-combo-col">
                <span className="db-combo-lbl">{td.legendOrders}</span>
                <strong className="db-combo-num">
                  {(dashboard?.combo?.orders || [])
                    .reduce((acc, v) => acc + Number(v || 0), 0)
                    .toLocaleString("en-US")}
                </strong>
              </div>
            </div>
          </div>

          {/* Quick Insights */}
          <div className="db-card c3" style={{ "--d": "520ms" }}>
            <div className="db-head">
              <h3>{td.quickInsightsTitle}</h3>
            </div>
            <ul className="db-ins">
              {insights.length === 0 && (
                <li className="db-empty">{td.emptyInsights}</li>
              )}
              {insights.map((s, idx) => {
                const Icon = INSIGHT_ICONS[s.type] || TrendingUp;
                return (
                  <li key={idx}>
                    <div className={`db-chip tone-${s.tone || "teal"}`}>
                      <Icon size={16} strokeWidth={1.9} />
                    </div>
                    <span>{s.text}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Collection Summary (Today) */}
          <div className="db-card c4" style={{ "--d": "560ms" }}>
            <div className="db-head">
              <h3>
                {isKm ? "សង្ខេបការទទួលប្រាក់" : "Collection Summary"}{" "}
                <small>{isKm ? "(ថ្ងៃនេះ)" : "(Today)"}</small>
              </h3>
            </div>
            <div className="db-sum-rows">
              {collectionRows.rows.map((row) => {
                const Icon = row.icon;
                return (
                  <div className="db-sum-item" key={row.key}>
                    <div className="db-sum-left">
                      <span className={`db-sum-ico ${row.tone}`}>
                        <Icon size={15} strokeWidth={2} />
                      </span>
                      <span className="db-sum-name">{row.label}</span>
                    </div>
                    <div className="db-sum-right">
                      <span className="db-sum-amt">{money(row.amount)}</span>
                      <span className="db-sum-pct">{row.pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="db-sum-foot">
              <span>{isKm ? "សរុបការទទួលប្រាក់" : "Total Collection"}</span>
              <b>{money(collectionRows.totalCollection)}</b>
            </div>
          </div>

          {/* Stock Summary */}
          <div className="db-card c4" style={{ "--d": "600ms" }}>
            <div className="db-head">
              <h3>{isKm ? "សង្ខេបស្តុក" : "Stock Summary"}</h3>
            </div>
            <div className="db-sum-rows">
              {stockSummaryRows.map((row) => {
                const Icon = row.icon;
                return (
                  <div className="db-sum-item" key={row.key}>
                    <div className="db-sum-left">
                      <span className={`db-sum-ico ${row.tone}`}>
                        <Icon size={15} strokeWidth={2} />
                      </span>
                      <span className="db-sum-name">{row.label}</span>
                    </div>
                    <div className="db-sum-right">
                      <span className="db-sum-amt">{row.valueText}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 10, textAlign: "center" }}>
              <button
                className="db-link"
                onClick={() => navigate("/reports/products")}
              >
                {isKm ? "មើលរបាយការណ៍ស្តុក →" : "View Stock Report →"}
              </button>
            </div>
          </div>

          {/* Low Stock Alert */}
          <div className="db-card c4" style={{ "--d": "640ms" }}>
            <div className="db-head">
              <h3>
                <AlertTriangle size={16} color="#b9382d" />
                {isKm ? "ជិតអស់ស្តុក" : "Low Stock Alert"}
              </h3>
              <button
                className="db-link"
                onClick={() => navigate("/reports/products")}
              >
                {td.viewAll}
              </button>
            </div>
            {lowStockItems.length === 0 ? (
              <div className="db-empty">
                {isKm
                  ? "មិនមានទំនិញជិតអស់ស្តុកទេ"
                  : "All stock levels look healthy"}
              </div>
            ) : (
              <div className="db-low-list">
                {lowStockItems.slice(0, 4).map((item, idx) => {
                  const qty = Number(item?.stock_quantity ?? 0);
                  const alertQty = Number(item?.alert_quantity ?? 0);
                  const isOut = qty <= alertQty;
                  return (
                    <div className="db-low-row" key={item.id ?? idx}>
                      <div style={{ minWidth: 0 }}>
                        <div className="db-low-name">
                          {item.name ||
                            item.product_name ||
                            `Product #${item.id ?? idx + 1}`}
                        </div>
                        {item.sku && (
                          <div className="db-low-sub">SKU: {item.sku}</div>
                        )}
                      </div>
                      <span className={`db-low-badge ${isOut ? "out" : "low"}`}>
                        {isOut
                          ? isKm
                            ? `អស់ស្តុក (${qty})`
                            : `Out (${qty})`
                          : `${qty} ${isKm ? "ឯកតា" : "left"}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sales by Store / Branch */}
          {storeSales.length > 0 && (
            <div className="db-card c12" style={{ "--d": "680ms" }}>
              <div className="db-head">
                <h3>
                  <Store size={16} color="#176f65" />
                  {isKm ? "ការលក់តាមសាខា" : "Sales by Store"}
                </h3>
                <button className="db-link" onClick={() => navigate("/stores")}>
                  {td.viewAll}
                </button>
              </div>
              <div className="db-bars">
                {storeSales.slice(0, 5).map((st, idx) => {
                  const amt = Number(st.amount ?? st.total ?? 0);
                  const name = st.name || st.store_name || `Store #${idx + 1}`;
                  return (
                    <div key={st.id ?? name}>
                      <div className="db-bar-top">
                        <span title={name}>{name}</span>
                        <b>{money(amt)}</b>
                      </div>
                      <div className="db-track">
                        <i
                          style={{
                            transform: `scaleX(${amt / storeMax})`,
                            animationDelay: `${700 + idx * 65}ms`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}