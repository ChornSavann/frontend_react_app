// src/pages/hr/EmployeeCardModal.jsx
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, Printer } from "lucide-react";
import { getAssetUrl } from "../../services/api";
import { listStores } from "../../services/storeService";

// - រក្សាទំហំកាត CR80 (54mm × 85.6mm) និងច្បាប់ @media print ទាំងអស់ ដូចដើម
const cardCss = `
.ec-backdrop {
  position: fixed; inset: 0; z-index: 1300;
  background: rgba(5, 22, 20, .68); backdrop-filter: blur(6px);
  display: grid; place-items: center; padding: 16px; overflow-y: auto;
  animation: ec-fade .25s ease;
}
@keyframes ec-fade { from { opacity: 0; } }

.ec-modal {
  --ec-ease: cubic-bezier(.22,1,.36,1); --ec-spring: cubic-bezier(.34,1.45,.64,1);
  background:
    radial-gradient(420px 220px at 100% 0%, rgba(45,212,191,.14), transparent 70%),
    #f1f7f5;
  border-radius: 26px; width: 100%; max-width: 940px; max-height: 92vh; display: flex; flex-direction: column;
  border: 1px solid #d5e6e1; box-shadow: 0 34px 70px -16px rgba(0,0,0,.5); overflow: hidden;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  animation: ec-pop .45s var(--ec-spring);
}
@keyframes ec-pop { from { opacity: 0; transform: translateY(18px) scale(.95); } to { opacity: 1; transform: none; } }
.ec-modal.is-single { max-width: 600px; }

/* ---------- header ---------- */
.ec-head {
  padding: 16px 22px; color: #fff; flex-shrink: 0;
  background: radial-gradient(240px 100px at 100% 0%, rgba(200,241,105,.26), transparent 65%), linear-gradient(135deg, #25a898, #0f5b52);
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
}
.ec-head h3 { margin: 0; font-size: 16px; font-weight: 800; color: #fff; letter-spacing: -.2px; line-height: 1.4; }
.ec-head p { margin: 2px 0 0; font-size: 12.5px; color: rgba(255,255,255,.88); }
.ec-head-acts { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.ec-print-btn {
  all: unset; box-sizing: border-box; cursor: pointer; position: relative; overflow: hidden; min-height: 40px; padding: 0 16px;
  border-radius: 12px; display: inline-flex; align-items: center; gap: 7px; font-size: 13px; font-weight: 700; color: #0b4b44; background: #fff;
  box-shadow: 0 12px 20px -10px rgba(0,0,0,.45); transition: transform .25s var(--ec-ease), box-shadow .3s;
}
.ec-print-btn::after { content: ""; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; transform: skewX(-20deg); background: linear-gradient(90deg, transparent, rgba(31,138,125,.22), transparent); transition: left .8s var(--ec-ease); }
.ec-print-btn:hover { transform: translateY(-2px); }
.ec-print-btn:hover::after { left: 130%; }
.ec-print-btn:active { transform: scale(.96); }
.ec-close {
  all: unset; cursor: pointer; width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center;
  color: #fff; background: rgba(255,255,255,.18); transition: background-color .2s, transform .35s var(--ec-spring);
}
.ec-close:hover { background: rgba(255,255,255,.32); transform: rotate(90deg); }
.ec-print-btn:focus-visible, .ec-close:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }

.ec-body {
  padding: 24px 20px 28px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; align-items: center; gap: 24px;
}

/* ---------- Pair: Front + Back ---------- */
.ec-pair {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 18px; padding: 18px; border-radius: 22px;
  background: rgba(255,255,255,.75); border: 1px dashed #b9d9cf; break-inside: avoid; page-break-inside: avoid;
  animation: ec-rise .65s var(--ec-ease) backwards;
}
.ec-pair:nth-child(1) { animation-delay: .08s; } .ec-pair:nth-child(2) { animation-delay: .16s; }
.ec-pair:nth-child(3) { animation-delay: .24s; } .ec-pair:nth-child(n+4) { animation-delay: .3s; }
@keyframes ec-rise { from { opacity: 0; transform: translate3d(0,18px,0) scale(.97); } to { opacity: 1; transform: none; } }
.ec-modal.is-single .ec-pair { background: transparent; border: none; padding: 0; gap: 26px; }

/* ===== CR80 Card (54mm x 85.6mm) ===== */
.ec-card {
  width: 54mm; height: 85.6mm; background: #fff; border-radius: 4mm; overflow: hidden; position: relative; display: flex; flex-direction: column;
  box-shadow: 0 2px 4px rgba(15,45,46,.1), 0 22px 36px -14px rgba(15,45,46,.38);
  border: 0.25mm solid #dcebe6; color: #0f1f1d; box-sizing: border-box;
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
  transition: transform .45s var(--ec-ease), box-shadow .45s var(--ec-ease);
}
@media screen and (hover: hover) {
  .ec-card:hover { transform: translateY(-5px) rotate(-.6deg); box-shadow: 0 4px 8px rgba(15,45,46,.12), 0 32px 46px -14px rgba(15,45,46,.5); }
  .ec-card.ec-back:hover { transform: translateY(-5px) rotate(.6deg); }
}

/* ---------- FRONT ---------- */
.ec-front-top {
  position: relative; overflow: hidden; flex-shrink: 0; color: #fff; text-align: center; padding: 3.8mm 3mm 10mm;
  background: linear-gradient(145deg, #0d3d38 0%, #14786d 60%, #1f9a8b 100%);
}
.ec-front-top::before {
  content: ""; position: absolute; width: 26mm; height: 26mm; border-radius: 50%; top: -13mm; right: -9mm;
  background: radial-gradient(circle, rgba(200,241,105,.42), rgba(200,241,105,0) 68%);
}
.ec-front-top::after {
  content: ""; position: absolute; width: 22mm; height: 22mm; border-radius: 50%; bottom: -12mm; left: -8mm;
  background: rgba(255,255,255,.1);
}
.ec-company { position: relative; z-index: 1; font-size: 9pt; font-weight: 800; letter-spacing: .5px; text-transform: uppercase; }
.ec-subtitle { position: relative; z-index: 1; font-size: 5.6pt; opacity: .9; margin-top: .5mm; letter-spacing: .2px; }

.ec-photo {
  width: 18mm; height: 18mm; min-width: 18mm; min-height: 18mm; border-radius: 50%; margin: -9mm auto 0;
  border: 1.2mm solid #fff; background: linear-gradient(145deg, #e6f4ef, #cfe9e1); color: #14786d; overflow: hidden; display: grid; place-items: center;
  font-size: 12pt; font-weight: 800; flex-shrink: 0; position: relative; z-index: 2; box-sizing: border-box;
  box-shadow: 0 0 0 .5mm #c8f169, 0 4px 10px rgba(0,0,0,.2);
}
.ec-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }

.ec-front-body { padding: 2mm 3.5mm 1.8mm; flex: 1; display: flex; flex-direction: column; align-items: center; text-align: center; min-height: 0; }
.ec-name-kh { font-size: 9pt; font-weight: 800; color: #0b2f2b; line-height: 1.3; letter-spacing: -.1px; }
.ec-name-en { font-size: 6.6pt; font-weight: 700; color: #567670; margin-top: .3mm; letter-spacing: .3px; text-transform: uppercase; }
.ec-role {
  margin-top: 1.3mm; padding: .7mm 3mm; border-radius: 99px; font-size: 5.9pt; font-weight: 800; letter-spacing: .2px;
  color: #0b5e58; background: linear-gradient(135deg, #e4f4ef, #d3ece4); border: 0.2mm solid #b9ddd2;
}

.ec-info {
  width: 100%; margin-top: 2.4mm; padding: 1.5mm 2.2mm; font-size: 5.7pt; text-align: left; display: grid; gap: .8mm;
  background: #f4faf8; border-radius: 2mm; border: 0.2mm solid #e0eee9;
}
.ec-row { display: flex; justify-content: space-between; align-items: center; gap: 4px; border-bottom: 0.2mm dashed #cfe3dc; padding-bottom: .7mm; }
.ec-row:last-child { border-bottom: none; padding-bottom: 0; }
.ec-row span { color: #5a7a74; flex-shrink: 0; font-weight: 600; }
.ec-row b { color: #0b2f2b; font-weight: 800; text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.ec-front-foot { height: 3mm; flex-shrink: 0; position: relative; background: linear-gradient(90deg, #0d3d38, #14786d); }
.ec-front-foot::after { content: ""; position: absolute; right: 0; top: 0; width: 32%; height: 100%; background: #c8f169; clip-path: polygon(14% 0, 100% 0, 100% 100%, 0 100%); }

/* ---------- BACK ---------- */
.ec-back {
  padding: 4.2mm 3.8mm 3.6mm; text-align: center; justify-content: space-between; color: #eaf7f3; border-color: #0d3d38;
  background:
    radial-gradient(28mm 28mm at 100% 0%, rgba(200,241,105,.3), transparent 70%),
    radial-gradient(24mm 24mm at 0% 100%, rgba(255,255,255,.1), transparent 70%),
    linear-gradient(160deg, #0d3d38 0%, #11655b 60%, #14786d 100%);
}
.ec-back-title { font-size: 7pt; font-weight: 800; color: #fff; letter-spacing: .8px; text-transform: uppercase; }
.ec-back-title::after { content: ""; display: block; width: 9mm; height: .6mm; border-radius: 99px; background: #c8f169; margin: 1mm auto 0; }
.ec-qr {
  width: 24.5mm; height: 24.5mm; margin: 2.2mm auto 1.8mm; padding: 1.5mm; background: #fff; border: none; border-radius: 2.6mm;
  display: grid; place-items: center; box-sizing: border-box; box-shadow: 0 0 0 .55mm rgba(200,241,105,.8), 0 6px 12px rgba(0,0,0,.28);
}
.ec-qr img { width: 100%; height: 100%; object-fit: contain; display: block; }
.ec-back-addr {
  margin-top: 1.8mm; padding: 1.4mm 2mm; border-radius: 2mm;
  background: rgba(255,255,255,.1); border: 0.2mm solid rgba(255,255,255,.18);
  text-align: left; font-size: 5.3pt; line-height: 1.4; color: #fff;
  word-break: break-word;
}
.ec-back-addr-lbl {
  display: block; font-size: 4.9pt; font-weight: 800; color: #c8f169;
  margin-bottom: .4mm; letter-spacing: .2px;
}
.ec-note { font-size: 5.2pt; color: rgba(234,247,243,.86); line-height: 1.4; margin: 1.8mm 0 0; }
.ec-contact { border-top: 0.25mm solid rgba(255,255,255,.28); padding-top: 1.8mm; font-size: 5.3pt; color: rgba(234,247,243,.95); line-height: 1.4; }
.ec-contact b { color: #c8f169; font-size: 6pt; letter-spacing: .3px; }

/* ============ FIT FIX: ទាញឈ្មោះឡើងជិតរូបថត & បង្ហាញព័ត៌មានគ្រប់ជួរ ============ */
.ec-card, .ec-card * { line-height: 1.28; }
.ec-name-kh { line-height: 1.45; }
.ec-note, .ec-contact { line-height: 1.45; }

.ec-front-top { padding: 2.8mm 3mm 8mm; }
.ec-company { font-size: 8.2pt; line-height: 1.3; }
.ec-subtitle { font-size: 5.4pt; line-height: 1.45; }
.ec-photo {
  width: 15.5mm; height: 15.5mm; min-width: 15.5mm; min-height: 15.5mm;
  margin: -7.75mm auto 0; font-size: 10.5pt;
}
.ec-front-body {
  padding: 2.5mm 3.2mm 2mm;
  justify-content: flex-start; /* ទាញឈ្មោះឡើងមកជិតរូបថត */
  min-height: 0;
}
.ec-name-kh { font-size: 8.2pt; }
.ec-name-en { font-size: 6pt; line-height: 1.22; margin-top: .15mm; }
.ec-role { margin-top: .9mm; padding: .45mm 2.4mm; font-size: 5.6pt; line-height: 1.4; }
.ec-info {
  margin-top: 4mm; /* គម្លាតរវាងមុខតំណែង និងប្រអប់ព័ត៌មាន */
  margin-bottom: 0;
  padding: 1.4mm 2.2mm;
  gap: .55mm;
  font-size: 5.6pt;
  flex-shrink: 0;
}
.ec-row { padding-bottom: .45mm; line-height: 1.32; }
.ec-row span, .ec-row b { line-height: 1.32; }
.ec-front-foot { height: 2.5mm; }

/* ---------- dark mode (អេក្រង់ប៉ុណ្ណោះ; កាតនៅដដែល) ---------- */
html.dark .ec-modal, body.dark .ec-modal, .dark .ec-modal, [data-theme="dark"] .ec-modal {
  background: radial-gradient(420px 220px at 100% 0%, rgba(45,212,191,.1), transparent 70%), #0d1b19; border-color: #1f3a36;
}
html.dark .ec-pair, body.dark .ec-pair, .dark .ec-pair, [data-theme="dark"] .ec-pair { background: rgba(255,255,255,.04); border-color: #2a4a45; }

@media (max-width: 560px) {
  .ec-head { flex-wrap: wrap; padding: 14px 16px; }
  .ec-head-acts { width: 100%; }
  .ec-print-btn { flex: 1; justify-content: center; }
  .ec-body { padding: 16px 10px 22px; }
  .ec-pair { padding: 12px; gap: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .ec-modal, .ec-modal *, .ec-backdrop { animation: none !important; transition-duration: .01ms !important; }
}

/* ===== PRINT ONLY: Hide #root and show portal at top ===== */
@media print {
  @page { size: A4; margin: 10mm; }
  html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; height: auto !important; overflow: visible !important; }
  body > *:not(.ec-portal-root) { display: none !important; }
  .ec-portal-root { display: block !important; width: 100% !important; }
  .ec-backdrop { position: static !important; background: #fff !important; backdrop-filter: none !important; padding: 0 !important; display: block !important; overflow: visible !important; animation: none !important; }
  .ec-modal {
    position: static !important; max-width: none !important; max-height: none !important; width: 100% !important; border: none !important; border-radius: 0 !important;
    box-shadow: none !important; background: #fff !important; overflow: visible !important; display: block !important; animation: none !important;
  }
  .ec-head { display: none !important; }
  .ec-body, .ec-print-area { display: flex !important; flex-direction: column !important; align-items: center !important; gap: 6mm !important; padding: 0 !important; overflow: visible !important; }
  .ec-pair {
    display: flex !important; flex-direction: row !important; flex-wrap: nowrap !important; border: none !important; background: transparent !important; padding: 0 !important;
    gap: 6mm !important; break-inside: avoid !important; page-break-inside: avoid !important; animation: none !important;
  }
  .ec-card { box-shadow: none !important; border: 0.25mm solid #cbd5e1 !important; break-inside: avoid !important; transform: none !important; transition: none !important; }
  .ec-card.ec-back { border-color: #0d3d38 !important; }
}
`;

export default function EmployeeCardModal({
  employee,
  employees,
  getDeptName,
  getPosTitle,
  deptName,
  posTitle,
  companyName = "POS KHMER",
  companyPhone = "012 345 678",
  companyAddress = "Phnom Penh, Cambodia",
  onClose,
}) {
  const [stores, setStores] = useState([]);

  useEffect(() => {
    let active = true;
    const fetchStores = async () => {
      try {
        const res = await listStores();
        const rows = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res?.stores)
              ? res.stores
              : res?.data
                ? [res.data]
                : [];
        if (active) setStores(rows);
      } catch (err) {
        console.error("Failed to load store info:", err);
      }
    };
    fetchStores();
    return () => {
      active = false;
    };
  }, []);

  const list = Array.isArray(employees)
    ? employees
    : employee
      ? [employee]
      : [];

  if (list.length === 0) return null;
  const isSingle = list.length === 1;

  const getStoreInfo = (emp) => {
    const matched =
      (emp?.store_id != null &&
        stores.find(
          (s) =>
            String(s.store_id ?? s.id) === String(emp.store_id),
        )) ||
      stores[0] ||
      null;

    return {
      name:
        matched?.store_name ||
        matched?.name ||
        companyName,
      phone:
        matched?.phone ||
        matched?.store_phone ||
        matched?.tel ||
        companyPhone,
      address:
        matched?.address ||
        matched?.store_address ||
        matched?.location ||
        companyAddress,
    };
  };

  const formatGender = (gender) => {
    if (gender === "female") return "ស្រី";
    if (gender === "other") return "ផ្សេងទៀត";
    if (gender === "male") return "ប្រុស";
    return "—";
  };

  const formatMarital = (status) => {
    const map = {
      single: "នៅលីវ",
      married: "រៀបការហើយ",
      divorced: "លែងលះ",
      widowed: "មេម៉ាយ/ពោះម៉ាយ",
    };
    return map[status] || status || "—";
  };

  return createPortal(
    <div className="ec-portal-root">
      <style>{cardCss}</style>
      <div className="ec-backdrop" onClick={onClose}>
        <div
          className={`ec-modal ${isSingle ? "is-single" : ""}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="ec-head">
            <div>
              <h3>
                {isSingle
                  ? "ប័ណ្ណសម្គាល់ខ្លួនបុគ្គលិក (ID Card)"
                  : `ប័ណ្ណសម្គាល់ខ្លួនបុគ្គលិកទាំងអស់ (${list.length} នាក់)`}
              </h3>
              <p>
                {isSingle
                  ? `${list[0].emp_code} • ${list[0].full_name_kh}`
                  : "ចុច Print / PDF ដើម្បីបោះពុម្ពកាតទាំងអស់លើក្រដាស A4"}
              </p>
            </div>
            <div className="ec-head-acts">
              <button
                type="button"
                className="ec-print-btn"
                onClick={() => window.print()}
              >
                <Printer size={15} />
                {isSingle ? "Print / PDF" : `Print ទាំងអស់ (${list.length})`}
              </button>
              <button
                type="button"
                className="ec-close"
                onClick={onClose}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="ec-body ec-print-area">
            {list.map((emp) => {
              const photoSrc = getAssetUrl(emp.photo);
              const initials = (emp.full_name_en || "EM")
                .slice(0, 2)
                .toUpperCase();
              const qrData = encodeURIComponent(
                emp.emp_code || String(emp.emp_id),
              );
              const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${qrData}`;
              const dName = getDeptName ? getDeptName(emp) : deptName;
              const pTitle = getPosTitle ? getPosTitle(emp) : posTitle;
              const currentAddr =
                emp.currend_address || emp.current_address || "—";
              const storeInfo = getStoreInfo(emp);

              return (
                <div className="ec-pair" key={emp.emp_id || emp.emp_code}>
                  {/* FRONT */}
                  <div className="ec-card">
                    <div className="ec-front-top">
                      <div className="ec-company">{storeInfo.name}</div>
                      <div className="ec-subtitle">ប័ណ្ណសម្គាល់ខ្លួនបុគ្គលិក</div>
                    </div>

                    <div className="ec-photo">
                      {photoSrc ? (
                        <img src={photoSrc} alt={emp.full_name_en} />
                      ) : (
                        initials
                      )}
                    </div>

                    <div className="ec-front-body">
                      <div className="ec-name-kh">{emp.full_name_kh}</div>
                      <div className="ec-name-en">{emp.full_name_en}</div>
                      <div className="ec-role">{pTitle || "Employee"}</div>

                      <div className="ec-info">
                        <div className="ec-row">
                          <span>ID</span>
                          <b>{emp.emp_code || `EMP-${emp.emp_id}`}</b>
                        </div>
                        <div className="ec-row">
                          <span>ផ្នែក</span>
                          <b>{dName || "—"}</b>
                        </div>
                        <div className="ec-row">
                          <span>ភេទ / គ្រួសារ</span>
                          <b>
                            {formatGender(emp.gender)} •{" "}
                            {formatMarital(emp.marital_status)}
                          </b>
                        </div>
                        <div className="ec-row">
                          <span>ទូរស័ព្ទ</span>
                          <b>{emp.phone || "—"}</b>
                        </div>
                        <div className="ec-row">
                          <span>ចូលធ្វើការ</span>
                          <b>
                            {emp.join_date ? emp.join_date.slice(0, 10) : "—"}
                          </b>
                        </div>
                      </div>
                    </div>

                    <div className="ec-front-foot" />
                  </div>

                  {/* BACK */}
                  <div className="ec-card ec-back">
                    <div>
                      <div className="ec-back-title">Scan For Verify</div>
                      <div className="ec-qr">
                        <img src={qrUrl} alt={`QR ${emp.emp_code}`} />
                      </div>
                      <div className="ec-back-addr">
                        <span className="ec-back-addr-lbl">
                          អាសយដ្ឋានបច្ចុប្បន្ន
                        </span>
                        {currentAddr}
                      </div>
                      <p className="ec-note">
                        ប័ណ្ណនេះជាកម្មសិទ្ធិរបស់ {storeInfo.name}។ ប្រសិនបើរើសបាន
                        សូមប្រគល់ជូនតាមអាសយដ្ឋានខាងក្រោម។
                      </p>
                    </div>

                    <div className="ec-contact">
                      <b>{storeInfo.name}</b>
                      <br />
                      Tel: {storeInfo.phone}
                      <br />
                      {storeInfo.address}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}