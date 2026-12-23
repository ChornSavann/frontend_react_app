import React, { useState, useRef } from "react";
import {
  DatabaseBackup,
  Download,
  Upload,
  ShieldAlert,
  ShieldCheck,
  Lock,
  FileCode2,
  Loader2,
  CheckCircle2,
  X,
  HardDriveDownload,
  Eye,
  EyeOff,
  Trash2,
} from "lucide-react";
import Layout from "../../components/Layout";
import ToastrContainer, { toastr } from "../../components/Toastr";
import {
  downloadDatabaseBackup,
  restoreDatabaseBackup,
} from "../../services/backup/backupService";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700;800&display=swap');

.bk {
  --bg-page: #f2f7f5;
  --surface: #ffffff;
  --surface-2: #f7fbfa;
  --surface-3: #eef6f3;
  --ink: #0f3733;
  --text: #26514b;
  --muted: #5b7873;
  --teal: #1f8a7d;
  --teal-d: #176f65;
  --mint: #e4f3ee;
  --line: #dcebe6;
  --line-strong: #c8ded7;
  --input-bg: #ffffff;
  --input-border: #cfe0db;
  --danger: #de4b3f;
  --danger-soft: #fde8e6;
  --green: #15803d;
  --green-soft: #dcfce7;
  --amber: #b45309;
  --amber-soft: #fef3c7;
  --card-shadow: 0 8px 24px -12px rgba(14, 90, 81, 0.18);

  padding: 14px 18px 24px;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  color: var(--ink);
  background: var(--bg-page);
  min-height: calc(100vh - 70px);
  font-size: 12.5px;
}

html.dark .bk,
body.dark .bk,
[data-theme="dark"] .bk,
.dark .bk {
  --bg-page: #0b1514;
  --surface: #11211f;
  --surface-2: #162926;
  --surface-3: #1c3330;
  --ink: #ecfdf5;
  --text: #cbd5e1;
  --muted: #8ca8a3;
  --teal: #25a999;
  --teal-d: #34d399;
  --mint: rgba(37, 169, 153, 0.16);
  --line: #1f3834;
  --line-strong: #2a4944;
  --input-bg: #0e1b19;
  --input-border: #26423e;
  --danger: #f87171;
  --danger-soft: rgba(239, 68, 68, 0.16);
  --green: #4ade80;
  --green-soft: rgba(34, 197, 94, 0.16);
  --amber: #fbbf24;
  --amber-soft: rgba(245, 158, 11, 0.15);
  --card-shadow: 0 12px 28px -12px rgba(0, 0, 0, 0.55);
  color-scheme: dark;
}

.bk *, .bk *::before, .bk *::after { box-sizing: border-box; }

/* Header */
.bk-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.bk-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}
.bk-title-ico {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: linear-gradient(135deg, #25998b, #176f65);
  color: #fff;
  display: grid;
  place-items: center;
  box-shadow: 0 6px 14px -5px rgba(23, 111, 101, 0.42);
  flex-shrink: 0;
}
.bk-title {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1.25;
  color: var(--ink);
}
.bk-sub {
  margin: 1px 0 0;
  font-size: 12px;
  color: var(--muted);
}
.bk-admin-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: 999px;
  background: var(--mint);
  color: var(--teal-d);
  border: 1px solid var(--line-strong);
  font-size: 11.5px;
  font-weight: 700;
}

/* Main Grid */
.bk-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 14px;
}

/* Cards */
.bk-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: var(--card-shadow);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.bk-card-top {
  padding: 12px 16px;
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.bk-card-head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.bk-card-ico {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.bk-card-ico.teal {
  background: var(--mint);
  color: var(--teal-d);
  border: 1px solid var(--line-strong);
}
.bk-card-ico.danger {
  background: var(--danger-soft);
  color: var(--danger);
  border: 1px solid rgba(222, 75, 63, 0.22);
}
.bk-card-title {
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  color: var(--ink);
}
.bk-card-tag {
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
}
.bk-card-tag.teal { background: var(--mint); color: var(--teal-d); }
.bk-card-tag.danger { background: var(--danger-soft); color: var(--danger); }

.bk-card-body {
  padding: 14px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
}
.bk-desc {
  margin: 0;
  font-size: 12.5px;
  color: var(--text);
  line-height: 1.55;
}

/* Info List in Backup Card */
.bk-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.bk-info-box {
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 8px 11px;
}
.bk-info-label {
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
}
.bk-info-val {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--ink);
  margin-top: 1px;
}

/* Dropzone in Restore Card */
.bk-drop {
  border: 1.5px dashed var(--line-strong);
  border-radius: 11px;
  padding: 14px 12px;
  background: var(--surface-2);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 5px;
  cursor: pointer;
  transition: all 0.16s ease;
}
.bk-drop:hover,
.bk-drop.dragging {
  border-color: var(--teal);
  background: var(--mint);
}
.bk-drop-ico {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--surface);
  border: 1px solid var(--line);
  display: grid;
  place-items: center;
  color: var(--teal-d);
}
.bk-drop-title {
  font-weight: 700;
  font-size: 12.5px;
  color: var(--ink);
}
.bk-drop-hint {
  font-size: 11px;
  color: var(--muted);
}

.bk-file-selected {
  border: 1.5px solid var(--teal);
  background: var(--mint);
  border-radius: 10px;
  padding: 9px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.bk-file-meta {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}
.bk-file-name {
  font-weight: 800;
  font-size: 12.5px;
  color: var(--ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bk-file-size {
  font-size: 11px;
  font-weight: 600;
  color: var(--muted);
}
.bk-remove-btn {
  all: unset;
  cursor: pointer;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  color: var(--danger);
  background: var(--surface);
  border: 1px solid var(--line);
  flex-shrink: 0;
}
.bk-remove-btn:hover {
  background: var(--danger-soft);
  border-color: var(--danger);
}

/* Buttons */
.bk-card-foot {
  margin-top: auto;
  padding-top: 2px;
}
.bk-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 36px;
  padding: 0 14px;
  border-radius: 9px;
  font-weight: 700;
  font-size: 12.5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  transition: all 0.15s ease;
}
.bk-btn.full { width: 100%; }
.bk-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.bk-btn.primary {
  background: linear-gradient(135deg, #25998b, #176f65);
  color: #fff;
  box-shadow: 0 5px 12px -4px rgba(23, 111, 101, 0.38);
}
.bk-btn.primary:hover:not(:disabled) {
  filter: brightness(1.06);
  transform: translateY(-1px);
}
.bk-btn.danger {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: #fff;
  box-shadow: 0 5px 12px -4px rgba(220, 38, 38, 0.32);
}
.bk-btn.danger:hover:not(:disabled) {
  filter: brightness(1.06);
  transform: translateY(-1px);
}
.bk-btn.secondary {
  background: var(--surface);
  color: var(--ink);
  border: 1.5px solid var(--line-strong);
}
.bk-btn.secondary:hover:not(:disabled) {
  background: var(--surface-3);
}

/* Security Panel */
.bk-sec-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 13px 16px;
  box-shadow: var(--card-shadow);
}
.bk-sec-head {
  display: flex;
  align-items: center;
  gap: 7px;
  font-weight: 800;
  font-size: 13px;
  color: var(--amber);
  margin-bottom: 9px;
}
.bk-sec-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.bk-sec-item {
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 9px 12px;
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--text);
}
.bk-sec-item code {
  background: var(--surface-3);
  border: 1px solid var(--line);
  padding: 1px 5px;
  border-radius: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 10.5px;
  color: var(--ink);
}

/* Modal */
.bk-ovl {
  position: fixed;
  inset: 0;
  z-index: 2200;
  background: rgba(9, 30, 28, 0.62);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.bk-modal {
  width: 100%;
  max-width: 400px;
  background: var(--surface);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 22px 48px rgba(0, 0, 0, 0.4);
  animation: bk-pop 0.18s ease;
}
@keyframes bk-pop {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: none; }
}
.bk-mhead {
  padding: 12px 16px;
  background: linear-gradient(135deg, #e11d48, #be123c);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.bk-mhead h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 7px;
}
.bk-mbody {
  padding: 15px 16px;
  display: grid;
  gap: 11px;
}
.bk-mfile-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 9px;
  background: var(--danger-soft);
  color: var(--danger);
  font-size: 12px;
  font-weight: 700;
  word-break: break-all;
}
.bk-fg label {
  display: block;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--text);
  margin-bottom: 5px;
}
.bk-pwd-wrap {
  position: relative;
}
.bk-input {
  width: 100%;
  height: 38px;
  padding: 0 38px 0 11px;
  border-radius: 9px;
  border: 1.5px solid var(--input-border);
  background: var(--input-bg);
  color: var(--ink);
  font: inherit;
  font-size: 12.5px;
  outline: none;
}
.bk-input:focus {
  border-color: var(--danger);
  box-shadow: 0 0 0 3px rgba(222, 75, 63, 0.14);
}
.bk-eye-btn {
  all: unset;
  cursor: pointer;
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted);
  display: grid;
  place-items: center;
  padding: 4px;
  border-radius: 6px;
}
.bk-eye-btn:hover { color: var(--ink); background: var(--surface-3); }

.bk-mfoot {
  padding: 10px 16px;
  background: var(--surface-2);
  border-top: 1px solid var(--line);
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.bk-spin { animation: bk-rot 0.8s linear infinite; }
@keyframes bk-rot { to { transform: rotate(360deg); } }

@media (max-width: 900px) {
  .bk-grid { grid-template-columns: 1fr; }
  .bk-sec-list { grid-template-columns: 1fr; }
}
@media (max-width: 600px) {
  .bk { padding: 12px 10px 22px; }
  .bk-info-grid { grid-template-columns: 1fr; }
}
`;

const formatBytes = (bytes = 0) => {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function BackupPage() {
  const fileInputRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const fileName = await downloadDatabaseBackup();
      toastr.success("ជោគជ័យ", `បានទាញយក file៖ ${fileName}`);
    } catch (err) {
      toastr.error(
        "កំហុស",
        err?.response?.data?.message || err?.message || "មិនអាច Backup បានទេ។",
      );
    } finally {
      setDownloading(false);
    }
  };

  const applyFile = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".sql")) {
      toastr.error("កំហុស", "សូមជ្រើសរើសតែ file ប្រភេទ .sql ប៉ុណ្ណោះ។");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setSelectedFile(file);
  };

  const handleFileChange = (e) => {
    applyFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    applyFile(e.dataTransfer.files?.[0]);
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleConfirmRestore = async (e) => {
    e.preventDefault();
    if (!selectedFile || !password.trim()) {
      toastr.error("កំហុស", "សូមបញ្ចូលពាក្យសម្ងាត់ Admin។");
      return;
    }

    try {
      setRestoring(true);
      const res = await restoreDatabaseBackup(selectedFile, password);
      toastr.success("ជោគជ័យ", res?.message || "Restore ទិន្នន័យបានជោគជ័យ!");
      setConfirmOpen(false);
      setPassword("");
      setShowPwd(false);
      clearSelectedFile();
    } catch (err) {
      toastr.error(
        "Restore បរាជ័យ",
        err?.response?.data?.message ||
          err?.message ||
          "ពាក្យសម្ងាត់ ឬ file SQL មិនត្រឹមត្រូវ។",
      );
    } finally {
      setRestoring(false);
    }
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />

      <div className="bk">
        {/* Header */}
        <div className="bk-header">
          <div className="bk-title-wrap">
            <div className="bk-title-ico">
              <DatabaseBackup size={20} />
            </div>
            <div>
              <h1 className="bk-title">Backup &amp; Restore ទិន្នន័យ</h1>
              <p className="bk-sub">
                ទាញយកច្បាប់ចម្លង Database ទុកការពារ ឬស្ដារទិន្នន័យពី file .sql
                មកវិញ
              </p>
            </div>
          </div>

          <div className="bk-admin-pill">
            <ShieldCheck size={14} />
            <span>Admin / Super Admin តែប៉ុណ្ណោះ</span>
          </div>
        </div>

        {/* Main Action Cards */}
        <div className="bk-grid">
          {/* Backup Card */}
          <div className="bk-card">
            <div className="bk-card-top">
              <div className="bk-card-head">
                <div className="bk-card-ico teal">
                  <HardDriveDownload size={17} />
                </div>
                <h3 className="bk-card-title">ទាញយក Backup (.sql)</h3>
              </div>
              <span className="bk-card-tag teal">មានសុវត្ថិភាព</span>
            </div>

            <div className="bk-card-body">
              <p className="bk-desc">
                បង្កើតច្បាប់ចម្លងទិន្នន័យ Database ទាំងមូល (ទំនិញ, វិក្កយបត្រ,
                វេនបញ្ជី, អតិថិជន, បុគ្គលិក...) រួចទាញយកទុកលើកុំព្យូទ័រ ឬ Cloud
                (Google Drive)។
              </p>

              <div className="bk-info-grid">
                <div className="bk-info-box">
                  <div className="bk-info-label">ប្រភេទ File</div>
                  <div className="bk-info-val">MySQL Dump (.sql)</div>
                </div>
                <div className="bk-info-box">
                  <div className="bk-info-label">វិសាលភាពទិន្នន័យ</div>
                  <div className="bk-info-val">Database ទាំងមូល</div>
                </div>
              </div>

              <div className="bk-card-foot">
                <button
                  type="button"
                  className="bk-btn primary full"
                  onClick={handleDownload}
                  disabled={downloading}
                >
                  {downloading ? (
                    <Loader2 size={15} className="bk-spin" />
                  ) : (
                    <Download size={15} />
                  )}
                  <span>
                    {downloading ? "កំពុង Backup..." : "Download Backup"}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Restore Card */}
          <div className="bk-card">
            <div className="bk-card-top">
              <div className="bk-card-head">
                <div className="bk-card-ico danger">
                  <Upload size={17} />
                </div>
                <h3 className="bk-card-title">Restore ទិន្នន័យ (.sql)</h3>
              </div>
              <span className="bk-card-tag danger">ប្រុងប្រយ័ត្ន</span>
            </div>

            <div className="bk-card-body">
              <p className="bk-desc">
                ជ្រើសរើស file Backup <strong>.sql</strong>{" "}
                ដើម្បីស្ដារទិន្នន័យមកវិញ។ ទិន្នន័យបច្ចុប្បន្ននឹងត្រូវជំនួសដោយទិន្នន័យក្នុង
                file នោះ។
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".sql"
                style={{ display: "none" }}
                onChange={handleFileChange}
              />

              {selectedFile ? (
                <div className="bk-file-selected">
                  <div className="bk-file-meta">
                    <FileCode2
                      size={20}
                      color="var(--teal-d)"
                      style={{ flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div className="bk-file-name">{selectedFile.name}</div>
                      <div className="bk-file-size">
                        ទំហំ៖ {formatBytes(selectedFile.size)}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="bk-remove-btn"
                    title="ដក file ចេញ"
                    onClick={clearSelectedFile}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <div
                  className={`bk-drop${dragging ? " dragging" : ""}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                >
                  <div className="bk-drop-ico">
                    <FileCode2 size={18} />
                  </div>
                  <div className="bk-drop-title">
                    ចុចជ្រើសរើស ឬទាញ file .sql មកដាក់ទីនេះ
                  </div>
                  <div className="bk-drop-hint">
                    គាំទ្រតែ file ប្រភេទ .sql ប៉ុណ្ណោះ (អតិបរមា 50MB)
                  </div>
                </div>
              )}

              <div className="bk-card-foot">
                <button
                  type="button"
                  className="bk-btn danger full"
                  disabled={!selectedFile || restoring}
                  onClick={() => {
                    setPassword("");
                    setShowPwd(false);
                    setConfirmOpen(true);
                  }}
                >
                  <Upload size={15} />
                  <span>Restore Database</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="bk-sec-card">
          <div className="bk-sec-head">
            <ShieldAlert size={16} />
            <span>ចំណុចសុវត្ថិភាពសំខាន់ៗ</span>
          </div>
          <div className="bk-sec-list">
            <div className="bk-sec-item">
              <strong>១. Backup មុនជានិច្ច</strong>
              <br />
              សូមទាញយក Backup ទិន្នន័យបច្ចុប្បន្នទុកជាមុនសិន មុននឹងធ្វើការ
              Restore ពី file ចាស់។
            </div>
            <div className="bk-sec-item">
              <strong>២. កន្លែងរក្សាទុក file</strong>
              <br />
              កុំរក្សាទុក file <code>.sql</code> នៅក្នុង folder{" "}
              <code>public/</code> ព្រោះអ្នកដទៃអាចទាញយកបាន។
            </div>
            <div className="bk-sec-item">
              <strong>៣. រក្សាទុក file .env</strong>
              <br />
              កុំភ្លេច Backup file <code>.env</code>{" "}
              ទុកនៅកន្លែងសុវត្ថិភាពដាច់ដោយឡែក (មាន <code>APP_KEY</code>)។
            </div>
          </div>
        </div>

        {/* Confirm Password Modal */}
        {confirmOpen && (
          <div
            className="bk-ovl"
            onClick={() => !restoring && setConfirmOpen(false)}
          >
            <div className="bk-modal" onClick={(e) => e.stopPropagation()}>
              <div className="bk-mhead">
                <h3>
                  <Lock size={15} />
                  <span>បញ្ជាក់ពាក្យសម្ងាត់ Admin</span>
                </h3>
                <button
                  type="button"
                  style={{ all: "unset", cursor: "pointer", color: "#fff" }}
                  onClick={() => !restoring && setConfirmOpen(false)}
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleConfirmRestore}>
                <div className="bk-mbody">
                  <div className="bk-mfile-badge">
                    <FileCode2 size={15} style={{ flexShrink: 0 }} />
                    <span>{selectedFile?.name}</span>
                  </div>

                  <p style={{ margin: 0, fontSize: 12.5, color: "var(--muted)" }}>
                    ទិន្នន័យបច្ចុប្បន្ននឹងត្រូវជំនួសដោយ file នេះ។
                    សូមបញ្ចូលពាក្យសម្ងាត់គណនី Admin របស់អ្នកដើម្បីបន្ត។
                  </p>

                  <div className="bk-fg">
                    <label>ពាក្យសម្ងាត់ Admin *</label>
                    <div className="bk-pwd-wrap">
                      <input
                        type={showPwd ? "text" : "password"}
                        required
                        autoFocus
                        placeholder="បញ្ចូលពាក្យសម្ងាត់..."
                        className="bk-input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="bk-eye-btn"
                        onClick={() => setShowPwd((v) => !v)}
                        tabIndex={-1}
                      >
                        {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bk-mfoot">
                  <button
                    type="button"
                    className="bk-btn secondary"
                    onClick={() => setConfirmOpen(false)}
                    disabled={restoring}
                  >
                    បោះបង់
                  </button>
                  <button
                    type="submit"
                    className="bk-btn danger"
                    disabled={restoring}
                  >
                    {restoring ? (
                      <Loader2 size={14} className="bk-spin" />
                    ) : (
                      <CheckCircle2 size={14} />
                    )}
                    <span>
                      {restoring ? "កំពុង Restore..." : "យល់ព្រម Restore"}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}