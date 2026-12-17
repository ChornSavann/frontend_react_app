import React from "react";
import { UserPlus, Trash2, CheckCircle2, X } from "lucide-react";

export function CancelConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  currentTableIsHeld,
  selectedTableObj,
  isTableEnabled,
}) {
  if (!isOpen) return null;

  return (
    <div className="pos-ovl" style={{ zIndex: 2300 }} onClick={onClose}>
      <div
        className="pos-modal"
        style={{ maxWidth: 400 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="pos-mhead"
          style={{ background: "linear-gradient(135deg, #e11d48, #be123c)" }}
        >
          <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Trash2 size={17} />{" "}
            {currentTableIsHeld
              ? "បញ្ជាក់ការ Cancel Hold"
              : "បញ្ជាក់ការសម្អាត Order"}
          </h3>
          <button
            type="button"
            style={{ all: "unset", cursor: "pointer", color: "#fff" }}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="pos-mbody" style={{ padding: "18px" }}>
          <p
            style={{
              margin: 0,
              fontSize: 13.5,
              color: "var(--ink)",
              fontWeight: 600,
            }}
          >
            {currentTableIsHeld
              ? `តើអ្នកពិតជាចង់ Cancel Hold និងលុប Order របស់ "${
                  selectedTableObj?.name || "តុ"
                }" មែនទេ?`
              : selectedTableObj
                ? `តើអ្នកពិតជាចង់សម្អាតទំនិញក្នុង Order របស់ "${selectedTableObj.name}" មែនទេ?`
                : "តើអ្នកពិតជាចង់សម្អាតទំនិញទាំងអស់ក្នុងកន្ត្រកមែនទេ?"}
          </p>
          <p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>
            {isTableEnabled
              ? "ទិន្នន័យដែលបានបញ្ចូលនឹងត្រូវសម្អាត ហើយតុនឹងត្រឡប់ទៅជាស្ថានភាពទំនេរ។"
              : "ទំនិញទាំងអស់ក្នុងកន្ត្រកនឹងត្រូវសម្អាត។"}
          </p>
        </div>

        <div
          className="pos-mfoot"
          style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}
        >
          <button
            type="button"
            className="pos-act-btn hold"
            style={{ width: 95, height: 36, background: "#6b7280" }}
            onClick={onClose}
          >
            បោះបង់
          </button>
          <button
            type="button"
            className="pos-act-btn cancel"
            style={{ width: 115, height: 36 }}
            onClick={onConfirm}
          >
            <CheckCircle2 size={14} /> យល់ព្រម
          </button>
        </div>
      </div>
    </div>
  );
}

export function AddCustomerModal({
  isOpen,
  onClose,
  newCust,
  setNewCust,
  onSubmit,
  tr,
}) {
  if (!isOpen) return null;

  return (
    <div className="pos-ovl" onClick={onClose}>
      <div className="pos-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pos-mhead">
          <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <UserPlus size={18} /> {tr("pos_add_cust_title")}
          </h3>
          <button
            type="button"
            style={{ all: "unset", cursor: "pointer", color: "#fff" }}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={onSubmit}>
          <div className="pos-mbody">
            <div className="pos-fg">
              <label>{tr("pos_cust_name")}</label>
              <input
                type="text"
                className="pos-finput"
                required
                maxLength={255}
                value={newCust.name}
                onChange={(e) => setNewCust({ ...newCust, name: e.target.value })}
                placeholder={tr("pos_cust_name_ph")}
              />
            </div>

            <div className="pos-fg">
              <label>{tr("pos_cust_email")}</label>
              <input
                type="email"
                className="pos-finput"
                required
                value={newCust.email}
                onChange={(e) => setNewCust({ ...newCust, email: e.target.value })}
                placeholder="example@gmail.com"
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
              }}
            >
              <div className="pos-fg">
                <label>{tr("pos_cust_phone")}</label>
                <input
                  type="text"
                  className="pos-finput"
                  maxLength={20}
                  value={newCust.phone}
                  onChange={(e) =>
                    setNewCust({ ...newCust, phone: e.target.value })
                  }
                  placeholder="012 345 678"
                />
              </div>

              <div className="pos-fg">
                <label>{tr("pos_cust_points")}</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  className="pos-finput"
                  value={newCust.points}
                  onChange={(e) =>
                    setNewCust({ ...newCust, points: e.target.value })
                  }
                  placeholder="0"
                />
              </div>
            </div>

            <div className="pos-fg">
              <label>{tr("pos_cust_address")}</label>
              <input
                type="text"
                className="pos-finput"
                maxLength={500}
                value={newCust.address}
                onChange={(e) =>
                  setNewCust({ ...newCust, address: e.target.value })
                }
                placeholder={tr("pos_cust_address_ph")}
              />
            </div>
          </div>

          <div
            className="pos-mfoot"
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
            }}
          >
            <button
              type="button"
              className="pos-act-btn cancel"
              style={{ width: 95, height: 38 }}
              onClick={onClose}
            >
              {tr("pos_btn_cancel")}
            </button>
            <button
              type="submit"
              className="pos-act-btn pay"
              style={{ width: 135, height: 38, gridColumn: "auto" }}
            >
              {tr("pos_btn_save")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}