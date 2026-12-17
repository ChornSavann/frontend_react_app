export const POS_TRANSFER_KEY = "pos_web_transfer_order_v1";
export const POS_TABLE_HOLDS_KEY = "pos_web_table_holds_v1";
export const POS_SETTINGS_KEY = "pos_system_settings";
export const DEFAULT_EXCHANGE_RATE = 4100; // 1 USD = 4,100 ៛

export const DEFAULT_TABLES = [
    { id: 1, name: "តុលេខ១", status: "available" },
    { id: 2, name: "តុលេខ២", status: "available" },
    { id: 3, name: "តុលេខ៣", status: "available" },
    { id: 4, name: "តុលេខ៤", status: "available" },
    { id: 5, name: "តុលេខ៥", status: "available" },
    { id: 6, name: "តុលេខ៦", status: "available" },
    { id: 7, name: "តុលេខ៧", status: "available" },
    { id: 8, name: "តុលេខ៨", status: "available" },
    { id: 9, name: "តុលេខ៩", status: "available" },
    { id: 10, name: "តុលេខ១០", status: "available" },
    { id: 11, name: "តុលេខ១១", status: "available" },
    { id: 12, name: "តុលេខ១២", status: "available" },
];

export const SHOP = {
    name: "RESTAURANT SHOP",
    khName: "ហាងលក់ទំនិញ និងភោជនីយដ្ឋាន",
    tagline: "សូមស្វាគមន៍ · Welcome",
    address: "ហាងលក់ទំនិញរបស់អ្នក (Store Location)",
    phone: "012 345 678",
    lat: 11.5564,
    lng: 104.9282,
};

export const readPosSettings = () => {
    try {
        const raw =
            JSON.parse(localStorage.getItem(POS_SETTINGS_KEY) || "null") ||
            JSON.parse(localStorage.getItem("pos_settings") || "{}");
        return raw && typeof raw === "object" ? raw : {};
    } catch {
        return {};
    }
};

export const generateOrderNumber = () =>
    `ORD-${Date.now()}${Math.floor(10 + Math.random() * 90)}`;

export const getCurrentUserId = () => {
    try {
        const rawUser =
            localStorage.getItem("user") ||
            localStorage.getItem("auth_user") ||
            localStorage.getItem("userInfo");
        if (rawUser) {
            const parsed = JSON.parse(rawUser);
            if (parsed?.id) return Number(parsed.id);
            if (parsed?.user?.id) return Number(parsed.user.id);
        }
        const uid = localStorage.getItem("user_id");
        if (uid) return Number(uid);
    } catch (e) {
        console.warn("Could not parse user_id from storage:", e);
    }
    return 1;
};

export const resolvePosTranslate = (t, key, fallback = "") => {
    if (!t) return fallback || key;
    if (typeof t === "object" && t.pos_text && t.pos_text[key]) {
        return t.pos_text[key];
    }
    if (typeof t === "function") {
        const fromGroup = t("pos_text")?.[key];
        if (fromGroup) return fromGroup;
        const fromDot = t(`pos_text.${key}`);
        if (fromDot && fromDot !== `pos_text.${key}`) return fromDot;
        const direct = t(key);
        if (direct && direct !== key) return direct;
    }
    return fallback || key;
};

export const loadHeldTables = () => {
    try {
        const raw = JSON.parse(localStorage.getItem(POS_TABLE_HOLDS_KEY) || "{}");
        return raw && typeof raw === "object" ? raw : {};
    } catch {
        return {};
    }
};

export const findHeldEntryForTable = (heldMap, tb) => {
    if (!tb || !heldMap || typeof heldMap !== "object") return null;
    if (tb.id !== undefined && tb.id !== null && heldMap[String(tb.id)]) {
        const direct = heldMap[String(tb.id)];
        if (direct && Array.isArray(direct.items) && direct.items.length > 0) {
            return direct;
        }
    }
    return (
        Object.values(heldMap).find(
            (h) =>
                h &&
                Array.isArray(h.items) &&
                h.items.length > 0 &&
                ((tb.id !== undefined &&
                    h.table_id !== undefined &&
                    String(h.table_id) === String(tb.id)) ||
                    (tb.name &&
                        String(h.table_name || "").trim().toLowerCase() ===
                        String(tb.name || "").trim().toLowerCase())),
        ) || null
    );
};

export const isTableHeldEntry = (heldMap, tb) => {
    if (findHeldEntryForTable(heldMap, tb)) return true;
    const st = String(tb?.status || "").toLowerCase();
    return st === "occupied" || st === "hold" || st === "reserved";
};