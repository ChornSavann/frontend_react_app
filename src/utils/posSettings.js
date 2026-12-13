// src/utils/posSettings.js
export const STORAGE_KEY = "pos_system_settings";
export const THEME_STORAGE_KEY = "pos_theme_mode";

export const DEFAULT_POS_SETTINGS = {
    // 1. Currency & Tax
    exchange_rate: 4100,
    primary_currency: "USD", // USD | KHR
    show_dual_currency: true,
    tax_percent: 0,
    service_charge_percent: 0,

    // 2. Receipt & Printer
    paper_size: "80mm", // 80mm | 58mm
    receipt_header_note: "សូមស្វាគមន៍មកកាន់ហាងយើងខ្ញុំ!",
    receipt_footer_note:
        "សូមអរគុណ! សូមអញ្ជើញមកម្តងទៀត 🙏\nទំនិញទិញរួចមិនអាចដូរវិញបានទេ។",
    show_logo_on_receipt: true,
    show_khqr_on_receipt: true,
    bakong_account_id: "",
    auto_print_receipt: false,

    // 3. Inventory & Telegram Alerts
    low_stock_threshold: 10,
    enable_telegram_alert: true,
};

export function normalizePosSettings(raw = {}) {
    const rate = Number(raw.exchange_rate);
    const tax = Number(raw.tax_percent);
    const svc = Number(raw.service_charge_percent);
    const threshold = Number(raw.low_stock_threshold);

    return {
        ...DEFAULT_POS_SETTINGS,
        ...raw,
        exchange_rate: Number.isFinite(rate) && rate >= 100 ? rate : DEFAULT_POS_SETTINGS.exchange_rate,
        primary_currency: raw.primary_currency === "KHR" ? "KHR" : "USD",
        show_dual_currency: Boolean(raw.show_dual_currency ?? DEFAULT_POS_SETTINGS.show_dual_currency),
        tax_percent: Number.isFinite(tax) ? Math.min(100, Math.max(0, tax)) : 0,
        service_charge_percent: Number.isFinite(svc) ? Math.min(100, Math.max(0, svc)) : 0,
        paper_size: raw.paper_size === "58mm" ? "58mm" : "80mm",
        show_logo_on_receipt: Boolean(raw.show_logo_on_receipt ?? DEFAULT_POS_SETTINGS.show_logo_on_receipt),
        show_khqr_on_receipt: Boolean(raw.show_khqr_on_receipt ?? DEFAULT_POS_SETTINGS.show_khqr_on_receipt),
        bakong_account_id: String(raw.bakong_account_id ?? "").trim(),
        auto_print_receipt: Boolean(raw.auto_print_receipt ?? false),
        low_stock_threshold: Number.isFinite(threshold) && threshold >= 1 ? Math.round(threshold) : 10,
        enable_telegram_alert: Boolean(raw.enable_telegram_alert ?? true),
    };
}

export function getPosSettings() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return { ...DEFAULT_POS_SETTINGS };
        return normalizePosSettings(JSON.parse(saved));
    } catch {
        return { ...DEFAULT_POS_SETTINGS };
    }
}

export function savePosSettingsLocal(nextSettings) {
    const normalized = normalizePosSettings(nextSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    window.dispatchEvent(new Event("pos-settings-updated"));
    return normalized;
}

export function calculateCheckoutTotals(subtotal, settings = DEFAULT_POS_SETTINGS) {
    const sub = Math.max(0, Number(subtotal) || 0);
    const rate = Number(settings.exchange_rate) || 4100;
    const taxPct = Math.max(0, Number(settings.tax_percent) || 0);
    const svcPct = Math.max(0, Number(settings.service_charge_percent) || 0);

    const taxAmount = (sub * taxPct) / 100;
    const serviceAmount = (sub * svcPct) / 100;
    const totalUsd = sub + taxAmount + serviceAmount;
    const totalKhr = Math.round((totalUsd * rate) / 100) * 100;

    return {
        subtotal: sub,
        taxAmount,
        serviceAmount,
        totalUsd,
        totalKhr,
        rate,
    };
}

export function formatUsd(amount) {
    return `$${(Number(amount) || 0).toFixed(2)}`;
}

export function formatKhr(amount) {
    return `${Math.round(Number(amount) || 0).toLocaleString()} ៛`;
}

export function isDarkThemeActive() {
    if (typeof document !== "undefined") {
        if (
            document.documentElement.classList.contains("dark") ||
            document.body.classList.contains("dark") ||
            document.documentElement.getAttribute("data-theme") === "dark"
        ) {
            return true;
        }
    }
    try {
        return localStorage.getItem(THEME_STORAGE_KEY) === "dark";
    } catch {
        return false;
    }
}