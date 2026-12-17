import React from "react";
import { CreditCard, MapPin, CheckCircle2, Loader2, X } from "lucide-react";

export default function PosPaymentModal({
  isOpen,
  onClose,
  totals,
  paymentCalc,
  receivedUsd,
  setReceivedUsd,
  receivedRiel,
  setReceivedRiel,
  paymentMethod,
  setPaymentMethod,
  discountPct,
  setDiscountPct,
  discountAmt,
  setDiscountAmt,
  taxPct,
  setTaxPct,
  allowDebt,
  setAllowDebt,
  orderType,
  deliveryInfo,
  setDeliveryInfo,
  expenses,
  onOpenMap,
  onQuickCash,
  onCheckout,
  submitting,
  tr,
}) {
  if (!isOpen) return null;

  return (
    <div className="pos-ovl" onClick={onClose}>
      <div className="pos-modal-pay" onClick={(e) => e.stopPropagation()}>
        <div className="pay-mhead">
          <h3>
            <CreditCard size={17} /> {tr("pos_pay_modal_title")}
          </h3>
          <button
            style={{ all: "unset", cursor: "pointer", color: "#fff" }}
            onClick={onClose}
          >
            <X size={17} />
          </button>
        </div>

        <div className="pay-mbody-grid">
          <div className="pay-col-left">
            <div className="pay-top-box">
              <div className="pay-top-row usd">
                <span>{tr("pos_total_usd_label")}</span>
                <span>${totals.total.toFixed(2)}</span>
              </div>
              <div className="pay-top-row riel">
                <span>{tr("pos_total_riel_label")}</span>
                <span>{totals.totalRiel.toLocaleString("en-US")} ៛</span>
              </div>
            </div>

            <div className="pos-fg">
              <label>{tr("pos_rec_usd_label")}</label>
              <div className="pay-pfx-wrap">
                <span className="pay-pfx">$</span>
                <input
                  type="number"
                  step="0.01"
                  className="pos-finput"
                  value={receivedUsd}
                  onChange={(e) => setReceivedUsd(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="pos-fg">
              <label>{tr("pos_pay_method_label")}</label>
              <select
                className="pos-finput"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="">{tr("pos_select_bank")}</option>
                <option value="cash">{tr("pos_cash_opt")}</option>
                <option value="aba">{tr("pos_aba_opt")}</option>
                <option value="acleda">{tr("pos_acleda_opt")}</option>
                <option value="wing">{tr("pos_wing_opt")}</option>
              </select>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 6,
              }}
            >
              <div className="pos-fg">
                <label>{tr("pos_disc_pct_short")}</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="pos-finput"
                  value={discountPct}
                  onChange={(e) => setDiscountPct(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="pos-fg">
                <label style={{ color: "var(--danger)" }}>
                  {tr("pos_disc_usd_short")}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="pos-finput"
                  value={discountAmt}
                  onChange={(e) => setDiscountAmt(e.target.value)}
                  placeholder="$0.00"
                />
              </div>
              <div className="pos-fg">
                <label style={{ color: "var(--price-blue)" }}>
                  {tr("pos_tax_short")}
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className="pos-finput"
                  value={taxPct}
                  onChange={(e) => setTaxPct(e.target.value)}
                  placeholder="0%"
                />
              </div>
            </div>

            <div className="pos-fg">
              <label>{tr("pos_rec_riel_label")}</label>
              <div className="pay-pfx-wrap">
                <span className="pay-pfx">៛</span>
                <input
                  type="number"
                  step="100"
                  className="pos-finput"
                  value={receivedRiel}
                  onChange={(e) => setReceivedRiel(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>

            {orderType === "delivery" && (
              <div className="pay-delivery-box">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <strong style={{ fontSize: 12, color: "var(--teal-d)" }}>
                    {tr("pos_del_section_title")}
                  </strong>
                  <button
                    type="button"
                    className="pay-map-btn"
                    onClick={onOpenMap}
                  >
                    <MapPin size={12} /> {tr("pos_pick_on_map")}
                  </button>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 8,
                  }}
                >
                  <div className="pos-fg">
                    <label>{tr("pos_del_partner")}</label>
                    <select
                      className="pos-finput"
                      value={deliveryInfo.delivery_partner}
                      onChange={(e) => {
                        const selectedPartner = e.target.value;
                        const matched = expenses.find(
                          (ex) =>
                            (ex.note ||
                              ex.delivery_partner ||
                              ex.name ||
                              ex.title) === selectedPartner,
                        );
                        setDeliveryInfo({
                          ...deliveryInfo,
                          delivery_partner: selectedPartner,
                          delivery_fee:
                            matched?.amount !== undefined
                              ? String(matched.amount)
                              : deliveryInfo.delivery_fee,
                        });
                      }}
                    >
                      <option value="Grab Express">Grab Express</option>
                      {expenses.map((ex, idx) => {
                        const label =
                          ex.note ||
                          ex.delivery_partner ||
                          ex.name ||
                          ex.title ||
                          ex.category ||
                          `Partner ${idx + 1}`;
                        return (
                          <option key={ex.id ?? idx} value={label}>
                            {label}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="pos-fg">
                    <label>{tr("pos_del_fee")}</label>
                    <input
                      type="number"
                      step="0.1"
                      className="pos-finput"
                      value={deliveryInfo.delivery_fee}
                      onChange={(e) =>
                        setDeliveryInfo({
                          ...deliveryInfo,
                          delivery_fee: e.target.value,
                        })
                      }
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 8,
                  }}
                >
                  <div className="pos-fg">
                    <label>{tr("pos_rec_name")}</label>
                    <input
                      type="text"
                      className="pos-finput"
                      value={deliveryInfo.receiver_name}
                      onChange={(e) =>
                        setDeliveryInfo({
                          ...deliveryInfo,
                          receiver_name: e.target.value,
                        })
                      }
                      placeholder={tr("pos_rec_name")}
                    />
                  </div>
                  <div className="pos-fg">
                    <label>{tr("pos_rec_phone")}</label>
                    <input
                      type="text"
                      className="pos-finput"
                      value={deliveryInfo.receiver_phone}
                      onChange={(e) =>
                        setDeliveryInfo({
                          ...deliveryInfo,
                          receiver_phone: e.target.value,
                        })
                      }
                      placeholder="012..."
                    />
                  </div>
                </div>

                <div className="pos-fg">
                  <label>{tr("pos_pickup_addr")}</label>
                  <input
                    type="text"
                    className="pos-finput"
                    value={deliveryInfo.pickup_address}
                    onChange={(e) =>
                      setDeliveryInfo({
                        ...deliveryInfo,
                        pickup_address: e.target.value,
                      })
                    }
                    placeholder="Store Address"
                  />
                </div>

                <div className="pos-fg">
                  <label>{tr("pos_del_addr")}</label>
                  <input
                    type="text"
                    className="pos-finput"
                    value={deliveryInfo.delivery_address}
                    onChange={(e) =>
                      setDeliveryInfo({
                        ...deliveryInfo,
                        delivery_address: e.target.value,
                      })
                    }
                    placeholder={tr("pos_del_addr_ph")}
                  />
                  <span style={{ fontSize: 10.5, color: "var(--muted)" }}>
                    {tr("pos_coords_label")} {deliveryInfo.customer_lat},{" "}
                    {deliveryInfo.customer_lng}
                  </span>
                </div>

                <div className="pos-fg">
                  <label>{tr("pos_note_label")}</label>
                  <input
                    type="text"
                    className="pos-finput"
                    value={deliveryInfo.note}
                    onChange={(e) =>
                      setDeliveryInfo({
                        ...deliveryInfo,
                        note: e.target.value,
                      })
                    }
                    placeholder={tr("pos_note_ph")}
                  />
                </div>
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "4px 0 2px",
                borderTop: "1px solid var(--line)",
              }}
            >
              <span
                style={{
                  fontWeight: 700,
                  fontSize: "13px",
                  color: "var(--danger)",
                }}
              >
                {tr("pos_change_label")}
              </span>
              <span
                style={{
                  color: "var(--danger)",
                  fontSize: "16px",
                  fontWeight: 800,
                }}
              >
                ${paymentCalc.changeUsd.toFixed(2)}
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <input
                type="checkbox"
                id="debtCheck"
                checked={allowDebt}
                onChange={(e) => setAllowDebt(e.target.checked)}
                style={{ width: 15, height: 15, accentColor: "#1f8a7d" }}
              />
              <label
                htmlFor="debtCheck"
                style={{
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: "12.5px",
                  color: "var(--amber)",
                }}
              >
                {tr("pos_allow_debt_label")}
              </label>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "12.5px",
                fontWeight: 700,
                color: "var(--amber)",
              }}
            >
              <span>{tr("pos_debt_amount_label")}</span>
              <span>${paymentCalc.debtUsd.toFixed(2)}</span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: "12.5px",
              }}
            >
              <span style={{ fontWeight: 700 }}>{tr("pos_status_label")}</span>
              <span
                style={{
                  padding: "1px 8px",
                  borderRadius: "5px",
                  fontSize: "11px",
                  fontWeight: 700,
                  background: paymentCalc.debtUsd > 0 ? "#6b7280" : "#15803d",
                  color: "#fff",
                }}
              >
                {paymentCalc.debtUsd > 0
                  ? tr("pos_status_debt")
                  : tr("pos_status_paid")}
              </span>
            </div>
          </div>

          <div className="pay-col-right">
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "var(--muted)",
                textAlign: "center",
              }}
            >
              {tr("pos_quick_cash_title")}
            </div>
            <div className="pay-grid-quick">
              {[1, 5, 10, 20, 50, 100].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className="pay-q-btn"
                  onClick={() => onQuickCash(amt)}
                >
                  ${amt}
                </button>
              ))}
            </div>
            <div style={{ marginTop: 2 }}>
              <button
                type="button"
                className="pay-clear-btn"
                onClick={() => {
                  setReceivedUsd("0");
                  setReceivedRiel("0");
                }}
              >
                {tr("pos_clear_cash_btn")}
              </button>
            </div>
          </div>
        </div>

        <div className="pay-mfoot">
          <button
            type="button"
            className="pay-submit-btn"
            onClick={onCheckout}
            disabled={submitting}
          >
            {submitting ? (
              <Loader2 size={16} className="pos-spin" />
            ) : (
              <CheckCircle2 size={16} />
            )}{" "}
            {tr("pos_confirm_pay_btn")}
          </button>
        </div>
      </div>
    </div>
  );
}
