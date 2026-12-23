import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import SalesHistoryPage from "./pages/SalesHistoryPage";
import InventoryPage from "./pages/InventoryPage";
import PurchasePage from "./pages/PurchasePage";
import CustomerPage from "./pages/CustomerPage";
import BrandPage from "./pages/BrandPage";
import CategoryPage from "./pages/CategoryPage";
import ExpensePage from "./pages/ExpensePage";
import ExpenseTypePage from "./pages/ExpenseTypePage";
import SupplierPage from "./pages/SupplierPage";
import UserPage from "./pages/UserPage";
import UnitPage from "./pages/UnitPage";
import StorePage from "./pages/StorePage";
import RolePermissionPage from "./pages/RolePermissionPage";
import DailyMonthlyReportPage from "./pages/reports/DailyMonthlyReportPage";
import SaleReportPage from "./pages/reports/SaleReportPage";
import PurchaseReportPage from "./pages/reports/PurchaseReportPage";
import ProductStockReportPage from "./pages/reports/ProductStockReportPage";
import FinancialReportPage from "./pages/reports/FinancialReportPage";
import ReportsPage from "./pages/reports/ReportsPage";
import CustomerReportPage from "./pages/reports/CustomerReportPage";
import ProfitLossReportPage from "./pages/reports/ProfitLossReportPage";
import VendorInvoicePage from "./pages/VendorInvoicePage";
import StockAdjustmentPage from "./pages/StockAdjustmentPage";
import CatalogPage from "./pages/CatalogPage";
import { applyTheme } from "./utils/darkMode";
import ToastrContainer from "./components/Toastr";
import ManageDeliveryPage from "./pages/ManageDeliveryPage";
import POSPage from "./pages/POSPage";
import AuthLogsPage from "./pages/AuthLogsPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import PrintbarcodePage from "./pages/PrintbarcodePage";
import OrderFormPage from "./pages/OrderFormPage";
import TablesPage from "./pages/TablesPage";
import CashShiftPage from "./pages/CashShiftPage";
import LoginAlertsPage from "./pages/LoginAlertsPage";
import ProfilePage from "./pages/profile/ProfilePage";
import CategorySpendingPage from "./pages/reports/CategorySpendingPage";
import GoogleCallbackPage from "./pages/GoogleCallbackPage";
import SettingsPage from "./pages/SettingsPage";
import BankPage from "./pages/BankPage";
import TelegramOrderPage from "./pages/TelegramOrderPage";
import AssignPage from "./pages/AssignPage";
import DepartmentPage from "./pages/hr/DepartmentPage";
import EmployeePage from "./pages/hr/EmployeePage";
import PositionPage from "./pages/hr/PositionPage";
import ShiftPage from "./pages/hr/ShiftPage";
import AttendancePage from "./pages/hr/AttendancePage";
import LeavePage from "./pages/hr/LeavePage";
import TelegramEmployeeApp from "./pages/hr/TelagramApp";
import HrDashboardPage from "./pages/hr/HrDashboardPage";
import BackupPage from "./pages/backup/BackupPage";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("auth_token");
  return token ? children : <Navigate to="/login" />;
};

export default function App() {
  useEffect(() => {
    const isDark = localStorage.getItem("theme") === "dark";
    applyTheme(isDark);

    const savedLang = localStorage.getItem("app_lang") || "en";
    document.documentElement.lang = savedLang;
  }, []);

  return (
    <BrowserRouter>
      <ToastrContainer />

      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sales-history"
          element={
            <ProtectedRoute>
              <SalesHistoryPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/inventory"
          element={
            <ProtectedRoute>
              <InventoryPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/purchase"
          element={
            <ProtectedRoute>
              <PurchasePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/purchases"
          element={
            <ProtectedRoute>
              <PurchasePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customers"
          element={
            <ProtectedRoute>
              <CustomerPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/brands"
          element={
            <ProtectedRoute>
              <BrandPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/categories"
          element={
            <ProtectedRoute>
              <CategoryPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/expenses"
          element={
            <ProtectedRoute>
              <ExpensePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/expense-types"
          element={
            <ProtectedRoute>
              <ExpenseTypePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/suppliers"
          element={
            <ProtectedRoute>
              <SupplierPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/users"
          element={
            <ProtectedRoute>
              <UserPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/units"
          element={
            <ProtectedRoute>
              <UnitPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/stores"
          element={
            <ProtectedRoute>
              <StorePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/roles"
          element={
            <ProtectedRoute>
              <RolePermissionPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <DailyMonthlyReportPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports/sales"
          element={
            <ProtectedRoute>
              <SaleReportPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports/purchases"
          element={
            <ProtectedRoute>
              <PurchaseReportPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports/products"
          element={
            <ProtectedRoute>
              <ProductStockReportPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports/financial"
          element={
            <ProtectedRoute>
              <FinancialReportPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports-overview"
          element={
            <ProtectedRoute>
              <ReportsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports/customers"
          element={
            <ProtectedRoute>
              <CustomerReportPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports/profit-loss"
          element={
            <ProtectedRoute>
              <ProfitLossReportPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/vendor-invoices"
          element={
            <ProtectedRoute>
              <VendorInvoicePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/stock-adjustment"
          element={
            <ProtectedRoute>
              <StockAdjustmentPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/catalog"
          element={
            <ProtectedRoute>
              <CatalogPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders/delivery-orders"
          element={
            <ProtectedRoute>
              <ManageDeliveryPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <POSPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/auth-logs"
          element={
            <ProtectedRoute>
              <AuthLogsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/alert-logs"
          element={
            <ProtectedRoute>
              <LoginAlertsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/barcode"
          element={
            <ProtectedRoute>
              <PrintbarcodePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/order-form"
          element={
            <ProtectedRoute>
              <OrderFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tables"
          element={
            <ProtectedRoute>
              <TablesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/cashshift"
          element={
            <ProtectedRoute>
              <CashShiftPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/category-spending"
          element={
            <ProtectedRoute>
              <CategorySpendingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bank-accounts"
          element={
            <ProtectedRoute>
              <BankPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/assign"
          element={
            <ProtectedRoute>
              <AssignPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/departments"
          element={
            <ProtectedRoute>
              <DepartmentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee"
          element={
            <ProtectedRoute>
              <EmployeePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/positions"
          element={
            <ProtectedRoute>
              <PositionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shifts"
          element={
            <ProtectedRoute>
              <ShiftPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/attendance-logs"
          element={
            <ProtectedRoute>
              <AttendancePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/leave"
          element={
            <ProtectedRoute>
              <LeavePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hrdashboard"
          element={
            <ProtectedRoute>
              <HrDashboardPage />
            </ProtectedRoute>
          }
        />
         <Route
          path="/backup"
          element={
            <ProtectedRoute>
              <BackupPage />
            </ProtectedRoute>
          }
        />

         <Route path="/app-emp" element={<TelegramEmployeeApp />} />

        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />
        <Route path="/profile/profilepage" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/mini-app" element={<TelegramOrderPage />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}
