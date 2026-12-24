import React from "react";
import { X, Minus, Plus, Trash2, FileText, Loader2, Send } from "lucide-react";
import { ProductImage } from "./MiniAppMedia";
import { qtyText } from "./miniAppHelpers";

export default function CartSheet({
  isOpen,
  onClose,
  tableName,
  cart,
  note,
  onNoteChange,
  subtotal,
  submitting,
  isOwnedPendingTable,
  getItemImage,
  onChangeQty,
  onSubmit,
}) {
  if (!isOpen) return null;

  return (
    <div className="tgo-ovl" onClick={onClose}>
      <form
        className="tgo-sheet"
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>
            បញ្ជាក់ការកម្ម៉ង់ ({tableName})
          </h3>
          <button
            type="button"
            style={{ all: "unset", cursor: "pointer" }}
            onClick={onClose}
          >
            <X size={20} />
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
                gap: 10,
                padding: 8,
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
              <div style={{ flex: 1, minWidth: 0 }}>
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
                <button type="button" onClick={() => onChangeQty(it.id, -1)}>
                  <Minus size={11} />
                </button>
                <span>{qtyText(it.qty)}</span>
                <button type="button" onClick={() => onChangeQty(it.id, 1)}>
                  <Plus size={11} />
                </button>
              </div>
              <button
                type="button"
                style={{
                  all: "unset",
                  cursor: "pointer",
                  color: "var(--bad-fg)",
                }}
                onClick={() => onChangeQty(it.id, -it.qty)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        <div className="tgo-field">
          <FileText size={14} />
          <input
            className="tgo-in"
            placeholder="កំណត់ចំណាំ (ឧ. មិនយកស្ករ, ថែមទឹកកក...)"
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
          />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "10px 12px",
            borderRadius: 12,
            background: "var(--brand-soft)",
            color: "var(--brand-d)",
            fontWeight: 800,
          }}
        >
          <span>សរុបរួម</span>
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
            {submitting
              ? "កំពុងផ្ញើ..."
              : isOwnedPendingTable
                ? `Add to Order (${tableName})`
                : `Send Order (${tableName})`}
          </span>
        </button>
      </form>
    </div>
  );
}