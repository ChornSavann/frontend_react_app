// src/services/dashboardService.js
import api from "./api";
import { listproduct } from "./productService";

const getAuthHeaders = () => {
  const token =
    localStorage.getItem("token") || localStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getDashboardAnalytics = async (params = {}) => {
  try {
    const queryParams =
      typeof params === "object" && params !== null ? params : { year: params };

    const response = await api.get("/reportsfinance/dashboard", {
      params: queryParams,
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching dashboard analytics:", error);
    throw error;
  }
};

export const getTodayPaymentSummary = async (params = {}) => {
  try {
    const response = await api.get("/payments/summary-today", {
      params,
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    console.warn("Today payment summary endpoint fallback:", error?.message || error);
    return null;
  }
};

/**
 * គណនា Stock Summary (រួមទាំង out_of_stock_count) ពីបញ្ជីផលិតផល
 */

export const computeStockSummaryFromProducts = (products = []) => {
  const list = Array.isArray(products) ? products : [];
  const totalItems = list.length;
  let lowStockCount = 0;
  let outOfStockCount = 0;
  let totalValue = 0;

  for (const p of list) {
    const qty = Number(p?.stock_quantity ?? 0);
    const alertQty = Number(p?.alert_quantity ?? 0);
    const price = Number(p?.cost_price ?? p?.selling_price ?? p?.price ?? 0);

    totalValue += Math.max(0, qty) * Math.max(0, price);

    if (qty <= alertQty) {
      outOfStockCount += 1;
    } else if (alertQty > 0 && qty <= alertQty * 1.5) {
      lowStockCount += 1;
    }
  }

  return {
    total_items: totalItems,
    low_stock_count: lowStockCount,
    out_of_stock_count: outOfStockCount,
    total_value: Number(totalValue.toFixed(2)),
  };
};


export const getProductsSafe = async () => {
  try {
    const res = await listproduct();
    return Array.isArray(res)
      ? res
      : res?.data?.data || res?.data || res?.products || [];
  } catch (error) {
    console.warn("Error loading products for stock summary:", error?.message || error);
    return [];
  }
};