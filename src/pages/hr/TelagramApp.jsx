import React, { useState, useEffect } from "react";
import {
  MapPin,
  LogIn,
  LogOut,
  CalendarPlus,
  History,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
  Send,
  Loader2,
} from "lucide-react";

// រចនាប័ទ្មសម្រាប់ Telegram Mini App (Mobile-First)
const tgCss = `
.tg-app {
  --bg: #f4f8f7; --card: #ffffff; --ink: #0f3733; --muted: #567670;
  --teal: #1f8a7d; --teal-d: #176f65; --mint: #e6f4ef; --line: #dceae6;
  min-height: 100vh; background: var(--bg); color: var(--ink);
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', sans-serif;
  padding-bottom: 76px;
}
.tg-header {
  background: linear-gradient(145deg, #25998b, #176f65);
  color: #fff; padding: 20px 18px 28px; border-radius: 0 0 24px 24px;
}
.tg-user-row { display: flex; align-items: center; justify-content: space-between; }
.tg-user-name { font-size: 17px; font-weight: 700; }
.tg-user-sub { font-size: 12.5px; opacity: 0.88; margin-top: 2px; }
.tg-badge { background: rgba(255,255,255,0.2); padding: 4px 10px; border-radius: 99px; font-size: 11.5px; font-weight: 600; }

.tg-container { padding: 0 16px; margin-top: -16px; }
.tg-card { background: var(--card); border-radius: 18px; padding: 18px; box-shadow: 0 10px 25px -12px rgba(15,55,51,0.18); margin-bottom: 14px; border: 1px solid var(--line); }

.tg-clock { text-align: center; margin-bottom: 14px; }
.tg-clock-time { font-size: 32px; font-weight: 800; color: var(--ink); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
.tg-clock-date { font-size: 13px; color: var(--muted); margin-top: 2px; }

.tg-gps {
  display: flex; align-items: center; justify-content: center; gap: 6px;
  font-size: 12.5px; font-weight: 600; padding: 7px 12px; border-radius: 10px; margin-bottom: 18px;
}
.tg-gps.ok { background: #e6f6ef; color: #1b7a53; }
.tg-gps.warn { background: #fef2f2; color: #c83e32; }

.tg-punch-wrap { display: flex; justify-content: center; margin: 10px 0 18px; }
.tg-punch-btn {
  all: unset; cursor: pointer; width: 148px; height: 148px; border-radius: 50%;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
  color: #fff; font-weight: 700; font-size: 16px; transition: transform .15s;
}
.tg-punch-btn:active { transform: scale(0.95); }
.tg-punch-btn.in {
  background: linear-gradient(145deg, #28a696, #176f65);
  box-shadow: 0 14px 30px -8px rgba(23,111,101,0.55), 0 0 0 8px rgba(31,138,125,0.12);
}
.tg-punch-btn.out {
  background: linear-gradient(145deg, #3b82f6, #1d4ed8);
  box-shadow: 0 14px 30px -8px rgba(29,78,216,0.5), 0 0 0 8px rgba(59,130,246,0.12);
}

.tg-log-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding-top: 14px; border-top: 1px dashed var(--line); }
.tg-log-box { background: #f7fbfa; padding: 10px 12px; border-radius: 12px; text-align: center; }
.tg-log-lbl { font-size: 11.5px; color: var(--muted); }
.tg-log-val { font-size: 15px; font-weight: 700; color: var(--ink); margin-top: 3px; }

/* Leave Form */
.tg-quotas { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 12px; }
.tg-q-card { min-width: 115px; background: var(--mint); border-radius: 12px; padding: 10px 12px; }
.tg-q-name { font-size: 11.5px; color: var(--teal-d); font-weight: 600; }
.tg-q-num { font-size: 16px; font-weight: 800; color: var(--ink); margin-top: 2px; }

.tg-field { margin-bottom: 12px; }
.tg-field label { display: block; font-size: 12.5px; font-weight: 600; margin-bottom: 5px; }
.tg-input, .tg-select, .tg-textarea {
  width: 100%; border-radius: 11px; border: 1.5px solid var(--line); padding: 10px 12px;
  font-size: 13.5px; font-family: inherit; outline: none; background: #fff;
}
.tg-input:focus, .tg-select:focus, .tg-textarea:focus { border-color: var(--teal); }
.tg-submit {
  width: 100%; height: 44px; border: none; border-radius: 12px; background: var(--teal);
  color: #fff; font-size: 14px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer;
}

/* Bottom Navigation */
.tg-nav {
  position: fixed; bottom: 0; left: 0; right: 0; height: 64px; background: #fff;
  border-top: 1px solid var(--line); display: grid; grid-template-columns: repeat(3, 1fr); z-index: 100;
}
.tg-nav-btn {
  all: unset; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  font-size: 11.5px; font-weight: 600; color: var(--muted);
}
.tg-nav-btn.active { color: var(--teal-d); }
`;

export default function TelegramEmployeeApp() {
  const [tab, setTab] = useState("attendance"); // attendance | leave | history
  const [now, setNow] = useState(new Date());
  const [gps, setGps] = useState({ status: "checking", distance: 25 });
  const [checkedInTime, setCheckedInTime] = useState(null);
  const [checkedOutTime, setCheckedOutTime] = useState(null);
  const [loading, setLoading] = useState(false);

  // Leave form state
  const [leaveForm, setLeaveForm] = useState({
    leave_type: "annual",
    start_date: "",
    end_date: "",
    reason: "",
  });

  useEffect(() => {
    // ពង្រីក Telegram Mini App ឱ្យពេញអេក្រង់
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand();
    }
    const timer = setInterval(() => setNow(new Date()), 1000);

    // ពិនិត្យទីតាំង GPS របស់បុគ្គលិក
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => setGps({ status: "ok", distance: 18 }),
        () => setGps({ status: "warn", distance: null }),
      );
    }
    return () => clearInterval(timer);
  }, []);

  const handlePunch = () => {
    setLoading(true);
    setTimeout(() => {
      const timeStr = now.toTimeString().slice(0, 5);
      if (!checkedInTime) {
        setCheckedInTime(timeStr);
      } else if (!checkedOutTime) {
        setCheckedOutTime(timeStr);
      }
      setLoading(false);
    }, 500);
  };

  return (
    <div className="tg-app">
      <style>{tgCss}</style>

      {/* Top Profile Header */}
      <div className="tg-header">
        <div className="tg-user-row">
          <div>
            <div className="tg-user-name">សុខ ដារ៉ា (Sok Dara)</div>
            <div className="tg-user-sub">EMP-001 • Sales & Cashier</div>
          </div>
          <span className="tg-badge">សកម្ម</span>
        </div>
      </div>

      <div className="tg-container">
        {/* TAB 1: CHECK-IN / CHECK-OUT */}
        {tab === "attendance" && (
          <div className="tg-card">
            <div className="tg-clock">
              <div className="tg-clock-time">
                {now.toLocaleTimeString("en-GB")}
              </div>
              <div className="tg-clock-date">
                {now.toLocaleDateString("km-KH", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </div>
            </div>

            <div className={`tg-gps ${gps.status === "ok" ? "ok" : "warn"}`}>
              {gps.status === "ok" ? (
                <>
                  <CheckCircle2 size={15} />
                  <span>នៅក្នុងបរិវេណក្រុមហ៊ុន ({gps.distance}m)</span>
                </>
              ) : (
                <>
                  <AlertTriangle size={15} />
                  <span>សូមបើកទីតាំង (GPS) ដើម្បីចុះវត្តមាន</span>
                </>
              )}
            </div>

            <div className="tg-punch-wrap">
              <button
                type="button"
                className={`tg-punch-btn ${!checkedInTime ? "in" : "out"}`}
                onClick={handlePunch}
                disabled={loading || Boolean(checkedOutTime)}
              >
                {loading ? (
                  <Loader2 size={32} className="animate-spin" />
                ) : !checkedInTime ? (
                  <>
                    <LogIn size={32} />
                    <span>Check-In</span>
                  </>
                ) : !checkedOutTime ? (
                  <>
                    <LogOut size={32} />
                    <span>Check-Out</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={32} />
                    <span>រួចរាល់ថ្ងៃនេះ</span>
                  </>
                )}
              </button>
            </div>

            <div className="tg-log-grid">
              <div className="tg-log-box">
                <div className="tg-log-lbl">ម៉ោងចូល (Check-In)</div>
                <div className="tg-log-val" style={{ color: "#1f8a7d" }}>
                  {checkedInTime || "--:--"}
                </div>
              </div>
              <div className="tg-log-box">
                <div className="tg-log-lbl">ម៉ោងចេញ (Check-Out)</div>
                <div className="tg-log-val" style={{ color: "#2563eb" }}>
                  {checkedOutTime || "--:--"}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LEAVE REQUEST */}
        {tab === "leave" && (
          <div className="tg-card">
            <div className="tg-quotas">
              <div className="tg-q-card">
                <div className="tg-q-name">ច្បាប់ប្រចាំឆ្នាំ</div>
                <div className="tg-q-num">14 / 18 ថ្ងៃ</div>
              </div>
              <div className="tg-q-card">
                <div className="tg-q-name">ច្បាប់ឈឺ</div>
                <div className="tg-q-num">6 / 7 ថ្ងៃ</div>
              </div>
              <div className="tg-q-card">
                <div className="tg-q-name">ច្បាប់ពិសេស</div>
                <div className="tg-q-num">3 / 3 ថ្ងៃ</div>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert("បានបញ្ជូនសំណើសុំច្បាប់ទៅកាន់ HR!");
              }}
            >
              <div className="tg-field">
                <label>ប្រភេទច្បាប់</label>
                <select
                  className="tg-select"
                  value={leaveForm.leave_type}
                  onChange={(e) =>
                    setLeaveForm({ ...leaveForm, leave_type: e.target.value })
                  }
                >
                  <option value="annual">ច្បាប់ប្រចាំឆ្នាំ (Annual)</option>
                  <option value="sick">ច្បាប់ឈឺ (Sick)</option>
                  <option value="special">ច្បាប់ពិសេស (Special)</option>
                  <option value="unpaid">ច្បាប់អត់ប្រាក់ខែ (Unpaid)</option>
                </select>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                }}
              >
                <div className="tg-field">
                  <label>ចាប់ពីថ្ងៃទី</label>
                  <input
                    type="date"
                    className="tg-input"
                    value={leaveForm.start_date}
                    onChange={(e) =>
                      setLeaveForm({ ...leaveForm, start_date: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="tg-field">
                  <label>រហូតដល់ថ្ងៃទី</label>
                  <input
                    type="date"
                    className="tg-input"
                    value={leaveForm.end_date}
                    onChange={(e) =>
                      setLeaveForm({ ...leaveForm, end_date: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="tg-field">
                <label>មូលហេតុសុំច្បាប់</label>
                <textarea
                  rows={3}
                  className="tg-textarea"
                  placeholder="បញ្ជាក់មូលហេតុ..."
                  value={leaveForm.reason}
                  onChange={(e) =>
                    setLeaveForm({ ...leaveForm, reason: e.target.value })
                  }
                  required
                />
              </div>

              <button type="submit" className="tg-submit">
                <Send size={16} /> បញ្ជូនសំណើសុំច្បាប់
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: HISTORY */}
        {tab === "history" && (
          <div className="tg-card">
            <h3 style={{ margin: "0 0 12px", fontSize: 15 }}>
              ប្រវត្តិវត្តមាន & សុំច្បាប់ថ្មីៗ
            </h3>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>
              • 16/12/2026 — ចូល 07:58 • ចេញ 17:02 (ទាន់ម៉ោង)
              <br />• 15/12/2026 — សុំច្បាប់ប្រចាំឆ្នាំ 1 ថ្ងៃ (បានអនុម័ត ✓)
            </div>
          </div>
        )}
      </div>

      {/* Bottom Tab Navigation */}
      <nav className="tg-nav">
        <button
          type="button"
          className={`tg-nav-btn ${tab === "attendance" ? "active" : ""}`}
          onClick={() => setTab("attendance")}
        >
          <MapPin size={20} />
          <span>ចុះវត្តមាន</span>
        </button>
        <button
          type="button"
          className={`tg-nav-btn ${tab === "leave" ? "active" : ""}`}
          onClick={() => setTab("leave")}
        >
          <CalendarPlus size={20} />
          <span>សុំច្បាប់</span>
        </button>
        <button
          type="button"
          className={`tg-nav-btn ${tab === "history" ? "active" : ""}`}
          onClick={() => setTab("history")}
        >
          <History size={20} />
          <span>ប្រវត្តិ</span>
        </button>
      </nav>
    </div>
  );
}
