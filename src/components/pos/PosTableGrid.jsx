import React from "react";
import { LayoutGrid, RefreshCw } from "lucide-react";
import { findHeldEntryForTable, isTableHeldEntry } from "./posHelpers";

export default function PosTableGrid({
  tables,
  heldByTable,
  selectedTableId,
  onSelectTable,
  onRefresh,
  tr,
}) {
  return (
    <div className="pos-table-panel">
      <div className="pos-table-panel-head">
        <div className="pos-table-panel-title">
          <LayoutGrid size={17} />
          <span>ជ្រើសរើសតុអាហារ</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            className="pos-cat-tab"
            style={{ height: 30, padding: "0 10px", fontSize: 12 }}
            onClick={onRefresh}
            title={tr("pos_refresh")}
          >
            <RefreshCw size={13} />
          </button>
          <span className="pos-table-count-pill">តុសរុប: {tables.length}</span>
        </div>
      </div>

      <div className="pos-tables-grid">
        {tables.map((tb) => {
          const heldEntry = findHeldEntryForTable(heldByTable, tb);
          const held = isTableHeldEntry(heldByTable, tb);
          const isSelected = String(tb.id) === String(selectedTableId);
          const itemCount = heldEntry?.items?.reduce(
            (s, it) => s + Number(it.quantity || 1),
            0,
          );

          return (
            <button
              type="button"
              key={tb.id}
              className={`pos-table-card${isSelected ? " selected" : ""}${
                held ? " is-hold" : ""
              }`}
              onClick={() => onSelectTable(tb)}
            >
              <div className="pos-table-icon-box" />
              <div className="pos-table-name">{tb.name}</div>
              <span className={`pos-table-status-badge${held ? " hold" : ""}`}>
                {held
                  ? itemCount
                    ? `Hold (${itemCount} មុខ)`
                    : "Hold"
                  : "ទំនេរ"}
              </span>
              {heldEntry?.customer_name && (
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    color: "#7c3aed",
                    maxWidth: "100%",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  👤 {heldEntry.customer_name}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
