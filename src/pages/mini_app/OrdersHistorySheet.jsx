import React from "react";
import { X, Trash2, Clock, XCircle, Receipt } from "lucide-react";
import { formatTime } from "./miniAppHelpers";

export default function OrdersHistorySheet({
  isOpen,
  onClose,
  orders,
  cancellingOrderNo,
  onClearHistory,
  onCancelOrder,
  onOpenReceipt,
}) {
  if (!isOpen) return null;

  return (
    <div className="tgo-ovl" onClick={onClose}>
      <div className="tgo-sheet" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>
            Active Orders
          </h3>
          <div style={{ display: "flex", gap: 8 }}>
            {orders.length > 0 && (
              <button
                type="button"
                className="tgo-cancel-btn"
                onClick={onClearHistory}
              >
                <Trash2 size={13} /> Clear
              </button>
            )}
            <button
              type="button"
              style={{ all: "unset", cursor: "pointer" }}
              onClick={onClose}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {orders.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: 28,
              color: "var(--muted)",
              fontSize: 13,
            }}
          >
            មិនមានការកម្ម៉ង់កំពុងរង់ចាំទេ
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {orders.map((ord) => (
              <div key={ord.order_no} className="tgo-ord-item">
                <div className="tgo-ord-top">
                  <strong>
                    {ord.order_no} · {ord.table_name}
                  </strong>
                  <span className="tgo-status-pill">កំពុង Hold</span>
                </div>
                <div style={{ fontSize: 11.5, color: "var(--muted)" }}>
                  <Clock size={11} style={{ verticalAlign: -1 }} />{" "}
                  {formatTime(ord.created_at)}
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <strong style={{ color: "var(--brand-d)" }}>
                    ${Number(ord.total || 0).toFixed(2)}
                  </strong>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className="tgo-cancel-btn"
                      disabled={cancellingOrderNo === ord.order_no}
                      onClick={() => onCancelOrder(ord)}
                    >
                      <XCircle size={13} /> Cancel
                    </button>
                    <button
                      type="button"
                      className="tgo-rcp-btn"
                      onClick={() => onOpenReceipt(ord)}
                    >
                      <Receipt size={13} /> Receipt
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}