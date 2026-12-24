import React from "react";
import { Utensils, Lock, User, Phone, ArrowRight } from "lucide-react";

export default function TableSelectPage({
  selectableTables,
  tableName,
  lockingTable,
  customerName,
  customerPhone,
  onCustomerNameChange,
  onCustomerPhoneChange,
  onSelectTable,
  onEnterMenu,
}) {
  return (
    <div className="tgo-gate">
      <div className="tgo-gate-hero">
        <div className="tgo-gate-ico">
          <Utensils size={26} />
        </div>
        <div>
          <h1>សូមស្វាគមន៍!</h1>
          <p>សូមជ្រើសរើសតុរបស់អ្នកមុននឹងចូលមើលម៉ឺនុយ</p>
        </div>
      </div>

      <section className="tgo-card">
        <div className="tgo-ctitle">
          <span>ជ្រើសរើសតុ (Select Table)</span>
          <span className="tgo-badge">
            {selectableTables.filter((t) => !t.isBusy).length} ទំនេរ
          </span>
        </div>

        <div className="tgo-legend">
          <span>
            <i style={{ background: "#16a34a" }} /> ទំនេរ / បានរើស
          </span>
          <span>
            <i style={{ background: "#f59e0b" }} /> កំពុង Hold
          </span>
          <span>
            <i style={{ background: "#e11d48" }} /> ជាប់ភ្ញៀវ
          </span>
        </div>

        <div className="tgo-tables">
          {selectableTables.map((tb) => {
            const disabled = tb.isBusy && !tb.isOwnedPending;
            const on =
              !disabled &&
              String(tb.name).toLowerCase() === String(tableName).toLowerCase();
            return (
              <button
                key={tb.id ?? tb.name}
                type="button"
                disabled={disabled}
                className={`tgo-tbl${on ? " on" : ""}${
                  tb.isOwnedPending
                    ? " owned"
                    : disabled
                      ? ` busy ${tb.busyKind}`
                      : ""
                }`}
                onClick={() => !disabled && onSelectTable(tb, false)}
              >
                <span className="tgo-tbl-top">
                  <span className="tgo-tbl-ico">
                    {disabled ? <Lock size={13} /> : <Utensils size={13} />}
                  </span>
                  <small>{tb.busyLabel}</small>
                </span>
                <b>{tb.name}</b>
              </button>
            );
          })}
        </div>
      </section>

      <section className="tgo-card" style={{ display: "grid", gap: 10 }}>
        <div className="tgo-ctitle" style={{ marginBottom: 2 }}>
          <span>ព័ត៌មានអតិថិជន (Optional)</span>
        </div>
        <div className="tgo-field">
          <User size={15} />
          <input
            className="tgo-in"
            type="text"
            placeholder="ឈ្មោះអតិថិជន"
            value={customerName}
            onChange={(e) => onCustomerNameChange(e.target.value)}
          />
        </div>
        <div className="tgo-field">
          <Phone size={15} />
          <input
            className="tgo-in"
            type="tel"
            inputMode="tel"
            placeholder="លេខទូរសព្ទ"
            value={customerPhone}
            onChange={(e) => onCustomerPhoneChange(e.target.value)}
          />
        </div>
      </section>

      <button
        type="button"
        className="tgo-send"
        disabled={!tableName || lockingTable}
        onClick={onEnterMenu}
      >
        <span>ចូលទៅមើលម៉ឺនុយ {tableName ? `(${tableName})` : ""}</span>
        <ArrowRight size={18} />
      </button>
    </div>
  );
}