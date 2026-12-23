import {
    Home,
    Banknote,
    Receipt,
    ShoppingCart,
    Package,
    Landmark,
    Truck,
    Wallet,
    Utensils,
    ShoppingBag,
    Users,
    ShieldCheck,
    Briefcase,
    Store,
    BarChart3,
    Settings,
} from "lucide-react";

export const MENUS = [
    { key: "dashboard", group: 0, name: "Home", path: "/dashboard", icon: Home },
    {
        key: "cashshift",
        group: 1,
        name: "Cash Shift",
        icon: Banknote,
        subItems: [{ name: "Cashshift", path: "/cashshift" }],
    },
    {
        key: "sales",
        group: 1,
        name: "Order & Invoice",
        icon: Receipt,
        subItems: [
            { name: "Catalog", path: "/catalog" },
            { name: "Order Form", path: "/order-form" },
            { name: "Telegram App", path: "/mini-app" },
            { name: "Sales History (Orders)", path: "/sales-history" },
            { name: "Vendor Invoice", path: "/vendor-invoices" },
        ],
    },
    {
        key: "pos",
        group: 1,
        name: "Point of Sale",
        path: "/orders",
        icon: ShoppingCart,
    },
    {
        key: "inventory",
        group: 1,
        name: "Inventory",
        icon: Package,
        subItems: [
            { name: "All Products", path: "/inventory" },
            { name: "Barcode", path: "/barcode" },
            { name: "Brands", path: "/brands" },
            { name: "Categories", path: "/categories" },
            { name: "Units", path: "/units" },
            { name: "Stock Adjustment", path: "/stock-adjustment" },
        ],
    },
    {
        key: "bank",
        group: 1,
        name: "Bank",
        icon: Landmark,
        subItems: [{ name: "Bank Accounts", path: "/bank-accounts" }],
    },
    {
        key: "delivery",
        group: 1,
        name: "Delivery",
        icon: Truck,
        subItems: [{ name: "Delivery", path: "/orders/delivery-orders" }],
    },
    {
        key: "expenses",
        group: 1,
        name: "Expenses",
        icon: Wallet,
        subItems: [
            { name: "All Expenses", path: "/expenses" },
            { name: "Expense Types", path: "/expense-types" },
        ],
    },
    {
        key: "tables",
        group: 1,
        name: "Tables",
        icon: Utensils,
        subItems: [{ name: "Tables", path: "/tables" }],
    },
    {
        key: "purchase",
        group: 1,
        name: "Purchase",
        path: "/purchase",
        icon: ShoppingBag,
    },
    {
        key: "suppliers",
        group: 1,
        name: "Manage People",
        icon: Users,
        subItems: [
            { name: "Supplier", path: "/suppliers" },
            { name: "Customers", path: "/customers" },
        ],
    },
    {
        key: "users",
        group: 1,
        name: "Users & Roles",
        icon: ShieldCheck,
        subItems: [
            { name: "Users List", path: "/users" },
            { name: "Roles & Permissions", path: "/roles" },
        ],
    },
    {
        key: "hr",
        group: 1,
        name: "HR Management",
        icon: Briefcase,
        subItems: [
            { name: "Dashboard", path: "/hrdashboard" },
            { name: "Department", path: "/departments" },
            { name: "Employee", path: "/employee" },
            { name: "Positions", path: "/positions" },
            { name: "Shift", path: "/shifts" },
            { name: "Attendance", path: "/attendance-logs" },
            { name: "Leave", path: "/leave" },
            { name: "App Leave", path: "/app-emp" },
        ],
    },
    {
        key: "stores",
        group: 1,
        name: "Stores",
        icon: Store,
        path: "/stores",
    },
    {
        key: "reports",
        group: 1,
        name: "Reports",
        icon: BarChart3,
        subItems: [
            { name: "Daily Report", path: "/reports" },
            { name: "Daily Spending", path: "/category-spending" },
            { name: "Sale Report", path: "/reports/sales" },
            { name: "Purchase Report", path: "/reports/purchases" },
            { name: "Customer Report", path: "/reports/customers" },
            { name: "Product Report", path: "/reports/products" },
            { name: "Analysis Chat", path: "/reports/financial" },
            { name: "Profit & Loss", path: "/reports/profit-loss" },
        ],
    },
    {
        key: "settings",
        group: 1,
        name: "Settings",
        path: "/settings",
        icon: Settings,
        subItems: [
            { name: "Auth Log", path: "/auth-logs" },
            { name: "Receipt Settings", path: "/settings" },
            { name: "Assign Role", path: "/assign" },
            { name: "Back up", path: "/backup" },
        ],
    },
];

// ទាញយក Path ទាំងអស់ជា Array សម្រាប់ប្រើពេល Select All ឬ Default Admin
export const ALL_MENU_PATHS = MENUS.flatMap((m) =>
    m.subItems && m.subItems.length > 0
        ? m.subItems.map((sub) => sub.path)
        : m.path
            ? [m.path]
            : [],
);

// ឆែកសិទ្ធិចូលប្រើ Path (ប្រើបានទាំង Sidebar និង ProtectedRoute)
export const canAccessPath = (path, user) => {
    if (!path || !user) return false;

    // ១. បើជា Admin (roleId === 1) ឬមាន wildcard "*" -> ឱ្យឃើញគ្រប់ Page ជានិច្ច ទោះ Deploy ថែមថ្មីក៏ដោយ
    if (
        Number(user.roleId) === 1 ||
        (Array.isArray(user.allowedPages) && user.allowedPages.includes("*"))
    ) {
        return true;
    }

    // ២. បើ User ធម្មតា -> ឆែកតាម allowedPages ពី Database
    const allowed = Array.isArray(user.allowedPages)
        ? user.allowedPages
        : ["/dashboard"];
    return allowed.includes(path);
};

// ច្រោះ MENUS ដែល User មានសិទ្ធិមើល
export const getVisibleMenus = (user) => {
    return MENUS.map((m) => {
        if (m.subItems && m.subItems.length > 0) {
            const filteredSubs = m.subItems.filter((s) =>
                canAccessPath(s.path, user),
            );
            if (filteredSubs.length === 0) return null;
            return { ...m, subItems: filteredSubs };
        }
        return canAccessPath(m.path, user) ? m : null;
    }).filter(Boolean);
};