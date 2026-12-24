import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CreditCard,
  MapPin,
  CheckCircle2,
  Loader2,
  X,
  QrCode,
  Copy,
  Check,
  Banknote,
  Building2,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { getBankAccounts } from "../../services/bankService";
import { resolveProductImage } from "../../services/api";
import {
  generateBakongQr,
  generateAbaQr,
  generateWingQr,
  saveBakongMd5,
  pollBakongPayment,
} from "../../services/bakongService";

const payCss = `
.pm-ovl {
  position: fixed;
  inset: 0;
  z-index: 2100;
  background: rgba(9, 20, 19, 0.58);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  overflow-y: auto;
}

.pm-card {
  width: 100%;
  max-width: 530px;
  max-height: 92vh;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  color: #0f3733;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.6);
  box-shadow: 0 22px 50px -16px rgba(7, 30, 27, 0.42);
  font-family: 'Plus Jakarta Sans', 'Kantumruy Pro', 'Noto Sans Khmer', -apple-system, sans-serif;
  animation: pm-pop .2s cubic-bezier(.16, 1, .3, 1);
}

:is(.dark, [data-theme="dark"]) .pm-card {
  background: #10211f;
  color: #ecf5f3;
  border-color: #203d39;
}

@keyframes pm-pop {
  from { opacity: 0; transform: translateY(10px) scale(.97); }
  to { opacity: 1; transform: none; }
}

.pm-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 15px;
  background: linear-gradient(135deg, #1b8275 0%, #0f524a 100%);
  color: #fff;
}

.pm-head h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 7px;
}

.pm-close {
  all: unset;
  cursor: pointer;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  color: #fff;
  background: rgba(255, 255, 255, 0.16);
  transition: background .15s, transform .18s;
}
.pm-close:hover { background: rgba(255, 255, 255, 0.28); transform: rotate(90deg); }

.pm-body {
  padding: 11px 12px;
  overflow-y: auto;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(195px, 0.85fr);
  gap: 10px;
  align-items: start;
}

.pm-left {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.pm-total-box {
  padding: 9px 12px;
  border-radius: 11px;
  background: linear-gradient(135deg, #ebf8f5 0%, #f5fbf9 100%);
  border: 1px solid #cce6de;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
:is(.dark, [data-theme="dark"]) .pm-total-box {
  background: #16302d;
  border-color: #254a45;
}

.pm-total-left {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.pm-total-label {
  font-size: 10.5px;
  font-weight: 700;
  color: #466e68;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}
:is(.dark, [data-theme="dark"]) .pm-total-label { color: #9ec0ba; }

.pm-total-riel {
  font-size: 11px;
  font-weight: 700;
  color: #5b7f79;
  font-variant-numeric: tabular-nums;
}
:is(.dark, [data-theme="dark"]) .pm-total-riel { color: #9ab5af; }

.pm-total-usd strong {
  font-size: 21px;
  font-weight: 800;
  color: #11645a;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}
:is(.dark, [data-theme="dark"]) .pm-total-usd strong { color: #5ed0c0; }

.pm-fg { display: flex; flex-direction: column; gap: 3px; }
.pm-fg label {
  font-size: 10.5px;
  font-weight: 700;
  color: #365954;
  display: flex;
  align-items: center;
  gap: 4px;
}
:is(.dark, [data-theme="dark"]) .pm-fg label { color: #b5ccc7; }

.pm-input {
  width: 100%;
  height: 33px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1.5px solid #d4e4df;
  background: #f9fcfb;
  color: #0f3733;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  outline: none;
  transition: border-color .15s, box-shadow .15s, background .15s;
}
.pm-input:focus {
  background: #fff;
  border-color: #1f8a7d;
  box-shadow: 0 0 0 3px rgba(31, 138, 125, .14);
}
:is(.dark, [data-theme="dark"]) .pm-input {
  background: #16302d;
  border-color: #254a45;
  color: #ecf5f3;
}
:is(.dark, [data-theme="dark"]) .pm-input:focus {
  background: #132a27;
  border-color: #5ed0c0;
}

.pm-pfx-wrap { position: relative; display: flex; align-items: center; }
.pm-pfx {
  position: absolute;
  left: 9px;
  font-weight: 800;
  font-size: 11.5px;
  color: #1f8a7d;
  pointer-events: none;
}
.pm-pfx-wrap .pm-input { padding-left: 22px; text-align: right; font-variant-numeric: tabular-nums; }

.pm-row-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.pm-row-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }

.pm-del-box {
  padding: 9px;
  border-radius: 10px;
  background: #f4f9f7;
  border: 1px dashed #b4d2c9;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
:is(.dark, [data-theme="dark"]) .pm-del-box {
  background: #142a27;
  border-color: #2b544e;
}

.pm-map-btn {
  all: unset;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 3px 7px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 700;
  background: #daf0e8;
  color: #146359;
}
.pm-map-btn:hover { background: #c3e6da; }

.pm-summary {
  padding: 8px 11px;
  border-radius: 10px;
  background: #f8fbfa;
  border: 1px solid #e1ece8;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 11.5px;
}
:is(.dark, [data-theme="dark"]) .pm-summary {
  background: #142926;
  border-color: #22423d;
}

.pm-sum-row { display: flex; justify-content: space-between; align-items: center; }
.pm-badge {
  padding: 2px 8px;
  border-radius: 99px;
  font-size: 10px;
  font-weight: 800;
  color: #fff;
}

/* Right panel */
.pm-right {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 7px;
  border-radius: 12px;
  background: #f3f8f6;
  border: 1px solid #ddebe6;
}
:is(.dark, [data-theme="dark"]) .pm-right {
  background: #142926;
  border-color: #22423d;
}

/* KHQR Card */
.pm-qr-card {
  border-radius: 11px;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  box-shadow: 0 8px 20px -12px rgba(15, 23, 42, 0.2);
  color: #0f172a;
}

.pm-qr-banner {
  padding: 7px 10px;
  color: #fff;
  font-weight: 800;
  font-size: 11.5px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.pm-qr-inner {
  padding: 9px 10px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 5px;
}

/* Currency Toggle ($ / ៛) */
.pm-cur-toggle {
  display: inline-flex;
  padding: 2px;
  border-radius: 99px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  gap: 2px;
}

.pm-cur-btn {
  all: unset;
  cursor: pointer;
  padding: 2px 10px;
  border-radius: 99px;
  font-size: 10px;
  font-weight: 800;
  color: #64748b;
  transition: background .15s, color .15s, box-shadow .15s;
}

.pm-cur-btn.active {
  background: #ffffff;
  color: #0f3733;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12);
}

.pm-qr-frame {
  padding: 7px;
  border-radius: 11px;
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  display: grid;
  place-items: center;
  min-width: 150px;
  min-height: 150px;
}

/* Center badge ($) / (៛) inside QR */
.pm-qr-wrap {
  position: relative;
  display: grid;
  place-items: center;
}

.pm-qr-center-badge {
  position: absolute;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #ffffff;
  border: 2px solid #0f172a;
  display: grid;
  place-items: center;
  font-size: 13.5px;
  font-weight: 900;
  color: #0f172a;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.16);
  pointer-events: none;
}

.pm-qr-acc-name {
  font-size: 11px;
  font-weight: 800;
  color: #0f172a;
}

.pm-qr-acc-num {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 99px;
  background: #f1f5f9;
  color: #334155;
  font-size: 10.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  border: 1px solid #e2e8f0;
}
.pm-qr-acc-num:hover { background: #e2e8f0; }

.pm-qr-amt {
  font-size: 16.5px;
  font-weight: 800;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}
.pm-qr-riel { font-size: 10px; color: #64748b; font-weight: 600; font-variant-numeric: tabular-nums; }
.pm-qr-hint { font-size: 9.5px; color: #64748b; }

@keyframes pm-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.72; }
}

.pm-bakong-status {
  margin-top: 1px;
  padding: 3px 9px;
  border-radius: 99px;
  font-size: 10px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.pm-bakong-status.waiting {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #dbeafe;
  animation: pm-pulse 2s infinite;
}
.pm-bakong-status.paid {
  background: #dcfce7;
  color: #15803d;
  border: 1px solid #bbf7d0;
}
.pm-bakong-status.timeout {
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fde68a;
}

/* Quick Cash */
.pm-cash-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 800;
  color: #365954;
}
:is(.dark, [data-theme="dark"]) .pm-cash-title { color: #b5ccc7; }

.pm-qgrid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
.pm-qbtn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  height: 36px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 13px;
  color: #146359;
  background: #ffffff;
  border: 1.5px solid #cde2db;
  transition: transform .12s, background .15s, border-color .15s, color .15s;
}
.pm-qbtn:hover { background: #1f8a7d; border-color: #1f8a7d; color: #fff; transform: translateY(-1px); }
.pm-qbtn:active { transform: scale(.96); }
:is(.dark, [data-theme="dark"]) .pm-qbtn {
  background: #10211f;
  border-color: #254a45;
  color: #5ed0c0;
}
:is(.dark, [data-theme="dark"]) .pm-qbtn:hover { background: #1f8a7d; border-color: #1f8a7d; color: #fff; }

.pm-clear-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  width: 100%;
  height: 32px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 700;
  color: #b9382d;
  background: #fdeceb;
  border: 1px solid #fad2cf;
}
.pm-clear-btn:hover { background: #fad5d2; }

/* Warning */
.pm-warn {
  margin-bottom: 7px;
  padding: 5px 10px;
  border-radius: 8px;
  background: #fdeceb;
  border: 1px solid #f7c7c3;
  color: #b9382d;
  font-size: 11px;
  font-weight: 700;
  text-align: center;
}
:is(.dark, [data-theme="dark"]) .pm-warn {
  background: rgba(185, 56, 45, 0.16);
  border-color: rgba(247, 199, 195, 0.28);
  color: #f8a59e;
}

/* Footer */
.pm-foot {
  padding: 10px 15px 12px;
  border-top: 1px solid #e1ece8;
  background: #f9fcfb;
}
:is(.dark, [data-theme="dark"]) .pm-foot {
  background: #0d1c1a;
  border-color: #203d39;
}

.pm-submit {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  width: 100%;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(135deg, #229486 0%, #13635a 100%);
  box-shadow: 0 10px 18px -8px rgba(19, 99, 90, 0.6);
  transition: transform .15s, box-shadow .2s, opacity .15s;
}
.pm-submit:hover:not(:disabled) { transform: translateY(-1px); }
.pm-submit:disabled { opacity: .6; cursor: not-allowed; box-shadow: none; }

@media (max-width: 560px) {
  .pm-body { grid-template-columns: 1fr; }
  .pm-right { position: static; }
}
`;

// កំណត់ពណ៌តាមឈ្មោះធនាគារដោយស្វ័យប្រវត្តិ
const getBankColor = (name = "") => {
  const n = String(name).toLowerCase();
  if (n.includes("aba")) return "#005f73";
  if (n.includes("acleda")) return "#1d3557";
  if (n.includes("wing")) return "#65a30d";
  if (n.includes("bakong") || n.includes("khqr")) return "#e11d48";
  if (n.includes("canadia")) return "#b91c1c";
  if (n.includes("sathapana")) return "#0369a1";
  return "#0f766e";
};

const isValidKhqrString = (value = "") => {
  const v = String(value).trim();
  return /^000201.+6304[0-9A-Fa-f]{4}$/s.test(v);
};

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
  qrValue,
  orderId,
  qrMd5,
  onBakongPaid,
}) {
  const [bankAccounts, setBankAccounts] = useState([]);
  const [loadingBanks, setLoadingBanks] = useState(false);
  const [qrImgFailed, setQrImgFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrCurrency, setQrCurrency] = useState("USD"); // "USD" | "KHR"
  const [bakongStatus, setBakongStatus] = useState("idle"); // idle | waiting | paid | timeout
  const [internalQrValue, setInternalQrValue] = useState("");
  const [internalQrMd5, setInternalQrMd5] = useState("");
  const [generatingQr, setGeneratingQr] = useState(false);
  const [qrRetryTick, setQrRetryTick] = useState(0);

  const stopPollingRef = useRef(null);
  const savedMd5KeyRef = useRef("");
  const onBakongPaidRef = useRef(onBakongPaid);

  useEffect(() => {
    onBakongPaidRef.current = onBakongPaid;
  }, [onBakongPaid]);

  useEffect(() => {
    setQrImgFailed(false);
    setCopied(false);
    setInternalQrValue("");
    setInternalQrMd5("");
    savedMd5KeyRef.current = "";
  }, [paymentMethod, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      savedMd5KeyRef.current = "";
      setBakongStatus("idle");
      return undefined;
    }

    let active = true;

    const fetchBanks = async () => {
      try {
        setLoadingBanks(true);
        const res = await getBankAccounts();
        const list = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
            ? res
            : [];
        if (active) setBankAccounts(list);
      } catch (err) {
        console.error("Failed to fetch bank accounts:", err);
        if (active) setBankAccounts([]);
      } finally {
        if (active) setLoadingBanks(false);
      }
    };

    fetchBanks();
    return () => {
      active = false;
    };
  }, [isOpen]);

  const selectedBank = useMemo(() => {
    if (!paymentMethod || paymentMethod === "cash") return null;
    const key = String(paymentMethod).toLowerCase();
    return (
      bankAccounts.find((b) => {
        const bId = String(b.id ?? "").toLowerCase();
        const bName = String(b.bank_name || b.name || "").toLowerCase();
        const bCode = String(b.code || b.bank_code || "").toLowerCase();
        return (
          bId === key || bName === key || bCode === key || bName.includes(key)
        );
      }) || null
    );
  }, [bankAccounts, paymentMethod]);

  const isBankPayment = Boolean(selectedBank);

  const bankInfo = useMemo(() => {
    if (!selectedBank) return null;
    const name = selectedBank.bank_name || selectedBank.name || "Bank";
    return {
      name,
      color: selectedBank.color || getBankColor(name),
      account:
        selectedBank.account_number ||
        selectedBank.account_no ||
        selectedBank.account ||
        "-",
      accountName:
        selectedBank.account_name || selectedBank.accountName || "KHMER STORE",
      qrImage:
        resolveProductImage(selectedBank) ||
        selectedBank.qr_url ||
        selectedBank.qr_image ||
        "",
      qrString: selectedBank.khqr_string || selectedBank.qr_code || "",
    };
  }, [selectedBank]);

  useEffect(() => {
    if (!isOpen || !isBankPayment || !selectedBank || qrValue) {
      setGeneratingQr(false);
      return undefined;
    }

    const isKhr = qrCurrency === "KHR";
    const amount = isKhr
      ? Math.round(Number(totals?.totalRiel || 0))
      : Number(totals?.total || 0);

    if (amount <= 0) {
      setInternalQrValue("");
      setInternalQrMd5("");
      return undefined;
    }

    let cancelled = false;
    const createQrForSelectedBank = async () => {
      try {
        setGeneratingQr(true);
        const bankNameLower = String(bankInfo?.name || "").toLowerCase();
        const bankCodeLower = String(
          selectedBank.code || selectedBank.bank_code || "",
        ).toLowerCase();
        const isAba =
          bankNameLower.includes("aba") || bankCodeLower.includes("aba");
        const isWing =
          bankNameLower.includes("wing") || bankCodeLower.includes("wing");

        const payload = {
          amount,
          currency: qrCurrency,
          bill_no: orderId ? `POS-${orderId}` : undefined,
          bank_id: selectedBank.id ?? null,
          bank_code: selectedBank.code || selectedBank.bank_code || null,
          bank_name: bankInfo?.name || null,
          account_number: bankInfo?.account || null,
          account_name: bankInfo?.accountName || null,
        };

        const res = isAba
          ? await generateAbaQr(payload)
          : isWing
            ? await generateWingQr(payload)
            : await generateBakongQr(payload);

        if (cancelled) return;

        if (res?.success && isValidKhqrString(res.qr)) {
          setInternalQrValue(String(res.qr).trim());
          setInternalQrMd5(
            String(res.md5 || "")
              .trim()
              .toLowerCase(),
          );
        } else {
          setInternalQrValue("");
          setInternalQrMd5("");
        }
      } catch (err) {
        console.error("Failed to generate QR for bank:", err);
        if (!cancelled) {
          setInternalQrValue("");
          setInternalQrMd5("");
        }
      } finally {
        if (!cancelled) setGeneratingQr(false);
      }
    };

    createQrForSelectedBank();
    return () => {
      cancelled = true;
    };
  }, [
    isOpen,
    isBankPayment,
    selectedBank,
    bankInfo?.name,
    bankInfo?.account,
    bankInfo?.accountName,
    orderId,
    qrValue,
    qrCurrency,
    totals?.total,
    totals?.totalRiel,
    qrRetryTick,
  ]);

  const activeQrValue = useMemo(() => {
    if (!isBankPayment || !bankInfo) return "";
    const candidates = [qrValue, internalQrValue, bankInfo.qrString];
    const validKhqr = candidates.find((c) => isValidKhqrString(c));
    return validKhqr ? String(validKhqr).trim() : "";
  }, [isBankPayment, bankInfo, qrValue, internalQrValue]);

  const hasVerifiedQrImage = Boolean(bankInfo?.qrImage && !qrImgFailed);
  const activeQrMd5 = String(qrMd5 || internalQrMd5 || "")
    .trim()
    .toLowerCase();

  useEffect(() => {
    if (stopPollingRef.current) {
      stopPollingRef.current();
      stopPollingRef.current = null;
    }

    if (!isOpen || !isBankPayment || !activeQrMd5) {
      setBakongStatus("idle");
      return undefined;
    }

    let cancelled = false;
    setBakongStatus("waiting");

    const startBakongCheck = async () => {
      if (orderId) {
        const md5Key = `${orderId}:${activeQrMd5}`;
        if (savedMd5KeyRef.current !== md5Key) {
          savedMd5KeyRef.current = md5Key;
          try {
            const isKhr = qrCurrency === "KHR";
            await saveBakongMd5(orderId, {
              md5: activeQrMd5,
              amount: isKhr
                ? Math.round(Number(totals?.totalRiel || 0))
                : Number(totals?.total || 0),
              currency: qrCurrency,
              payment_method: bankInfo?.name || "Bakong KHQR",
            });
          } catch (err) {
            console.error("Failed to save Bakong MD5:", err);
          }
        }
      }

      if (cancelled) return;

      stopPollingRef.current = pollBakongPayment(activeQrMd5, {
        intervalMs: 10000,
        orderId,
        onPaid: (txData) => {
          if (cancelled) return;
          setBakongStatus("paid");
          if (onBakongPaidRef.current) {
            onBakongPaidRef.current({
              ...txData,
              md5: activeQrMd5,
              currency: qrCurrency,
              payment_method: bankInfo?.name || "Bakong KHQR",
            });
          }
        },
        onTimeout: () => {
          if (cancelled) return;
          setBakongStatus("timeout");
        },
        onError: (err) => {
          console.error("Bakong check error:", err);
        },
      });
    };

    startBakongCheck();

    return () => {
      cancelled = true;
      if (stopPollingRef.current) {
        stopPollingRef.current();
        stopPollingRef.current = null;
      }
    };
  }, [
    isOpen,
    isBankPayment,
    orderId,
    activeQrMd5,
    qrCurrency,
    totals?.total,
    totals?.totalRiel,
    bankInfo?.name,
  ]);

  const handleCopyAccount = async () => {
    if (!bankInfo?.account || bankInfo.account === "-") return;
    try {
      await navigator.clipboard.writeText(bankInfo.account);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const debtUsd = Number(paymentCalc?.debtUsd || 0);
  const isInsufficient = debtUsd > 0 && !allowDebt;
  const isWaitingQrPayment = isBankPayment && bakongStatus !== "paid";
  const canSubmit = !submitting && !isInsufficient && !isWaitingQrPayment;

  if (!isOpen) return null;

  return (
    <div className="pm-ovl" onClick={onClose}>
      <style>{payCss}</style>
      <div className="pm-card" onClick={(e) => e.stopPropagation()}>
        <div className="pm-head">
          <h3>
            <CreditCard size={15} /> {tr("pos_pay_modal_title")}
          </h3>
          <button
            type="button"
            className="pm-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>

        <div className="pm-body">
          {/* Left Column */}
          <div className="pm-left">
            <div className="pm-total-box">
              <div className="pm-total-left">
                <span className="pm-total-label">
                  {tr("pos_total_usd_label")}
                </span>
                <span className="pm-total-riel">
                  {totals.totalRiel.toLocaleString("en-US")} ៛
                </span>
              </div>
              <div className="pm-total-usd">
                <strong>${totals.total.toFixed(2)}</strong>
              </div>
            </div>

            <div className="pm-fg">
              <label>
                <Building2 size={11} /> {tr("pos_pay_method_label")}
              </label>
              <select
                className="pm-input"
                value={paymentMethod}
                onChange={(e) => {
                  const method = e.target.value;
                  setPaymentMethod(method);
                  if (method && method !== "cash") {
                    setReceivedUsd(totals.total.toFixed(2));
                    setReceivedRiel("0");
                  }
                }}
              >
                <option value="cash">{tr("pos_cash_opt")}</option>
                {loadingBanks && <option disabled>Loading banks...</option>}
                {bankAccounts.map((b, idx) => {
                  const val = String(
                    b.bank_name || b.name || b.id,
                  ).toLowerCase();
                  const label = b.bank_name || b.name || `Bank ${idx + 1}`;
                  return (
                    <option key={b.id ?? idx} value={val}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="pm-row-2">
              <div className="pm-fg">
                <label>{tr("pos_rec_usd_label")}</label>
                <div className="pm-pfx-wrap">
                  <span className="pm-pfx">$</span>
                  <input
                    type="number"
                    step="0.01"
                    className="pm-input"
                    value={receivedUsd}
                    onChange={(e) => setReceivedUsd(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="pm-fg">
                <label>{tr("pos_rec_riel_label")}</label>
                <div className="pm-pfx-wrap">
                  <span className="pm-pfx">៛</span>
                  <input
                    type="number"
                    step="100"
                    className="pm-input"
                    value={receivedRiel}
                    onChange={(e) => setReceivedRiel(e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            <div className="pm-row-3">
              <div className="pm-fg">
                <label>{tr("pos_disc_pct_short")}</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="pm-input"
                  value={discountPct}
                  onChange={(e) => setDiscountPct(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="pm-fg">
                <label style={{ color: "#d9534f" }}>
                  {tr("pos_disc_usd_short")}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="pm-input"
                  value={discountAmt}
                  onChange={(e) => setDiscountAmt(e.target.value)}
                  placeholder="$0.00"
                />
              </div>
              <div className="pm-fg">
                <label style={{ color: "#2563eb" }}>
                  {tr("pos_tax_short")}
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className="pm-input"
                  value={taxPct}
                  onChange={(e) => setTaxPct(e.target.value)}
                  placeholder="0%"
                />
              </div>
            </div>

            {orderType === "delivery" && (
              <div className="pm-del-box">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <strong style={{ fontSize: 11, color: "#146359" }}>
                    {tr("pos_del_section_title")}
                  </strong>
                  <button
                    type="button"
                    className="pm-map-btn"
                    onClick={onOpenMap}
                  >
                    <MapPin size={11} /> {tr("pos_pick_on_map")}
                  </button>
                </div>

                <div className="pm-row-2">
                  <div className="pm-fg">
                    <label>{tr("pos_del_partner")}</label>
                    <select
                      className="pm-input"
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

                  <div className="pm-fg">
                    <label>{tr("pos_del_fee")}</label>
                    <input
                      type="number"
                      step="0.1"
                      className="pm-input"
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

                <div className="pm-row-2">
                  <div className="pm-fg">
                    <label>{tr("pos_rec_name")}</label>
                    <input
                      type="text"
                      className="pm-input"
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
                  <div className="pm-fg">
                    <label>{tr("pos_rec_phone")}</label>
                    <input
                      type="text"
                      className="pm-input"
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

                <div className="pm-fg">
                  <label>{tr("pos_pickup_addr")}</label>
                  <input
                    type="text"
                    className="pm-input"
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

                <div className="pm-fg">
                  <label>{tr("pos_del_addr")}</label>
                  <input
                    type="text"
                    className="pm-input"
                    value={deliveryInfo.delivery_address}
                    onChange={(e) =>
                      setDeliveryInfo({
                        ...deliveryInfo,
                        delivery_address: e.target.value,
                      })
                    }
                    placeholder={tr("pos_del_addr_ph")}
                  />
                  <span style={{ fontSize: 9.5, color: "#6c8a85" }}>
                    {tr("pos_coords_label")} {deliveryInfo.customer_lat},{" "}
                    {deliveryInfo.customer_lng}
                  </span>
                </div>

                <div className="pm-fg">
                  <label>{tr("pos_note_label")}</label>
                  <input
                    type="text"
                    className="pm-input"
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

            <div className="pm-summary">
              <div className="pm-sum-row">
                <span style={{ fontWeight: 700, color: "#dc2626" }}>
                  {tr("pos_change_label")}
                </span>
                <strong style={{ color: "#dc2626", fontSize: 14 }}>
                  ${paymentCalc.changeUsd.toFixed(2)}
                </strong>
              </div>

              <div className="pm-sum-row">
                <label
                  htmlFor="debtCheck"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    cursor: "pointer",
                    fontWeight: 700,
                    fontSize: 11,
                    color: "#d97706",
                  }}
                >
                  <input
                    type="checkbox"
                    id="debtCheck"
                    checked={allowDebt}
                    onChange={(e) => setAllowDebt(e.target.checked)}
                    style={{ width: 13, height: 13, accentColor: "#1f8a7d" }}
                  />
                  {tr("pos_allow_debt_label")}
                </label>
                <span style={{ fontWeight: 800, color: "#d97706" }}>
                  ${debtUsd.toFixed(2)}
                </span>
              </div>

              <div className="pm-sum-row">
                <span style={{ fontWeight: 700 }}>
                  {tr("pos_status_label")}
                </span>
                <span
                  className="pm-badge"
                  style={{
                    background: debtUsd > 0 ? "#64748b" : "#15803d",
                  }}
                >
                  {debtUsd > 0 ? tr("pos_status_debt") : tr("pos_status_paid")}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: QR Card or Quick Cash */}
          <div className="pm-right">
            {isBankPayment && bankInfo ? (
              <div className="pm-qr-card">
                <div
                  className="pm-qr-banner"
                  style={{ background: bankInfo.color }}
                >
                  <QrCode size={13} />
                  <span>{bankInfo.name}</span>
                </div>

                <div className="pm-qr-inner">
                  {/* ប៊ូតុងប្តូរ $ USD / ៛ KHR */}
                  <div className="pm-cur-toggle">
                    <button
                      type="button"
                      className={`pm-cur-btn ${qrCurrency === "USD" ? "active" : ""}`}
                      onClick={() => {
                        setQrCurrency("USD");
                        setInternalQrValue("");
                        setInternalQrMd5("");
                        savedMd5KeyRef.current = "";
                      }}
                    >
                      $ USD
                    </button>
                    <button
                      type="button"
                      className={`pm-cur-btn ${qrCurrency === "KHR" ? "active" : ""}`}
                      onClick={() => {
                        setQrCurrency("KHR");
                        setInternalQrValue("");
                        setInternalQrMd5("");
                        savedMd5KeyRef.current = "";
                      }}
                    >
                      ៛ KHR
                    </button>
                  </div>

                  <div className="pm-qr-frame">
                    {generatingQr ? (
                      <Loader2
                        size={22}
                        className="pos-spin"
                        color={bankInfo.color}
                      />
                    ) : activeQrValue ? (
                      <div className="pm-qr-wrap">
                        <QRCodeSVG
                          value={activeQrValue}
                          size={136}
                          level="H"
                          includeMargin={true}
                        />
                        <div
                          className="pm-qr-center-badge"
                          style={{
                            borderColor: bankInfo.color,
                            color: bankInfo.color,
                          }}
                        >
                          {qrCurrency === "KHR" ? "៛" : "$"}
                        </div>
                      </div>
                    ) : hasVerifiedQrImage ? (
                      <img
                        src={bankInfo.qrImage}
                        alt={bankInfo.name}
                        onError={() => setQrImgFailed(true)}
                        style={{
                          width: 136,
                          height: 136,
                          objectFit: "contain",
                          display: "block",
                        }}
                      />
                    ) : (
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          color: "#b9382d",
                          maxWidth: 136,
                        }}
                      >
                        គ្មាន KHQR ឬរូបភាព QR ដែល verified
                      </span>
                    )}
                  </div>

                  <div className="pm-qr-acc-name">{bankInfo.accountName}</div>
                  <button
                    type="button"
                    className="pm-qr-acc-num"
                    onClick={handleCopyAccount}
                    title="Copy account number"
                  >
                    <span>{bankInfo.account}</span>
                    {copied ? (
                      <Check size={10} color="#15803d" />
                    ) : (
                      <Copy size={10} />
                    )}
                  </button>

                  <div>
                    <div
                      className="pm-qr-amt"
                      style={{ color: bankInfo.color }}
                    >
                      {qrCurrency === "KHR"
                        ? `${totals.totalRiel.toLocaleString("en-US")} ៛`
                        : `$${totals.total.toFixed(2)}`}
                    </div>
                    <div className="pm-qr-riel">
                      {qrCurrency === "KHR"
                        ? `$${totals.total.toFixed(2)}`
                        : `${totals.totalRiel.toLocaleString("en-US")} ៛`}
                    </div>
                  </div>

                  <div className="pm-qr-hint">
                    Scan to pay with mobile banking
                  </div>

                  {bakongStatus === "waiting" && (
                    <div className="pm-bakong-status waiting">
                      <Loader2 size={10} className="pos-spin" />
                      <span>កំពុងរង់ចាំការស្កេន...</span>
                    </div>
                  )}
                  {bakongStatus === "paid" && (
                    <div className="pm-bakong-status paid">
                      <CheckCircle2 size={10} />
                      <span>ទូទាត់ជោគជ័យ!</span>
                    </div>
                  )}
                  {bakongStatus === "timeout" && (
                    <div
                      className="pm-bakong-status timeout"
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setInternalQrValue("");
                        setInternalQrMd5("");
                        savedMd5KeyRef.current = "";
                        setQrRetryTick((t) => t + 1);
                      }}
                      title="Click to regenerate QR"
                    >
                      <span>ផុតកំណត់ពេល — ចុចបង្កើត QR ថ្មី</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="pm-cash-title">
                  <Banknote size={13} /> {tr("pos_quick_cash_title")}
                </div>
                <div className="pm-qgrid">
                  {[1, 5, 10, 20, 50, 100].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      className="pm-qbtn"
                      onClick={() => onQuickCash(amt)}
                    >
                      ${amt}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="pm-clear-btn"
                  onClick={() => {
                    setReceivedUsd("0");
                    setReceivedRiel("0");
                  }}
                >
                  {tr("pos_clear_cash_btn")}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="pm-foot">
          {isInsufficient && !isBankPayment && (
            <div className="pm-warn">
              ប្រាក់ទទួលមិនគ្រប់ទេ! ខ្វះ ${debtUsd.toFixed(2)} — សូមបន្ថែមប្រាក់
              ឬធីក "{tr("pos_allow_debt_label")}"
            </div>
          )}
          <button
            type="button"
            className="pm-submit"
            onClick={() => {
              if (!canSubmit) return;
              onCheckout();
            }}
            disabled={!canSubmit}
          >
            {submitting || (isWaitingQrPayment && bakongStatus === "waiting") ? (
              <Loader2 size={15} className="pos-spin" />
            ) : (
              <CheckCircle2 size={15} />
            )}
            <span>
              {isWaitingQrPayment
                ? bakongStatus === "timeout"
                  ? "QR ផុតកំណត់ពេល — សូមបង្កើតថ្មី"
                  : "កំពុងរង់ចាំការទូទាត់តាម QR..."
                : isInsufficient
                  ? `ប្រាក់មិនគ្រប់ (-$${debtUsd.toFixed(2)})`
                  : tr("pos_confirm_pay_btn")}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}