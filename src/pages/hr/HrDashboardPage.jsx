import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Users,
  UserCheck,
  Clock,
  CalendarOff,
  Building2,
  RefreshCw,
  ArrowRight,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  XCircle,
  CalendarDays,
  Award,
  Loader2,
} from "lucide-react";
import Layout from "../../components/Layout";
import ToastrContainer, { toastr } from "../../components/Toastr";
import { useTranslation } from "../../utils/translations";
import { getAssetUrl } from "../../services/api";
import { getEmployees } from "../../services/hr/employeeService";
import { getDepartments } from "../../services/hr/departmentService";
import { getLeaveRequests } from "../../services/hr/leaveService";
import { getAttendanceLogs } from "../../services/hr/attendanceService";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap');

.dark body,
[data-theme="dark"] body,
body.dark {
  background: #0b1918;
}

.hrd {
  --ink: #0f3733; --title: #16443f; --text: #244843; --muted: #567670; --line: #d5e6e1;
  --teal: #1f8a7d; --teal-d: #176f65; --mint: #e6f4ef; --mint-b: #cce6de;
  --bg: #f6faf9; --card: #ffffff; --card-b: #e2efeb; --row-hover: #f5fbf9; --th-bg: #f8fcfa;
  --pill-bg: #f1f6f5;
  --ok: #1f8a65; --ok-bg: #e6f6ef;
  --warn: #d97706; --warn-bg: #fef3c7;
  --bad: #d9564a; --bad-bg: #feeceb;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif;
  color: var(--ink);
  padding: 16px 20px;
  min-height: calc(100vh - 64px);
  background: var(--bg);
  transition: background .25s ease, color .25s ease;
}
.hrd *, .hrd *::before, .hrd *::after { box-sizing: border-box; }

/* ---------- Dark Mode ---------- */
.dark .hrd,
[data-theme="dark"] .hrd,
body.dark .hrd {
  --ink: #e4f2ef; --title: #d7ede9; --text: #c3dbd6; --muted: #84a69f; --line: #233f3b;
  --teal: #2cb1a1; --teal-d: #38c9b8; --mint: rgba(44, 177, 161, 0.14); --mint-b: rgba(44, 177, 161, 0.28);
  --bg: #0b1918; --card: #112422; --card-b: #1c3633; --row-hover: #152c29; --th-bg: #0e1e1c;
  --pill-bg: #18302d;
  --ok: #34d399; --ok-bg: rgba(16, 185, 129, 0.16);
  --warn: #fbbf24; --warn-bg: rgba(245, 158, 11, 0.16);
  --bad: #f87171; --bad-bg: rgba(239, 68, 68, 0.16);
}

/* ---------- Header ---------- */
.hrd-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.hrd-title-wrap { display: flex; align-items: center; gap: 11px; }
.hrd-icon-box {
  width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; color: #fff;
  background: linear-gradient(145deg, #2aa595, #176f65);
  box-shadow: 0 6px 14px -6px rgba(23, 111, 101, 0.45); flex-shrink: 0;
}
.hrd {
  --ink: #173f3a;
  --title: #1f4e48;
  --text: #2c524d;
  --muted: #567670;
  --line: #d5e6e1;
  --teal: #1f8a7d;
  --teal-d: #176f65;
  --mint: #e6f4ef;
  --mint-b: #cce6de;
  --bg: #f6faf9;
  --card: #ffffff;
  --card-b: #e2efeb;
  --row-hover: #f5fbf9;
  --th-bg: #f8fcfa;
  --pill-bg: #f1f6f5;
  --ok: #1f8a65;
  --ok-bg: #e6f6ef;
  --warn: #d97706;
  --warn-bg: #fef3c7;
  --bad: #d9564a;
  --bad-bg: #feeceb;
}

/* ចំណងជើងធំ៖ ដិតល្មម (650) ស្អាតភ្នែក */
.hrd-head h1 {
  margin: 0;
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--title);
  line-height: 1.3;
}

/* លេខស្ថិតិ KPI៖ ដិតច្បាស់ (700) */
.hrd-stat-val {
  font-size: 20px;
  font-weight: 700;
  color: var(--ink);
  margin-top: 2px;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

/* ចំណងជើង Card នីមួយៗ៖ ដិតល្មម (600) */
.hrd-card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink);
}

/* ឈ្មោះបុគ្គលិក និងផ្នែក៖ ដិតល្មម (600) */
.hrd-emp-name,
.hrd-dept-top,
.hrd-sc-btn {
  font-weight: 600;
}

.hrd-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.hrd-date-pill {
  height: 36px; padding: 0 12px; border-radius: 10px; background: var(--card); border: 1.5px solid var(--line);
  display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; color: var(--text);
}
.hrd-btn-primary {
  all: unset; box-sizing: border-box; cursor: pointer; height: 36px; padding: 0 14px; border-radius: 10px;
  display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: #fff;
  background: linear-gradient(135deg, #25998b, #176f65); box-shadow: 0 6px 14px -5px rgba(23,111,101,.45);
  transition: transform .15s, box-shadow .2s;
}
.hrd-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 18px -5px rgba(23,111,101,.55); }
.hrd-btn-icon {
  all: unset; box-sizing: border-box; cursor: pointer; width: 36px; height: 36px; border-radius: 10px;
  display: grid; place-items: center; background: var(--card); border: 1.5px solid var(--line); color: var(--text);
  transition: border-color .2s, background .2s, color .2s;
}
.hrd-btn-icon:hover { border-color: var(--teal); color: var(--teal-d); background: var(--mint); }

/* ---------- KPI Stats Grid ---------- */
.hrd-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 14px; }
@media (max-width: 1024px) { .hrd-stats { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 560px) { .hrd-stats { grid-template-columns: 1fr; } }

.hrd-stat {
  background: var(--card); border: 1px solid var(--card-b); border-radius: 14px; padding: 13px 16px;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  box-shadow: 0 8px 18px -14px rgba(15,55,51,.22); cursor: pointer;
  transition: transform .15s, border-color .2s;
}
.hrd-stat:hover { transform: translateY(-2px); border-color: var(--teal); }
.hrd-stat-label { font-size: 12px; color: var(--muted); font-weight: 500; }
.hrd-stat-val { font-size: 21px; font-weight: 800; color: var(--ink); margin-top: 2px; font-variant-numeric: tabular-nums; line-height: 1.2; }
.hrd-stat-sub { font-size: 11px; color: var(--muted); margin-top: 3px; }
.hrd-stat-ico { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; flex-shrink: 0; }
.hrd-stat-ico.teal { background: var(--mint); color: var(--teal-d); }
.hrd-stat-ico.ok { background: var(--ok-bg); color: var(--ok); }
.hrd-stat-ico.warn { background: var(--warn-bg); color: var(--warn); }
.hrd-stat-ico.blue { background: rgba(59, 130, 246, 0.14); color: #2563eb; }

/* ---------- Main 2-Col Grid ---------- */
.hrd-grid { display: grid; grid-template-columns: 1.35fr 1fr; gap: 14px; margin-bottom: 14px; }
@media (max-width: 960px) { .hrd-grid { grid-template-columns: 1fr; } }

.hrd-card {
  background: var(--card); border: 1px solid var(--card-b); border-radius: 16px; overflow: hidden;
  box-shadow: 0 10px 24px -18px rgba(15,55,51,.22); display: flex; flex-direction: column;
}
.hrd-card-head {
  padding: 12px 16px; border-bottom: 1px solid var(--card-b);
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
}
.hrd-card-title { display: flex; align-items: center; gap: 8px; font-size: 13.5px; font-weight: 700; color: var(--ink); }
.hrd-link-btn {
  all: unset; cursor: pointer; font-size: 12px; font-weight: 600; color: var(--teal-d);
  display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border-radius: 7px;
  transition: background .15s;
}
.hrd-link-btn:hover { background: var(--mint); }

/* ---------- Attendance Summary Bar ---------- */
.hrd-att-summary {
  padding: 12px 16px; background: var(--th-bg); border-bottom: 1px solid var(--card-b);
  display: flex; flex-direction: column; gap: 8px;
}
.hrd-att-pills { display: flex; flex-wrap: wrap; gap: 8px; }
.hrd-att-pill {
  font-size: 11.5px; font-weight: 600; padding: 3px 9px; border-radius: 99px;
  display: inline-flex; align-items: center; gap: 5px;
}
.hrd-att-pill.ok { background: var(--ok-bg); color: var(--ok); }
.hrd-att-pill.warn { background: var(--warn-bg); color: var(--warn); }
.hrd-att-pill.bad { background: var(--bad-bg); color: var(--bad); }

.hrd-progress { height: 7px; width: 100%; background: var(--pill-bg); border-radius: 99px; overflow: hidden; display: flex; }
.hrd-prog-ok { background: #1f8a65; height: 100%; transition: width .3s; }
.hrd-prog-warn { background: #f59e0b; height: 100%; transition: width .3s; }

/* ---------- List Rows ---------- */
.hrd-list { display: flex; flex-direction: column; }
.hrd-row {
  padding: 9px 16px; border-bottom: 1px solid var(--card-b);
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  transition: background .15s;
}
.hrd-row:last-child { border-bottom: none; }
.hrd-row:hover { background: var(--row-hover); }

.hrd-emp { display: flex; align-items: center; gap: 9px; min-width: 0; }
.hrd-av {
  width: 30px; height: 30px; border-radius: 8px; object-fit: cover; flex-shrink: 0;
  background: var(--mint); color: var(--teal-d); display: grid; place-items: center;
  font-size: 11px; font-weight: 700; border: 1px solid var(--mint-b);
}
.hrd-emp-name { font-size: 12.5px; font-weight: 600; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hrd-emp-sub { font-size: 11px; color: var(--muted); }

.hrd-status {
  font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 7px; white-space: nowrap;
}
.hrd-status.present, .hrd-status.approved { background: var(--ok-bg); color: var(--ok); }
.hrd-status.late, .hrd-status.pending { background: var(--warn-bg); color: var(--warn); }
.hrd-status.absent, .hrd-status.rejected { background: var(--bad-bg); color: var(--bad); }

/* ---------- Department Breakdown Bars ---------- */
.hrd-dept-list { padding: 14px 16px; display: flex; flex-direction: column; gap: 11px; }
.hrd-dept-item { display: flex; flex-direction: column; gap: 4px; }
.hrd-dept-top { display: flex; justify-content: space-between; font-size: 12.5px; font-weight: 600; color: var(--ink); }
.hrd-dept-count { font-size: 11.5px; color: var(--muted); }
.hrd-dept-bar { height: 6px; border-radius: 99px; background: var(--pill-bg); overflow: hidden; }
.hrd-dept-fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg, #2aa595, #176f65); transition: width .35s ease; }

/* ---------- Quick Shortcuts ---------- */
.hrd-shortcuts { padding: 14px 16px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 9px; }
.hrd-sc-btn {
  all: unset; box-sizing: border-box; cursor: pointer; padding: 10px 12px; border-radius: 11px;
  background: var(--th-bg); border: 1px solid var(--card-b);
  display: flex; align-items: center; gap: 9px; font-size: 12.5px; font-weight: 600; color: var(--ink);
  transition: border-color .18s, background .18s, transform .15s;
}
.hrd-sc-btn:hover { border-color: var(--teal); background: var(--mint); color: var(--teal-d); transform: translateY(-1px); }
.hrd-sc-ico {
  width: 28px; height: 28px; border-radius: 8px; background: var(--card); color: var(--teal-d);
  display: grid; place-items: center; flex-shrink: 0; border: 1px solid var(--card-b);
}

.hrd-empty { padding: 28px 16px; text-align: center; font-size: 12.5px; color: var(--muted); }
.hrd-spin { animation: hrd-spin .8s linear infinite; }
@keyframes hrd-spin { to { transform: rotate(360deg); } }
`;

export default function HrDashboardPage() {
  const navigate = useNavigate();
  const { t, lang } = useTranslation();
  const tr = t?.hr?.dashboard || {};

  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [leaves, setLeaves] = useState([]);

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [empRes, deptRes, attRes, leaveRes] = await Promise.all([
        getEmployees().catch(() => ({ data: [] })),
        getDepartments().catch(() => ({ data: [] })),
        getAttendanceLogs().catch(() => ({ data: [] })),
        getLeaveRequests().catch(() => ({ data: [] })),
      ]);

      const empList = Array.isArray(empRes?.data)
        ? empRes.data
        : Array.isArray(empRes)
          ? empRes
          : [];
      const deptList = Array.isArray(deptRes?.data)
        ? deptRes.data
        : Array.isArray(deptRes)
          ? deptRes
          : [];
      const attList = Array.isArray(attRes?.data?.data)
        ? attRes.data.data
        : Array.isArray(attRes?.data)
          ? attRes.data
          : Array.isArray(attRes)
            ? attRes
            : [];
      const leaveList = Array.isArray(leaveRes?.data?.data)
        ? leaveRes.data.data
        : Array.isArray(leaveRes?.data)
          ? leaveRes.data
          : Array.isArray(leaveRes)
            ? leaveRes
            : [];

      setEmployees(empList);
      setDepartments(deptList);
      setAttendanceLogs(attList);
      setLeaves(leaveList);
    } catch (err) {
      toastr.error(
        err?.message || tr.errLoad || "មិនអាចទាញទិន្នន័យ HR Dashboard បានទេ",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const employeeMap = useMemo(() => {
    const map = new Map();
    employees.forEach((e) => map.set(Number(e.emp_id), e));
    return map;
  }, [employees]);

  const activeEmployees = useMemo(
    () => employees.filter((e) => e.status !== "resigned"),
    [employees],
  );

  const todayLogs = useMemo(
    () =>
      attendanceLogs.filter((log) =>
        String(log.work_date || "").startsWith(todayStr),
      ),
    [attendanceLogs, todayStr],
  );

  const attSummary = useMemo(() => {
    let present = 0;
    let late = 0;
    todayLogs.forEach((l) => {
      if (l.status === "late") late++;
      else if (l.status === "present" || l.check_in) present++;
    });
    const totalActive = activeEmployees.length;
    const absent = Math.max(0, totalActive - (present + late));
    return { present, late, absent, totalActive };
  }, [todayLogs, activeEmployees]);

  const pendingLeaves = useMemo(
    () => leaves.filter((lv) => lv.status === "pending"),
    [leaves],
  );

  const deptBreakdown = useMemo(() => {
    const total = Math.max(1, activeEmployees.length);
    return departments
      .map((d) => {
        const count = activeEmployees.filter(
          (e) => Number(e.dept_id) === Number(d.dept_id),
        ).length;
        return {
          dept_id: d.dept_id,
          dept_name: d.dept_name,
          count,
          percent: Math.round((count / total) * 100),
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [departments, activeEmployees]);

  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString(lang === "en" ? "en-US" : "km-KH", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }, [lang]);

  const renderAvatar = (emp) => {
    const src = emp ? getAssetUrl(emp.photo) : null;
    if (src) {
      return (
        <img
          src={src}
          alt={emp.full_name_kh || emp.full_name_en}
          className="hrd-av"
        />
      );
    }
    const initials = (emp?.full_name_en || emp?.full_name_kh || "EM")
      .slice(0, 2)
      .toUpperCase();
    return <div className="hrd-av">{initials}</div>;
  };

  return (
    <Layout>
      <style>{css}</style>
      <ToastrContainer />

      <div className="hrd">
        {/* Header */}
        <div className="hrd-head">
          <div className="hrd-title-wrap">
            <div className="hrd-icon-box">
              <Briefcase size={19} />
            </div>
            <div>
              <h1>{tr.title || "ផ្ទាំងគ្រប់គ្រងធនធានមនុស្ស (HR Dashboard)"}</h1>
              <p>
                {tr.subtitle ||
                  "សង្ខេបទិន្នន័យបុគ្គលិក វត្តមានប្រចាំថ្ងៃ និងសំណើសុំច្បាប់ឈប់សម្រាក"}
              </p>
            </div>
          </div>

          <div className="hrd-actions">
            <div className="hrd-date-pill">
              <CalendarDays size={14} style={{ color: "var(--teal-d)" }} />
              <span>{formattedDate}</span>
            </div>

            <button
              type="button"
              className="hrd-btn-icon"
              onClick={fetchDashboardData}
              title={tr.refresh || "ផ្ទុកទិន្នន័យឡើងវិញ"}
              aria-label={tr.refresh || "Refresh"}
            >
              <RefreshCw size={16} className={loading ? "hrd-spin" : ""} />
            </button>

            <button
              type="button"
              className="hrd-btn-primary"
              onClick={() => navigate("/employee")}
            >
              <UserPlus size={15} />
              <span>{tr.addEmpBtn || "គ្រប់គ្រងបុគ្គលិក"}</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Stat Cards */}
        <div className="hrd-stats">
          <div className="hrd-stat" onClick={() => navigate("/employee")}>
            <div>
              <div className="hrd-stat-label">
                {tr.statEmp || "បុគ្គលិកសកម្ម (Active Staff)"}
              </div>
              <div className="hrd-stat-val">
                {loading ? "—" : activeEmployees.length}
              </div>
              <div className="hrd-stat-sub">
                {(tr.statEmpSub || "សរុបទាំងអស់ {count} នាក់").replace(
                  "{count}",
                  employees.length,
                )}
              </div>
            </div>
            <div className="hrd-stat-ico teal">
              <Users size={19} />
            </div>
          </div>

          <div
            className="hrd-stat"
            onClick={() => navigate("/attendance-logs")}
          >
            <div>
              <div className="hrd-stat-label">
                {tr.statPresent || "វត្តមានថ្ងៃនេះ (Present)"}
              </div>
              <div className="hrd-stat-val">
                {loading ? "—" : attSummary.present + attSummary.late}
              </div>
              <div className="hrd-stat-sub">
                {(tr.statPresentSub || "ទាន់ម៉ោង {present} • យឺត {late}")
                  .replace("{present}", attSummary.present)
                  .replace("{late}", attSummary.late)}
              </div>
            </div>
            <div className="hrd-stat-ico ok">
              <UserCheck size={19} />
            </div>
          </div>

          <div className="hrd-stat" onClick={() => navigate("/leave")}>
            <div>
              <div className="hrd-stat-label">
                {tr.statLeave || "សុំច្បាប់រង់ចាំ (Pending Leave)"}
              </div>
              <div className="hrd-stat-val">
                {loading ? "—" : pendingLeaves.length}
              </div>
              <div className="hrd-stat-sub">
                {(tr.statLeaveSub || "សំណើសរុប {count} ប្រតិបត្តិការ").replace(
                  "{count}",
                  leaves.length,
                )}
              </div>
            </div>
            <div className="hrd-stat-ico warn">
              <CalendarOff size={19} />
            </div>
          </div>

          <div className="hrd-stat" onClick={() => navigate("/departments")}>
            <div>
              <div className="hrd-stat-label">
                {tr.statDept || "ផ្នែកការងារ (Departments)"}
              </div>
              <div className="hrd-stat-val">
                {loading ? "—" : departments.length}
              </div>
              <div className="hrd-stat-sub">
                {(tr.statDeptSub || "មានប្រធានផ្នែក {count} ផ្នែក").replace(
                  "{count}",
                  departments.filter((d) => Boolean(d.manager_id)).length,
                )}
              </div>
            </div>
            <div className="hrd-stat-ico blue">
              <Building2 size={19} />
            </div>
          </div>
        </div>

        {/* Main 2-Column Section: Attendance Today & Leave Requests */}
        <div className="hrd-grid">
          {/* Left: Today's Attendance */}
          <div className="hrd-card">
            <div className="hrd-card-head">
              <div className="hrd-card-title">
                <Clock size={16} style={{ color: "var(--teal-d)" }} />
                <span>{tr.todayAttTitle || "វត្តមានបុគ្គលិកថ្ងៃនេះ"}</span>
              </div>
              <button
                type="button"
                className="hrd-link-btn"
                onClick={() => navigate("/attendance-logs")}
              >
                <span>{tr.viewAll || "មើលទាំងអស់"}</span>
                <ArrowRight size={13} />
              </button>
            </div>

            <div className="hrd-att-summary">
              <div className="hrd-att-pills">
                <span className="hrd-att-pill ok">
                  <CheckCircle2 size={12} />{" "}
                  {(tr.pillOnTime || "មកទាន់ម៉ោង៖ {count}").replace(
                    "{count}",
                    attSummary.present,
                  )}
                </span>
                <span className="hrd-att-pill warn">
                  <AlertCircle size={12} />{" "}
                  {(tr.pillLate || "មកយឺត៖ {count}").replace(
                    "{count}",
                    attSummary.late,
                  )}
                </span>
                <span className="hrd-att-pill bad">
                  <XCircle size={12} />{" "}
                  {(tr.pillAbsent || "មិនទាន់ចុះវត្តមាន៖ {count}").replace(
                    "{count}",
                    attSummary.absent,
                  )}
                </span>
              </div>

              <div className="hrd-progress">
                <div
                  className="hrd-prog-ok"
                  style={{
                    width: `${
                      attSummary.totalActive
                        ? (attSummary.present / attSummary.totalActive) * 100
                        : 0
                    }%`,
                  }}
                />
                <div
                  className="hrd-prog-warn"
                  style={{
                    width: `${
                      attSummary.totalActive
                        ? (attSummary.late / attSummary.totalActive) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            {loading ? (
              <div className="hrd-empty">
                <Loader2 size={18} className="hrd-spin" />
              </div>
            ) : todayLogs.length === 0 ? (
              <div className="hrd-empty">
                {tr.emptyAttToday ||
                  "មិនទាន់មានទិន្នន័យចុះវត្តមានសម្រាប់ថ្ងៃនេះនៅឡើយទេ"}
              </div>
            ) : (
              <div className="hrd-list">
                {todayLogs.slice(0, 6).map((log) => {
                  const emp =
                    log.employee || employeeMap.get(Number(log.emp_id));
                  const checkInStr = log.check_in
                    ? String(log.check_in).slice(11, 16) ||
                      String(log.check_in).slice(0, 5)
                    : "--:--";
                  const checkOutStr = log.check_out
                    ? String(log.check_out).slice(11, 16) ||
                      String(log.check_out).slice(0, 5)
                    : "--:--";
                  const st = log.status || "present";

                  return (
                    <div
                      key={log.log_id || `${log.emp_id}-${log.work_date}`}
                      className="hrd-row"
                    >
                      <div className="hrd-emp">
                        {renderAvatar(emp)}
                        <div>
                          <div className="hrd-emp-name">
                            {emp?.full_name_kh ||
                              emp?.full_name_en ||
                              `EMP #${log.emp_id}`}
                          </div>
                          <div className="hrd-emp-sub">
                            {(tr.checkInOut || "ចូល: {in} • ចេញ: {out}")
                              .replace("{in}", checkInStr)
                              .replace("{out}", checkOutStr)}
                          </div>
                        </div>
                      </div>
                      <span className={`hrd-status ${st}`}>
                        {st === "late"
                          ? (tr.statusLate || "យឺត {min}នាទី").replace(
                              "{min}",
                              log.late_minutes || "",
                            )
                          : st === "absent"
                            ? tr.statusAbsent || "អវត្តមាន"
                            : tr.statusOnTime || "ទាន់ម៉ោង"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Recent & Pending Leave Requests */}
          <div className="hrd-card">
            <div className="hrd-card-head">
              <div className="hrd-card-title">
                <CalendarOff size={16} style={{ color: "var(--warn)" }} />
                <span>{tr.leaveTitle || "សំណើសុំច្បាប់ឈប់សម្រាក"}</span>
              </div>
              <button
                type="button"
                className="hrd-link-btn"
                onClick={() => navigate("/leave")}
              >
                <span>{tr.manageLeave || "គ្រប់គ្រងច្បាប់"}</span>
                <ArrowRight size={13} />
              </button>
            </div>

            {loading ? (
              <div className="hrd-empty">
                <Loader2 size={18} className="hrd-spin" />
              </div>
            ) : leaves.length === 0 ? (
              <div className="hrd-empty">
                {tr.emptyLeaves || "មិនមានសំណើសុំច្បាប់ថ្មីៗទេ"}
              </div>
            ) : (
              <div className="hrd-list">
                {leaves.slice(0, 6).map((lv) => {
                  const emp =
                    lv.employee || employeeMap.get(Number(lv.emp_id));
                  const st = lv.status || "pending";
                  return (
                    <div
                      key={lv.leave_id || `${lv.emp_id}-${lv.start_date}`}
                      className="hrd-row"
                    >
                      <div className="hrd-emp">
                        {renderAvatar(emp)}
                        <div>
                          <div className="hrd-emp-name">
                            {emp?.full_name_kh ||
                              emp?.full_name_en ||
                              `EMP #${lv.emp_id}`}
                          </div>
                          <div className="hrd-emp-sub">
                            {String(lv.leave_type || "").toUpperCase()} •{" "}
                            {(tr.daysUnit || "{days} ថ្ងៃ").replace(
                              "{days}",
                              lv.total_days || 1,
                            )}{" "}
                            ({lv.start_date})
                          </div>
                        </div>
                      </div>
                      <span className={`hrd-status ${st}`}>
                        {st === "approved"
                          ? tr.statusApproved || "អនុម័ត"
                          : st === "rejected"
                            ? tr.statusRejected || "បដិសេធ"
                            : tr.statusPending || "រង់ចាំ"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bottom 2-Column Section: Department Breakdown & Quick Links */}
        <div className="hrd-grid" style={{ marginBottom: 0 }}>
          {/* Left: Employees by Department */}
          <div className="hrd-card">
            <div className="hrd-card-head">
              <div className="hrd-card-title">
                <Building2 size={16} style={{ color: "var(--teal-d)" }} />
                <span>{tr.deptChartTitle || "ចំនួនបុគ្គលិកតាមផ្នែក"}</span>
              </div>
              <button
                type="button"
                className="hrd-link-btn"
                onClick={() => navigate("/departments")}
              >
                <span>{tr.allDepts || "ផ្នែកទាំងអស់"}</span>
                <ArrowRight size={13} />
              </button>
            </div>

            {deptBreakdown.length === 0 ? (
              <div className="hrd-empty">
                {tr.emptyDepts || "មិនទាន់មានទិន្នន័យផ្នែកការងារទេ"}
              </div>
            ) : (
              <div className="hrd-dept-list">
                {deptBreakdown.slice(0, 5).map((d) => (
                  <div key={d.dept_id} className="hrd-dept-item">
                    <div className="hrd-dept-top">
                      <span>{d.dept_name}</span>
                      <span className="hrd-dept-count">
                        {(tr.staffCount || "{count} នាក់ ({percent}%)")
                          .replace("{count}", d.count)
                          .replace("{percent}", d.percent)}
                      </span>
                    </div>
                    <div className="hrd-dept-bar">
                      <div
                        className="hrd-dept-fill"
                        style={{ width: `${d.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Quick HR Navigation Shortcuts */}
          <div className="hrd-card">
            <div className="hrd-card-head">
              <div className="hrd-card-title">
                <Award size={16} style={{ color: "var(--teal-d)" }} />
                <span>{tr.quickNavTitle || "ផ្លូវកាត់គ្រប់គ្រង HR"}</span>
              </div>
            </div>

            <div className="hrd-shortcuts">
              <button
                type="button"
                className="hrd-sc-btn"
                onClick={() => navigate("/employee")}
              >
                <div className="hrd-sc-ico">
                  <Users size={15} />
                </div>
                <span>{tr.scEmployees || "បញ្ជីបុគ្គលិក"}</span>
              </button>

              <button
                type="button"
                className="hrd-sc-btn"
                onClick={() => navigate("/departments")}
              >
                <div className="hrd-sc-ico">
                  <Building2 size={15} />
                </div>
                <span>{tr.scDepartments || "ផ្នែកការងារ"}</span>
              </button>

              <button
                type="button"
                className="hrd-sc-btn"
                onClick={() => navigate("/positions")}
              >
                <div className="hrd-sc-ico">
                  <Award size={15} />
                </div>
                <span>{tr.scPositions || "តួនាទី (Positions)"}</span>
              </button>

              <button
                type="button"
                className="hrd-sc-btn"
                onClick={() => navigate("/shifts")}
              >
                <div className="hrd-sc-ico">
                  <Clock size={15} />
                </div>
                <span>{tr.scShifts || "វេនធ្វើការ (Shifts)"}</span>
              </button>

              <button
                type="button"
                className="hrd-sc-btn"
                onClick={() => navigate("/attendance-logs")}
              >
                <div className="hrd-sc-ico">
                  <UserCheck size={15} />
                </div>
                <span>{tr.scAttendance || "កំណត់ត្រាវត្តមាន"}</span>
              </button>

              <button
                type="button"
                className="hrd-sc-btn"
                onClick={() => navigate("/leave")}
              >
                <div className="hrd-sc-ico">
                  <CalendarOff size={15} />
                </div>
                <span>{tr.scLeaves || "សំណើសុំច្បាប់"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}