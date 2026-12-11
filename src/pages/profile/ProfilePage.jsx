// src/pages/profile/ProfilePage.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  RefreshCw,
  Calendar,
  Hash,
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  BadgeCheck,
} from "lucide-react";
import Layout from "../../components/Layout";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";
import { getProfileText } from "../../utils/profileTranslations";
import {
  loadStoredUser,
  getCurrentProfile,
  changeUserPassword,
  resolveUserAvatar,
} from "../../services/profileService";

// ជំនួស `const css = \`...\`` ទាំងមូលក្នុង ProfilePage.jsx ដោយ block នេះ (JSX មិនបាច់កែ)
const css = `
.pf {
  --bg-page: linear-gradient(180deg, #f3faf8 0%, transparent 340px);
  --surface: #ffffff; --surface-2: #f6fbf9; --surface-3: #e8f3ef;
  --ink: #0b2f2b; --text: #25504a; --muted: #647f7a;
  --teal: #149b8b; --teal-d: #0e6f66; --mint: #e2f4ef; --line: #e1ece8; --line-hover: #bfdcd2;
  --shadow-sm: 0 1px 2px rgba(11,47,43,.05), 0 10px 26px -18px rgba(11,47,43,.3);
  --shadow-lg: 0 2px 4px rgba(11,47,43,.05), 0 26px 44px -24px rgba(11,47,43,.5);
  --ease: cubic-bezier(.22, 1, .36, 1);
  --spring: cubic-bezier(.34, 1.45, .64, 1);
  position: relative; overflow: hidden;
  min-height: calc(100vh - 72px); padding: 30px 36px 52px;
  color: var(--ink); background: var(--bg-page);
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  text-align: left; font-size: 13.5px; line-height: 1.6;
}.pf-btn.primary:hover:not(:disabled) {
  color: #ffffff;
  background: linear-gradient(135deg, #1b9687, #0e4e47);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32), 0 18px 28px -12px rgba(18, 93, 84, 0.9);
}
html.dark .pf, body.dark .pf, [data-theme="dark"] .pf, .dark .pf {
  --bg-page: linear-gradient(180deg, #0c1a18 0%, #0b1514 340px);
  --surface: #11211f; --surface-2: #152825; --surface-3: #1b322f;
  --ink: #ecfdf5; --text: #cce7e1; --muted: #8ca8a3;
  --teal: #2dd4bf; --teal-d: #34d399; --mint: rgba(45,212,191,.15);
  --line: #1f3834; --line-hover: #2d4e49;
  --shadow-sm: 0 1px 2px rgba(0,0,0,.3), 0 10px 26px -18px rgba(0,0,0,.6);
  --shadow-lg: 0 2px 4px rgba(0,0,0,.3), 0 26px 44px -24px rgba(0,0,0,.8);
  color-scheme: dark;
}
.pf *, .pf *::before, .pf *::after { box-sizing: border-box; }
.pf h2, .pf h3, .pf h4, .pf p { margin: 0; font-family: inherit; }
.pf button:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

/* ambient glow */
.pf::before, .pf::after { content: ""; position: absolute; z-index: 0; pointer-events: none; border-radius: 50%; filter: blur(80px); }
.pf::before { width: 360px; height: 360px; top: -140px; right: -70px; background: rgba(20,184,166,.2); animation: pf-drift 16s ease-in-out infinite alternate; }
.pf::after  { width: 300px; height: 300px; bottom: -120px; left: -90px; background: rgba(56,189,248,.13); animation: pf-drift 21s ease-in-out infinite alternate-reverse; }
.pf > * { position: relative; z-index: 1; }
@keyframes pf-drift { to { transform: translate(-50px, 40px) scale(1.15); } }

/* ---------- header ---------- */
.pf-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 26px; animation: pf-in .6s var(--ease) both; }
.pf-title-box { display: flex; align-items: center; gap: 16px; }
.pf-ico-badge {
  position: relative; width: 54px; height: 54px; border-radius: 17px; display: grid; place-items: center; color: #fff; flex-shrink: 0;
  background: linear-gradient(145deg, #27c3af, #0f766e);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.35), 0 16px 28px -14px rgba(15,118,110,.8);
}
.pf-ico-badge::after { content: ""; position: absolute; inset: -6px; border-radius: 22px; border: 2px solid var(--teal); opacity: 0; animation: pf-ring 3s ease-out infinite; }
@keyframes pf-ring { 0% { transform: scale(.9); opacity: .5; } 100% { transform: scale(1.18); opacity: 0; } }
.pf-title { font-size: 23px; font-weight: 800; letter-spacing: -.4px; line-height: 1.3; color: var(--ink); }
.pf-sub { margin-top: 4px; font-size: 13.5px; color: var(--muted); }

.pf-btn {
  all: unset; box-sizing: border-box; cursor: pointer; position: relative; overflow: hidden;
  height: 42px; padding: 0 18px; border-radius: 13px; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  font-family: inherit; font-size: 13.5px; font-weight: 700; color: var(--ink);
  background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow-sm);
  transition: transform .25s var(--ease), background-color .2s, border-color .2s, color .2s, box-shadow .25s;
}
.pf-btn:hover:not(:disabled) { background: var(--mint); border-color: var(--teal); color: var(--teal-d); transform: translateY(-2px); }
.pf-btn:active:not(:disabled) { transform: scale(.97); transition-duration: .08s; }
.pf-btn:disabled { opacity: .6; cursor: not-allowed; }
.pf-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #25a898, #125d54);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 12px 22px -12px rgba(18,93,84,.8);
}
.pf-btn.primary::after { content: ""; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; transform: skewX(-20deg); background: linear-gradient(90deg, transparent, rgba(255,255,255,.3), transparent); transition: left .8s var(--ease); }
.pf-btn.primary:hover:not(:disabled) { color: #fff; filter: brightness(1.06); box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 18px 28px -12px rgba(18,93,84,.9); }
.pf-btn.primary:hover:not(:disabled)::after { left: 130%; }
.pf-spin { animation: pf-rot .8s linear infinite; }

/* ---------- layout ---------- */
.pf-grid { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 22px; align-items: stretch; }
.pf-card {
  position: relative; background: var(--surface); border: 1px solid var(--line); border-radius: 26px; overflow: hidden;
  display: flex; flex-direction: column; box-shadow: var(--shadow-sm);
  animation: pf-in .7s var(--ease) var(--d, 0ms) backwards;
  transition: transform .4s var(--ease), border-color .4s var(--ease), box-shadow .4s var(--ease);
}
.pf-card:hover { transform: translateY(-3px); border-color: rgba(20,155,139,.3); box-shadow: var(--shadow-lg); }
.pf-card-pad { padding: 26px 28px 28px; flex: 1; display: flex; flex-direction: column; }

/* ---------- cover + avatar ---------- */
.pf-cover {
  position: relative; height: 124px; overflow: hidden;
  background:
    radial-gradient(300px 130px at 92% 10%, rgba(200,241,105,.3), transparent 65%),
    radial-gradient(240px 110px at 10% 95%, rgba(45,212,191,.3), transparent 70%),
    linear-gradient(135deg, #168274 0%, #0d4e46 60%, #093933 100%);
  background-size: 140% 140%, 140% 140%, 100% 100%;
  animation: pf-cover 12s ease-in-out infinite alternate;
}
@keyframes pf-cover { from { background-position: 0% 0%, 100% 100%, 0 0; } to { background-position: 100% 40%, 0% 60%, 0 0; } }
.pf-cover::after { /* soft light sweep */
  content: ""; position: absolute; inset: 0; background: linear-gradient(110deg, transparent 38%, rgba(255,255,255,.12) 50%, transparent 62%);
  transform: translateX(-120%); animation: pf-sweep 6s ease-in-out 1.2s infinite;
}
@keyframes pf-sweep { 0%, 55% { transform: translateX(-120%); } 100% { transform: translateX(120%); } }
.pf-cover-badge {
  position: absolute; top: 16px; right: 18px; z-index: 1; display: inline-flex; align-items: center; gap: 7px;
  padding: 5px 12px; border-radius: 999px; font-size: 11.5px; font-weight: 700; color: #ecfdf5;
  background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.24); backdrop-filter: blur(8px);
}
.pf-cover-badge i { width: 7px; height: 7px; border-radius: 50%; background: #4ade80; animation: pf-live 2s ease-out infinite; }
@keyframes pf-live { 0% { box-shadow: 0 0 0 0 rgba(74,222,128,.55); } 100% { box-shadow: 0 0 0 8px rgba(74,222,128,0); } }

.pf-identity { padding: 0 28px 28px; flex: 1; display: flex; flex-direction: column; }
.pf-avatar-row { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; margin-top: -46px; margin-bottom: 16px; }
.pf-avatar-box {
  position: relative; width: 92px; height: 92px; border-radius: 26px; flex-shrink: 0; display: grid; place-items: center;
  font-size: 32px; font-weight: 800; color: #fff; overflow: hidden;
  background: linear-gradient(145deg, #25b0a0, #115e56); border: 4px solid var(--surface);
  box-shadow: 0 16px 28px -12px rgba(15,118,110,.6);
  animation: pf-avatar .8s var(--spring) .25s backwards; transition: transform .45s var(--spring);
}
.pf-avatar-box:hover { transform: scale(1.06) rotate(-3deg); }
@keyframes pf-avatar { from { opacity: 0; transform: scale(.6) translateY(10px); } }
.pf-avatar-box img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background: #fff; }

.pf-role-pill {
  display: inline-flex; align-items: center; gap: 6px; padding: 6px 13px; border-radius: 999px; font-size: 12px; font-weight: 700;
  background: var(--mint); color: var(--teal-d); box-shadow: inset 0 0 0 1px rgba(20,155,139,.25);
  animation: pf-in .6s var(--ease) .35s backwards;
}
.pf-name-block { margin-bottom: 20px; animation: pf-in .6s var(--ease) .3s backwards; }
.pf-hero-name { display: flex; align-items: center; gap: 8px; font-size: 21px; font-weight: 800; color: var(--ink); letter-spacing: -.3px; }
.pf-hero-name svg { color: var(--teal); flex-shrink: 0; animation: pf-pop .7s var(--spring) .7s backwards; }
@keyframes pf-pop { from { opacity: 0; transform: scale(0) rotate(-40deg); } }
.pf-hero-email { display: inline-flex; align-items: center; gap: 6px; margin-top: 4px; font-size: 13.5px; color: var(--muted); }

/* ---------- info tiles ---------- */
.pf-info-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: auto; }
.pf-tile {
  padding: 14px 16px; border-radius: 16px; background: var(--surface-2); border: 1px solid var(--line);
  display: flex; flex-direction: column; gap: 6px;
  animation: pf-in .6s var(--ease) backwards;
  transition: border-color .3s var(--ease), transform .35s var(--ease), background-color .3s, box-shadow .3s;
}
.pf-tile:nth-child(1) { animation-delay: .40s; } .pf-tile:nth-child(2) { animation-delay: .46s; }
.pf-tile:nth-child(3) { animation-delay: .52s; } .pf-tile:nth-child(4) { animation-delay: .58s; } .pf-tile:nth-child(5) { animation-delay: .64s; }
.pf-tile:hover { border-color: var(--line-hover); background: var(--surface); transform: translateY(-3px); box-shadow: var(--shadow-sm); }
.pf-tile.full { grid-column: span 2; }
.pf-tile-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.pf-tile-lbl { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: var(--muted); }
.pf-tile-lbl svg { color: var(--teal); flex-shrink: 0; transition: transform .4s var(--spring); }
.pf-tile:hover .pf-tile-lbl svg { transform: scale(1.2) rotate(-8deg); }
.pf-tile-val { font-size: 14px; font-weight: 800; color: var(--ink); word-break: break-word; font-variant-numeric: tabular-nums; }
.pf-copy-btn { all: unset; cursor: pointer; width: 26px; height: 26px; border-radius: 8px; display: grid; place-items: center; color: var(--muted); transition: background-color .2s, color .2s, transform .25s var(--spring); }
.pf-copy-btn:hover { background: var(--mint); color: var(--teal-d); transform: scale(1.12); }
.pf-copy-btn:active { transform: scale(.9); }
.pf-copy-btn svg { animation: pf-pop .35s var(--spring); }

/* ---------- section heading ---------- */
.pf-sec-head { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--line); }
.pf-sec-ico { width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center; background: var(--mint); color: var(--teal-d); flex-shrink: 0; transition: transform .45s var(--spring); }
.pf-card:hover .pf-sec-ico { transform: rotate(-8deg) scale(1.08); }
.pf-sec-head h3 { font-size: 17px; font-weight: 800; color: var(--ink); }
.pf-sec-head p { font-size: 12.5px; color: var(--muted); margin-top: 2px; }

/* ---------- form ---------- */
.pf-form { display: flex; flex-direction: column; gap: 16px; flex: 1; }
.pf-field { display: grid; gap: 7px; animation: pf-in .6s var(--ease) backwards; }
.pf-form .pf-field:nth-child(1) { animation-delay: .30s; } .pf-form .pf-field:nth-child(2) { animation-delay: .38s; } .pf-form .pf-field:nth-child(3) { animation-delay: .46s; }
.pf-field label { font-size: 12.5px; font-weight: 700; color: var(--ink); }
.pf-input-wrap { position: relative; display: flex; align-items: center; }
.pf-input-ico { position: absolute; left: 14px; color: var(--muted); pointer-events: none; transition: color .25s, transform .35s var(--spring); }
.pf-input-wrap:focus-within .pf-input-ico { color: var(--teal); transform: scale(1.15); }
.pf-input {
  all: unset; box-sizing: border-box; width: 100%; height: 46px; padding: 0 42px 0 42px; border-radius: 14px;
  border: 1.5px solid var(--line); background: var(--surface-2); color: var(--ink); font-family: inherit; font-size: 13.5px;
  transition: border-color .25s var(--ease), background-color .25s, box-shadow .3s var(--ease);
}
.pf-input::placeholder { color: var(--muted); }
.pf-input:hover { border-color: var(--line-hover); }
.pf-input:focus, .pf-input:focus-visible { outline: none; background: var(--surface); border-color: var(--teal); box-shadow: 0 0 0 4px rgba(20,155,139,.15); }
.pf-eye-btn { all: unset; cursor: pointer; position: absolute; right: 9px; width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; color: var(--muted); transition: background-color .2s, color .2s, transform .25s var(--spring); }
.pf-eye-btn:hover { background: var(--surface-3); color: var(--ink); transform: scale(1.1); }
.pf-eye-btn svg { animation: pf-pop .3s var(--spring); }

/* strength */
.pf-strength { display: grid; gap: 6px; margin-top: 3px; animation: pf-in .4s var(--ease) both; }
.pf-strength-bars { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.pf-strength-bars i { display: block; height: 5px; border-radius: 99px; background: var(--line); transition: background-color .45s var(--ease), transform .45s var(--spring); transform-origin: left; }
.pf-strength-lbl { font-size: 12px; color: var(--muted); display: flex; justify-content: space-between; align-items: center; }

/* rules */
.pf-rules { display: flex; flex-wrap: wrap; gap: 8px 16px; padding: 12px 14px; border-radius: 14px; background: var(--surface-2); border: 1px dashed var(--line); font-size: 12px; color: var(--muted); animation: pf-in .6s var(--ease) .52s backwards; }
.pf-rule { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; transition: color .3s ease; }
.pf-rule svg { transition: transform .4s var(--spring); }
.pf-rule.ok { color: var(--teal-d); }
.pf-rule.ok svg { transform: scale(1.25); }

/* error */
.pf-err-text { padding: 10px 14px; border-radius: 12px; background: #fff1f0; border: 1px solid #fecdca; font-size: 12.5px; font-weight: 600; color: #b42318; animation: pf-shake .5s var(--ease); }
html.dark .pf-err-text, .dark .pf-err-text { background: rgba(239,68,68,.14); border-color: rgba(239,68,68,.3); color: #fca5a5; }
@keyframes pf-shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-6px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-3px); } 80% { transform: translateX(2px); } }

.pf-form-foot { display: flex; justify-content: flex-end; align-items: center; gap: 10px; margin-top: auto; padding-top: 10px; }
.pf-form-foot .pf-btn { animation: pf-pop-in .35s var(--ease) backwards; }
@keyframes pf-pop-in { from { opacity: 0; transform: translateY(6px) scale(.95); } }

@keyframes pf-in { from { opacity: 0; transform: translate3d(0, 16px, 0) scale(.985); } to { opacity: 1; transform: none; } }
@keyframes pf-rot { to { transform: rotate(360deg); } }

@media (max-width: 960px) { .pf-grid { grid-template-columns: 1fr; } }
@media (max-width: 720px) {
  .pf { padding: 22px 16px 40px; }
  .pf-info-grid { grid-template-columns: 1fr; }
  .pf-tile.full { grid-column: span 1; }
  .pf-card-pad, .pf-identity { padding-left: 20px; padding-right: 20px; }
  .pf-form-foot { flex-direction: column-reverse; align-items: stretch; }
}
@media (prefers-reduced-motion: reduce) {
  .pf *, .pf *::before, .pf *::after { animation: none !important; transition-duration: .01ms !important; }
}
`;
function getPasswordStrength(pw, levels) {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) || /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw) && pw.length >= 8) score += 1;

  const colors = ["#ef4444", "#f59e0b", "#14b8a6", "#10b981"];
  const idx = Math.max(0, Math.min(3, score - 1));
  return {
    score,
    color: colors[idx],
    label: levels[idx] || "",
  };
}

export default function ProfilePage() {
  const { lang, t } = useTranslation();
  const isKm = lang === "km" || lang === "kh";
  const pt = useMemo(() => getProfileText(lang, t), [lang, t]);

  const [user, setUser] = useState(() => loadStoredUser());
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const [copiedKey, setCopiedKey] = useState("");

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCur, setShowCur] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showCfm, setShowCfm] = useState(false);
  const [submittingPw, setSubmittingPw] = useState(false);
  const [pwError, setPwError] = useState("");

  const fetchCurrentUser = async (notify = false) => {
    try {
      setLoadingProfile(true);
      const updated = await getCurrentProfile(user?.phone || "");
      if (updated) {
        setUser((prev) => ({ ...prev, ...updated }));
        setImgErr(false);
        if (notify) {
          toastr.success(pt.toastSuccessTitle, pt.toastRefreshed);
        }
      }
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const avatarSrc = useMemo(() => resolveUserAvatar(user), [user]);

  const roleLabel = useMemo(() => {
    if (typeof user?.role === "string" && user.role.trim()) return user.role;
    const roleObj =
      user?.role && typeof user.role === "object" ? user.role : null;
    if (roleObj?.name) return roleObj.name;
    const rid = Number(user?.role_id || 0);
    if (rid === 1) return pt.roleAdmin;
    if (rid === 2) return pt.roleStaff;
    if (rid === 3) return pt.roleCashier;
    return rid ? `Role #${rid}` : pt.roleMember;
  }, [user, pt]);

  const strength = useMemo(
    () => getPasswordStrength(newPassword, pt.strengthLevels),
    [newPassword, pt.strengthLevels],
  );

  const initials = (user?.name || "U").trim().charAt(0).toUpperCase();

  const copyText = (key, text) => {
    if (!text) return;
    navigator.clipboard?.writeText(String(text));
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1600);
  };

  const resetForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPwError("");
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError("");

    if (!currentPassword.trim()) {
      setPwError(pt.errCurrentRequired);
      return;
    }
    if (newPassword.length < 6) {
      setPwError(pt.errMinLen);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError(pt.errMismatch);
      return;
    }

    try {
      setSubmittingPw(true);
      const data = await changeUserPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      resetForm();
      toastr.success(
        pt.toastSuccessTitle,
        data?.message || pt.toastPwChanged,
      );
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || pt.errChangeFailed;
      setPwError(msg);
      toastr.error(pt.toastErrorTitle, msg);
    } finally {
      setSubmittingPw(false);
    }
  };

  const hasMinLen = newPassword.length >= 6;
  const hasNumOrUpper = /[A-Z0-9]/.test(newPassword);
  const isMatched = Boolean(newPassword) && newPassword === confirmPassword;

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />

      <div className="pf">
        <div className="pf-head">
          <div className="pf-title-box">
            <div className="pf-ico-badge">
              <User size={22} strokeWidth={2.1} />
            </div>
            <div>
              <h2 className="pf-title">{pt.pageTitle}</h2>
              <p className="pf-sub">{pt.pageSub}</p>
            </div>
          </div>

          <button
            type="button"
            className="pf-btn"
            onClick={() => fetchCurrentUser(true)}
            disabled={loadingProfile}
          >
            <RefreshCw size={15} className={loadingProfile ? "pf-spin" : ""} />
            {pt.refresh}
          </button>
        </div>

        <div className="pf-grid">
          {/* Left Card: Cover + Logged-in User Info */}
          <section className="pf-card" style={{ "--d": "70ms" }}>
            <div className="pf-cover">
              <span className="pf-cover-badge">
                <i />
                {pt.activeSession}
              </span>
            </div>

            <div className="pf-identity">
              <div className="pf-avatar-row">
                <div className="pf-avatar-box">
                  <span>{initials}</span>
                  {avatarSrc && !imgErr && (
                    <img
                      src={avatarSrc}
                      alt={user?.name || "Avatar"}
                      onError={() => setImgErr(true)}
                    />
                  )}
                </div>

                <span className="pf-role-pill">
                  <ShieldCheck size={14} />
                  {roleLabel}
                </span>
              </div>

              <div className="pf-name-block">
                <h3 className="pf-hero-name">
                  {user?.name || "User"}
                  <BadgeCheck size={18} />
                </h3>
                <div className="pf-hero-email">
                  <Mail size={13} />
                  <span>{user?.email || "-"}</span>
                </div>
              </div>

              <div className="pf-info-grid">
                <div className="pf-tile">
                  <div className="pf-tile-top">
                    <span className="pf-tile-lbl">
                      <Hash size={13} />
                      {pt.userId}
                    </span>
                    {user?.id && (
                      <button
                        type="button"
                        className="pf-copy-btn"
                        title="Copy ID"
                        onClick={() => copyText("id", user.id)}
                      >
                        {copiedKey === "id" ? (
                          <Check size={13} color="#149b8b" />
                        ) : (
                          <Copy size={13} />
                        )}
                      </button>
                    )}
                  </div>
                  <div className="pf-tile-val">
                    {user?.id ? `#${user.id}` : "-"}
                  </div>
                </div>

                <div className="pf-tile">
                  <div className="pf-tile-top">
                    <span className="pf-tile-lbl">
                      <KeyRound size={13} />
                      {pt.role}
                    </span>
                  </div>
                  <div className="pf-tile-val">
                    {roleLabel}
                    {user?.role_id ? ` (#${user.role_id})` : ""}
                  </div>
                </div>

                <div className="pf-tile full">
                  <div className="pf-tile-top">
                    <span className="pf-tile-lbl">
                      <Mail size={13} />
                      {pt.email}
                    </span>
                    {user?.email && (
                      <button
                        type="button"
                        className="pf-copy-btn"
                        title="Copy Email"
                        onClick={() => copyText("email", user.email)}
                      >
                        {copiedKey === "email" ? (
                          <Check size={13} color="#149b8b" />
                        ) : (
                          <Copy size={13} />
                        )}
                      </button>
                    )}
                  </div>
                  <div className="pf-tile-val">{user?.email || "-"}</div>
                </div>

                <div className={user?.created_at ? "pf-tile" : "pf-tile full"}>
                  <div className="pf-tile-top">
                    <span className="pf-tile-lbl">
                      <Phone size={13} />
                      {pt.phone}
                    </span>
                  </div>
                  <div className="pf-tile-val">
                    {user?.phone || user?.phone_number || "-"}
                  </div>
                </div>

                {user?.created_at && (
                  <div className="pf-tile">
                    <div className="pf-tile-top">
                      <span className="pf-tile-lbl">
                        <Calendar size={13} />
                        {pt.memberSince}
                      </span>
                    </div>
                    <div className="pf-tile-val">
                      {new Date(user.created_at).toLocaleDateString(
                        isKm ? "km-KH" : "en-GB",
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Right Card: Change Password */}
          <section className="pf-card" style={{ "--d": "140ms" }}>
            <div className="pf-card-pad">
              <div className="pf-sec-head">
                <div className="pf-sec-ico">
                  <Lock size={19} />
                </div>
                <div>
                  <h3>{pt.changePwTitle}</h3>
                  <p>{pt.changePwSub}</p>
                </div>
              </div>

              <form className="pf-form" onSubmit={handleChangePassword}>
                <div className="pf-field">
                  <label htmlFor="pf-cur-pw">{pt.currentPw}</label>
                  <div className="pf-input-wrap">
                    <Lock size={15} className="pf-input-ico" />
                    <input
                      id="pf-cur-pw"
                      type={showCur ? "text" : "password"}
                      className="pf-input"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder={pt.currentPwPlaceholder}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="pf-eye-btn"
                      onClick={() => setShowCur((s) => !s)}
                      aria-label="Toggle current password visibility"
                    >
                      {showCur ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div className="pf-field">
                  <label htmlFor="pf-new-pw">{pt.newPw}</label>
                  <div className="pf-input-wrap">
                    <KeyRound size={15} className="pf-input-ico" />
                    <input
                      id="pf-new-pw"
                      type={showNew ? "text" : "password"}
                      className="pf-input"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={pt.newPwPlaceholder}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="pf-eye-btn"
                      onClick={() => setShowNew((s) => !s)}
                      aria-label="Toggle new password visibility"
                    >
                      {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>

                  {newPassword && (
                    <div className="pf-strength">
                      <div className="pf-strength-bars">
                        {[1, 2, 3, 4].map((step) => (
                          <i
                            key={step}
                            style={{
                              background:
                                strength.score >= step
                                  ? strength.color
                                  : undefined,
                            }}
                          />
                        ))}
                      </div>
                      <div className="pf-strength-lbl">
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <Sparkles size={12} />
                          {pt.strengthLabel}{" "}
                          <b style={{ color: strength.color }}>
                            {strength.label}
                          </b>
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pf-field">
                  <label htmlFor="pf-cfm-pw">{pt.confirmPw}</label>
                  <div className="pf-input-wrap">
                    <CheckCircle2 size={15} className="pf-input-ico" />
                    <input
                      id="pf-cfm-pw"
                      type={showCfm ? "text" : "password"}
                      className="pf-input"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={pt.confirmPwPlaceholder}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="pf-eye-btn"
                      onClick={() => setShowCfm((s) => !s)}
                      aria-label="Toggle confirm password visibility"
                    >
                      {showCfm ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div className="pf-rules">
                  <span className={`pf-rule${hasMinLen ? " ok" : ""}`}>
                    <CheckCircle2 size={12} />
                    {pt.ruleMinLen}
                  </span>
                  <span className={`pf-rule${hasNumOrUpper ? " ok" : ""}`}>
                    <CheckCircle2 size={12} />
                    {pt.ruleUpperOrNum}
                  </span>
                  <span className={`pf-rule${isMatched ? " ok" : ""}`}>
                    <CheckCircle2 size={12} />
                    {pt.ruleMatch}
                  </span>
                </div>

                {pwError && <div className="pf-err-text">{pwError}</div>}

                <div className="pf-form-foot">
                  {(currentPassword || newPassword || confirmPassword) && (
                    <button
                      type="button"
                      className="pf-btn"
                      onClick={resetForm}
                      disabled={submittingPw}
                    >
                      <RotateCcw size={14} />
                      {pt.clearBtn}
                    </button>
                  )}
                  <button
                    type="submit"
                    className="pf-btn primary"
                    disabled={submittingPw}
                  >
                    <Lock size={15} />
                    {submittingPw ? pt.updatingBtn : pt.updateBtn}
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
}