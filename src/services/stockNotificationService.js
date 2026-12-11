// src/services/stockNotificationService.js
import api from "./api";

const extractList = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  return [];
};

const getStockQty = (p) => {
  const raw = p?.stock_quantity ?? p?.stock ?? p?.qty ?? p?.quantity ?? 0;
  const num = Number(raw);
  return Number.isNaN(num) ? 0 : num;
};

const getAlertThreshold = (p) => {
  const raw = p?.alert_quantity ?? p?.min_stock ?? p?.reorder_level ?? 0;
  const num = Number(raw);
  return Number.isNaN(num) ? 0 : num;
};

export const fetchOutOfStockProducts = async () => {
  // ប្រសិនបើអ្នកមាន endpoint ពិសេស ដូចជា /products/low-stock អាចកែ URL នេះបាន
  const res = await api.get("/products");
  const products = extractList(res);

  return products
    .map((p) => {
      const qty = getStockQty(p);
      const threshold = getAlertThreshold(p);
      return {
        ...p,
        _qty: qty,
        _isOut: qty <= 0,
        _isLow: qty > 0 && threshold > 0 && qty <= threshold,
      };
    })
    .filter((p) => p._isOut || p._isLow)
    .sort((a, b) => a._qty - b._qty);
};