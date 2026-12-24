// src/pages/CashShiftPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import {
  Wallet,
  LockOpen,
  Lock,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Printer,
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  ReceiptText,
  Coins,
  X,
} from "lucide-react";
import Layout from "../components/Layout";
import ShiftCloseReceiptModal from "../components/ShiftCloseReceiptModal";
import ToastrContainer, { toastr, sweetConfirm } from "../components/Toastr";
import { useTranslation } from "../utils/translations";
import {
  getCashShifts,
  getCurrentCashShift,
  openCashShift,
  closeCashShift,
  recordShiftCashMovement,
} from "../services/cashShiftService";

const css = `
:is([data-theme="dark"], .dark) html,
:is([data-theme="dark"], .dark) body,
:is([data-theme="dark"], .dark) main {
  background-color: #091211;
}

.cs { --ink:#0f3733; --text:#26514b; --muted:#5b7873; --teal:#1f8a7d; --teal-d:#176f65; --mint:#e4f3ee; --line:#e1ece8;
  --surface:#ffffff; --surface-2:#f6faf8; --head-bg:#f3f9f7; --row-hover:#f6fbf9;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif; color: var(--ink); text-align: left; line-height: 1.6;
  padding: 24px 18px 44px; font-size: 14px; min-height: calc(100vh - 64px); }

:is([data-theme="dark"], .dark, [data-theme="dark"] .cs, .dark .cs) {
  --ink:#e6f4f1; --text:#c4ded8; --muted:#8aa9a3; --teal:#2dd4bf; --teal-d:#5eead4; --mint:rgba(45,212,191,.14); --line:#1f3835;
  --surface:#0f1d1c; --surface-2:#142625; --head-bg:#132423; --row-hover:#162928;
  color-scheme: dark;
}

.cs *, .cs *::before, .cs *::after { box-sizing: border-box; }
.cs-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 24px; }
.cs-head { display: flex; align-items: center; gap: 14px; }
.cs-ico { width: 52px; height: 52px; border-radius: 17px; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65); box-shadow: 0 14px 24px -12px rgba(23,111,101,.65); }
.cs-title { margin: 0; font-size: 22px; font-weight: 800; color: var(--ink); }
.cs-sub { margin: 2px 0 0; font-size: 13.5px; color: var(--muted); }
.cs-acts { display: flex; gap: 10px; flex-wrap: wrap; }

.cs-btn { all: unset; cursor: pointer; height: 42px; padding: 0 16px; border-radius: 12px; font-weight: 700; font-size: 13.5px;
  display: inline-flex; align-items: center; gap: 8px; background: var(--surface); color: var(--text); box-shadow: inset 0 0 0 1.5px var(--line); }
.cs-btn:hover:not(:disabled) { background: var(--mint); color: var(--teal-d); }
.cs-btn.primary { color: #fff; background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 10px 20px -8px rgba(23,111,101,.55); }
.cs-btn.cash-in { color: #fff; background: linear-gradient(135deg, #16a34a, #15803d); box-shadow: 0 10px 20px -8px rgba(21,128,61,.45); }
.cs-btn.cash-out { color: #fff; background: linear-gradient(135deg, #d97706, #b45309); box-shadow: 0 10px 20px -8px rgba(180,83,9,.45); }
.cs-btn.warn { color: #fff; background: linear-gradient(135deg, #ea580c, #c2410c); box-shadow: 0 10px 20px -8px rgba(194,65,12,.5); }
.cs-btn:disabled { opacity: .6; cursor: not-allowed; }

.cs-banner { background: var(--surface); border: 1px solid var(--line); border-radius: 20px; padding: 20px 22px; margin-bottom: 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.cs-banner.open { border-color: rgba(45,212,191,.45); }
.cs-status { display: inline-flex; align-items: center; gap: 8px; padding: 4px 12px; border-radius: 99px; font-size: 12px; font-weight: 800; text-transform: uppercase; }
.cs-status.open { background: #e8f5d6; color: #4d7c0f; }
.cs-status.closed { background: var(--surface-2); color: var(--muted); }
:is([data-theme="dark"], .dark) .cs-status.open { background: rgba(163,230,53,.16); color: #bef264; }

/* Gauge Cards Layout */
.cs-grid4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 14px;
}
.cs-grid2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 22px;
}

.cs-mcard {
  --g-color: #14b8a6;
  --g-bg: rgba(20, 184, 166, 0.12);
  --dial-bg: #eef2f4;
  --tick-color: #cbd5e1;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
}
:is([data-theme="dark"], .dark) .cs-mcard {
  --dial-bg: #182c2b;
  --tick-color: #2b4947;
}
.cs-mcard:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px -14px rgba(15, 55, 51, 0.25);
}

.cs-mcard.g-teal { --g-color: #14b8a6; --g-bg: rgba(20, 184, 166, 0.13); }
.cs-mcard.g-lime { --g-color: #65a30d; --g-bg: rgba(132, 204, 22, 0.14); }
.cs-mcard.g-amber { --g-color: #d97706; --g-bg: rgba(245, 158, 11, 0.14); }
.cs-mcard.g-sky { --g-color: #0284c7; --g-bg: rgba(14, 165, 233, 0.14); }
.cs-mcard.g-green { --g-color: #16a34a; --g-bg: rgba(22, 163, 74, 0.14); }

:is([data-theme="dark"], .dark) .cs-mcard.g-lime { --g-color: #a3e635; }
:is([data-theme="dark"], .dark) .cs-mcard.g-amber { --g-color: #fbbf24; }
:is([data-theme="dark"], .dark) .cs-mcard.g-sky { --g-color: #38bdf8; }
:is([data-theme="dark"], .dark) .cs-mcard.g-green { --g-color: #4ade80; }

.cs-gauge {
  position: relative;
  width: 68px;
  height: 68px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  user-select: none;
}
.cs-gauge svg {
  width: 68px;
  height: 68px;
  overflow: visible;
}
.cs-gauge-pct {
  position: absolute;
  bottom: 3px;
  font-size: 11.5px;
  font-weight: 800;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  line-height: 1;
  user-select: none;
  pointer-events: none;
}

.cs-mbody-info {
  flex: 1;
  min-width: 0;
}
.cs-mtitle {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cs-mval {
  font-size: 17px;
  font-weight: 800;
  color: var(--g-color);
  line-height: 1.35;
  margin-top: 2px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cs-mright-ico {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  background: var(--g-bg);
  color: var(--g-color);
}

.cs-panel { background: var(--surface); border: 1px solid var(--line); border-radius: 20px; overflow: hidden; margin-bottom: 22px; }
.cs-panel-h { padding: 14px 20px; border-bottom: 1px solid var(--line); font-weight: 700; font-size: 15px; display: flex; justify-content: space-between; align-items: center; }
.cs-table { width: 100%; border-collapse: collapse; min-width: 780px; }
.cs-table th { padding: 10px 16px; background: var(--head-bg); color: var(--muted); font-size: 12px; text-align: left; border-bottom: 1px solid var(--line); }
.cs-table td { padding: 11px 16px; border-bottom: 1px solid var(--line); font-size: 13px; }
.cs-table tbody tr:hover { background: var(--row-hover); }
.cs-table .r { text-align: right; font-variant-numeric: tabular-nums; }

.cs-badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 99px; font-size: 11.5px; font-weight: 700; }
.cs-badge.in { background: rgba(22,163,74,.14); color: #16a34a; }
.cs-badge.out { background: rgba(217,119,6,.14); color: #d97706; }

.cs-ovl { position: fixed; inset: 0; z-index: 2200; background: rgba(15,23,42,.55); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 18px; }
.cs-modal { width: 100%; max-width: 480px; background: var(--surface); border: 1px solid var(--line); border-radius: 22px; overflow: hidden; color: var(--ink); }
.cs-mhead { display: flex; justify-content: space-between; align-items: center; padding: 18px 22px; border-bottom: 1px solid var(--line); }
.cs-mhead h3 { margin: 0; font-size: 17px; font-weight: 800; }
.cs-mbody { padding: 18px 22px; display: grid; gap: 14px; }
.cs-fg label { display: block; font-size: 12.5px; font-weight: 700; color: var(--muted); margin-bottom: 5px; }
.cs-input { width: 100%; height: 42px; padding: 0 12px; border-radius: 12px; border: 1.5px solid var(--line); background: var(--surface-2); color: var(--ink); font: inherit; }
.cs-sumbox { background: var(--surface-2); border: 1px solid var(--line); border-radius: 14px; padding: 12px 14px; display: grid; gap: 6px; font-size: 13px; }
.cs-sumline { display: flex; justify-content: space-between; }
.cs-mfoot { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 22px 20px; border-top: 1px solid var(--line); }

@media (max-width: 1200px) { .cs-grid4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) { .cs { padding: 18px 14px 36px; } .cs-grid4, .cs-grid2 { grid-template-columns: 1fr; } }
`;

const money = (v) =>
  Number(v || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// 13 ticks across the 240 deg dial (-120 deg bottom-left to +120 deg bottom-right)
const TICKS = Array.from({ length: 13 }, (_, i) => -120 + i * 20);

function GaugeMeter({ pct = 0, color = "#14b8a6" }) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  const cx = 34;
  const cy = 34;
  const r = 25;
  const circ = 2 * Math.PI * r;
  // 240 degree arc = 2/3 of full circle
  const arcLen = circ * (240 / 360);
  const activeLen = (arcLen * clamped) / 100;
  // Start angle at -120 deg (bottom-left); in SVG, 0 deg is +x (3 o'clock), so -120 deg from top (-90 deg) is -210 deg
  const startRotate = 150;
  const needleAngle = -120 + (240 * clamped) / 100;

  return (
    <div className="cs-gauge" aria-hidden="true">
      <svg viewBox="0 0 68 68">
        {/* Soft inner dial */}
        <circle cx={cx} cy={cy} r={r - 2.5} fill="var(--dial-bg)" />

        {/* Tick marks */}
        {TICKS.map((deg, idx) => {
          const rad = ((deg - 90) * Math.PI) / 180;
          const outerR = r - 4.5;
          const innerR = idx % 3 === 0 ? r - 8.5 : r - 6.8;
          const x1 = cx + innerR * Math.cos(rad);
          const y1 = cy + innerR * Math.sin(rad);
          const x2 = cx + outerR * Math.cos(rad);
          const y2 = cy + outerR * Math.sin(rad);
          return (
            <line
              key={deg}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="var(--tick-color)"
              strokeWidth={idx % 3 === 0 ? "1.6" : "1.1"}
              strokeLinecap="round"
            />
          );
        })}

        {/* Track arc (240 deg) */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="var(--line)"
          strokeWidth="5"
          strokeDasharray={`${arcLen} ${circ}`}
          strokeLinecap="round"
          transform={`rotate(${startRotate} ${cx} ${cy})`}
        />

        {/* Active value arc */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeDasharray={`${activeLen} ${circ}`}
          strokeLinecap="round"
          transform={`rotate(${startRotate} ${cx} ${cy})`}
          style={{ transition: "stroke-dasharray 0.3s ease" }}
        />

        {/* Pointer needle */}
        <g
          transform={`rotate(${needleAngle} ${cx} ${cy})`}
          style={{ transition: "transform 0.3s ease" }}
        >
          <line
            x1={cx}
            y1={cy + 3.5}
            x2={cx}
            y2={cy - 14.5}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r="3.6" fill={color} />
          <circle cx={cx} cy={cy} r="1.4" fill="var(--surface)" />
        </g>
      </svg>
      <span className="cs-gauge-pct">{clamped}%</span>
    </div>
  );
}

export default function CashShiftPage() {
  const { lang, t } = useTranslation();
  const tx = t.cashShift;

  const fmtDt = (d) => {
    if (!d) return "-";
    const dt = new Date(d);
    return Number.isNaN(dt.getTime())
      ? String(d)
      : dt.toLocaleString(lang === "km" ? "km-KH" : "en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
  };

  const [currentShift, setCurrentShift] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [openModal, setOpenModal] = useState(false);
  const [closeModal, setCloseModal] = useState(false);
  const [movementType, setMovementType] = useState(null);
  const [receiptShift, setReceiptShift] = useState(null);

  const [openingCash, setOpeningCash] = useState("");
  const [closingCash, setClosingCash] = useState("");
  const [movementAmount, setMovementAmount] = useState("");
  const [movementReason, setMovementReason] = useState("");
  const [note, setNote] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const [curRes, listRes] = await Promise.allSettled([
        getCurrentCashShift(),
        getCashShifts(),
      ]);

      setCurrentShift(curRes.status === "fulfilled" ? curRes.value : null);
      setHistory(
        listRes.status === "fulfilled" && Array.isArray(listRes.value)
          ? listRes.value
          : [],
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const isShiftOpen = Boolean(
    currentShift && String(currentShift.status).toLowerCase() === "open",
  );

  const expectedCash = useMemo(() => {
    if (!currentShift) return 0;
    if (currentShift.expected_cash != null)
      return Number(currentShift.expected_cash || 0);
    const open = Number(currentShift.opening_cash || 0);
    const cashSales = Number(
      currentShift.cash_sales ?? currentShift.total_sales ?? 0,
    );
    const cashIn = Number(
      currentShift.cash_in_total ?? currentShift.cash_in ?? 0,
    );
    const cashOut = Number(
      currentShift.cash_out_total ?? currentShift.cash_out ?? 0,
    );
    return Math.max(0, open + cashSales + cashIn - cashOut);
  }, [currentShift]);

  const diffAmount = useMemo(() => {
    if (closingCash === "") return null;
    return Number(closingCash || 0) - expectedCash;
  }, [closingCash, expectedCash]);

  const handleOpenShift = async (e) => {
    e.preventDefault();
    const cash = Number(openingCash);
    if (openingCash.trim() === "" || Number.isNaN(cash) || cash < 1) {
      toastr.error(
        tx.toastErrorTitle,
        lang === "km"
          ? "ចំនួនទឹកប្រាក់បើកបញ្ជីត្រូវតែចាប់ពី 1 ឡើងទៅ។"
          : "Opening cash must be at least 1.",
      );
      return;
    }

    try {
      setSubmitting(true);
      await openCashShift({
        opening_cash: cash,
        note,
      });
      toastr.success(tx.toastOpenTitle, tx.toastOpenMsg);
      setOpenModal(false);
      setOpeningCash("");
      setNote("");
      loadData();
    } catch (err) {
      toastr.error(
        tx.toastErrorTitle,
        err?.response?.data?.message || err?.message || tx.openError,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleMovementSubmit = async (e) => {
    e.preventDefault();
    if (!currentShift?.id || !movementType) return;
    try {
      setSubmitting(true);
      await recordShiftCashMovement(currentShift.id, {
        type: movementType,
        amount: Number(movementAmount || 0),
        reason: movementReason,
        note,
      });
      toastr.success(
        tx.toastMovementTitle ? tx.toastMovementTitle(movementType) : "Saved",
        tx.toastMovementMsg || "Expected cash updated.",
      );
      setMovementType(null);
      setMovementAmount("");
      setMovementReason("");
      setNote("");
      loadData();
    } catch (err) {
      toastr.error(
        tx.toastErrorTitle,
        err?.response?.data?.message ||
          err?.message ||
          tx.movementError ||
          "Failed",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseShift = async (e) => {
    e.preventDefault();
    if (!currentShift?.id) return;
    const confirmed = await sweetConfirm({
      title: tx.confirmCloseTitle,
      text: tx.confirmCloseText(money(expectedCash), money(closingCash)),
      confirmText: tx.confirmCloseBtn,
      cancelText: tx.cancel,
      type: "warning",
    });
    if (!confirmed) return;

    try {
      setSubmitting(true);
      const closedShift = await closeCashShift(currentShift.id, {
        closing_cash: Number(closingCash || 0),
        note,
      });
      toastr.success(tx.toastCloseTitle, tx.toastCloseMsg);
      setCloseModal(false);
      setClosingCash("");
      setNote("");
      if (closedShift) setReceiptShift(closedShift);
      loadData();
    } catch (err) {
      toastr.error(
        tx.toastErrorTitle,
        err?.response?.data?.message || err?.message || tx.closeError,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openingVal = isShiftOpen ? Number(currentShift.opening_cash || 0) : 0;
  const cashSalesVal = isShiftOpen
    ? Number(currentShift.cash_sales ?? currentShift.total_sales ?? 0)
    : 0;
  const totalSalesVal = isShiftOpen ? Number(currentShift.total_sales || 0) : 0;
  const nonCashSalesVal = Math.max(0, totalSalesVal - cashSalesVal);
  const expectedVal = isShiftOpen ? expectedCash : 0;
  const cashInTotal = isShiftOpen
    ? Number(currentShift?.cash_in_total ?? currentShift?.cash_in ?? 0)
    : 0;
  const cashOutTotal = isShiftOpen
    ? Number(currentShift?.cash_out_total ?? currentShift?.cash_out ?? 0)
    : 0;

  const denomBase = Math.max(expectedVal, totalSalesVal, openingVal, 1);
  const openingPct = (openingVal / denomBase) * 100;
  const cashSalesPct =
    totalSalesVal > 0 ? (cashSalesVal / totalSalesVal) * 100 : 0;
  const totalSalesPct =
    expectedVal > 0 ? (totalSalesVal / expectedVal) * 100 : 0;
  const expectedPct = expectedVal > 0 ? 100 : 0;
  const cashInPct = (cashInTotal / denomBase) * 100;
  const cashOutPct = (cashOutTotal / denomBase) * 100;

  const movements = Array.isArray(currentShift?.cash_movements)
    ? currentShift.cash_movements
    : [];

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />
      <div className="cs">
        <div className="cs-top">
          <div className="cs-head">
            <div className="cs-ico">
              <Wallet size={26} />
            </div>
            <div>
              <h2 className="cs-title">{tx.heading}</h2>
              <p className="cs-sub">{tx.subHeading}</p>
            </div>
          </div>

          <div className="cs-acts">
            <button
              type="button"
              className="cs-btn"
              onClick={loadData}
              disabled={loading}
            >
              <RefreshCw size={15} /> {tx.refresh}
            </button>
            {isShiftOpen ? (
              <>
                <button
                  type="button"
                  className="cs-btn cash-in"
                  onClick={() => {
                    setMovementType("in");
                    setMovementAmount("");
                    setMovementReason("");
                    setNote("");
                  }}
                >
                  <ArrowDownLeft size={15} /> {tx.cashInBtn || "Cash In"}
                </button>
                <button
                  type="button"
                  className="cs-btn cash-out"
                  onClick={() => {
                    setMovementType("out");
                    setMovementAmount("");
                    setMovementReason("");
                    setNote("");
                  }}
                >
                  <ArrowUpRight size={15} /> {tx.cashOutBtn || "Cash Out"}
                </button>
                <button
                  type="button"
                  className="cs-btn warn"
                  onClick={() => {
                    setNote("");
                    setClosingCash(expectedCash.toFixed(2));
                    setCloseModal(true);
                  }}
                >
                  <Lock size={15} /> {tx.closeShift}
                </button>
              </>
            ) : (
              <button
                type="button"
                className="cs-btn primary"
                onClick={() => {
                  setNote("");
                  setOpeningCash("");
                  setOpenModal(true);
                }}
              >
                <LockOpen size={15} /> {tx.openShift}
              </button>
            )}
          </div>
        </div>

        {/* Current Shift Status Banner */}
        <div className={`cs-banner${isShiftOpen ? " open" : ""}`}>
          <div>
            <span className={`cs-status ${isShiftOpen ? "open" : "closed"}`}>
              {isShiftOpen ? (
                <CheckCircle2 size={14} />
              ) : (
                <AlertTriangle size={14} />
              )}
              {isShiftOpen ? tx.statusOpen : tx.statusClosed}
            </span>
            <div style={{ marginTop: 8, fontWeight: 700, fontSize: 15 }}>
              {isShiftOpen
                ? tx.activeShiftText(
                    currentShift.shift_number || `#${currentShift.id}`,
                    fmtDt(currentShift.opened_at),
                  )
                : tx.noActiveShiftText}
            </div>
          </div>
          {isShiftOpen && (
            <button
              type="button"
              className="cs-btn"
              onClick={() => setReceiptShift(currentShift)}
            >
              <Printer size={15} /> {tx.printShift}
            </button>
          )}
        </div>

        {/* Summary Gauge Cards (Row 1: 4 Cards) */}
        <div className="cs-grid4">
          <div className="cs-mcard g-teal">
            <GaugeMeter pct={openingPct} color="#14b8a6" />
            <div className="cs-mbody-info">
              <div className="cs-mtitle">{tx.openingCash}</div>
              <div className="cs-mval">${money(openingVal)}</div>
            </div>
            <div className="cs-mright-ico">
              <Wallet size={18} />
            </div>
          </div>

          <div className="cs-mcard g-lime">
            <GaugeMeter pct={cashSalesPct} color="#65a30d" />
            <div className="cs-mbody-info">
              <div className="cs-mtitle">{tx.cashSales}</div>
              <div className="cs-mval">${money(cashSalesVal)}</div>
            </div>
            <div className="cs-mright-ico">
              <Banknote size={18} />
            </div>
          </div>

          <div className="cs-mcard g-sky">
            <GaugeMeter pct={totalSalesPct} color="#0284c7" />
            <div className="cs-mbody-info">
              <div className="cs-mtitle">{tx.totalShiftSales}</div>
              <div className="cs-mval">${money(totalSalesVal)}</div>
              {nonCashSalesVal > 0 && (
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--muted)",
                    fontWeight: 600,
                  }}
                >
                  QR / Non-Cash: ${money(nonCashSalesVal)}
                </div>
              )}
            </div>
            <div className="cs-mright-ico">
              <ReceiptText size={18} />
            </div>
          </div>

          <div className="cs-mcard g-teal">
            <GaugeMeter pct={expectedPct} color="#1f8a7d" />
            <div className="cs-mbody-info">
              <div className="cs-mtitle">{tx.expectedCash}</div>
              <div className="cs-mval">${money(expectedVal)}</div>
            </div>
            <div className="cs-mright-ico">
              <Coins size={18} />
            </div>
          </div>
        </div>

        {/* Summary Gauge Cards (Row 2: Cash In / Cash Out) */}
        <div className="cs-grid2">
          <div className="cs-mcard g-green">
            <GaugeMeter pct={cashInPct} color="#16a34a" />
            <div className="cs-mbody-info">
              <div className="cs-mtitle">{tx.cashInLabel || "Cash In (+)"}</div>
              <div className="cs-mval">+${money(cashInTotal)}</div>
            </div>
            <div className="cs-mright-ico">
              <ArrowDownLeft size={18} />
            </div>
          </div>

          <div className="cs-mcard g-amber">
            <GaugeMeter pct={cashOutPct} color="#d97706" />
            <div className="cs-mbody-info">
              <div className="cs-mtitle">
                {tx.cashOutLabel || "Cash Out (-)"}
              </div>
              <div className="cs-mval">-${money(cashOutTotal)}</div>
            </div>
            <div className="cs-mright-ico">
              <ArrowUpRight size={18} />
            </div>
          </div>
        </div>

        {/* Current Shift Cash In / Cash Out Movements */}
        {isShiftOpen && movements.length > 0 && (
          <div className="cs-panel">
            <div className="cs-panel-h">
              <span>
                {lang === "km"
                  ? "ចលនាសាច់ប្រាក់ក្នុងវេន (Cash In / Cash Out)"
                  : "Shift Cash Movements (Cash In / Cash Out)"}
              </span>
              <span style={{ fontSize: 12.5, color: "var(--muted)" }}>
                {movements.length}
              </span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table className="cs-table">
                <thead>
                  <tr>
                    <th>{lang === "km" ? "ប្រភេទ" : "Type"}</th>
                    <th>{lang === "km" ? "មូលហេតុ" : "Reason"}</th>
                    <th>{tx.labelNote}</th>
                    <th>{tx.colCashier}</th>
                    <th>{lang === "km" ? "ម៉ោង" : "Time"}</th>
                    <th className="r">
                      {lang === "km" ? "ទឹកប្រាក់" : "Amount"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((m, idx) => {
                    const isIn = String(m.type).toLowerCase() === "in";
                    return (
                      <tr key={m.id ?? idx}>
                        <td>
                          <span className={`cs-badge ${isIn ? "in" : "out"}`}>
                            {isIn
                              ? tx.cashInBtn || "Cash In"
                              : tx.cashOutBtn || "Cash Out"}
                          </span>
                        </td>
                        <td>
                          <strong>{m.reason || "-"}</strong>
                        </td>
                        <td style={{ color: "var(--muted)" }}>
                          {m.note || "-"}
                        </td>
                        <td>{m.user?.name || tx.defaultStaff}</td>
                        <td>{fmtDt(m.created_at)}</td>
                        <td
                          className="r"
                          style={{
                            fontWeight: 700,
                            color: isIn ? "#16a34a" : "#d97706",
                          }}
                        >
                          {isIn ? "+" : "-"}${money(m.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Shift History Table */}
        <div className="cs-panel">
          <div className="cs-panel-h">
            <span>{tx.shiftHistory}</span>
            <span style={{ fontSize: 12.5, color: "var(--muted)" }}>
              {history.length} {tx.shiftsSuffix}
            </span>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="cs-table">
              <thead>
                <tr>
                  <th>{tx.colShiftNo}</th>
                  <th>{tx.colCashier}</th>
                  <th>{tx.colOpenedAt}</th>
                  <th>{tx.colClosedAt}</th>
                  <th className="r">{tx.colOpening}</th>
                  <th className="r">{tx.colExpected}</th>
                  <th className="r">{tx.colActual}</th>
                  <th className="r">{tx.colDiff}</th>
                  <th>{tx.colStatus}</th>
                  <th className="r">{tx.colReceipt}</th>
                </tr>
              </thead>
              <tbody>
                {history.length === 0 ? (
                  <tr>
                    <td
                      colSpan={10}
                      style={{
                        textAlign: "center",
                        padding: 28,
                        color: "var(--muted)",
                      }}
                    >
                      {loading ? tx.loading : tx.emptyHistory}
                    </td>
                  </tr>
                ) : (
                  history.map((s, idx) => {
                    const diff =
                      s.difference != null ? Number(s.difference) : null;
                    return (
                      <tr key={s.id ?? idx}>
                        <td>
                          <strong>{s.shift_number || `#${s.id}`}</strong>
                        </td>
                        <td>
                          {s.user?.name || s.cashier_name || tx.defaultStaff}
                        </td>
                        <td>{fmtDt(s.opened_at)}</td>
                        <td>{fmtDt(s.closed_at)}</td>
                        <td className="r">${money(s.opening_cash)}</td>
                        <td className="r">${money(s.expected_cash)}</td>
                        <td className="r">
                          {s.closing_cash != null
                            ? `$${money(s.closing_cash)}`
                            : "-"}
                        </td>
                        <td
                          className="r"
                          style={{
                            color:
                              diff == null
                                ? "var(--muted)"
                                : diff < 0
                                  ? "#dc2626"
                                  : "#16a34a",
                            fontWeight: 700,
                          }}
                        >
                          {diff == null
                            ? "-"
                            : `${diff > 0 ? "+" : ""}$${money(diff)}`}
                        </td>
                        <td>
                          <span
                            className={`cs-status ${String(s.status).toLowerCase() === "open" ? "open" : "closed"}`}
                          >
                            {s.status || "closed"}
                          </span>
                        </td>
                        <td className="r">
                          <button
                            type="button"
                            className="cs-btn"
                            style={{
                              height: 32,
                              padding: "0 10px",
                              fontSize: 12,
                            }}
                            onClick={() => setReceiptShift(s)}
                            title={tx.receiptBtn}
                          >
                            <Printer size={14} /> {tx.receiptBtn}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Open Shift Modal */}
        {openModal && (
          <div
            className="cs-ovl"
            onClick={() => !submitting && setOpenModal(false)}
          >
            <div className="cs-modal" onClick={(e) => e.stopPropagation()}>
              <div className="cs-mhead">
                <h3>{tx.openModalTitle}</h3>
                <button
                  className="cs-btn"
                  style={{ height: 34, padding: "0 10px" }}
                  onClick={() => setOpenModal(false)}
                >
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleOpenShift}>
                <div className="cs-mbody">
                  <div className="cs-fg">
                    <label>{tx.labelOpeningCash}</label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      placeholder="1.00"
                      className="cs-input"
                      value={openingCash}
                      onChange={(e) => setOpeningCash(e.target.value)}
                    />
                  </div>
                  <div className="cs-fg">
                    <label>{tx.labelNote}</label>
                    <input
                      type="text"
                      className="cs-input"
                      placeholder={tx.placeholderOpenNote}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </div>
                </div>
                <div className="cs-mfoot">
                  <button
                    type="button"
                    className="cs-btn"
                    onClick={() => setOpenModal(false)}
                  >
                    {tx.cancel}
                  </button>
                  <button
                    type="submit"
                    className="cs-btn primary"
                    disabled={submitting}
                  >
                    <DollarSign size={15} />{" "}
                    {submitting ? tx.openingBtn : tx.openShift}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Cash In / Cash Out Modal */}
        {movementType && currentShift && (
          <div
            className="cs-ovl"
            onClick={() => !submitting && setMovementType(null)}
          >
            <div className="cs-modal" onClick={(e) => e.stopPropagation()}>
              <div className="cs-mhead">
                <h3>
                  {tx.movementModalTitle
                    ? tx.movementModalTitle(movementType)
                    : "Cash Movement"}
                </h3>
                <button
                  className="cs-btn"
                  style={{ height: 34, padding: "0 10px" }}
                  onClick={() => setMovementType(null)}
                >
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleMovementSubmit}>
                <div className="cs-mbody">
                  <div className="cs-fg">
                    <label>{tx.labelAmount || "Amount ($) *"}</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      className="cs-input"
                      value={movementAmount}
                      onChange={(e) => setMovementAmount(e.target.value)}
                    />
                  </div>
                  <div className="cs-fg">
                    <label>{tx.labelReason || "Reason *"}</label>
                    <input
                      type="text"
                      required
                      className="cs-input"
                      placeholder={
                        tx.placeholderReason
                          ? tx.placeholderReason(movementType)
                          : ""
                      }
                      value={movementReason}
                      onChange={(e) => setMovementReason(e.target.value)}
                    />
                  </div>
                  <div className="cs-fg">
                    <label>{tx.labelNote}</label>
                    <input
                      type="text"
                      className="cs-input"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </div>
                </div>
                <div className="cs-mfoot">
                  <button
                    type="button"
                    className="cs-btn"
                    onClick={() => setMovementType(null)}
                  >
                    {tx.cancel}
                  </button>
                  <button
                    type="submit"
                    className={`cs-btn ${movementType === "in" ? "cash-in" : "cash-out"}`}
                    disabled={submitting}
                  >
                    {submitting
                      ? tx.savingBtn || "Saving..."
                      : movementType === "in"
                        ? tx.cashInBtn || "Cash In"
                        : tx.cashOutBtn || "Cash Out"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Close Shift Modal */}
        {closeModal && currentShift && (
          <div
            className="cs-ovl"
            onClick={() => !submitting && setCloseModal(false)}
          >
            <div className="cs-modal" onClick={(e) => e.stopPropagation()}>
              <div className="cs-mhead">
                <h3>{tx.closeModalTitle}</h3>
                <button
                  className="cs-btn"
                  style={{ height: 34, padding: "0 10px" }}
                  onClick={() => setCloseModal(false)}
                >
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleCloseShift}>
                <div className="cs-mbody">
                  <div className="cs-sumbox">
                    <div className="cs-sumline">
                      <span>{tx.openingCash}:</span>
                      <strong>${money(currentShift.opening_cash)}</strong>
                    </div>
                    <div className="cs-sumline">
                      <span>{tx.cashSales}:</span>
                      <strong>
                        $
                        {money(
                          currentShift.cash_sales ?? currentShift.total_sales,
                        )}
                      </strong>
                    </div>
                    <div className="cs-sumline">
                      <span>{tx.cashInLabel || "Cash In (+)"}:</span>
                      <strong>+${money(cashInTotal)}</strong>
                    </div>
                    <div className="cs-sumline">
                      <span>{tx.cashOutLabel || "Cash Out (-)"}:</span>
                      <strong>-${money(cashOutTotal)}</strong>
                    </div>
                    <div className="cs-sumline">
                      <span>{tx.labelExpected}</span>
                      <strong>${money(expectedCash)}</strong>
                    </div>
                    {diffAmount !== null && (
                      <div className="cs-sumline">
                        <span>{tx.labelDiff}</span>
                        <strong
                          style={{
                            color: diffAmount < 0 ? "#dc2626" : "#16a34a",
                          }}
                        >
                          {diffAmount > 0 ? "+" : ""}${money(diffAmount)}
                        </strong>
                      </div>
                    )}
                  </div>
                  <div className="cs-fg">
                    <label>{tx.labelClosingCash}</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      className="cs-input"
                      value={closingCash}
                      onChange={(e) => setClosingCash(e.target.value)}
                    />
                  </div>
                  <div className="cs-fg">
                    <label>{tx.labelCloseNote}</label>
                    <input
                      type="text"
                      className="cs-input"
                      placeholder={tx.placeholderCloseNote}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </div>
                </div>
                <div className="cs-mfoot">
                  <button
                    type="button"
                    className="cs-btn"
                    onClick={() => setCloseModal(false)}
                  >
                    {tx.cancel}
                  </button>
                  <button
                    type="submit"
                    className="cs-btn warn"
                    disabled={submitting}
                  >
                    <Lock size={15} />{" "}
                    {submitting ? tx.closingBtn : tx.closeShift}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <ShiftCloseReceiptModal
          shift={receiptShift}
          onClose={() => setReceiptShift(null)}
        />
      </div>
    </Layout>
  );
}