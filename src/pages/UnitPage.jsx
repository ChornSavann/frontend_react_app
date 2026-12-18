// src/pages/UnitPage.jsx
import React, { useEffect, useState, useMemo } from "react";
import Sidebar, { SIDEBAR_WIDTH } from "../components/Sidebar";
import Appbar from "../components/Appbar";
import { listUnits, deleteUnit } from "../services/unitService";
import CreateUnitModal from "./units/CreateUnitModal";
import EditUnitModal from "./units/EditUnitModal";
import ViewUnitModal from "./units/ViewUnitModal";
import ToastrContainer, { toastr, sweetConfirm } from "../components/Toastr";
import { useTranslation } from "../utils/translations";
import {
  Search,
  Scale,
  Layers,
  RefreshCw,
  Plus,
  Pencil,
  Eye,
  Trash2,
  X,
  Ruler,
} from "lucide-react";

const css = `
.up {
  --ink:#0f1f1d; --muted:#6a8280; --line:#e6eeec; --teal:#0f766e; --teal-d:#0b5e58; --mint:#e0f4f1;
  position: fixed; inset: 0; z-index: 1; overflow-x: hidden; overflow-y: auto;
  margin: 0; padding: 0; text-align: left; color: var(--ink); color-scheme: light;
  font-family: 'Plus Jakarta Sans','Noto Sans Khmer',-apple-system,sans-serif; font-size: 12.5px;
  background: #f5f9f8;
}
.up *, .up *::before, .up *::after { box-sizing: border-box; }
.up-main {
  min-height: 100%; display: flex; flex-direction: column; min-width: 0;
  transition: margin-left .26s cubic-bezier(.4,0,.2,1);
}
.up-body {
  width: 100%; max-width: 100%; min-width: 0;
  padding: 16px 20px 36px; overflow-x: hidden;
}

/* ---------- header ---------- */
.up-head {
  display: flex; align-items: center; justify-content: space-between;
  gap: 12px; flex-wrap: wrap; margin-bottom: 14px;
}
.up-head h2 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -.4px; color: var(--ink); line-height: 1.3; }
.up-head h2 small { font-weight: 600; font-size: 13px; color: var(--muted); margin-left: 8px; }
.up-head p { margin: 2px 0 0; color: var(--muted); font-size: 12.5px; }
.up-actions { display: flex; gap: 8px; flex-wrap: wrap; }

.up-btn {
  all: unset; box-sizing: border-box; cursor: pointer; height: 36px; padding: 0 13px;
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  font-size: 12.5px; font-weight: 700; color: var(--ink);
  background: #fff; border: 1px solid var(--line);
  transition: transform .15s, box-shadow .15s, border-color .15s;
}
.up-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 14px rgba(12,37,38,.08); border-color: #cfe0dd; }
.up-btn.primary {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg,#0f766e,#0b5e58);
  box-shadow: 0 5px 14px rgba(15,118,110,.25);
}
.up-btn.primary:hover:not(:disabled) { box-shadow: 0 8px 18px rgba(15,118,110,.34); border-color: transparent; }
.up-btn:active { transform: scale(.98); }
.up-btn:disabled { opacity: .6; cursor: not-allowed; }
.up-btn:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
.up-spin { animation: up-rot .8s linear infinite; }

/* ---------- tiles ---------- */
.up-tiles {
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px; margin-bottom: 12px; min-width: 0;
}
.up-tile {
  display: flex; align-items: center; gap: 12px; padding: 13px 16px; min-width: 0;
  background: #fff; border: 1px solid var(--line); border-radius: 14px;
  box-shadow: 0 1px 2px rgba(12,37,38,.03);
  transition: transform .22s, box-shadow .22s, border-color .22s;
  animation: up-up .45s cubic-bezier(.2,.7,.2,1) var(--d, 0ms) backwards;
}
.up-tile:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(12,37,38,.08); border-color: #d3e2df; }
.up-chip-i { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; flex-shrink: 0; }
.t-dark { background: #c8f169; color: #0c2526; }
.t-green { background: #e7f8ee; color: #15803d; }
.t-blue { background: #e3eeff; color: #2563eb; }
.up-tile span { display: block; font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.up-tile b { display: block; font-size: 20px; font-weight: 800; letter-spacing: -.5px; margin-top: 1px; font-variant-numeric: tabular-nums; line-height: 1.15; }
.up-tile b small { font-size: 12px; font-weight: 600; color: var(--muted); margin-left: 5px; }
.up-tile.hero {
  border-color: transparent; color: #f4faf8;
  background: radial-gradient(240px 120px at 100% 0%, rgba(200,241,105,.22), transparent 65%), linear-gradient(145deg,#0f2d2e,#0a1f20);
}
.up-tile.hero span { color: #9db8b4; }
.up-tile.hero b small { color: #8da9a5; }
.up-tile.hero:hover { border-color: transparent; box-shadow: 0 14px 28px rgba(12,37,38,.25); }

/* ---------- error ---------- */
.up-err {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  background: #fff1f0; color: #b42318; border: 1px solid #fecdca;
  padding: 10px 14px; border-radius: 11px; margin-bottom: 12px; font-size: 12.5px;
}
.up-err button { all: unset; cursor: pointer; font-weight: 700; text-decoration: underline; }

/* ---------- panel ---------- */
.up-panel {
  width: 100%; min-width: 0; background: #fff; border: 1px solid var(--line);
  border-radius: 14px; overflow: hidden; box-shadow: 0 1px 2px rgba(12,37,38,.03);
  animation: up-up .45s cubic-bezier(.2,.7,.2,1) 180ms backwards;
}
.up-tools {
  display: flex; align-items: center; justify-content: space-between;
  gap: 10px; flex-wrap: wrap; padding: 11px 14px; border-bottom: 1px solid var(--line);
}
.up-left { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
.up-search { position: relative; display: flex; align-items: center; width: 260px; max-width: 100%; }
.up-search > svg { position: absolute; left: 11px; color: #8aa3a0; pointer-events: none; }
.up-search input {
  all: unset; box-sizing: border-box; width: 100%; height: 35px; padding: 0 32px 0 34px;
  font-size: 12.5px; color: var(--ink); background: #f1f6f5; border: 1.5px solid transparent;
  border-radius: 10px; transition: background .15s, border-color .15s, box-shadow .15s;
}
.up-search input::placeholder { color: #8aa3a0; }
.up-search input:focus { background: #fff; border-color: var(--teal); box-shadow: 0 0 0 3px rgba(15,118,110,.12); }
.up-x {
  all: unset; cursor: pointer; position: absolute; right: 5px; width: 24px; height: 24px;
  display: grid; place-items: center; border-radius: 7px; color: #8aa3a0;
}
.up-x:hover { background: #e3ecea; color: var(--ink); }

.up-seg { display: flex; gap: 2px; padding: 3px; background: #eef4f2; border-radius: 10px; }
.up-sb {
  all: unset; box-sizing: border-box; cursor: pointer;
  display: inline-flex; align-items: center; gap: 6px; padding: 5px 9px;
  border-radius: 7px; font-size: 12px; font-weight: 600; color: var(--muted);
  transition: background .15s, color .15s;
}
.up-sb:hover { color: var(--ink); }
.up-sb.on { background: #fff; color: var(--ink); box-shadow: 0 1px 3px rgba(12,37,38,.12); }
.up-count { font-size: 12px; color: var(--muted); }
.up-count b { color: var(--ink); font-weight: 700; }

/* ---------- table ---------- */
.up-tablewrap { width: 100%; max-width: 100%; overflow-x: auto; }
.up-table { width: 100%; border-collapse: collapse; text-align: left; }
.up-table th {
  height: 36px; padding: 0 14px; background: #f7fbfa; color: var(--muted);
  font-size: 11px; font-weight: 600; white-space: nowrap; border-bottom: 1px solid var(--line);
}
.up-table td {
  padding: 10px 14px; font-size: 12.5px; border-bottom: 1px solid var(--line);
  vertical-align: middle;
}
.up-table tbody tr:last-child td { border-bottom: 0; }
.up-row {
  transition: background .12s;
  animation: up-slide .35s cubic-bezier(.2,.7,.2,1) calc(min(var(--i), 12) * 24ms) backwards;
}
.up-row:hover { background: #f6fbf9; }

.up-idx { color: var(--muted); font-weight: 600; font-variant-numeric: tabular-nums; font-size: 12px; }
.up-unitcell { display: flex; align-items: center; gap: 10px; min-width: 0; }
.up-av {
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: grid; place-items: center; font-weight: 800; font-size: 12px;
  background: #e0f4f1; color: #0f766e;
}
.up-av.derived { background: #e3eeff; color: #1d4ed8; }
.up-name {
  all: unset; cursor: pointer; font-weight: 700; font-size: 13px; color: var(--ink);
  transition: color .15s; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.up-name:hover { color: var(--teal); text-decoration: underline; text-underline-offset: 2px; }
.up-name:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; border-radius: 4px; }

.up-short {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px; font-weight: 600; color: #35504c;
}
.up-badge {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 2px 9px; border-radius: 99px; font-size: 11px; font-weight: 700; white-space: nowrap;
}
.up-badge.base { background: #e7f8ee; color: #15803d; }
.up-badge.base::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: #16a34a; }
.up-plain { font-size: 12.5px; color: #35504c; font-weight: 500; }

.up-op {
  display: inline-flex; align-items: center; gap: 6px;
  font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; font-size: 12.5px;
}
.up-op i {
  font-style: normal; width: 22px; height: 22px; border-radius: 6px;
  display: grid; place-items: center; background: #eef4f2; color: #0f766e; font-weight: 800; font-size: 12px;
}
.up-dash { color: #9bb3ae; }
.up-date { color: var(--muted); font-size: 12px; white-space: nowrap; }

.up-acts { display: inline-flex; gap: 5px; justify-content: flex-end; }
.up-ib {
  all: unset; box-sizing: border-box; cursor: pointer; width: 29px; height: 29px;
  display: grid; place-items: center; border-radius: 8px; border: 1px solid var(--line);
  background: #fff; color: var(--muted);
  transition: background .15s, color .15s, border-color .15s, transform .15s;
}
.up-ib:hover { transform: translateY(-1px); }
.up-ib.v:hover { background: #e3eeff; color: #2563eb; border-color: #c7dcff; }
.up-ib.e:hover { background: #e0f4f1; color: var(--teal); border-color: #b9e4de; }
.up-ib.d:hover { background: #fdecea; color: #c0392b; border-color: #f6cfca; }
.up-ib:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }

/* ---------- states ---------- */
.up-skel {
  height: 50px; margin: 0 14px; border-bottom: 1px solid var(--line);
  display: flex; align-items: center; gap: 14px;
}
.up-skel i {
  display: block; height: 11px; border-radius: 6px;
  background: linear-gradient(90deg,#eef4f2,#f7faf9,#eef4f2);
  background-size: 200% 100%; animation: up-shine 1.3s linear infinite;
}
.up-empty { padding: 48px 20px; text-align: center; color: var(--muted); }
.up-empty-ico {
  width: 56px; height: 56px; margin: 0 auto 12px; border-radius: 16px;
  display: grid; place-items: center; background: #eef4f2; color: var(--teal);
}
.up-empty b { display: block; color: var(--ink); font-size: 14px; margin-bottom: 3px; }
.up-empty p { margin: 0 0 16px; font-size: 12.5px; }

@keyframes up-up { from { opacity: 0; transform: translateY(10px); } }
@keyframes up-slide { from { opacity: 0; transform: translateX(-6px); } }
@keyframes up-shine { to { background-position: -200% 0; } }
@keyframes up-rot { to { transform: rotate(360deg); } }

@media (max-width: 900px) {
  .up-table { min-width: 680px; }
}
@media (max-width: 720px) {
  .up-body { padding: 14px 12px 32px; }
  .up-tiles { grid-template-columns: 1fr; }
  .up-search, .up-left { width: 100%; }
  .up-head h2 small { display: block; margin: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .up *, .up *::before, .up *::after { animation: none !important; transition: none !important; }
}
`;

const opSymbol = (op) =>
  ({ "*": "×", "/": "÷", "+": "+", "-": "−" })[op] ?? op ?? "×";

export default function UnitPage() {
  const { lang, t } = useTranslation();
  const tu = t.units;

  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_WIDTH);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [viewingUnit, setViewingUnit] = useState(null);
  const [editingUnit, setEditingUnit] = useState(null);

  useEffect(() => {
    fetchUnits();
  }, []);

  const fetchUnits = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await listUnits();
      const items = res?.data || res?.units || (Array.isArray(res) ? res : []);
      setUnits(Array.isArray(items) ? items : []);
    } catch (error) {
      console.error("Error fetching units:", error);
      const msg = error.message || tu.fetchError;
      setErrorMsg(msg);
      toastr.error(tu.toastErrorTitle, msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (u) => {
    const confirmed = await sweetConfirm({
      title: tu.confirmDeleteTitle,
      text: tu.confirmDeleteText(u.name),
      confirmText: tu.confirmDeleteBtn,
      cancelText: tu.cancelBtn,
      type: "danger",
    });

    if (confirmed) {
      try {
        await deleteUnit(u.id);
        setUnits((prev) => prev.filter((item) => item.id !== u.id));
        toastr.success(
          tu.toastDeleteSuccessTitle,
          tu.toastDeleteSuccessMsg(u.name),
        );
      } catch (err) {
        toastr.error(
          tu.toastErrorTitle,
          err?.message || tu.toastDeleteErrorMsg,
        );
      }
    }
  };

  const unitById = useMemo(() => {
    const map = {};
    units.forEach((u) => {
      map[u.id] = u;
    });
    return map;
  }, [units]);

  const stats = useMemo(() => {
    const all = units.length;
    const base = units.filter((u) => !u.base_unit_id).length;
    return { all, base, derived: all - base };
  }, [units]);

  const filteredUnits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return units.filter((u) => {
      const matchSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.short_name?.toLowerCase().includes(q);
      const isBase = !u.base_unit_id;
      const matchFilter =
        filter === "all" || (filter === "base" ? isBase : !isBase);
      return matchSearch && matchFilter;
    });
  }, [units, search, filter]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(lang === "km" ? "km-KH" : "en-GB", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
  };

  const FILTERS = [
    { key: "all", label: lang === "km" ? "ទាំងអស់" : "All", count: stats.all },
    { key: "base", label: tu.baseBadge || "Base", count: stats.base },
    {
      key: "derived",
      label: lang === "km" ? "រង" : "Derived",
      count: stats.derived,
    },
  ];

  const hasSearch = search.trim() !== "" || filter !== "all";

  return (
    <>
      <style>{css}</style>
      <ToastrContainer />
      <div className="up">
        <Sidebar onCollapseChange={(_, width) => setSidebarWidth(width)} />

        <div className="up-main" style={{ marginLeft: `${sidebarWidth}px` }}>
          <Appbar />

          <div className="up-body">
            {/* Header */}
            <div className="up-head">
              <div>
                <h2>{tu.heading}</h2>
                <p>{tu.subHeading}</p>
              </div>
              <div className="up-actions">
                <button
                  className="up-btn"
                  onClick={fetchUnits}
                  disabled={loading}
                >
                  <RefreshCw size={15} className={loading ? "up-spin" : ""} />
                  <span>{tu.refresh}</span>
                </button>
                <button
                  className="up-btn primary"
                  onClick={() => setIsCreateOpen(true)}
                >
                  <Plus size={16} strokeWidth={2.4} />
                  <span>{tu.addNew}</span>
                </button>
              </div>
            </div>

            {/* Stat Tiles */}
            <div className="up-tiles">
              <div className="up-tile hero" style={{ "--d": "0ms" }}>
                <div className="up-chip-i t-dark">
                  <Scale size={18} strokeWidth={2} />
                </div>
                <div>
                  <span>{tu.statTotal}</span>
                  <b>
                    {stats.all}
                    <small>{tu.unitSuffix}</small>
                  </b>
                </div>
              </div>

              <div className="up-tile" style={{ "--d": "60ms" }}>
                <div className="up-chip-i t-green">
                  <Ruler size={18} strokeWidth={2} />
                </div>
                <div>
                  <span>{tu.statBase}</span>
                  <b>
                    {stats.base}
                    <small>{tu.unitSuffix}</small>
                  </b>
                </div>
              </div>

              <div className="up-tile" style={{ "--d": "120ms" }}>
                <div className="up-chip-i t-blue">
                  <Layers size={18} strokeWidth={2} />
                </div>
                <div>
                  <span>{tu.statDerived}</span>
                  <b>
                    {stats.derived}
                    <small>{tu.unitSuffix}</small>
                  </b>
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="up-err" role="alert">
                <span>{errorMsg}</span>
                <button type="button" onClick={fetchUnits}>
                  {tu.tryAgain}
                </button>
              </div>
            )}

            {/* Table Panel */}
            <section className="up-panel">
              <div className="up-tools">
                <div className="up-left">
                  <div className="up-search">
                    <Search size={15} />
                    <input
                      type="text"
                      placeholder={tu.searchPlaceholder}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      aria-label={tu.searchPlaceholder}
                    />
                    {search && (
                      <button
                        type="button"
                        className="up-x"
                        onClick={() => setSearch("")}
                        aria-label={tu.clearSearch}
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  <div
                    className="up-seg"
                    role="group"
                    aria-label="Filter units"
                  >
                    {FILTERS.map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        className={`up-sb${filter === f.key ? " on" : ""}`}
                        aria-pressed={filter === f.key}
                        onClick={() => setFilter(f.key)}
                      >
                        {f.label}{" "}
                        <span style={{ opacity: 0.6 }}>{f.count}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {!loading && (
                  <div className="up-count">
                    {tu.showing} <b>{filteredUnits.length}</b> / {units.length}{" "}
                    {tu.unitSuffix}
                  </div>
                )}
              </div>

              {loading ? (
                <div aria-busy="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div className="up-skel" key={i}>
                      <i style={{ width: 20 }} />
                      <i style={{ width: 32, height: 32, borderRadius: 9 }} />
                      <i style={{ width: "22%" }} />
                      <i style={{ width: "12%" }} />
                      <i style={{ width: "12%", marginLeft: "auto" }} />
                    </div>
                  ))}
                </div>
              ) : filteredUnits.length === 0 ? (
                <div className="up-empty">
                  <div className="up-empty-ico">
                    <Scale size={24} strokeWidth={1.8} />
                  </div>
                  <b>{hasSearch ? tu.emptySearch : tu.emptyNoSearch}</b>
                  <p>{hasSearch ? tu.emptySubSearch : tu.emptySubNoSearch}</p>
                  {hasSearch ? (
                    <button
                      type="button"
                      className="up-btn"
                      onClick={() => {
                        setSearch("");
                        setFilter("all");
                      }}
                    >
                      <X size={14} />
                      <span>{tu.clearSearch}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="up-btn primary"
                      onClick={() => setIsCreateOpen(true)}
                    >
                      <Plus size={15} strokeWidth={2.4} />
                      <span>{tu.addNew}</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="up-tablewrap">
                  <table className="up-table">
                    <thead>
                      <tr>
                        <th style={{ width: 48 }}>#</th>
                        <th>{tu.colName}</th>
                        <th>{tu.colShortName}</th>
                        <th>{tu.colBaseUnit}</th>
                        <th>{tu.colOperation}</th>
                        <th>{tu.colCreated}</th>
                        <th>
                          {tu.colUpdated ||
                            (lang === "km" ? "កែប្រែចុងក្រោយ" : "Updated")}
                        </th>
                        <th style={{ textAlign: "right", width: 120 }}>
                          {tu.colActions}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUnits.map((u, index) => {
                        const baseUnit = u.base_unit_id
                          ? unitById[u.base_unit_id]
                          : null;
                        const initials = String(u.short_name || u.name || "U")
                          .trim()
                          .slice(0, 2)
                          .toUpperCase();

                        return (
                          <tr
                            className="up-row"
                            style={{ "--i": index }}
                            key={u.id || index}
                          >
                            <td className="up-idx">{index + 1}</td>

                            <td>
                              <div className="up-unitcell">
                                <span
                                  className={`up-av${u.base_unit_id ? " derived" : ""}`}
                                >
                                  {initials}
                                </span>
                                <button
                                  type="button"
                                  className="up-name"
                                  onClick={() => setViewingUnit(u)}
                                >
                                  {u.name}
                                </button>
                              </div>
                            </td>

                            <td>
                              {u.short_name ? (
                                <span className="up-short">{u.short_name}</span>
                              ) : (
                                <span className="up-dash">-</span>
                              )}
                            </td>

                            <td>
                              {u.base_unit_id ? (
                                <span className="up-plain">
                                  {baseUnit
                                    ? baseUnit.name
                                    : `#${u.base_unit_id}`}
                                </span>
                              ) : (
                                <span className="up-badge base">
                                  {tu.baseBadge}
                                </span>
                              )}
                            </td>

                            <td>
                              {u.base_unit_id ? (
                                <span className="up-op">
                                  <i>{opSymbol(u.operator || "*")}</i>
                                  <span>{u.value || 1}</span>
                                </span>
                              ) : (
                                <span className="up-dash">-</span>
                              )}
                            </td>

                            <td className="up-date">
                              {formatDate(u.created_at)}
                            </td>

                            <td className="up-date">
                              {formatDate(u.updated_at)}
                            </td>

                            <td style={{ textAlign: "right" }}>
                              <div className="up-acts">
                                <button
                                  type="button"
                                  className="up-ib v"
                                  onClick={() => setViewingUnit(u)}
                                  title={tu.viewTitle}
                                  aria-label={`${tu.viewTitle} ${u.name}`}
                                >
                                  <Eye size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="up-ib e"
                                  onClick={() => setEditingUnit(u)}
                                  title={tu.editTitle}
                                  aria-label={`${tu.editTitle} ${u.name}`}
                                >
                                  <Pencil size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="up-ib d"
                                  onClick={() => handleDelete(u)}
                                  title={tu.deleteTitle}
                                  aria-label={`${tu.deleteTitle} ${u.name}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </div>

        <CreateUnitModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onSuccess={() => {
            fetchUnits();
            toastr.success(
              tu.toastCreateSuccessTitle,
              tu.toastCreateSuccessMsg,
            );
          }}
          existingUnits={units}
        />

        <ViewUnitModal
          isOpen={Boolean(viewingUnit)}
          unit={viewingUnit}
          onClose={() => setViewingUnit(null)}
          onEdit={(u) => setEditingUnit(u)}
          onDelete={handleDelete}
        />

        <EditUnitModal
          isOpen={Boolean(editingUnit)}
          unit={editingUnit}
          onClose={() => setEditingUnit(null)}
          onSuccess={() => {
            fetchUnits();
            toastr.success(
              tu.toastUpdateSuccessTitle,
              tu.toastUpdateSuccessMsg,
            );
          }}
          existingUnits={units}
        />
      </div>
    </>
  );
}
