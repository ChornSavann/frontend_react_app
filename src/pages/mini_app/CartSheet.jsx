import React from "react";
import {
  ChevronLeft,
  X,
  Minus,
  Plus,
  Trash2,
  FileText,
  Loader2,
  Send,
} from "lucide-react";
import { qtyText } from "./miniAppHelpers";

const formatPadQty = (q) => {
  const n = Number(q || 0);
  if (Number.isInteger(n) && n >= 0 && n < 10) return `0${n}`;
  return qtyText(n);
};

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

  const sub = Number(subtotal || 0);

  return (
    <div className="tgo-cart-ovl" onClick={onClose}>
      <form
        className="tgo-cart-page"
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tgo-cart-head">
          <button
            type="button"
            className="tgo-cart-head-btn"
            onClick={onClose}
            aria-label="Back"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="tgo-cart-title">
            <span>Cart</span>
            {tableName ? <small>{tableName}</small> : null}
          </div>

          <button
            type="button"
            className="tgo-cart-head-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="tgo-cart-body">
          <div className="tgo-cart-list">
            {cart.length === 0 ? (
              <div className="tgo-cart-empty">
                មិនទាន់មានទំនិញក្នុងកន្ត្រកទេ
              </div>
            ) : (
              cart.map((it) => {
                const unitPrice = Number(it.price || 0);
                const qty = Number(it.qty || 0);
                const lineTotal = unitPrice * qty;
                const imgSrc = getItemImage?.(it) || "";

                return (
                  <div className="tgo-cart-card" key={it.id}>
                    <div className="tgo-cart-imgwrap">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={it.name}
                          className="tgo-cart-img"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            const fb = e.currentTarget.nextElementSibling;
                            if (fb) fb.style.display = "inline-flex";
                          }}
                        />
                      ) : null}
                      <span
                        style={{
                          display: imgSrc ? "none" : "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "100%",
                          height: "100%",
                          fontSize: 12,
                          fontWeight: 700,
                          color: "#6b7280",
                        }}
                      >
                        {(it.name || "?").slice(0, 2)}
                      </span>
                    </div>

                    <div className="tgo-cart-info">
                      <div className="tgo-cart-name">{it.name}</div>
                      <div className="tgo-cart-price">
                        ${unitPrice.toFixed(2)}
                      </div>
                    </div>

                    <div className="tgo-cart-right">
                      <div className="tgo-cart-stepper">
                        <button
                          type="button"
                          onClick={() => onChangeQty(it.id, -1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} strokeWidth={3} />
                        </button>
                        <span>{formatPadQty(qty)}</span>
                        <button
                          type="button"
                          onClick={() => onChangeQty(it.id, 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={12} strokeWidth={3} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onChangeQty(it.id, -qty)}
                          aria-label="Remove item"
                          title="លុបមុខទំនិញ"
                          style={{
                            background: "#fee2e2",
                            color: "#dc2626",
                            marginLeft: 2,
                          }}
                        >
                          <Trash2 size={12} strokeWidth={2.5} />
                        </button>
                      </div>
                      <div className="tgo-cart-line-total">
                        ${lineTotal.toFixed(2)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            <div className="tgo-cart-note">
              <FileText size={16} className="tgo-cart-note-ico" />
              <input
                type="text"
                placeholder="កំណត់ចំណាំ (ឧ. មិនយកស្ករ, ថែមទឹកកក...)"
                value={note}
                onChange={(e) => onNoteChange(e.target.value)}
                onFocus={(e) => {
                  const el = e.currentTarget;
                  setTimeout(() => {
                    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
                  }, 120);
                }}
              />
            </div>
          </div>

          <div className="tgo-cart-summary">
            <div className="tgo-cart-row">
              <span>Subtotal</span>
              <b>${sub.toFixed(2)}</b>
            </div>
            <div className="tgo-cart-row">
              <span>Table</span>
              <b>{tableName || "-"}</b>
            </div>
            <div className="tgo-cart-divider" />
            <div className="tgo-cart-row is-total">
              <span>Total</span>
              <b>${sub.toFixed(2)}</b>
            </div>

            <button
              type="submit"
              className="tgo-cart-checkout"
              disabled={submitting || !tableName || cart.length === 0}
            >
              {submitting ? (
                <Loader2 size={18} className="tgo-spin" />
              ) : (
                <Send size={17} />
              )}
              <span>
                {submitting
                  ? "កំពុងផ្ញើ..."
                  : isOwnedPendingTable
                    ? `ADD TO ORDER (${tableName})`
                    : `SEND ORDER (${tableName})`}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
