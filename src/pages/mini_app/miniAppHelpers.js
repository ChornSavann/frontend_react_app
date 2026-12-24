import api, { resolveProductImage } from "../../services/api";

export const CUSTOMER_HISTORY_KEY = "tg_customer_order_history_v1";
export const CLIENT_SESSION_KEY = "tg_client_session_id_v1";

export const SHOP_INFO = {
  name: "RESTAURANT SHOP",
  khName: "ហាងលក់ទំនិញ និងភោជនីយដ្ឋាន",
  tagline: "សូមស្វាគមន៍ · Welcome",
  address: "ហាងលក់ទំនិញរបស់អ្នក (Store Location)",
  phone: "012 345 678",
};

export const DEFAULT_TABLES = [
  { id: "t1", name: "Table 01", status: "available" },
  { id: "t2", name: "Table 02", status: "available" },
  { id: "t3", name: "Table 03", status: "available" },
  { id: "t4", name: "Table 04", status: "available" },
  { id: "t5", name: "Table 05", status: "available" },
  { id: "t6", name: "Table 06", status: "available" },
  { id: "t7", name: "Table 07", status: "available" },
  { id: "t8", name: "Table 08", status: "available" },
  { id: "v1", name: "VIP 01", status: "available" },
  { id: "v2", name: "VIP 02", status: "available" },
];

export const supportsTgFeature = (wa, minVersion, featureObj) => {
  if (!wa || !featureObj) return false;
  if (typeof wa.isVersionAtLeast === "function") {
    return Boolean(wa.isVersionAtLeast(minVersion));
  }
  const ver = parseFloat(String(wa.version || "0"));
  return ver >= parseFloat(minVersion);
};

export const getClientSessionId = () => {
  try {
    let id = sessionStorage.getItem(CLIENT_SESSION_KEY);
    if (!id) {
      id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      sessionStorage.setItem(CLIENT_SESSION_KEY, id);
    }
    return id;
  } catch {
    return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }
};

export const toMediaUrl = (val) => {
  if (!val) return "";
  if (typeof val === "object") {
    return toMediaUrl(
      val.image_url || val.logo_url || val.image || val.logo || val.url || "",
    );
  }
  const str = String(val).trim();
  if (!str) return "";
  if (/^(https?:\/\/|data:|blob:)/i.test(str)) return str;

  try {
    const resolved = resolveProductImage({ image: str });
    if (resolved && /^(https?:\/\/|data:|blob:|\/)/i.test(resolved)) {
      return resolved;
    }
  } catch {
    // ignore
  }

  const base = String(api?.defaults?.baseURL || "").replace(/\/+$/, "");
  const clean = str.replace(/^\/+/, "");
  if (!base) return `/${clean}`;
  const origin = base.replace(/\/api$/i, "");
  return clean.startsWith("storage/") || clean.startsWith("uploads/")
    ? `${origin}/${clean}`
    : `${base}/${clean}`;
};

export const categoryImageOf = (p) => {
  const c =
    typeof p?.category === "object" && p.category !== null ? p.category : null;
  const raw =
    (c && (c.image_url || c.image || c.logo_url || c.logo)) ||
    p?.category_image_url ||
    p?.category_image ||
    "";
  return toMediaUrl(raw);
};

export const brandImageOf = (p) => {
  const b = typeof p?.brand === "object" && p.brand !== null ? p.brand : null;
  const raw =
    (b && (b.logo_url || b.image_url || b.logo || b.image)) ||
    p?.brand_logo_url ||
    p?.brand_image_url ||
    p?.brand_image ||
    "";
  return toMediaUrl(raw);
};

export const extractList = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.products)) return res.products;
  return [];
};

export const priceOf = (p) =>
  Number(p?.price ?? p?.selling_price ?? p?.unit_price ?? 0) || 0;
export const stockOf = (p) => Number(p?.stock_quantity ?? p?.stock ?? 0) || 0;
export const qtyText = (q) => String(Number(Number(q || 0).toFixed(3)));

export const categoryOf = (p) => {
  if (!p) return "";
  if (typeof p.category === "object" && p.category !== null) {
    return String(p.category.name || p.category.title || "").trim();
  }
  return String(p.category_name || p.category || "").trim();
};

export const brandOf = (p) => {
  if (!p) return "";
  if (typeof p.brand === "object" && p.brand !== null) {
    return String(p.brand.name || p.brand.title || "").trim();
  }
  return String(p.brand_name || p.brand || "").trim();
};

export const makeOrderNo = () => {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `TG-${y}${m}${d}-${rnd}`;
};

export const isSameDay = (isoDate) => {
  if (!isoDate) return false;
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
};

export const loadCustomerHistory = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(CUSTOMER_HISTORY_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    const activeToday = raw.filter(
      (ord) =>
        isSameDay(ord?.created_at) &&
        ord?.status !== "completed" &&
        ord?.status !== "cancelled",
    );
    if (activeToday.length !== raw.length) {
      localStorage.setItem(CUSTOMER_HISTORY_KEY, JSON.stringify(activeToday));
    }
    return activeToday;
  } catch {
    return [];
  }
};

export const formatTime = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
};