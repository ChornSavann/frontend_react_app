// src/services/reportService.js
import api from './api';

export const getReportSummary = async (params = {}) => {
  const res = await api.get('/reportsfinance/summary', { params });
  return res.data;
};

export const getTotalSalesReports = async () => {
  const res = await api.get('/reportsfinance/total-sales');
  return res.data;
};


export const getDailyReport = async (params = {}) => {
  const res = await api.get('/reportsfinance/daily', { params });
  return res.data;
};

export const getWeeklyReport = async (params = {}) => {
  const res = await api.get('/reportsfinance/weekly', { params });
  return res.data;
};

export const getMonthlyReport = async (params = {}) => {
  const res = await api.get('/reportsfinance/monthly', { params });
  return res.data;
};

export const getYearlyReport = async (params = {}) => {
  const res = await api.get('/reportsfinance/yearly', { params });
  return res.data;
};

export const getSalesReports = async (params = {}) => {
  const res = await api.get('/reportsfinance/sales', { params });
  return res.data;
};

export const getHistoryReports = async (params = {}) => {
  const res = await api.get('/reportsfinance/history', { params });
  return res.data;
};

// export const getLowStockReports = async (params = {}) => {
//   const res = await api.get('/reportsfinance/low-stock', { params });
//   return res.data;
// };

export const getTopSellingReports = async (params = {}) => {
  const res = await api.get('/reportsfinance/top-selling', { params });
  return res.data;
};

export const getPurchaseReports = async (params = {}) => {
  const res = await api.get('/reportsfinance/purchases', { params });
  return res.data;
};

export const getCustomerReports = async () => {
  const res = await api.get('/reportsfinance/customers');
  return res.data;
};

export const CustomerReports = async (params = {}) => {
  const queryParams =
    typeof params === "object" && params !== null ? params : { year: params };

  const res = await api.get("/reportsfinance/customers-report", {
    params: queryParams,
  });
  return res.data;
};

export const getFinancialReports = async () => {
  const res = await api.get('/reportsfinance/profit-loss');
  return res.data;
};

export const getFinancialReport = async (params) => {
  const res = await api.get('/reportsfinance/profit-loss', { params });
  return res.data;
};

export const categorySpendingReport = async (params = {}) => {
  const queryParams =
    typeof params === 'string'
      ? { date: params }
      : params && typeof params === 'object'
        ? params
        : {};

  const res = await api.get('/category-spending', { params: queryParams });
  return res.data;
};

const toList = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  return [];
};

export const getLowStockReports = async () => {
  try {
    const res = await api.get('/reports/low-stock');
    return res?.data ?? res;
  } catch (err) {
    if (err?.response?.status === 500 || err?.status === 500) {
      const prodRes = await api.get('/products');
      const products = toList(prodRes?.data ?? prodRes);

      const lowItems = products
        .filter((p) => {
          const qty = Number(p?.stock_quantity ?? p?.stock ?? p?.qty ?? 0);
          const alertQty = Number(p?.alert_quantity ?? p?.min_stock ?? 0);
          const safeQty = Number.isNaN(qty) ? 0 : qty;
          const safeAlert = Number.isNaN(alertQty) ? 0 : alertQty;
          return safeQty <= 0 || (safeAlert > 0 && safeQty <= safeAlert);
        })
        .sort((a, b) => {
          const qa = Number(a?.stock_quantity ?? a?.stock ?? 0);
          const qb = Number(b?.stock_quantity ?? b?.stock ?? 0);
          return qa - qb;
        });

      return { data: lowItems };
    }
    throw err;
  }
};