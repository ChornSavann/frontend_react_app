import React, { useEffect, useRef, useState } from 'react';

const css = `
.rs-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 16px; }
@media (max-width: 1100px) { .rs-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 720px) { .rs-grid { grid-template-columns: 1fr; } }

.rs {
  --surface: #ffffff;
  --ink: #0f3733;
  --muted: #5b7873;
  --line: #e1ece8;
  --track: #dfe9e6;
  --tick: #9cb5b0;
  --dial-bg: linear-gradient(160deg, #f3f8f6 0%, #e6f0ec 100%);
  --dial-border: #d5e4df;
  --shadow: 0 12px 26px -20px rgba(14, 90, 81, 0.55);
  --c: #0f766e;
  --bg: rgba(15, 118, 110, 0.12);
  --s1: #14b8a6;
  --s2: #84cc16;
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 15px 17px;
  border-radius: 20px;
  text-align: left;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  line-height: 1.5;
  color: var(--ink);
  background: var(--surface);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  transition: transform .22s ease, box-shadow .22s ease, border-color .22s ease;
  animation: rs-up .55s cubic-bezier(.2, .8, .2, 1) var(--d, 0ms) backwards;
}
.rs *, .rs *::before, .rs *::after { box-sizing: border-box; }
.rs:hover {
  transform: translateY(-2px);
  border-color: rgba(20, 184, 166, 0.35);
  box-shadow: 0 18px 32px -20px rgba(14, 90, 81, 0.65);
}

.rs.teal  { --c: #0f766e; --bg: rgba(20, 184, 166, 0.14); --s1: #14b8a6; --s2: #5eead4; }
.rs.lime  { --c: #4d7c0f; --bg: rgba(132, 204, 22, 0.16); --s1: #84cc16; --s2: #bef264; }
.rs.blue  { --c: #0369a1; --bg: rgba(56, 189, 248, 0.16); --s1: #38bdf8; --s2: #7dd3fc; }
.rs.amber { --c: #b45309; --bg: rgba(245, 158, 11, 0.16); --s1: #f59e0b; --s2: #fbbf24; }
.rs.red   { --c: #b91c1c; --bg: rgba(248, 113, 113, 0.16); --s1: #ef4444; --s2: #fca5a5; }

/* Dark mode */
html.dark .rs, body.dark .rs, [data-theme="dark"] .rs, .dark .rs {
  --surface: #11211f;
  --ink: #ecfdf5;
  --muted: #8ca8a3;
  --line: #1f3834;
  --track: rgba(255, 255, 255, 0.12);
  --tick: rgba(255, 255, 255, 0.28);
  --dial-bg: radial-gradient(circle at 35% 25%, #243334 0%, #162122 100%);
  --dial-border: rgba(255, 255, 255, 0.1);
  --shadow: 0 14px 28px -18px rgba(0, 0, 0, 0.75);
}
html.dark .rs.teal, body.dark .rs.teal, [data-theme="dark"] .rs.teal, .dark .rs.teal   { --c: #2dd4bf; --bg: rgba(45, 212, 191, 0.16); --s1: #f59e0b; --s2: #fbbf24; }
html.dark .rs.lime, body.dark .rs.lime, [data-theme="dark"] .rs.lime, .dark .rs.lime   { --c: #bef264; --bg: rgba(190, 242, 100, 0.15); --s1: #a3e635; --s2: #ecfccb; }
html.dark .rs.blue, body.dark .rs.blue, [data-theme="dark"] .rs.blue, .dark .rs.blue   { --c: #7dd3fc; --bg: rgba(96, 165, 250, 0.16); --s1: #38bdf8; --s2: #bae6fd; }
html.dark .rs.amber, body.dark .rs.amber, [data-theme="dark"] .rs.amber, .dark .rs.amber { --c: #fbbf24; --bg: rgba(251, 191, 36, 0.16); --s1: #f59e0b; --s2: #fde68a; }
html.dark .rs.red, body.dark .rs.red, [data-theme="dark"] .rs.red, .dark .rs.red       { --c: #fca5a5; --bg: rgba(248, 113, 113, 0.16); --s1: #f87171; --s2: #fecaca; }

.rs-gauge {
  position: relative;
  width: 74px;
  height: 74px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--dial-bg);
  border: 1px solid var(--dial-border);
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.16), 0 4px 12px rgba(0, 0, 0, 0.14);
}
.rs-gauge svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.rs-dial-track {
  fill: none;
  stroke: var(--track);
}
.rs-dial-arc {
  fill: none;
  transition: stroke-dashoffset 1.05s cubic-bezier(.22, 1, .36, 1);
  filter: drop-shadow(0 0 4px var(--bg));
}
.rs-needle {
  transition: transform 1.05s cubic-bezier(.22, 1, .36, 1);
}
.rs-pct {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 6px;
  display: flex;
  align-items: baseline;
  justify-content: center;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: -0.2px;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}
.rs-pct small {
  font-size: 9px;
  font-weight: 700;
  margin-left: 1px;
  color: var(--muted);
}

.rs-body { flex: 1; min-width: 0; }
.rs-title {
  font-size: 14.5px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rs-status {
  margin-top: 2px;
  font-size: 13px;
  font-weight: 700;
  color: var(--c);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-variant-numeric: tabular-nums;
}

.rs-badge {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  color: var(--c);
  background: var(--bg);
  transition: transform .25s cubic-bezier(.3, 1.4, .5, 1);
}
.rs:hover .rs-badge { transform: scale(1.08) rotate(-6deg); }

@keyframes rs-up { from { opacity: 0; transform: translateY(14px); } }
@media (prefers-reduced-motion: reduce) {
  .rs { animation: none !important; }
  .rs, .rs-badge, .rs-dial-arc, .rs-needle { transition: none !important; }
}
`;

function useStyleOnce() {
  useEffect(() => {
    if (document.getElementById('ringstat-css')) return;
    const el = document.createElement('style');
    el.id = 'ringstat-css';
    el.textContent = css;
    document.head.appendChild(el);
  }, []);
}

function useCountUp(target, duration = 1050) {
  const [v, setV] = useState(0);
  const fromRef = useRef(0);
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fromRef.current = target;
      setV(target);
      return undefined;
    }
    const from = fromRef.current;
    let raf;
    let start;
    const tick = (t) => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / duration, 1);
      const val = from + (target - from) * (1 - Math.pow(1 - p, 3));
      fromRef.current = val;
      setV(val);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

const autoTone = (pct) => (pct >= 80 ? 'teal' : pct >= 50 ? 'amber' : 'red');

// កម្រង Dial 240° (ចាប់ផ្ដើមពី -210° ទៅ +30° លើ coordinates ផ្ដេក)
const START_DEG = -210;
const SWEEP_DEG = 240;

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx, cy, r, startDeg, endDeg) {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweepFlag = endDeg >= startDeg ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} ${sweepFlag} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export default function RingStat({ percent = 0, title, status, tone = 'teal', icon: Icon, delay = 0 }) {
  useStyleOnce();
  const idRef = useRef(`rs${Math.random().toString(36).slice(2, 8)}`);
  const pct = Math.max(0, Math.min(Number(percent) || 0, 100));
  const shown = Math.round(useCountUp(pct));
  const resolvedTone =
    tone === 'auto'
      ? autoTone(pct)
      : ['teal', 'lime', 'blue', 'amber', 'red'].includes(tone)
      ? tone
      : 'teal';

  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const cx = 37;
  const cy = 37;
  const r = 27;
  const arcPath = describeArc(cx, cy, r, START_DEG, START_DEG + SWEEP_DEG);
  const activeRatio = drawn ? pct / 100 : 0;
  const needleAngle = START_DEG + SWEEP_DEG * activeRatio + 90; // +90 ព្រោះ needle ដើមចង្អុលឡើងលើ (0° = up)
  const statusText = typeof status === 'string' ? status : '';

  // Tick marks ជុំវិញរង្វង់ Dial
  const ticks = Array.from({ length: 11 }, (_, idx) => {
    const deg = START_DEG + (SWEEP_DEG * idx) / 10;
    const isMajor = idx % 2 === 0;
    const outer = polarToCartesian(cx, cy, r - 4.5, deg);
    const inner = polarToCartesian(cx, cy, r - (isMajor ? 9.5 : 7.5), deg);
    return { x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y, isMajor };
  });

  return (
    <div className={`rs ${resolvedTone}`} style={{ '--d': `${delay}ms` }}>
      <div
        className="rs-gauge"
        role="img"
        aria-label={`${title ?? ''}: ${Math.round(pct)}%${statusText ? ` — ${statusText}` : ''}`}
      >
        <svg viewBox="0 0 74 74" aria-hidden="true">
          <defs>
            <linearGradient id={idRef.current} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" style={{ stopColor: 'var(--s1)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--s2)' }} />
            </linearGradient>
          </defs>

          {/* Scale ticks */}
          {ticks.map((tk, i) => (
            <line
              key={i}
              x1={tk.x1.toFixed(2)}
              y1={tk.y1.toFixed(2)}
              x2={tk.x2.toFixed(2)}
              y2={tk.y2.toFixed(2)}
              stroke="var(--tick)"
              strokeWidth={tk.isMajor ? '1.4' : '1'}
              strokeLinecap="round"
            />
          ))}

          {/* Background gauge arc */}
          <path
            className="rs-dial-track"
            d={arcPath}
            strokeWidth="5.5"
            strokeLinecap="round"
          />

          {/* Active gauge arc */}
          <path
            className="rs-dial-arc"
            d={arcPath}
            stroke={`url(#${idRef.current})`}
            strokeWidth="5.5"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 - activeRatio * 100}
            style={{ transitionDelay: `${delay + 120}ms` }}
          />

          {/* Needle pointer */}
          <g
            className="rs-needle"
            style={{
              transform: `translate(${cx}px, ${cy}px) rotate(${needleAngle}deg)`,
              transitionDelay: `${delay + 120}ms`,
            }}
          >
            <polygon
              points="-2.2,4 0,-21 2.2,4"
              fill="var(--s2)"
            />
            <circle cx="0" cy="0" r="4.2" fill="var(--s1)" />
            <circle cx="0" cy="0" r="1.8" fill="var(--surface)" />
          </g>
        </svg>

        <div className="rs-pct">
          {shown}
          <small>%</small>
        </div>
      </div>

      <div className="rs-body">
        <div className="rs-title" title={title}>
          {title}
        </div>
        <div className="rs-status" title={statusText || undefined}>
          {status}
        </div>
      </div>

      {Icon && (
        <div className="rs-badge">
          <Icon size={20} strokeWidth={2} />
        </div>
      )}
    </div>
  );
}