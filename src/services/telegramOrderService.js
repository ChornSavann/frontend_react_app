import React, { useState, useEffect, useMemo, useRef } from "react";
import {
    ShoppingBag,
    Search,
    Plus,
    Minus,
    Trash2,
    CheckCircle2,
    Utensils,
    Loader2,
    X,
    Send,
    Lock,
    FileText,
    User,
    Phone,
    Receipt,
    History,
    Clock,
    Printer,
    XCircle,
    BellRing,
} from "lucide-react";
import PosInvoiceModal from "../components/PosInvoiceModal";
import { listproduct } from "../services/productService";
import { listTables } from "../services/tableService";
import api, { resolveProductImage } from "../services/api";

const CUSTOMER_HISTORY_KEY = "tg_customer_order_history_v1";
const CLIENT_SESSION_KEY = "tg_client_session_id_v1";

const getClientSessionId = () => {
    try {
        let id = sessionStorage.getItem(CLIENT_SESSION_KEY);
        if (!id) {
            id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
            sessionStorage.setItem(CLIENT_SESSION_KEY, id);
        }
        return id;
    } catch {
        return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    }
};

const SHOP_INFO = {
    name: "RESTAURANT SHOP",
    khName: "ហាងលក់ទំនិញ និងភោជនីយដ្ឋាន",
    tagline: "សូមស្វាគមន៍ · Welcome",
    address: "ហាងលក់ទំនិញរបស់អ្នក (Store Location)",
    phone: "012 345 678",
};

const DEFAULT_TABLES = [
    { id: "t1", name: "Table 01", status: "available" },
    { id: "t2", name: "Table 02", status: "available" },
    { id: "t3", name: "Table 03", status: "available" },
    { id: "t4", name: "Table 04", status: "available" },
    { id: "t5", name: "Table 05", status: "available" },
    { id: "t6", name: "Table 06", status: "available" },
    { id: "t7", name: "Table 07", status: "available" },
    { id: "t8", name: "Table 08", status: "available" },
    { id: "v1", name: "VIP 01", status: "available" },
    { id: "v2", name: "VIP 02", status: "available" },
];

const extractList = (res) => {
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res?.data?.data)) return res.data.data;
    if (Array.isArray(res?.products)) return res.products;
    return [];
};

const priceOf = (p) =>
    Number(p?.price ?? p?.selling_price ?? p?.unit_price ?? 0) || 0;
const stockOf = (p) => Number(p?.stock_quantity ?? p?.stock ?? 0) || 0;
const qtyText = (q) => String(Number(Number(q || 0).toFixed(3)));

const makeOrderNo = () => {
    const now = new Date();
    const y = String(now.getFullYear()).slice(-2);
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const rnd = Math.floor(1000 + Math.random() * 9000);
    return `TG-${y}${m}${d}-${rnd}`;
};

const isSameDay = (isoDate) => {
    if (!isoDate) return false;
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return false;
    const now = new Date();
    return (
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
    );
};

const loadCustomerHistory = () => {
    try {
        const raw = JSON.parse(localStorage.getItem(CUSTOMER_HISTORY_KEY) || "[]");
        if (!Array.isArray(raw)) return [];
        const activeToday = raw.filter(
            (ord) =>
                isSameDay(ord?.created_at) &&
                ord?.status !== "completed" &&
                ord?.status !== "cancelled",
        );
        if (activeToday.length !== raw.length) {
            localStorage.setItem(CUSTOMER_HISTORY_KEY, JSON.stringify(activeToday));
        }
        return activeToday;
    } catch {
        return [];
    }
};

const PALETTE = [
    ["#2aa595", "#176f65"],
    ["#4d9fc2", "#0f6d8f"],
    ["#8cc63f", "#4d7c0f"],
    ["#e8b04a", "#c27a0e"],
    ["#ee8a80", "#b9382d"],
    ["#8b7fe0", "#5b4bc4"],
];
const colorFor = (name = "") => {
    let h = 0;
    for (let i = 0; i < name.length; i += 1)
        h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return PALETTE[h % PALETTE.length];
};

function ProductImage({ src, name, className = "tgo-pimg" }) {
    const [state, setState] = useState(src ? "loading" : "fallback");
    const imgRef = useRef(null);
    useEffect(() => setState(src ? "loading" : "fallback"), [src]);
    useEffect(() => {
        const el = imgRef.current;
        if (el && el.complete && el.naturalWidth > 0) setState("ready");
    }, [src]);
    const [c1, c2] = colorFor(name);
    return (
        <div className={`${className} ${state}`}>
            {state !== "fallback" && src && (
                <img
                    ref={imgRef}
                    src={src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onLoad={() => setState("ready")}
                    onError={() => setState("fallback")}
                />
            )}
            {state === "fallback" && (
                <div className="tgo-pph" style={{ "--c1": c1, "--c2": c2 }}>
                    {(name || "?").trim().charAt(0).toUpperCase()}
                </div>
            )}
        </div>
    );
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.tgo {
  --bg: #f1f7f5;
  --surface: #ffffff;
  --surface-2: #f5faf8;
  --ink: #0b2f2b;
  --text: #23524c;
  --muted: #5f7f79;
  --line: #e0ece8;
  --line-2: #c9ddd5;
  --teal: #1f8a7d;
  --teal-d: #14685e;
  --mint: #e3f4ee;
  --wait-bg: #fff3dc;
  --wait-fg: #b45309;
  --wait-bd: #f5b041;
  --occ-bg: #ffe6e9;
  --occ-fg: #be123c;
  --occ-bd: #fb7185;
  --bad-fg: #b9382d;
  --shadow-sm: 0 1px 2px rgba(11,47,43,.05), 0 10px 24px -18px rgba(11,47,43,.35);
  --shadow-lg: 0 2px 4px rgba(11,47,43,.06), 0 22px 40px -22px rgba(11,47,43,.5);
  --ease: cubic-bezier(.22,1,.36,1);
  --spring: cubic-bezier(.34,1.5,.64,1);

  position: relative;
  min-height: 100vh;
  background:
    radial-gradient(520px 260px at 100% 0%, rgba(45,212,191,.16), transparent 70%),
    radial-gradient(420px 260px at 0% 40%, rgba(56,189,248,.08), transparent 70%),
    var(--bg);
  color: var(--ink);
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  padding-bottom: calc(104px + env(safe-area-inset-bottom, 0px));
  -webkit-tap-highlight-color: transparent;
  -webkit-font-smoothing: antialiased;
}
.tgo *, .tgo *::before, .tgo *::after { box-sizing: border-box; }
.tgo button { -webkit-tap-highlight-color: transparent; touch-action: manipulation; }

/* ---------- Toast Alert Banner ---------- */
.tgo-toast {
  position: fixed;
  top: calc(14px + env(safe-area-inset-top, 0px));
  left: 14px;
  right: 14px;
  z-index: 120;
  max-width: 520px;
  margin: 0 auto;
  background: linear-gradient(135deg, #16a34a, #15803d);
  color: #fff;
  padding: 14px 16px;
  border-radius: 18px;
  box-shadow: 0 18px 38px -10px rgba(21, 128, 61, 0.55), inset 0 1px 0 rgba(255,255,255,.3);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  animation: tgo-drop .45s var(--spring) both;
}
.tgo-toast-ico {
  width: 36px;
  height: 36px;
  border-radius: 11px;
  background: rgba(255,255,255,.22);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.tgo-toast-close {
  all: unset;
  cursor: pointer;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: rgba(255,255,255,.18);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

/* ---------- header ---------- */
.tgo-head {
  position: sticky; top: 0; z-index: 30;
  padding: calc(14px + env(safe-area-inset-top, 0px)) 16px 18px;
  color: #fff;
  background:
    radial-gradient(260px 120px at 100% 0%, rgba(200,241,105,.25), transparent 65%),
    linear-gradient(135deg, #25a898 0%, #146a60 100%);
  border-bottom-left-radius: 26px; border-bottom-right-radius: 26px;
  box-shadow: 0 14px 28px -14px rgba(15,55,51,.55);
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  animation: tgo-drop .6s var(--ease) both;
}
@keyframes tgo-drop { from { opacity: 0; transform: translateY(-16px); } to { opacity: 1; transform: none; } }
.tgo-brand { display: flex; align-items: center; gap: 11px; min-width: 0; }
.tgo-logo {
  position: relative; width: 42px; height: 42px; border-radius: 14px; flex-shrink: 0;
  background: rgba(255,255,255,.2); display: grid; place-items: center;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.3);
}
.tgo-logo::after { content: ""; position: absolute; inset: -4px; border-radius: 18px; border: 2px solid rgba(255,255,255,.55); opacity: 0; animation: tgo-ring 3s ease-out infinite; }
@keyframes tgo-ring { 0% { transform: scale(.9); opacity: .6; } 100% { transform: scale(1.2); opacity: 0; } }
.tgo-brand h1 { margin: 0; font-size: 15.5px; font-weight: 800; line-height: 1.3; letter-spacing: -.2px; }
.tgo-brand p { margin: 2px 0 0; font-size: 11.5px; opacity: .92; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.tgo-head-r { display: flex; align-items: center; gap: 7px; flex-shrink: 0; }
.tgo-tbl-pill {
  padding: 6px 11px; border-radius: 99px; background: rgba(255,255,255,.2); font-size: 11.5px; font-weight: 800;
  display: inline-flex; align-items: center; gap: 5px; backdrop-filter: blur(6px);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.22); animation: tgo-pop .4s var(--spring);
}
.tgo-hist-btn {
  all: unset; cursor: pointer; padding: 7px 12px; border-radius: 99px; background: #fff; color: var(--teal-d);
  font-size: 12px; font-weight: 800; display: inline-flex; align-items: center; gap: 6px;
  box-shadow: 0 8px 16px -8px rgba(0,0,0,.35); transition: transform .2s var(--ease), box-shadow .2s;
}
.tgo-hist-btn:active { transform: scale(.94); }
.tgo-hist-cnt {
  min-width: 19px; height: 19px; padding: 0 5px; border-radius: 99px; background: var(--teal); color: #fff;
  font-size: 10.5px; font-weight: 800; display: inline-grid; place-items: center; animation: tgo-pop .4s var(--spring);
}
@keyframes tgo-pop { from { opacity: 0; transform: scale(.6); } }

/* ---------- layout + cards ---------- */
.tgo-wrap { max-width: 760px; margin: 0 auto; padding: 14px 14px 0; display: grid; gap: 14px; }
.tgo-wrap > section { animation: tgo-up .65s var(--ease) backwards; }
.tgo-wrap > section:nth-child(1) { animation-delay: .1s; }
.tgo-wrap > section:nth-child(2) { animation-delay: .18s; }
.tgo-wrap > section:nth-child(3) { animation-delay: .26s; }
@keyframes tgo-up { from { opacity: 0; transform: translate3d(0,18px,0) scale(.985); } to { opacity: 1; transform: none; } }

.tgo-card {
  background: var(--surface); border: 1px solid var(--line); border-radius: 20px;
  padding: 16px; box-shadow: var(--shadow-sm);
}
.tgo-ctitle {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  margin-bottom: 12px; font-size: 13.5px; font-weight: 800; color: var(--ink);
}
.tgo-ctitle > span:first-child { display: inline-flex; align-items: center; gap: 8px; }
.tgo-ctitle > span:first-child svg {
  color: var(--teal-d); padding: 5px; width: 28px; height: 28px; border-radius: 9px; background: var(--mint);
}
.tgo-badge {
  font-size: 11px; font-weight: 800; padding: 3px 10px; border-radius: 99px;
  background: var(--mint); color: var(--teal-d); box-shadow: inset 0 0 0 1px rgba(31,138,125,.18);
  font-variant-numeric: tabular-nums;
}

/* ---------- tables ---------- */
.tgo-tables { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 8px; }
.tgo-tbl {
  all: unset; box-sizing: border-box; cursor: pointer; position: relative; overflow: hidden;
  display: flex; align-items: center; gap: 8px; padding: 9px 10px; border-radius: 14px;
  background: var(--surface-2); box-shadow: inset 0 0 0 1.3px var(--line);
  transition: transform .25s var(--ease), box-shadow .25s var(--ease), background-color .25s;
  animation: tgo-up .5s var(--ease) backwards;
}
.tgo-tbl:hover:not(:disabled) { box-shadow: inset 0 0 0 1.5px var(--teal); background: var(--surface); transform: translateY(-2px); }
.tgo-tbl:active:not(:disabled) { transform: scale(.95); transition-duration: .08s; }
.tgo-tbl-ico {
  width: 28px; height: 28px; border-radius: 9px; flex-shrink: 0; display: grid; place-items: center;
  background: var(--mint); color: var(--teal-d); transition: transform .4s var(--spring);
}
.tgo-tbl:hover:not(:disabled) .tgo-tbl-ico { transform: rotate(-8deg) scale(1.1); }
.tgo-tbl b { display: block; font-size: 12.5px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tgo-tbl small { display: block; font-size: 10.5px; color: var(--muted); font-weight: 600; }

.tgo-tbl.busy, .tgo-tbl:disabled { cursor: not-allowed; }
.tgo-tbl.busy.hold { background: var(--wait-bg); box-shadow: inset 0 0 0 1.3px var(--wait-bd); }
.tgo-tbl.busy.hold .tgo-tbl-ico { background: rgba(245,158,11,.22); color: var(--wait-fg); }
.tgo-tbl.busy.hold b, .tgo-tbl.busy.hold small { color: var(--wait-fg); }
.tgo-tbl.busy.occupied { background: var(--occ-bg); box-shadow: inset 0 0 0 1.3px var(--occ-bd); }
.tgo-tbl.busy.occupied .tgo-tbl-ico { background: rgba(244,63,94,.2); color: var(--occ-fg); }
.tgo-tbl.busy.occupied b, .tgo-tbl.busy.occupied small { color: var(--occ-fg); }

.tgo-tbl.on:not(:disabled) {
  background: linear-gradient(135deg, #25a898, #14685e); color: #fff;
  box-shadow: 0 12px 20px -10px rgba(20,104,94,.7), inset 0 1px 0 rgba(255,255,255,.25);
  transform: translateY(-2px);
}
.tgo-tbl.on:not(:disabled) .tgo-tbl-ico { background: rgba(255,255,255,.22); color: #fff; }
.tgo-tbl.on:not(:disabled) small { color: rgba(255,255,255,.92); }

/* ---------- inputs ---------- */
.tgo-cgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 9px; }
.tgo-field { position: relative; }
.tgo-field svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--muted); pointer-events: none; transition: color .25s, transform .35s var(--spring); }
.tgo-field:focus-within svg { color: var(--teal); transform: translateY(-50%) scale(1.15); }
.tgo-in {
  width: 100%; height: 44px; padding: 0 12px 0 36px; border-radius: 13px;
  border: 1.5px solid var(--line); background: var(--surface-2);
  font: inherit; font-size: 13.5px; color: var(--ink); outline: none;
  transition: border-color .25s var(--ease), box-shadow .3s var(--ease), background-color .25s;
}
.tgo-in::placeholder { color: #8aa6a0; }
.tgo-in:focus { background: #fff; border-color: var(--teal); box-shadow: 0 0 0 4px rgba(31,138,125,.14); }

.tgo-search { position: relative; display: flex; align-items: center; margin-bottom: 12px; }
.tgo-search > svg { position: absolute; left: 13px; color: var(--muted); pointer-events: none; transition: color .25s, transform .35s var(--spring); }
.tgo-search:focus-within > svg { color: var(--teal); transform: scale(1.15); }
.tgo-search input {
  width: 100%; height: 46px; padding: 0 38px 0 40px; border-radius: 14px;
  border: 1.5px solid var(--line); background: var(--surface-2); color: var(--ink);
  font: inherit; font-size: 13.5px; outline: none;
  transition: border-color .25s var(--ease), box-shadow .3s var(--ease), background-color .25s;
}
.tgo-search input::placeholder { color: #8aa6a0; }
.tgo-search input:focus { background: var(--surface); border-color: var(--teal); box-shadow: 0 0 0 4px rgba(31,138,125,.14); }
.tgo-x { all: unset; cursor: pointer; position: absolute; right: 8px; width: 28px; height: 28px; display: grid; place-items: center; border-radius: 9px; color: var(--muted); animation: tgo-pop .25s var(--spring); }
.tgo-x:active { background: var(--mint); }

/* ---------- products ---------- */
.tgo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 11px; }
.tgo-pcard {
  border-radius: 16px; overflow: hidden; background: var(--surface);
  box-shadow: 0 0 0 1.3px var(--line), 0 10px 20px -16px rgba(11,47,43,.4);
  display: flex; flex-direction: column;
  transition: transform .3s var(--ease), box-shadow .3s var(--ease);
}
.tgo-pcard:hover { transform: translateY(-3px); box-shadow: 0 0 0 1.3px rgba(31,138,125,.4), var(--shadow-lg); }
.tgo-pcard:active { transform: scale(.98); }
.tgo-pcard.in { box-shadow: 0 0 0 2px var(--teal), 0 14px 24px -14px rgba(31,138,125,.55); }

.tgo-pimg { position: relative; height: 104px; width: 100%; overflow: hidden; background: var(--surface-2); cursor: pointer; }
.tgo-pimg img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transform: scale(1.06); transition: opacity .4s ease, transform .6s var(--ease); }
.tgo-pimg.ready img { opacity: 1; transform: none; }
.tgo-pcard:hover .tgo-pimg.ready img { transform: scale(1.06); }
.tgo-pimg.loading::before {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(90deg, var(--surface-2) 25%, #e8f2ee 50%, var(--surface-2) 75%);
  background-size: 200% 100%; animation: tgo-shim 1.3s linear infinite;
}
@keyframes tgo-shim { to { background-position: -200% 0; } }
.tgo-pph {
  position: absolute; inset: 0; display: grid; place-items: center; color: #fff; font-size: 26px; font-weight: 800;
  background: linear-gradient(145deg, var(--c1), var(--c2));
}

.tgo-thumb {
  position: relative; width: 46px; height: 46px; border-radius: 11px; flex-shrink: 0;
  overflow: hidden; background: var(--surface-2); border: 1px solid var(--line);
}
.tgo-thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .3s ease; }
.tgo-thumb.ready img { opacity: 1; }
.tgo-thumb .tgo-pph { font-size: 16px; }

.tgo-pqty {
  position: absolute; top: 8px; right: 8px; z-index: 2; min-width: 24px; height: 24px; padding: 0 6px;
  display: grid; place-items: center; border-radius: 99px; color: #fff; font-size: 11.5px; font-weight: 800;
  background: linear-gradient(135deg, #25a898, #14685e); box-shadow: 0 0 0 2px #fff, 0 6px 12px -4px rgba(20,104,94,.6);
  animation: tgo-pop .35s var(--spring);
}
.tgo-pstock {
  position: absolute; left: 8px; bottom: 8px; z-index: 2; padding: 2px 8px; border-radius: 99px;
  font-size: 10px; font-weight: 700; background: rgba(255,255,255,.94); color: var(--teal-d); backdrop-filter: blur(4px);
}
.tgo-pstock.out { color: var(--bad-fg); }
.tgo-pinfo { padding: 10px 11px 11px; display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 8px; }
.tgo-pname { font-size: 12.5px; font-weight: 700; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.tgo-prow { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.tgo-price { font-size: 14px; font-weight: 800; color: var(--teal-d); letter-spacing: -.2px; font-variant-numeric: tabular-nums; }
.tgo-add {
  all: unset; cursor: pointer; width: 32px; height: 32px; border-radius: 11px;
  display: grid; place-items: center; background: linear-gradient(135deg, #25a898, #14685e); color: #fff;
  box-shadow: 0 8px 14px -8px rgba(20,104,94,.8); transition: transform .3s var(--spring), box-shadow .25s;
}
.tgo-add:hover { transform: scale(1.1) rotate(90deg); }
.tgo-add:active { transform: scale(.88); }
.tgo-stepper {
  display: inline-flex; align-items: center; gap: 3px; background: var(--mint);
  padding: 3px; border-radius: 12px; box-shadow: inset 0 0 0 1px rgba(31,138,125,.18); animation: tgo-pop .3s var(--spring);
}
.tgo-stepper button {
  all: unset; cursor: pointer; width: 26px; height: 26px; border-radius: 9px; background: #fff; color: var(--teal-d);
  display: grid; place-items: center; box-shadow: 0 2px 4px rgba(11,47,43,.08); transition: transform .2s var(--spring);
}
.tgo-stepper button:active { transform: scale(.82); }
.tgo-stepper span { min-width: 22px; text-align: center; font-size: 12.5px; font-weight: 800; font-variant-numeric: tabular-nums; }

/* ---------- floating cart bar ---------- */
.tgo-bar {
  position: fixed; left: 12px; right: 12px; bottom: calc(14px + env(safe-area-inset-bottom, 0px)); z-index: 40;
  max-width: 736px; margin: 0 auto; overflow: hidden;
  background:
    radial-gradient(240px 100px at 100% 0%, rgba(200,241,105,.28), transparent 65%),
    linear-gradient(135deg, #25a898, #136359);
  color: #fff; border-radius: 20px; padding: 14px 18px;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  box-shadow: 0 20px 36px -10px rgba(15,55,51,.65), inset 0 1px 0 rgba(255,255,255,.22);
  cursor: pointer; animation: tgo-bar-in .6s var(--spring);
  transition: transform .25s var(--ease);
}
.tgo-bar:active { transform: scale(.98); }
@keyframes tgo-bar-in { from { opacity: 0; transform: translateY(40px) scale(.95); } to { opacity: 1; transform: none; } }

/* ---------- sheets ---------- */
.tgo-ovl {
  position: fixed; inset: 0; z-index: 60; background: rgba(6,28,25,.62);
  backdrop-filter: blur(5px); display: flex; align-items: flex-end; justify-content: center;
  animation: tgo-fade .25s ease;
}
@keyframes tgo-fade { from { opacity: 0; } }
.tgo-sheet {
  position: relative; width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto;
  background: #fff; border-top-left-radius: 28px; border-top-right-radius: 28px;
  padding: 24px 18px calc(20px + env(safe-area-inset-bottom, 0px)); display: grid; gap: 13px;
  box-shadow: 0 -24px 48px -20px rgba(6,28,25,.5);
  animation: tgo-sheet .45s var(--ease);
  overscroll-behavior: contain;
}
.tgo-sheet::before {
  content: ""; position: absolute; top: 9px; left: 50%; width: 42px; height: 4px; margin-left: -21px; border-radius: 99px; background: #d3e3de;
}
@keyframes tgo-sheet { from { transform: translateY(100%); } to { transform: none; } }

.tgo-send {
  all: unset; cursor: pointer; height: 50px; border-radius: 16px; position: relative; overflow: hidden;
  background: linear-gradient(135deg, #25a898, #136359); color: #fff;
  font-weight: 800; font-size: 14px; display: flex; align-items: center; justify-content: center; gap: 9px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 16px 26px -14px rgba(19,99,89,.9);
  transition: transform .25s var(--ease), box-shadow .3s var(--ease), filter .2s;
}
.tgo-send:active:not(:disabled) { transform: scale(.97); }
.tgo-send.outline { background: var(--mint); color: var(--teal-d); box-shadow: inset 0 0 0 1.5px var(--teal); }
.tgo-send.danger { background: var(--occ-bg); color: var(--occ-fg); box-shadow: inset 0 0 0 1.5px var(--occ-bd); }
.tgo-send:disabled { opacity: .55; cursor: not-allowed; }

/* ---------- order history ---------- */
.tgo-ord-item {
  padding: 13px 14px; border-radius: 16px; background: var(--surface-2); border: 1px solid var(--line);
  display: grid; gap: 9px;
  transition: border-color .25s, transform .3s var(--ease), box-shadow .3s;
}
.tgo-ord-item:hover { border-color: rgba(31,138,125,.35); box-shadow: var(--shadow-sm); }
.tgo-ord-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.tgo-status-pill {
  display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 99px;
  font-size: 10.5px; font-weight: 800; background: var(--wait-bg); color: var(--wait-fg);
}
.tgo-status-pill::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; animation: tgo-blink 1.8s ease-in-out infinite; }
.tgo-status-pill.done { background: #e6f6d3; color: #47740c; }
.tgo-status-pill.done::before { animation: none; }
@keyframes tgo-blink { 50% { opacity: .3; } }
.tgo-rcp-btn {
  all: unset; cursor: pointer; padding: 8px 13px; border-radius: 11px;
  background: linear-gradient(135deg, #25a898, #14685e); color: #fff; font-size: 12px; font-weight: 700;
  display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 10px 16px -10px rgba(20,104,94,.9);
  transition: transform .25s var(--spring);
}
.tgo-rcp-btn:active { transform: scale(.92); }
.tgo-cancel-btn {
  all: unset; cursor: pointer; padding: 8px 11px; border-radius: 11px;
  background: var(--occ-bg); color: var(--occ-fg); border: 1px solid var(--occ-bd);
  font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; gap: 5px;
  transition: transform .25s var(--spring);
}
.tgo-cancel-btn:active { transform: scale(.92); }
.tgo-cancel-btn:disabled { opacity: .55; cursor: not-allowed; }

.tgo-spin { animation: tgo-rot .8s linear infinite; }
@keyframes tgo-rot { to { transform: rotate(360deg); } }

@media (pointer: coarse) {
  .tgo-in, .tgo-search input { font-size: 16px; }
}
@media (max-width: 380px) {
  .tgo-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
  .tgo-brand p { max-width: 130px; }
  .tgo-card { padding: 14px; }
}
@media (min-width: 640px) {
  .tgo-grid { grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); }
  .tgo-pimg { height: 120px; }
}
`;

export default function TelegramOrderPage() {
    const sessionIdRef = useRef(getClientSessionId());

    const [tables, setTables] = useState(DEFAULT_TABLES);
    const [tableName, setTableName] = useState("");
    const [lockingTable, setLockingTable] = useState(false);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    // Customer Info State
    const [customerName, setCustomerName] = useState("");
    const [customerPhone, setCustomerPhone] = useState("");
    const [note, setNote] = useState("");

    // Cart & Modals State
    const [cart, setCart] = useState([]);
    const [sheetOpen, setSheetOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [cancellingOrderNo, setCancellingOrderNo] = useState(null);
    const [sentReceipt, setSentReceipt] = useState(null);

    // Alert ជូនដំណឹងពេល Admin ចុច Process រួចរាល់
    const [readyAlert, setReadyAlert] = useState(null);
    const notifiedOrdersRef = useRef(new Set());

    // My Orders History & Receipt Modal State
    const [myOrders, setMyOrders] = useState(() => loadCustomerHistory());
    const [historyOpen, setHistoryOpen] = useState(false);
    const [receiptModalOpen, setReceiptModalOpen] = useState(false);
    const [receiptSlipData, setReceiptSlipData] = useState(null);

    // ទាញឈ្មោះ Customer ពី Telegram Mini App ស្វ័យប្រវត្តិ (បើបើកក្នុង Telegram)
    useEffect(() => {
        const wa = window.Telegram?.WebApp;
        if (wa) {
            wa.ready();
            wa.expand();
            const u = wa.initDataUnsafe?.user;
            if (u) {
                const full = [u.first_name, u.last_name].filter(Boolean).join(" ");
                if (full) setCustomerName((prev) => prev || full);
            }
        }
    }, []);

    // Load Tables & Products ពី Server API (ផ្ញើ session_id ដើម្បីស្គាល់តុដែលខ្លួនឯងកំពុងកាន់)
    const fetchMenuAndTables = async () => {
        try {
            const res = await api.get("/public/tg-orders/menu", {
                params: { session_id: sessionIdRef.current },
            });
            const tblList = res?.data?.tables || [];
            const prodList = res?.data?.products || [];
            if (tblList.length > 0) setTables(tblList);
            if (prodList.length > 0) setProducts(prodList);
            return tblList;
        } catch {
            const [tblRes, prodRes] = await Promise.all([
                listTables({ active_only: true }).catch(() => []),
                listproduct().catch(() => []),
            ]);
            const tblList = extractList(tblRes);
            const prodList = extractList(prodRes);
            if (tblList.length > 0) setTables(tblList);
            setProducts(prodList);
            return tblList;
        } finally {
            setLoading(false);
        }
    };

    // ពិនិត្យតុណាខ្លះកំពុង Hold / Locked / Occupied / Reserved
    const selectableTables = useMemo(() => {
        return tables.map((tb) => {
            const nameStr = typeof tb === "string" ? tb : tb?.name || "";
            const rawStatus = String(tb?.status || "available").toLowerCase();
            const isHeld = rawStatus === "hold";
            const isOccupied = rawStatus === "occupied" || rawStatus === "reserved";
            const isBusy = isHeld || isOccupied;

            let busyLabel = "ទំនេរ";
            if (tb?.locked_by_other) {
                busyLabel = "កំពុងរើស";
            } else if (isHeld) {
                busyLabel = "កំពុង Hold";
            } else if (isOccupied) {
                busyLabel = "ជាប់ភ្ញៀវ";
            }

            return {
                ...(typeof tb === "object" ? tb : { id: nameStr, name: nameStr }),
                name: nameStr,
                isBusy,
                busyKind: isHeld ? "hold" : isOccupied ? "occupied" : "free",
                busyLabel,
            };
        });
    }, [tables]);

    // ចាក់សោតុភ្លាមៗពេល Customer ចុចលើតុ (ការពារចុចជាន់គ្នា)
    const handleSelectTable = async (tb, isAuto = false) => {
        if (!tb || tb.isBusy || lockingTable) return;

        const prevTable = tableName;
        setTableName(tb.name);
        setLockingTable(true);

        try {
            await api.post("/public/tg-orders/lock-table", {
                table_name: tb.name,
                session_id: sessionIdRef.current,
            });
        } catch (err) {
            if (!isAuto) {
                alert(
                    err?.response?.data?.message ||
                    `តុ ${tb.name} ទើបត្រូវបានភ្ញៀវផ្សេងជ្រើសរើសមុនបន្តិច!`,
                );
            }
            setTableName(prevTable === tb.name ? "" : prevTable);
            await fetchMenuAndTables();
        } finally {
            setLockingTable(false);
        }
    };

    // ទាញទិន្នន័យពេលបើក App (Lock តុលុះត្រាតែមាន ?table=... នៅលើ URL ប៉ុណ្ណោះ)
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const queryTable = params.get("table") || params.get("table_name") || "";

        fetchMenuAndTables().then((tblList) => {
            if (queryTable && Array.isArray(tblList)) {
                const found = tblList.find(
                    (t) =>
                        String(t?.name || "").toLowerCase() === queryTable.toLowerCase(),
                );
                if (
                    found &&
                    String(found.status || "available").toLowerCase() === "available"
                ) {
                    handleSelectTable({ ...found, isBusy: false }, true);
                }
            }
        });

        const timer = setInterval(fetchMenuAndTables, 4000);
        return () => clearInterval(timer);
    }, []);

    // ដោះសោតុភ្លាមៗពេលភ្ញៀវបិទ Mini App ឬចាកចេញពីទំព័រ (ដោយមិនទាន់បានផ្ញើ Order)
    useEffect(() => {
        const releaseCurrentLock = () => {
            if (!tableName) return;
            const baseUrl = String(api.defaults?.baseURL || "/api").replace(
                /\/$/,
                "",
            );
            const url = `${baseUrl}/public/tg-orders/unlock-table`;
            const payload = JSON.stringify({
                session_id: sessionIdRef.current,
                table_name: tableName,
            });

            if (navigator.sendBeacon) {
                const blob = new Blob([payload], { type: "application/json" });
                navigator.sendBeacon(url, blob);
            } else {
                fetch(url, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: payload,
                    keepalive: true,
                }).catch(() => { });
            }
        };

        window.addEventListener("pagehide", releaseCurrentLock);
        window.addEventListener("beforeunload", releaseCurrentLock);
        return () => {
            window.removeEventListener("pagehide", releaseCurrentLock);
            window.removeEventListener("beforeunload", releaseCurrentLock);
        };
    }, [tableName]);

    // បើតុដែលកំពុងរើសត្រូវបានអ្នកផ្សេងយក ឬចប់ Hold -> សម្អាតការជ្រើសរើស (មិន Auto-lock តុថ្មីដោយឯកឯងទេ)
    useEffect(() => {
        if (loading || lockingTable || !tableName) return;
        const current = selectableTables.find(
            (tb) => String(tb.name).toLowerCase() === String(tableName).toLowerCase(),
        );
        if (current && current.isBusy) {
            setTableName("");
        }
    }, [selectableTables, tableName, loading, lockingTable]);

    // តាមដានពេល Admin ចុច Process លើ Order ដែលកំពុង Hold -> Alert ប្រាប់ភ្ញៀវ & សម្អាត Data ចាស់
    useEffect(() => {
        if (!myOrders.length || !selectableTables.length) return;

        const completedList = [];
        const remainingOrders = [];

        myOrders.forEach((ord) => {
            if (ord.status !== "pending") return;

            const matchedTbl = selectableTables.find(
                (t) =>
                    String(t.name).toLowerCase() ===
                    String(ord.table_name || "").toLowerCase(),
            );

            const createdMs = new Date(ord.created_at || 0).getTime();
            const elapsedMs = Date.now() - createdMs;

            if (matchedTbl && !matchedTbl.isBusy && elapsedMs > 4000) {
                completedList.push(ord);
            } else {
                remainingOrders.push(ord);
            }
        });

        if (completedList.length > 0) {
            setMyOrders(remainingOrders);
            localStorage.setItem(
                CUSTOMER_HISTORY_KEY,
                JSON.stringify(remainingOrders),
            );

            const latestDone = completedList[0];
            if (
                sentReceipt &&
                completedList.some((o) => o.order_no === sentReceipt.order_no)
            ) {
                setSentReceipt(null);
            }

            if (!notifiedOrdersRef.current.has(latestDone.order_no)) {
                notifiedOrdersRef.current.add(latestDone.order_no);
                setReadyAlert({
                    order_no: latestDone.order_no,
                    table_name: latestDone.table_name,
                    total: latestDone.total,
                });

                try {
                    window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred?.(
                        "success",
                    );
                } catch {
                    // ignore if not in Telegram WebApp
                }
            }
        }
    }, [selectableTables, myOrders, sentReceipt]);

    // បិទ Alert ស្វ័យប្រវត្តិក្រោយ 8 វិនាទី
    useEffect(() => {
        if (!readyAlert) return;
        const t = setTimeout(() => setReadyAlert(null), 8000);
        return () => clearTimeout(t);
    }, [readyAlert]);

    const filteredProducts = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return products;
        return products.filter((p) =>
            [p.name, p.title, p.sku, p.barcode].some((v) =>
                String(v ?? "")
                    .toLowerCase()
                    .includes(q),
            ),
        );
    }, [products, search]);

    const cartQty = useMemo(() => {
        const m = {};
        cart.forEach((it) => {
            m[String(it.id)] = it.qty;
        });
        return m;
    }, [cart]);

    const addToOrder = (p) => {
        const unitPrice = priceOf(p);
        const name = p.name || p.title || `Product #${p.id}`;
        const sku = p.sku || p.barcode || `ID #${p.id}`;
        const image = resolveProductImage(p);

        setCart((prev) => {
            const idx = prev.findIndex((it) => String(it.id) === String(p.id));
            if (idx !== -1) {
                const next = [...prev];
                next[idx] = {
                    ...next[idx],
                    qty: next[idx].qty + 1,
                    image: next[idx].image || image,
                };
                return next;
            }
            return [
                ...prev,
                { id: p.id, name, sku, image, price: unitPrice, qty: 1 },
            ];
        });
    };

    const changeQty = (id, delta) => {
        setCart((prev) =>
            prev
                .map((it) =>
                    String(it.id) === String(id) ? { ...it, qty: it.qty + delta } : it,
                )
                .filter((it) => it.qty > 0),
        );
    };

    const totalQty = useMemo(
        () => cart.reduce((s, it) => s + Number(it.qty || 1), 0),
        [cart],
    );
    const subtotal = useMemo(
        () =>
            cart.reduce(
                (s, it) => s + Number(it.price || 0) * Number(it.qty || 1),
                0,
            ),
        [cart],
    );

    // បើកមើល Receipt របស់ Order ណាមួយ
    const openReceiptForOrder = (ord) => {
        if (!ord) return;
        const rawItems = Array.isArray(ord.items) ? ord.items : [];
        const mappedItems = rawItems.map((it, idx) => {
            const qty = Number(it.qty ?? it.quantity ?? 1);
            const unitPrice = Number(it.price ?? it.unit_price ?? 0);
            return {
                product_id: it.id ?? idx + 1,
                product_name: it.name || `Item #${idx + 1}`,
                unit_price: Number(unitPrice.toFixed(2)),
                quantity: qty,
                total_price: Number((unitPrice * qty).toFixed(2)),
            };
        });

        const sub = Number(
            ord.subtotal ?? mappedItems.reduce((s, i) => s + i.total_price, 0),
        );
        const tot = Number(ord.total ?? sub);

        setReceiptSlipData({
            is_check_bill: true,
            order_number: ord.order_no,
            invoice_number: `RCP-${ord.order_no}`,
            created_at: ord.created_at || new Date().toISOString(),
            customer_name: ord.customer_name || "Telegram Customer",
            customer_phone: ord.customer_phone || "",
            order_type: "pos_hold",
            table_name: ord.table_name || null,
            subtotal: Number(sub.toFixed(2)),
            discount_amount: 0,
            tax_amount: 0,
            delivery_fee: 0,
            total_amount: Number(tot.toFixed(2)),
            payment_method: "HOLD / PAY AT COUNTER",
            amount_paid: 0,
            change_amount: 0,
            items: mappedItems,
        });

        setHistoryOpen(false);
        setReceiptModalOpen(true);
    };

    // Customer ចុច Send Order -> បាញ់ទៅ Server API (/public/tg-orders)
    const handleCustomerSendOrder = async (e) => {
        e.preventDefault();
        if (cart.length === 0) return;

        const matchedTable = selectableTables.find(
            (t) => String(t.name).toLowerCase() === String(tableName).toLowerCase(),
        );

        if (!matchedTable || matchedTable.isBusy) {
            alert("សូមជ្រើសរើសតុទំនេរជាមុនសិន! (Please select an available table)");
            return;
        }

        setSubmitting(true);
        try {
            const orderNo = makeOrderNo();
            const apiPayload = {
                session_id: sessionIdRef.current,
                order_number: orderNo,
                table_id: typeof matchedTable.id === "number" ? matchedTable.id : null,
                table_name: matchedTable.name,
                customer_name: customerName.trim() || "Telegram Customer",
                customer_phone: customerPhone.trim() || "000000000",
                note: note.trim()
                    ? `[Telegram] ${note.trim()}`
                    : "Ordered via Telegram Mini App",
                subtotal: Number(subtotal.toFixed(2)),
                total_amount: Number(subtotal.toFixed(2)),
                items: cart.map((it) => ({
                    product_id: it.id,
                    product_name: it.name,
                    unit_price: Number(it.price || 0),
                    quantity: Number(it.qty || 1),
                    total_price: Number(
                        (Number(it.price || 0) * Number(it.qty || 1)).toFixed(2),
                    ),
                })),
            };

            await api.post("/public/tg-orders", apiPayload);

            const localReceipt = {
                order_no: orderNo,
                order_type: "pos_hold",
                table_name: matchedTable.name,
                status: "pending",
                customer_name: customerName.trim() || "Telegram Customer",
                customer_phone: customerPhone.trim(),
                subtotal,
                total: subtotal,
                items: cart,
                created_at: new Date().toISOString(),
            };

            const activeOnly = myOrders.filter((o) => o.status === "pending");
            const nextHistory = [localReceipt, ...activeOnly];
            setMyOrders(nextHistory);
            localStorage.setItem(CUSTOMER_HISTORY_KEY, JSON.stringify(nextHistory));

            // Update status តុភ្លាមៗក្នុង UI
            setTables((prev) =>
                prev.map((tb) =>
                    String(tb.name).toLowerCase() ===
                        String(matchedTable.name).toLowerCase()
                        ? { ...tb, status: "hold" }
                        : tb,
                ),
            );

            setTableName("");
            setSentReceipt(localReceipt);
            setCart([]);
            setNote("");
            setSheetOpen(false);
        } catch (err) {
            alert(
                err?.response?.data?.message ||
                "មិនអាចផ្ញើ Order បានទេ សូមព្យាយាមម្តងទៀត!",
            );
            fetchMenuAndTables();
        } finally {
            setSubmitting(false);
        }
    };

    // Cancel Order -> ដោះ Hold តុនៅ Server និងលុបចេញពី My Orders
    const handleCancelOrder = async (ord) => {
        if (!ord?.order_no) return;
        if (
            !window.confirm(
                `តើអ្នកពិតជាចង់បោះបង់ការកម្ម៉ង់ ${ord.order_no} (${ord.table_name}) មែនទេ?`,
            )
        ) {
            return;
        }

        setCancellingOrderNo(ord.order_no);
        try {
            await api.post(`/public/tg-orders/${ord.order_no}/complete-hold`);

            const nextHistory = myOrders.filter(
                (item) => item.order_no !== ord.order_no,
            );
            setMyOrders(nextHistory);
            localStorage.setItem(CUSTOMER_HISTORY_KEY, JSON.stringify(nextHistory));

            if (sentReceipt?.order_no === ord.order_no) {
                setSentReceipt(null);
            }

            await fetchMenuAndTables();
        } catch (err) {
            alert(
                err?.response?.data?.message ||
                "មិនអាចបោះបង់ Order បានទេ សូមព្យាយាមម្តងទៀត!",
            );
        } finally {
            setCancellingOrderNo(null);
        }
    };

    // សម្អាតប្រវត្តិ My Orders ទាំងអស់នៅលើទូរសព្ទ
    const handleClearHistory = () => {
        if (!window.confirm("តើអ្នកពិតជាចង់លុបប្រវត្តិការកម្ម៉ង់ទាំងអស់មែនទេ?")) {
            return;
        }
        setMyOrders([]);
        localStorage.removeItem(CUSTOMER_HISTORY_KEY);
    };

    const formatTime = (iso) => {
        const d = new Date(iso);
        return Number.isNaN(d.getTime())
            ? ""
            : d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    };

    const getItemImage = (it) => {
        if (it?.image) return it.image;
        const found = products.find((p) => String(p.id) === String(it?.id));
        return found ? resolveProductImage(found) : "";
    };

    // អេក្រង់បង្ហាញពេលភ្ញៀវផ្ញើ Order រួចរាល់ + ប៊ូតុងចុចមើល Receipt & Cancel Order
    if (sentReceipt) {
        const isCancellingThis = cancellingOrderNo === sentReceipt.order_no;
        return (
            <div
                className="tgo"
                style={{ display: "grid", placeItems: "center", padding: 18 }}
            >
                <style>{css}</style>
                <div
                    className="tgo-card"
                    style={{
                        maxWidth: 410,
                        width: "100%",
                        textAlign: "center",
                        padding: "24px 18px",
                    }}
                >
                    <CheckCircle2
                        size={52}
                        color="#15803d"
                        style={{ margin: "0 auto 10px" }}
                    />
                    <h2 style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 800 }}>
                        បានផ្ញើការកម្ម៉ង់ជោគជ័យ!
                    </h2>
                    <p
                        style={{
                            margin: "0 0 12px",
                            fontSize: 12.5,
                            color: "var(--muted)",
                        }}
                    >
                        លេខវិក្កយបត្រ · <strong>{sentReceipt.order_no}</strong>
                    </p>

                    <div
                        style={{
                            background: "var(--mint)",
                            color: "var(--teal-d)",
                            padding: "11px 12px",
                            borderRadius: 12,
                            fontSize: 12.5,
                            fontWeight: 700,
                            marginBottom: 14,
                            lineHeight: 1.5,
                        }}
                    >
                        🪑 {sentReceipt.table_name} · សរុប $
                        {Number(sentReceipt.total).toFixed(2)}
                        {sentReceipt.customer_name && (
                            <div style={{ fontSize: 11.5 }}>
                                👤 {sentReceipt.customer_name}
                                {sentReceipt.customer_phone
                                    ? ` (${sentReceipt.customer_phone})`
                                    : ""}
                            </div>
                        )}
                        <div style={{ fontSize: 11, fontWeight: 600, marginTop: 3 }}>
                            តុរបស់អ្នកត្រូវបាន Hold រួចរាល់ បុគ្គលិកកំពុងរៀបចំជូន!
                        </div>
                    </div>

                    <div style={{ display: "grid", gap: 8 }}>
                        <button
                            type="button"
                            className="tgo-send"
                            style={{ width: "100%" }}
                            onClick={() => openReceiptForOrder(sentReceipt)}
                        >
                            <Receipt size={17} /> មើលវិក្កយបត្រ (View Receipt)
                        </button>

                        <button
                            type="button"
                            className="tgo-send outline"
                            style={{ width: "100%" }}
                            onClick={() => setSentReceipt(null)}
                        >
                            កម្ម៉ង់បន្ថែម (Order More)
                        </button>

                        <button
                            type="button"
                            className="tgo-send danger"
                            style={{ width: "100%" }}
                            disabled={isCancellingThis}
                            onClick={() => handleCancelOrder(sentReceipt)}
                        >
                            {isCancellingThis ? (
                                <Loader2 size={17} className="tgo-spin" />
                            ) : (
                                <XCircle size={17} />
                            )}
                            <span>
                                {isCancellingThis
                                    ? "កំពុងបោះបង់..."
                                    : "បោះបង់ការកម្ម៉ង់ (Cancel Order)"}
                            </span>
                        </button>
                    </div>
                </div>

                <PosInvoiceModal
                    isOpen={receiptModalOpen}
                    onClose={() => setReceiptModalOpen(false)}
                    invoiceData={receiptSlipData}
                    shopInfo={SHOP_INFO}
                    autoPrint={false}
                />
            </div>
        );
    }

    return (
        <div className="tgo">
            <style>{css}</style>

            {/* Alert ជូនដំណឹងភ្លាមៗពេល Admin ចុច Process រួចរាល់ */}
            {readyAlert && (
                <div className="tgo-toast" role="alert">
                    <div className="tgo-toast-ico">
                        <BellRing size={20} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 800, fontSize: 13.5, lineHeight: 1.3 }}>
                            បានរៀបចំ និងគិតលុយរួចរាល់!
                        </div>
                        <div style={{ fontSize: 12, opacity: 0.95, marginTop: 2 }}>
                            ការកម្ម៉ង់ <strong>{readyAlert.order_no}</strong> (
                            {readyAlert.table_name}) សរុប $
                            {Number(readyAlert.total || 0).toFixed(2)} ត្រូវបានបញ្ចប់នៅ POS។
                        </div>
                    </div>
                    <button
                        type="button"
                        className="tgo-toast-close"
                        onClick={() => setReadyAlert(null)}
                        aria-label="Close alert"
                    >
                        <X size={15} />
                    </button>
                </div>
            )}

            {/* Top Customer Header */}
            <header className="tgo-head">
                <div className="tgo-brand">
                    <div className="tgo-logo">
                        <Utensils size={20} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <h1>កម្ម៉ង់ម្ហូប & ភេសជ្ជៈ</h1>
                        <p>
                            {customerName
                                ? `សួស្តី, ${customerName}`
                                : "ជ្រើសរើសតុ និងបំពេញព័ត៌មានខាងក្រោម"}
                        </p>
                    </div>
                </div>

                <div className="tgo-head-r">
                    {tableName && (
                        <span className="tgo-tbl-pill">
                            <Utensils size={11} /> {tableName}
                        </span>
                    )}
                    <button
                        type="button"
                        className="tgo-hist-btn"
                        onClick={() => setHistoryOpen(true)}
                    >
                        <History size={13} />
                        <span>My Orders</span>
                        {myOrders.length > 0 && (
                            <span className="tgo-hist-cnt">{myOrders.length}</span>
                        )}
                    </button>
                </div>
            </header>

            <main className="tgo-wrap">
                {/* Step 1: Select Table */}
                <section className="tgo-card">
                    <div className="tgo-ctitle">
                        <span>
                            <Utensils size={15} /> ១. ជ្រើសរើសតុ (Select Table)
                        </span>
                        <span className="tgo-badge">
                            {selectableTables.filter((t) => !t.isBusy).length} ទំនេរ
                        </span>
                    </div>

                    <div className="tgo-tables">
                        {selectableTables.map((tb) => {
                            const on =
                                !tb.isBusy &&
                                String(tb.name).toLowerCase() ===
                                String(tableName).toLowerCase();
                            return (
                                <button
                                    key={tb.id ?? tb.name}
                                    type="button"
                                    disabled={tb.isBusy}
                                    className={`tgo-tbl${on ? " on" : ""}${tb.isBusy ? ` busy ${tb.busyKind}` : ""}`}
                                    onClick={() => !tb.isBusy && handleSelectTable(tb, false)}
                                >
                                    <span className="tgo-tbl-ico">
                                        {tb.isBusy ? <Lock size={12} /> : <Utensils size={12} />}
                                    </span>
                                    <span style={{ minWidth: 0 }}>
                                        <b>{tb.name}</b>
                                        <small>{tb.busyLabel}</small>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Step 2: Customer Information */}
                <section className="tgo-card">
                    <div className="tgo-ctitle">
                        <span>
                            <User size={15} /> ២. ព័ត៌មានអតិថិជន (Customer Information)
                        </span>
                        <span className="tgo-badge">Optional</span>
                    </div>

                    <div className="tgo-cgrid">
                        <div className="tgo-field">
                            <User size={14} />
                            <input
                                className="tgo-in"
                                type="text"
                                placeholder="ឈ្មោះអតិថិជន (Customer Name)"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                            />
                        </div>

                        <div className="tgo-field">
                            <Phone size={14} />
                            <input
                                className="tgo-in"
                                type="tel"
                                inputMode="tel"
                                placeholder="លេខទូរសព្ទ (012 345 678)"
                                value={customerPhone}
                                onChange={(e) => setCustomerPhone(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="tgo-field" style={{ marginTop: 8 }}>
                        <FileText size={14} />
                        <input
                            className="tgo-in"
                            type="text"
                            placeholder="កំណត់ចំណាំ (ឧ. មិនយកស្ករ, ថែមទឹកកក...)"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                        />
                    </div>
                </section>

                {/* Step 3: Pick Products */}
                <section className="tgo-card">
                    <div className="tgo-ctitle">
                        <span>
                            <ShoppingBag size={15} /> ៣. ជ្រើសរើសទំនិញ (Menu)
                        </span>
                        <span className="tgo-badge">{filteredProducts.length} មុខ</span>
                    </div>

                    <div className="tgo-search">
                        <Search size={15} />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ស្វែងរកឈ្មោះម្ហូប ឬភេសជ្ជៈ..."
                        />
                        {search && (
                            <button
                                type="button"
                                className="tgo-x"
                                onClick={() => setSearch("")}
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    {loading ? (
                        <div
                            style={{
                                textAlign: "center",
                                padding: 36,
                                color: "var(--muted)",
                            }}
                        >
                            <Loader2
                                size={24}
                                className="tgo-spin"
                                style={{ margin: "0 auto 6px" }}
                            />
                            កំពុងទាញយកបញ្ជីមុខទំនិញ...
                        </div>
                    ) : (
                        <div className="tgo-grid">
                            {filteredProducts.map((p) => {
                                const pr = priceOf(p);
                                const name = p.name || p.title || `#${p.id}`;
                                const inCart = cartQty[String(p.id)] || 0;
                                const stock = stockOf(p);
                                return (
                                    <div
                                        key={p.id}
                                        className={`tgo-pcard${inCart > 0 ? " in" : ""}`}
                                    >
                                        <div className="tgo-pimg" onClick={() => addToOrder(p)}>
                                            <ProductImage src={resolveProductImage(p)} name={name} />
                                            {inCart > 0 && (
                                                <span className="tgo-pqty">{qtyText(inCart)}</span>
                                            )}
                                            <span className={`tgo-pstock${stock <= 0 ? " out" : ""}`}>
                                                ស្តុក {qtyText(stock)}
                                            </span>
                                        </div>
                                        <div className="tgo-pinfo">
                                            <div className="tgo-pname" title={name}>
                                                {name}
                                            </div>
                                            <div className="tgo-prow">
                                                <span className="tgo-price">${pr.toFixed(2)}</span>
                                                {inCart > 0 ? (
                                                    <div className="tgo-stepper">
                                                        <button
                                                            type="button"
                                                            onClick={() => changeQty(p.id, -1)}
                                                        >
                                                            <Minus size={12} />
                                                        </button>
                                                        <span>{qtyText(inCart)}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => changeQty(p.id, 1)}
                                                        >
                                                            <Plus size={12} />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className="tgo-add"
                                                        onClick={() => addToOrder(p)}
                                                    >
                                                        <Plus size={15} strokeWidth={2.5} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </main>

            {/* Bottom Floating Cart Bar */}
            {totalQty > 0 && (
                <div className="tgo-bar" onClick={() => setSheetOpen(true)}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <ShoppingBag size={20} />
                        <div>
                            <div style={{ fontWeight: 800, fontSize: 13.5 }}>
                                {qtyText(totalQty)} មុខ · {tableName || "សូមរើសតុ"}
                            </div>
                            <div style={{ fontSize: 11, opacity: 0.9 }}>
                                ចុចដើម្បីពិនិត្យ និងផ្ញើ Order (Hold តុ)
                            </div>
                        </div>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 16 }}>
                        ${subtotal.toFixed(2)}
                    </div>
                </div>
            )}

            {/* Customer Confirm & Send Hold Sheet */}
            {sheetOpen && (
                <div className="tgo-ovl" onClick={() => setSheetOpen(false)}>
                    <form
                        className="tgo-sheet"
                        onSubmit={handleCustomerSendOrder}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800 }}>
                                បញ្ជាក់ការកម្ម៉ង់ ({tableName || "មិនទាន់រើសតុ"})
                            </h3>
                            <button
                                type="button"
                                style={{ all: "unset", cursor: "pointer", padding: 4 }}
                                onClick={() => setSheetOpen(false)}
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div
                            style={{
                                display: "grid",
                                gap: 8,
                                maxHeight: 240,
                                overflowY: "auto",
                            }}
                        >
                            {cart.map((it) => (
                                <div
                                    key={it.id}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: 10,
                                        padding: "8px 10px",
                                        borderRadius: 12,
                                        background: "var(--surface-2)",
                                        border: "1px solid var(--line)",
                                    }}
                                >
                                    <ProductImage
                                        src={getItemImage(it)}
                                        name={it.name}
                                        className="tgo-thumb"
                                    />

                                    <div style={{ minWidth: 0, flex: 1 }}>
                                        <div
                                            style={{
                                                fontWeight: 700,
                                                fontSize: 13,
                                                whiteSpace: "nowrap",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                            }}
                                        >
                                            {it.name}
                                        </div>
                                        <div style={{ fontSize: 11.5, color: "var(--muted)" }}>
                                            ${Number(it.price).toFixed(2)} × {qtyText(it.qty)}
                                        </div>
                                    </div>

                                    <div className="tgo-stepper">
                                        <button type="button" onClick={() => changeQty(it.id, -1)}>
                                            <Minus size={11} />
                                        </button>
                                        <span>{qtyText(it.qty)}</span>
                                        <button type="button" onClick={() => changeQty(it.id, 1)}>
                                            <Plus size={11} />
                                        </button>
                                    </div>

                                    <button
                                        type="button"
                                        style={{
                                            all: "unset",
                                            cursor: "pointer",
                                            color: "var(--bad-fg)",
                                            padding: 4,
                                        }}
                                        onClick={() => changeQty(it.id, -it.qty)}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="tgo-cgrid">
                            <div className="tgo-field">
                                <User size={13} />
                                <input
                                    className="tgo-in"
                                    placeholder="ឈ្មោះអតិថិជន"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                />
                            </div>
                            <div className="tgo-field">
                                <Phone size={13} />
                                <input
                                    className="tgo-in"
                                    placeholder="លេខទូរសព្ទ"
                                    value={customerPhone}
                                    onChange={(e) => setCustomerPhone(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="tgo-field">
                            <FileText size={13} />
                            <input
                                className="tgo-in"
                                placeholder="កំណត់ចំណាំ (ឧ. មិនយកស្ករ, ថែមទឹកកក...)"
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                            />
                        </div>

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                padding: "10px 12px",
                                borderRadius: 11,
                                background: "var(--mint)",
                                color: "var(--teal-d)",
                                fontWeight: 800,
                                fontSize: 15,
                            }}
                        >
                            <span>សរុបរួម (Total)</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>

                        <button
                            type="submit"
                            className="tgo-send"
                            disabled={submitting || !tableName}
                        >
                            {submitting ? (
                                <Loader2 size={17} className="tgo-spin" />
                            ) : (
                                <Send size={16} />
                            )}
                            <span>
                                {submitting ? "កំពុងផ្ញើ..." : `Send Order (${tableName || "រើសតុ"})`}
                            </span>
                        </button>
                    </form>
                </div>
            )}

            {/* My Orders History Modal (បង្ហាញតែ Order កំពុងដំណើរការបច្ចុប្បន្ន) */}
            {historyOpen && (
                <div className="tgo-ovl" onClick={() => setHistoryOpen(false)}>
                    <div className="tgo-sheet" onClick={(e) => e.stopPropagation()}>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: 8,
                            }}
                        >
                            <h3
                                style={{
                                    margin: 0,
                                    fontSize: 15.5,
                                    fontWeight: 800,
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 7,
                                }}
                            >
                                <History size={17} color="#1f8a7d" /> ការកម្ម៉ង់កំពុងដំណើរការ
                                (Active Orders)
                            </h3>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                {myOrders.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={handleClearHistory}
                                        style={{
                                            all: "unset",
                                            cursor: "pointer",
                                            padding: "5px 10px",
                                            borderRadius: 9,
                                            background: "var(--occ-bg)",
                                            color: "var(--occ-fg)",
                                            fontSize: 11.5,
                                            fontWeight: 700,
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 4,
                                        }}
                                    >
                                        <Trash2 size={13} /> Clear
                                    </button>
                                )}
                                <button
                                    type="button"
                                    style={{ all: "unset", cursor: "pointer", padding: 4 }}
                                    onClick={() => setHistoryOpen(false)}
                                >
                                    <X size={19} />
                                </button>
                            </div>
                        </div>

                        {myOrders.length === 0 ? (
                            <div
                                style={{
                                    textAlign: "center",
                                    padding: "28px 12px",
                                    color: "var(--muted)",
                                    fontSize: 12.5,
                                }}
                            >
                                <ShoppingBag
                                    size={28}
                                    style={{ margin: "0 auto 8px", opacity: 0.5 }}
                                />
                                <div>មិនមានការកម្ម៉ង់កំពុងរង់ចាំទេ</div>
                            </div>
                        ) : (
                            <div
                                style={{
                                    display: "grid",
                                    gap: 9,
                                    maxHeight: "65vh",
                                    overflowY: "auto",
                                }}
                            >
                                {myOrders.map((ord) => {
                                    const isCancelling = cancellingOrderNo === ord.order_no;

                                    return (
                                        <div key={ord.order_no} className="tgo-ord-item">
                                            <div className="tgo-ord-top">
                                                <div>
                                                    <strong style={{ fontSize: 13 }}>
                                                        {ord.order_no}
                                                    </strong>
                                                    <span
                                                        style={{
                                                            marginLeft: 7,
                                                            padding: "2px 8px",
                                                            borderRadius: 99,
                                                            fontSize: 10.5,
                                                            fontWeight: 700,
                                                            background: "var(--mint)",
                                                            color: "var(--teal-d)",
                                                        }}
                                                    >
                                                        🪑 {ord.table_name}
                                                    </span>
                                                </div>

                                                <span className="tgo-status-pill">
                                                    កំពុង Hold / រៀបចំ
                                                </span>
                                            </div>

                                            <div style={{ fontSize: 11.5, color: "var(--muted)" }}>
                                                👤 {ord.customer_name}
                                                {ord.customer_phone ? ` · ${ord.customer_phone}` : ""}
                                                {" · "}
                                                <Clock size={11} style={{ verticalAlign: -1 }} />{" "}
                                                {formatTime(ord.created_at)}
                                            </div>

                                            <div
                                                style={{
                                                    display: "grid",
                                                    gap: 6,
                                                    fontSize: 12,
                                                    color: "var(--text)",
                                                    background: "#fff",
                                                    padding: "8px 9px",
                                                    borderRadius: 10,
                                                    border: "1px solid var(--line)",
                                                }}
                                            >
                                                {(ord.items || []).map((it, idx) => (
                                                    <div
                                                        key={`${it.id}-${idx}`}
                                                        style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "space-between",
                                                            gap: 8,
                                                        }}
                                                    >
                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: 8,
                                                                minWidth: 0,
                                                            }}
                                                        >
                                                            <ProductImage
                                                                src={getItemImage(it)}
                                                                name={it.name}
                                                                className="tgo-thumb"
                                                            />
                                                            <span
                                                                style={{
                                                                    whiteSpace: "nowrap",
                                                                    overflow: "hidden",
                                                                    textOverflow: "ellipsis",
                                                                }}
                                                            >
                                                                {it.name} × {qtyText(it.qty)}
                                                            </span>
                                                        </div>
                                                        <strong style={{ flexShrink: 0 }}>
                                                            ${(Number(it.price) * Number(it.qty)).toFixed(2)}
                                                        </strong>
                                                    </div>
                                                ))}
                                            </div>

                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "space-between",
                                                    gap: 8,
                                                    paddingTop: 2,
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        fontWeight: 800,
                                                        fontSize: 14,
                                                        color: "var(--teal-d)",
                                                    }}
                                                >
                                                    សរុប: ${Number(ord.total || 0).toFixed(2)}
                                                </div>

                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 6,
                                                    }}
                                                >
                                                    <button
                                                        type="button"
                                                        className="tgo-cancel-btn"
                                                        disabled={isCancelling}
                                                        onClick={() => handleCancelOrder(ord)}
                                                    >
                                                        {isCancelling ? (
                                                            <Loader2 size={13} className="tgo-spin" />
                                                        ) : (
                                                            <XCircle size={13} />
                                                        )}
                                                        <span>Cancel</span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="tgo-rcp-btn"
                                                        onClick={() => openReceiptForOrder(ord)}
                                                    >
                                                        <Printer size={13} /> មើល Receipt
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Receipt / Slip Modal */}
            <PosInvoiceModal
                isOpen={receiptModalOpen}
                onClose={() => setReceiptModalOpen(false)}
                invoiceData={receiptSlipData}
                shopInfo={SHOP_INFO}
                autoPrint={false}
            />
        </div>
    );
}