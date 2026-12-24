import React from "react";
import { CheckCircle2, Receipt, Loader2, XCircle } from "lucide-react";
import MiniInvoiceModal from "../../components/MiniInvoiceModal";

export default function SentReceiptPage({
  receipt,
  isCancelling,
  shopInfo,
  receiptModalOpen,
  receiptSlipData,
  onCloseReceiptModal,
  onOpenReceipt,
  onOrderMore,
  onCancelOrder,
}) {
  return (
    <div className="tgo">
      <div className="tgo-receipt-wrap">
        <div className="tgo-card tgo-receipt-card">
          <CheckCircle2
            size={54}
            color="#16a34a"
            style={{ margin: "0 auto 10px", display: "block" }}
          />
          <h2
            style={{
              margin: "0 0 6px",
              fontSize: 18,
              fontWeight: 800,
              color: "#111827",
            }}
          >
            បានផ្ញើការកម្ម៉ង់ជោគជ័យ!
          </h2>
          <p style={{ margin: "0 0 14px", fontSize: 12.5, color: "#4b5563" }}>
            លេខវិក្កយបត្រ ·{" "}
            <strong style={{ color: "#111827" }}>{receipt.order_no}</strong>
          </p>
          <div
            style={{
              background: "#dcfce7",
              color: "#15803d",
              padding: 12,
              borderRadius: 14,
              fontSize: 12.5,
              fontWeight: 700,
              marginBottom: 16,
            }}
          >
            🪑 {receipt.table_name} · សរុប $
            {Number(receipt.total).toFixed(2)}
          </div>
          <div style={{ display: "grid", gap: 9 }}>
            <button
              type="button"
              className="tgo-send"
              onClick={() => onOpenReceipt(receipt)}
            >
              <Receipt size={17} /> មើលវិក្កយបត្រ
            </button>
            <button
              type="button"
              className="tgo-send outline"
              onClick={() => onOrderMore(receipt.table_name)}
            >
              កម្ម៉ង់បន្ថែម
            </button>
            <button
              type="button"
              className="tgo-send danger"
              disabled={isCancelling}
              onClick={() => onCancelOrder(receipt)}
            >
              {isCancelling ? (
                <Loader2 size={17} className="tgo-spin" />
              ) : (
                <XCircle size={17} />
              )}
              <span>
                {isCancelling ? "កំពុងបោះបង់..." : "បោះបង់ការកម្ម៉ង់"}
              </span>
            </button>
          </div>
        </div>
      </div>

      <MiniInvoiceModal
        isOpen={receiptModalOpen}
        onClose={onCloseReceiptModal}
        invoiceData={receiptSlipData}
        shopInfo={shopInfo}
      />
    </div>
  );
}