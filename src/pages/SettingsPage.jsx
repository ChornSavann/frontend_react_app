// src/pages/SettingsPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import Sidebar, { SIDEBAR_WIDTH } from "../components/Sidebar";
import Appbar from "../components/Appbar";
import ToastrContainer, { toastr } from "../components/Toastr";
import { listStores } from "../services/storeService";
import { lowStockProducts } from "../services/productService";
import {
  fetchSettings,
  saveSettings,
  resetSettings,
} from "../services/settingService";
import { useTranslation } from "../utils/translations";
import {
  getPosSettings,
  normalizePosSettings,
  calculateCheckoutTotals,
  formatUsd,
  formatKhr,
} from "../utils/posSettings";

import {
  Settings,
  Save,
  RotateCcw,
  Coins,
  Receipt,
  Bell,
  Store,
  Printer,
  CheckCircle2,
  Send,
  Loader2,
  ShieldCheck,
  Clock,
  QrCode,
  AlertCircle,
  Utensils,
} from "lucide-react";

const ENABLE_REMOTE_SYNC = false;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.st {
  --ink:#0f3733;
  --text:#26514b;
  --muted:#5b7873;
  --teal:#1f8a7d;
  --teal-d:#176f65;
  --mint:#e4f3ee;
  --line:#e1ece8;
  --bg:#f4f9f7;
  --card:#ffffff;
  --card-border:#eef4f2;
  --input-bg:#f6faf8;
  --input-border:#d3e4df;
  --toggle-bg:#f8fbfa;
  --toggle-border:#e6f0ed;
  --tg-bg:#f0f9ff;
  --tg-border:#bae6fd;
  --tg-text:#0369a1;
  --tg-badge-bg:#e0f2fe;
  --ghost-bg:#ffffff;
  --ghost-border:#cfe0db;
  --note-bg:#f4f9f7;
  --warn-bg:#fef3c7;
  --warn-text:#92400e;

  position: fixed; inset: 0; z-index: 1; overflow-x: hidden; overflow-y: auto; display: block; margin: 0; padding: 0; text-align: left;
  color: var(--ink); color-scheme: light; line-height: 1.6;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  background: radial-gradient(760px 380px at 92% -6%, rgba(127,209,194,.24), transparent 70%), var(--bg);
  transition: background .25s ease, color .25s ease;
}

html.dark .st,
body.dark .st,
.dark .st,
[data-theme="dark"] .st {
  --ink:#e6f4f1;
  --text:#cbe3de;
  --muted:#8aa8a2;
  --teal:#2dd4bf;
  --teal-d:#14b8a6;
  --mint:#133834;
  --line:#1f3834;
  --bg:#0b1715;
  --card:#112220;
  --card-border:#1b332f;
  --input-bg:#0d1b19;
  --input-border:#23423d;
  --toggle-bg:#0e1e1c;
  --toggle-border:#1d3733;
  --tg-bg:#0c2231;
  --tg-border:#1d4d6b;
  --tg-text:#7dd3fc;
  --tg-badge-bg:#12344b;
  --ghost-bg:#142825;
  --ghost-border:#254640;
  --note-bg:#0e1e1c;
  --warn-bg:#3b2b0d;
  --warn-text:#fcd34d;

  color-scheme: dark;
  background: radial-gradient(760px 380px at 92% -6%, rgba(45,212,191,.12), transparent 70%), var(--bg);
}

.st *, .st *::before, .st *::after { box-sizing: border-box; }
.st-main { min-height: 100%; display: flex; flex-direction: column; min-width: 0; transition: margin-left .26s cubic-bezier(.4,0,.2,1); }
.st-body { padding: 24px 18px 44px; }

.st-in { animation: st-rise .5s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--d, 0) * 60ms); }
@keyframes st-rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }

/* Header */
.st-head { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 24px; }
.st-titlewrap { display: flex; align-items: center; gap: 14px; }
.st-titleico { width: 52px; height: 52px; border-radius: 17px; flex-shrink: 0; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65); box-shadow: 0 14px 24px -12px rgba(23,111,101,.65), inset 0 1px 0 rgba(255,255,255,.35); }
.st-title { margin: 0; font-size: 23px; line-height: 1.5; font-weight: 700; color: var(--ink); display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.st-title small { font-weight: 600; font-size: 14px; color: var(--muted); }
.st-dirty { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 700; padding: 3px 10px; border-radius: 99px; background: var(--warn-bg); color: var(--warn-text); }
.st-sub { margin: 2px 0 0; color: var(--muted); font-size: 13.5px; }
.st-actions { display: flex; gap: 10px; flex-wrap: wrap; }

.st-btn { all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 18px;
  border-radius: 13px; font-family: inherit; font-weight: 700; font-size: 14px; transition: transform .15s, box-shadow .25s, background .2s, color .2s; }
.st-btn.primary { color: #fff; background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 10px 20px -8px rgba(23,111,101,.55); }
.st-btn.primary:hover { transform: translateY(-1px); box-shadow: 0 14px 26px -10px rgba(23,111,101,.6); }
.st-btn.ghost { color: var(--text); background: var(--ghost-bg); box-shadow: inset 0 0 0 1.5px var(--ghost-border); }
.st-btn.ghost:hover { background: var(--mint); color: var(--teal-d); }
.st-btn.tg { color: #fff; background: linear-gradient(135deg, #0ea5e9, #0284c7); height: 40px; padding: 0 16px; font-size: 13px; border-radius: 11px;
  box-shadow: 0 8px 18px -8px rgba(2,132,199,.6); }
.st-btn.tg:hover { transform: translateY(-1px); filter: brightness(1.04); }
.st-btn:disabled { opacity: .65; cursor: not-allowed; }

/* Layout Grid */
.st-layout { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(320px, 0.85fr); gap: 22px; align-items: start; }
@media (max-width: 1040px) { .st-layout { grid-template-columns: 1fr; } }

/* Cards */
.st-card { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 22px 24px; margin-bottom: 20px;
  box-shadow: 0 14px 30px -24px rgba(14,90,81,.55); transition: background .25s ease, border-color .25s ease; }
.st-card-head { display: flex; align-items: center; gap: 12px; padding-bottom: 14px; margin-bottom: 18px; border-bottom: 1px solid var(--card-border); }
.st-card-ico { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); flex-shrink: 0; }
.st-card-title { margin: 0; font-size: 16px; font-weight: 700; color: var(--ink); }
.st-card-desc { margin: 0; font-size: 12.5px; color: var(--muted); }

.st-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
@media (max-width: 640px) { .st-grid2 { grid-template-columns: 1fr; } .st-body { padding: 20px 16px 36px; } }

.st-field { display: flex; flex-direction: column; gap: 6px; }
.st-field.full { grid-column: 1 / -1; }
.st-label { font-size: 13px; font-weight: 600; color: var(--text); }
.st-hint { font-size: 11.5px; color: var(--muted); }
.st-input, .st-select, .st-textarea { width: 100%; padding: 10px 13px; font-size: 14px; font-family: inherit; color: var(--ink);
  background: var(--input-bg); border: 1.5px solid var(--input-border); border-radius: 12px; outline: none; transition: border-color .2s, box-shadow .2s, background .2s; }
.st-input:focus, .st-select:focus, .st-textarea:focus { background: var(--card); border-color: var(--teal); box-shadow: 0 0 0 4px rgba(31,138,125,.15); }

/* Toggle Row */
.st-toggle-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px;
  border-radius: 13px; background: var(--toggle-bg); border: 1px solid var(--toggle-border); }
.st-switch { position: relative; width: 44px; height: 24px; flex-shrink: 0; }
.st-switch input { opacity: 0; width: 0; height: 0; }
.st-slider { position: absolute; cursor: pointer; inset: 0; background: #94a3b8; border-radius: 99px; transition: .25s; }
.st-slider::before { content: ""; position: absolute; height: 18px; width: 18px; left: 3px; bottom: 3px; background: #fff; border-radius: 50%; transition: .25s; box-shadow: 0 1px 3px rgba(0,0,0,.25); }
.st-switch input:checked + .st-slider { background: var(--teal); }
.st-switch input:checked + .st-slider::before { transform: translateX(20px); }

/* Mode Badge */
.st-mode-pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 11px; border-radius: 99px; font-size: 11.5px; font-weight: 700; margin-top: 6px; }
.st-mode-pill.on { background: var(--mint); color: var(--teal-d); }
.st-mode-pill.off { background: var(--warn-bg); color: var(--warn-text); }

/* Telegram Status Box */
.st-tg-box { margin-top: 2px; padding: 16px; border-radius: 14px; background: var(--tg-bg); border: 1px dashed var(--tg-border); display: grid; gap: 12px; }
.st-tg-badges { display: flex; flex-wrap: wrap; gap: 8px; }
.st-tg-badge { display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px; border-radius: 99px; font-size: 12px; font-weight: 600;
  background: var(--tg-badge-bg); color: var(--tg-text); }
.st-spin { animation: st-rot .8s linear infinite; }
@keyframes st-rot { to { transform: rotate(360deg); } }

/* Receipt Live Preview */
.st-preview-box { position: sticky; top: 20px; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px;
  box-shadow: 0 16px 34px -26px rgba(14,90,81,.6); transition: background .25s ease, border-color .25s ease; }
.st-paper { margin: 14px auto 0; background: #ffffff; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 18px 16px;
  color: #0f172a; font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', monospace; box-shadow: 0 8px 20px -12px rgba(0,0,0,.25);
  transition: max-width .25s ease; }
.st-paper.w80 { max-width: 310px; font-size: 12.5px; }
.st-paper.w58 { max-width: 240px; font-size: 11.5px; }
.st-rcp-center { text-align: center; }
.st-rcp-dash { border-top: 1px dashed #94a3b8; margin: 10px 0; }
.st-rcp-row { display: flex; justify-content: space-between; gap: 8px; margin: 4px 0; }
.st-qr-box { margin: 8px auto 4px; width: 76px; height: 76px; border: 1.5px solid #0f172a; border-radius: 8px;
  display: grid; place-items: center; background: #f8fafc; color: #0f172a; }
`;

export default function SettingsPage() {
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_WIDTH);
  const [settings, setSettings] = useState(() => ({
    enable_table_management: true,
    ...getPosSettings(),
  }));
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    JSON.stringify({
      enable_table_management: true,
      ...getPosSettings(),
    }),
  );
  const [activeStore, setActiveStore] = useState(null);
  const [saving, setSaving] = useState(false);
  const [sendingAlert, setSendingAlert] = useState(false);

  const { t } = useTranslation();
  const s = t?.settings || {};

  const isTableEnabled = settings.enable_table_management !== false;

  const isDirty = useMemo(
    () =>
      JSON.stringify({
        ...normalizePosSettings(settings),
        enable_table_management: settings.enable_table_management !== false,
      }) !== savedSnapshot,
    [settings, savedSnapshot],
  );

  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    (async () => {
      const loaded = await fetchSettings({ useRemote: ENABLE_REMOTE_SYNC });
      const merged = {
        enable_table_management: true,
        ...loaded,
      };
      setSettings(merged);
      setSavedSnapshot(JSON.stringify(merged));
    })();

    (async () => {
      try {
        const res = await listStores();
        const items =
          res?.data || res?.stores || (Array.isArray(res) ? res : []);
        if (Array.isArray(items) && items.length > 0) {
          setActiveStore(items[0]);
        }
      } catch {
        // ignore if offline
      }
    })();
  }, []);

  const handleChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleNumberChange = (key, rawValue, { min = 0, max = Infinity } = {}) => {
    if (rawValue === "") {
      handleChange(key, "");
      return;
    }
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.min(max, Math.max(min, parsed));
    handleChange(key, clamped);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payloadToSave = {
        ...settings,
        enable_table_management: settings.enable_table_management !== false,
      };
      const { data, synced } = await saveSettings(payloadToSave, {
        useRemote: ENABLE_REMOTE_SYNC,
      });
      const finalData = {
        ...data,
        enable_table_management: payloadToSave.enable_table_management,
      };
      // ធានាថា localStorage រក្សាទុក enable_table_management ទោះ normalizePosSettings មិនទាន់បានកែក៏ដោយ
      localStorage.setItem("pos_settings", JSON.stringify(finalData));
      window.dispatchEvent(new Event("pos-settings-updated"));

      setSettings(finalData);
      setSavedSnapshot(JSON.stringify(finalData));
      toastr.success(
        s.saveSuccessTitle || "រក្សាទុកជោគជ័យ",
        synced
          ? s.saveSuccessMsg || "ការកំណត់ប្រព័ន្ធត្រូវបានរក្សាទុក (Local + Server)!"
          : s.saveSuccessLocalMsg ||
              "ការកំណត់ប្រព័ន្ធត្រូវបានរក្សាទុកក្នុង LocalStorage!",
      );
    } catch (err) {
      toastr.error(
        s.saveErrorTitle || "មានបញ្ហា",
        err?.message || s.saveErrorMsg || "មិនអាចរក្សាទុកការកំណត់បានទេ",
      );
    } finally {
      setTimeout(() => setSaving(false), 200);
    }
  };

  const handleReset = async () => {
    const { data } = await resetSettings({ useRemote: ENABLE_REMOTE_SYNC });
    const finalData = {
      ...data,
      enable_table_management: true,
    };
    setSettings(finalData);
    setSavedSnapshot(JSON.stringify(finalData));
    toastr.info(
      s.resetTitle || "កំណត់ឡើងវិញ",
      s.resetMsg || "បានត្រឡប់ទៅការកំណត់ដើម (Default) រួចរាល់",
    );
  };

  const handleTriggerLowStockReport = async () => {
    try {
      setSendingAlert(true);

      const threshold = Math.max(1, Number(settings.low_stock_threshold) || 5);
      const sendAlert = settings.enable_telegram_alert ? 1 : 0;

      const res = await lowStockProducts({
        send_alert: sendAlert,
        threshold,
      });

      const payload = res?.data?.data ?? res?.data ?? res ?? {};
      const items = Array.isArray(payload?.items)
        ? payload.items
        : Array.isArray(payload)
          ? payload
          : [];
      const count = Number(payload?.count ?? items.length ?? 0);
      const sentToTelegram = Boolean(
        payload?.telegram_sent ?? payload?.sent ?? sendAlert === 1,
      );

      if (count > 0) {
        toastr.success(
          s.alertSuccessTitle || "បានផ្ញើរបាយការណ៍ជោគជ័យ",
          sentToTelegram
            ? `${s.alertSuccessMsg || "រកឃើញទំនិញជិតអស់ស្តុក ហើយបានផ្ញើចូល Telegram រួចរាល់!"} (${count})`
            : `${s.alertFoundOnlyMsg || "រកឃើញទំនិញជិតអស់ស្តុក"} (${count}) — Telegram Alert ត្រូវបានបិទ`,
        );
      } else {
        toastr.info(
          s.alertInfoTitle || "ស្តុកទំនិញមានគ្រប់គ្រាន់",
          s.alertInfoMsg ||
            "បច្ចុប្បន្នមិនមានទំនិញណាដែលសល់តិចជាង Alert Quantity ទេ។",
        );
      }

      return { count, items, sentToTelegram };
    } catch (err) {
      const status = err?.response?.status;
      const message =
        err?.response?.data?.message ||
        err?.message ||
        s.alertErrorMsg ||
        "មិនអាចហៅ API ពិនិត្យស្តុកបានទេ";

      toastr.error(
        s.saveErrorTitle || "មានបញ្ហា",
        status ? `[${status}] ${message}` : message,
      );
      return null;
    } finally {
      setSendingAlert(false);
    }
  };

  const totals = useMemo(
    () => calculateCheckoutTotals(12.5, settings),
    [settings],
  );

  return (
    <>
      <style>{css}</style>
      <ToastrContainer />
      <div className="st">
        <Sidebar onCollapseChange={(_, width) => setSidebarWidth(width)} />

        <div className="st-main" style={{ marginLeft: `${sidebarWidth}px` }}>
          <Appbar />

          <div className="st-body">
            {/* Header */}
            <div className="st-head st-in" style={{ "--d": 0 }}>
              <div className="st-titlewrap">
                <div className="st-titleico">
                  <Settings size={25} strokeWidth={1.9} />
                </div>
                <div>
                  <h2 className="st-title">
                    <span>{s.pageTitle || "ការកំណត់ប្រព័ន្ធ"}</span>
                    <small>{s.pageSubtitle || "POS & Receipt Settings"}</small>
                    {isDirty && (
                      <span className="st-dirty">
                        <AlertCircle size={13} />
                        <span>{s.unsavedBadge || "មិនទាន់រក្សាទុក"}</span>
                      </span>
                    )}
                  </h2>
                  <p className="st-sub">
                    {s.pageDesc ||
                      "កំណត់អត្រាប្តូរប្រាក់ ពន្ធ ទម្រង់វិក្កយបត្រ និងការជូនដំណឹងស្តុកទំនិញ"}
                  </p>
                </div>
              </div>

              <div className="st-actions">
                <button
                  type="button"
                  className="st-btn ghost"
                  onClick={handleReset}
                >
                  <RotateCcw size={16} />
                  <span>{s.resetBtn || "កំណត់ដើម (Reset)"}</span>
                </button>
                <button
                  type="submit"
                  form="pos-settings-form"
                  className="st-btn primary"
                  disabled={saving}
                >
                  <Save size={16} />
                  <span>
                    {saving
                      ? s.savingBtn || "កំពុងរក្សាទុក..."
                      : s.saveBtn || "រក្សាទុកការកំណត់"}
                  </span>
                </button>
              </div>
            </div>

            <div className="st-layout">
              {/* Form */}
              <form id="pos-settings-form" onSubmit={handleSave}>
                {/* 0. Table & Selling Mode */}
                <div className="st-card st-in" style={{ "--d": 1 }}>
                  <div className="st-card-head">
                    <div className="st-card-ico">
                      <Utensils size={20} />
                    </div>
                    <div>
                      <h3 className="st-card-title">
                        {s.tableModeTitle ||
                          "ការគ្រប់គ្រងតុ និងប្រភេទហាង (Table & Selling Mode)"}
                      </h3>
                      <p className="st-card-desc">
                        {s.tableModeDesc ||
                          "បើកឬបិទការជ្រើសរើសតុនៅទំព័រ POS និង Telegram Order ទៅតាមប្រភេទអាជីវកម្មរបស់អ្នក"}
                      </p>
                    </div>
                  </div>

                  <div className="st-grid2">
                    <div className="st-field full">
                      <div className="st-toggle-row">
                        <div>
                          <div className="st-label">
                            {s.enableTableTitle ||
                              "ប្រើប្រាស់ប្រព័ន្ធតុ (Enable Table Management)"}
                          </div>
                          <div className="st-hint">
                            {s.enableTableHint ||
                              "បើកសម្រាប់ភោជនីយដ្ឋាន ឬហាងកាហ្វេមានតុអង្គុយ · បិទសម្រាប់ហាងលក់ទំនិញរាយ ឬ Takeaway ដែលគ្មានតុ"}
                          </div>
                          <div>
                            <span
                              className={`st-mode-pill ${isTableEnabled ? "on" : "off"}`}
                            >
                              {isTableEnabled
                                ? "🟢 បើកដំណើរការតុ (តម្រូវឱ្យរើសតុ / Hold តុ)"
                                : "🟠 បិទប្រព័ន្ធតុ (លក់ផ្ទាល់ដោយមិនបាច់រើសតុ)"}
                            </span>
                          </div>
                        </div>
                        <label className="st-switch">
                          <input
                            type="checkbox"
                            checked={isTableEnabled}
                            onChange={(e) =>
                              handleChange(
                                "enable_table_management",
                                e.target.checked,
                              )
                            }
                          />
                          <span className="st-slider" />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 1. Currency & Tax */}
                <div className="st-card st-in" style={{ "--d": 2 }}>
                  <div className="st-card-head">
                    <div className="st-card-ico">
                      <Coins size={20} />
                    </div>
                    <div>
                      <h3 className="st-card-title">
                        {s.currencyTitle ||
                          "អត្រាប្តូរប្រាក់ និងពន្ធ (Currency & Tax)"}
                      </h3>
                      <p className="st-card-desc">
                        {s.currencyDesc ||
                          "ប្រើសម្រាប់គណនាតម្លៃលក់ និងប្តូរប្រាក់អាប់នៅទំព័រ Point of Sale"}
                      </p>
                    </div>
                  </div>

                  <div className="st-grid2">
                    <div className="st-field">
                      <label className="st-label">
                        {s.exchangeRateLabel ||
                          "អត្រាប្តូរប្រាក់ (1 USD = ? KHR) *"}
                      </label>
                      <input
                        type="number"
                        min="100"
                        step="50"
                        required
                        className="st-input"
                        value={settings.exchange_rate}
                        onChange={(e) =>
                          handleNumberChange("exchange_rate", e.target.value, {
                            min: 100,
                          })
                        }
                      />
                      <span className="st-hint">
                        {s.exchangeRateHint || "ឧទាហរណ៍៖ 4000 ឬ 4100 រៀល"}
                      </span>
                    </div>

                    <div className="st-field">
                      <label className="st-label">
                        {s.primaryCurrencyLabel ||
                          "រូបិយប័ណ្ណគោល (Primary Currency)"}
                      </label>
                      <select
                        className="st-select"
                        value={settings.primary_currency}
                        onChange={(e) =>
                          handleChange("primary_currency", e.target.value)
                        }
                      >
                        <option value="USD">
                          {s.usdOption || "ដុល្លារអាមេរិក (USD - $)"}
                        </option>
                        <option value="KHR">
                          {s.khrOption || "ប្រាក់រៀលខ្មែរ (KHR - ៛)"}
                        </option>
                      </select>
                    </div>

                    <div className="st-field">
                      <label className="st-label">
                        {s.vatLabel || "ពន្ធអាករ VAT (%)"}
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.5"
                        className="st-input"
                        value={settings.tax_percent}
                        onChange={(e) =>
                          handleNumberChange("tax_percent", e.target.value, {
                            min: 0,
                            max: 100,
                          })
                        }
                      />
                      <span className="st-hint">
                        {s.vatHint || "ដាក់ 0 ប្រសិនបើមិនគិតពន្ធបន្ថែម"}
                      </span>
                    </div>

                    <div className="st-field">
                      <label className="st-label">
                        {s.serviceChargeLabel ||
                          "ថ្លៃសេវាកម្ម Service Charge (%)"}
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.5"
                        className="st-input"
                        value={settings.service_charge_percent}
                        onChange={(e) =>
                          handleNumberChange(
                            "service_charge_percent",
                            e.target.value,
                            { min: 0, max: 100 },
                          )
                        }
                      />
                      <span className="st-hint">
                        {s.serviceChargeHint ||
                          "ដាក់ 0 ប្រសិនបើមិនគិត Service Charge"}
                      </span>
                    </div>

                    <div className="st-field full">
                      <label className="st-label">
                        {s.bakongLabel || "គណនី Bakong KHQR (Optional)"}
                      </label>
                      <input
                        type="text"
                        placeholder={s.bakongPlaceholder || "ឧ. your_name@bkrt"}
                        className="st-input"
                        value={settings.bakong_account_id}
                        onChange={(e) =>
                          handleChange("bakong_account_id", e.target.value)
                        }
                      />
                    </div>

                    <div className="st-field full">
                      <div className="st-toggle-row">
                        <div>
                          <div className="st-label">
                            {s.dualCurrencyTitle ||
                              "បង្ហាញតម្លៃសរុបជា ២ រូបិយប័ណ្ណ ($ និង ៛)"}
                          </div>
                          <div className="st-hint">
                            {s.dualCurrencyHint ||
                              "បង្ហាញទាំងប្រាក់ដុល្លារ និងប្រាក់រៀលនៅផ្នែកខាងក្រោមវិក្កយបត្រ"}
                          </div>
                        </div>
                        <label className="st-switch">
                          <input
                            type="checkbox"
                            checked={settings.show_dual_currency}
                            onChange={(e) =>
                              handleChange(
                                "show_dual_currency",
                                e.target.checked,
                              )
                            }
                          />
                          <span className="st-slider" />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Receipt & Printer */}
                <div className="st-card st-in" style={{ "--d": 3 }}>
                  <div className="st-card-head">
                    <div className="st-card-ico">
                      <Receipt size={20} />
                    </div>
                    <div>
                      <h3 className="st-card-title">
                        {s.receiptTitle ||
                          "វិក្កយបត្រ និងម៉ាស៊ីនព្រីន (Receipt & Printer)"}
                      </h3>
                      <p className="st-card-desc">
                        {s.receiptDesc ||
                          "កំណត់ទំហំក្រដាស Thermal Printer និងសារលើវិក្កយបត្រ"}
                      </p>
                    </div>
                  </div>

                  <div className="st-grid2">
                    <div className="st-field">
                      <label className="st-label">
                        {s.paperWidthLabel || "ទំហំក្រដាសព្រីន (Paper Width)"}
                      </label>
                      <select
                        className="st-select"
                        value={settings.paper_size}
                        onChange={(e) =>
                          handleChange("paper_size", e.target.value)
                        }
                      >
                        <option value="80mm">
                          {s.paper80 || "80mm (ស្តង់ដារម៉ាស៊ីនព្រីន POS)"}
                        </option>
                        <option value="58mm">
                          {s.paper58 || "58mm (ក្រដាសតូច / Handheld)"}
                        </option>
                      </select>
                    </div>

                    <div className="st-field">
                      <label className="st-label">
                        {s.headerNoteLabel ||
                          "ពាក្យស្វាគមន៍ខាងលើ (Header Note)"}
                      </label>
                      <input
                        type="text"
                        className="st-input"
                        value={settings.receipt_header_note}
                        onChange={(e) =>
                          handleChange("receipt_header_note", e.target.value)
                        }
                      />
                    </div>

                    <div className="st-field full">
                      <label className="st-label">
                        {s.footerNoteLabel ||
                          "សារអរគុណខាងក្រោមវិក្កយបត្រ (Footer Note)"}
                      </label>
                      <textarea
                        rows={2}
                        className="st-textarea"
                        value={settings.receipt_footer_note}
                        onChange={(e) =>
                          handleChange("receipt_footer_note", e.target.value)
                        }
                      />
                    </div>

                    <div className="st-field full">
                      <div className="st-toggle-row">
                        <div>
                          <div className="st-label">
                            {s.showLogoTitle || "បង្ហាញ Logo ហាងនៅលើវិក្កយបត្រ"}
                          </div>
                          <div className="st-hint">
                            {s.showLogoHint ||
                              "ទាញយក Logo ពីព័ត៌មានហាង (Stores)"}
                          </div>
                        </div>
                        <label className="st-switch">
                          <input
                            type="checkbox"
                            checked={settings.show_logo_on_receipt}
                            onChange={(e) =>
                              handleChange(
                                "show_logo_on_receipt",
                                e.target.checked,
                              )
                            }
                          />
                          <span className="st-slider" />
                        </label>
                      </div>
                    </div>

                    <div className="st-field full">
                      <div className="st-toggle-row">
                        <div>
                          <div className="st-label">
                            {s.showKhqrTitle ||
                              "បង្ហាញ Bakong KHQR លើវិក្កយបត្រ"}
                          </div>
                          <div className="st-hint">
                            {s.showKhqrHint ||
                              "បង្ហាញប្រអប់ QR Code សម្រាប់ស្កេនទូទាត់នៅផ្នែកខាងក្រោម"}
                          </div>
                        </div>
                        <label className="st-switch">
                          <input
                            type="checkbox"
                            checked={settings.show_khqr_on_receipt}
                            onChange={(e) =>
                              handleChange(
                                "show_khqr_on_receipt",
                                e.target.checked,
                              )
                            }
                          />
                          <span className="st-slider" />
                        </label>
                      </div>
                    </div>

                    <div className="st-field full">
                      <div className="st-toggle-row">
                        <div>
                          <div className="st-label">
                            {s.autoPrintTitle ||
                              "ព្រីនវិក្កយបត្រស្វ័យប្រវត្តិក្រោយទូទាត់ប្រាក់ (Auto Print)"}
                          </div>
                          <div className="st-hint">
                            {s.autoPrintHint ||
                              "បើកផ្ទាំង Print ភ្លាមៗបន្ទាប់ពីចុច Checkout រួច"}
                          </div>
                        </div>
                        <label className="st-switch">
                          <input
                            type="checkbox"
                            checked={settings.auto_print_receipt}
                            onChange={(e) =>
                              handleChange(
                                "auto_print_receipt",
                                e.target.checked,
                              )
                            }
                          />
                          <span className="st-slider" />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Telegram Alert Settings */}
                <div className="st-card st-in" style={{ "--d": 4 }}>
                  <div className="st-card-head">
                    <div className="st-card-ico">
                      <Bell size={20} />
                    </div>
                    <div>
                      <h3 className="st-card-title">
                        {s.telegramTitle ||
                          "Telegram Alert Settings (Product Low Stock)"}
                      </h3>
                      <p className="st-card-desc">
                        {s.telegramDesc ||
                          "ប្រព័ន្ធជូនដំណឹងស្វ័យប្រវត្តិទៅកាន់ Telegram នៅពេលទំនិញសល់តិចជាងឬស្មើ Alert Quantity"}
                      </p>
                    </div>
                  </div>

                  <div className="st-grid2">
                    <div className="st-field">
                      <label className="st-label">
                        {s.defaultAlertQtyLabel ||
                          "កម្រិតស្តុកលំនាំដើម (Default Alert Qty)"}
                      </label>
                      <input
                        type="number"
                        min="1"
                        className="st-input"
                        value={settings.low_stock_threshold}
                        onChange={(e) =>
                          handleNumberChange(
                            "low_stock_threshold",
                            e.target.value,
                            { min: 1 },
                          )
                        }
                      />
                      <span className="st-hint">
                        {s.defaultAlertQtyHint ||
                          "ប្រើសម្រាប់ទំនិញថ្មី ឬបង្ហាញការជូនដំណឹងលើផ្ទាំង POS"}
                      </span>
                    </div>

                    <div
                      className="st-field"
                      style={{ justifyContent: "center" }}
                    >
                      <div className="st-toggle-row">
                        <div>
                          <div className="st-label">
                            {s.showLowStockBadgeTitle ||
                              "បង្ហាញសញ្ញា Low Stock លើ POS"}
                          </div>
                          <div className="st-hint">
                            {s.showLowStockBadgeHint ||
                              "បង្ហាញស្លាកព្រមានពេលលក់ទំនិញជិតអស់"}
                          </div>
                        </div>
                        <label className="st-switch">
                          <input
                            type="checkbox"
                            checked={settings.enable_telegram_alert}
                            onChange={(e) =>
                              handleChange(
                                "enable_telegram_alert",
                                e.target.checked,
                              )
                            }
                          />
                          <span className="st-slider" />
                        </label>
                      </div>
                    </div>

                    <div className="st-field full">
                      <div className="st-tg-box">
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            fontWeight: 700,
                            fontSize: 13.5,
                            color: "var(--tg-text)",
                          }}
                        >
                          <ShieldCheck size={18} />
                          <span>
                            {s.tgConnectedStatus ||
                              "Telegram Bot ត្រូវបានភ្ជាប់ដោយស្វ័យប្រវត្តិពី Server របស់យើង"}
                          </span>
                        </div>

                        <div className="st-tg-badges">
                          <span className="st-tg-badge">
                            <Clock size={13} />{" "}
                            {s.tgBadgeLogin || "Auto ពេល Login ដំបូងប្រចាំថ្ងៃ"}
                          </span>
                          <span className="st-tg-badge">
                            <Clock size={13} />{" "}
                            {s.tgBadgeSchedule || "Auto រៀងរាល់ម៉ោង 8:00 AM"}
                          </span>
                          <span className="st-tg-badge">
                            <Bell size={13} />{" "}
                            {s.tgBadgeRealtime ||
                              "Real-time ពេលលក់ដល់ Alert Qty"}
                          </span>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 10,
                            flexWrap: "wrap",
                            paddingTop: 4,
                          }}
                        >
                          <span className="st-hint">
                            {s.tgManualHint ||
                              "ចុចប៊ូតុងខាងស្តាំដើម្បីពិនិត្យស្តុកក្នុង Database ហើយផ្ញើរបាយការណ៍ចូល Telegram ឥឡូវនេះ"}
                          </span>
                          <button
                            type="button"
                            className="st-btn tg"
                            onClick={handleTriggerLowStockReport}
                            disabled={sendingAlert}
                          >
                            {sendingAlert ? (
                              <Loader2 size={15} className="st-spin" />
                            ) : (
                              <Send size={15} />
                            )}
                            <span>
                              {sendingAlert
                                ? s.tgSendingBtn || "កំពុងពិនិត្យ & ផ្ញើ..."
                                : s.tgSendBtn ||
                                  "ពិនិត្យ & ផ្ញើរបាយការណ៍ឥឡូវនេះ"}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </form>

              {/* Live Receipt Preview */}
              <div className="st-preview-box st-in" style={{ "--d": 2 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontWeight: 700,
                      fontSize: 15,
                    }}
                  >
                    <Printer size={18} color="var(--teal)" />
                    <span>
                      {s.previewTitle || "គំរូវិក្កយបត្រ (Live Preview)"}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      padding: "3px 10px",
                      borderRadius: 99,
                      background: "var(--mint)",
                      color: "var(--teal-d)",
                    }}
                  >
                    {settings.paper_size}
                  </span>
                </div>

                <div
                  className={`st-paper ${settings.paper_size === "58mm" ? "w58" : "w80"}`}
                >
                  <div className="st-rcp-center">
                    {settings.show_logo_on_receipt && (
                      <div
                        style={{
                          width: 42,
                          height: 42,
                          margin: "0 auto 6px",
                          borderRadius: 10,
                          background: "#0f766e",
                          color: "#fff",
                          display: "grid",
                          placeItems: "center",
                          fontWeight: 800,
                          fontSize: 18,
                        }}
                      >
                        <Store size={20} />
                      </div>
                    )}
                    <div style={{ fontWeight: 800, fontSize: 14 }}>
                      {activeStore?.name || "KHMER STORE"}
                    </div>
                    <div style={{ fontSize: 11, color: "#475569" }}>
                      {activeStore?.address ||
                        s.defaultAddress ||
                        "រាជធានីភ្នំពេញ, កម្ពុជា"}
                    </div>
                    <div style={{ fontSize: 11, color: "#475569" }}>
                      Tel: {activeStore?.phone || "012 345 678"}
                    </div>
                    {settings.receipt_header_note && (
                      <div
                        style={{ fontSize: 11, marginTop: 4, fontWeight: 600 }}
                      >
                        {settings.receipt_header_note}
                      </div>
                    )}
                  </div>

                  <div className="st-rcp-dash" />

                  <div style={{ fontSize: 11, color: "#475569" }}>
                    <div className="st-rcp-row">
                      <span>No: #INV-00128</span>
                      <span>13/12/2026</span>
                    </div>
                    {isTableEnabled && (
                      <div className="st-rcp-row">
                        <span>តុ (Table):</span>
                        <span>Table 05</span>
                      </div>
                    )}
                    <div className="st-rcp-row">
                      <span>{s.previewRate || "អត្រាប្តូរប្រាក់:"}</span>
                      <span>1$ = {totals.rate.toLocaleString()}៛</span>
                    </div>
                  </div>

                  <div className="st-rcp-dash" />

                  <div className="st-rcp-row">
                    <span>1. Iced Latte x2</span>
                    <span>$5.00</span>
                  </div>
                  <div className="st-rcp-row">
                    <span>2. Matcha Frappe x1</span>
                    <span>$3.50</span>
                  </div>
                  <div className="st-rcp-row">
                    <span>3. Croissant x2</span>
                    <span>$4.00</span>
                  </div>

                  <div className="st-rcp-dash" />

                  <div className="st-rcp-row">
                    <span>{s.previewSubtotal || "សរុប (Subtotal):"}</span>
                    <span>{formatUsd(totals.subtotal)}</span>
                  </div>
                  {Number(settings.service_charge_percent) > 0 && (
                    <div className="st-rcp-row">
                      <span>Service ({settings.service_charge_percent}%):</span>
                      <span>{formatUsd(totals.serviceAmount)}</span>
                    </div>
                  )}
                  {Number(settings.tax_percent) > 0 && (
                    <div className="st-rcp-row">
                      <span>VAT ({settings.tax_percent}%):</span>
                      <span>{formatUsd(totals.taxAmount)}</span>
                    </div>
                  )}
                  <div
                    className="st-rcp-row"
                    style={{ fontWeight: 800, fontSize: 13.5, marginTop: 4 }}
                  >
                    <span>{s.previewTotal || "សរុបរួម (TOTAL):"}</span>
                    <span>{formatUsd(totals.totalUsd)}</span>
                  </div>

                  {settings.show_dual_currency && (
                    <div
                      className="st-rcp-row"
                      style={{ fontWeight: 700, color: "#0f766e" }}
                    >
                      <span>{s.previewTotalKhr || "គិតជាប្រាក់រៀល:"}</span>
                      <span>{formatKhr(totals.totalKhr)}</span>
                    </div>
                  )}

                  {settings.show_khqr_on_receipt && (
                    <div className="st-rcp-center" style={{ marginTop: 8 }}>
                      <div className="st-qr-box">
                        <QrCode size={38} />
                      </div>
                      <div style={{ fontSize: 10.5, fontWeight: 700 }}>
                        {settings.bakong_account_id || "KHQR BAKONG"}
                      </div>
                    </div>
                  )}

                  <div className="st-rcp-dash" />

                  <div
                    className="st-rcp-center"
                    style={{
                      fontSize: 11,
                      whiteSpace: "pre-line",
                      color: "#334155",
                    }}
                  >
                    {settings.receipt_footer_note}
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 14,
                    padding: "10px 12px",
                    borderRadius: 12,
                    background: "var(--note-bg)",
                    fontSize: 12,
                    color: "var(--text)",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <CheckCircle2
                    size={16}
                    color="var(--teal)"
                    style={{ flexShrink: 0 }}
                  />
                  <span>
                    {s.previewStorageNote ||
                      "ទិន្នន័យត្រូវបានភ្ជាប់ជាមួយ LocalStorage ដើម្បីប្រើក្នុង POS ភ្លាមៗ។"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}