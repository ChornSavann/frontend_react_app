// បន្ថែម import api នៅខាងលើ៖
//TelegramOrderService
import api, { resolveProductImage } from "../services/api";
const fetchMenuAndTables = async () => {
    try {
        const res = await api.get("/public/tg-orders/menu");
        const tblList = res?.data?.tables || [];
        const prodList = res?.data?.products || [];
        if (tblList.length > 0) setTables(tblList);
        if (prodList.length > 0) setProducts(prodList);
    } catch {
        // fallback ទៅ service ចាស់បើមាន
        const [tblRes, prodRes] = await Promise.all([
            listTables({ active_only: true }).catch(() => []),
            listproduct().catch(() => []),
        ]);
        const tblList = extractList(tblRes);
        const prodList = extractList(prodRes);
        if (tblList.length > 0) setTables(tblList);
        setProducts(prodList);
    } finally {
        setLoading(false);
    }
};

useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryTable = params.get("table") || params.get("table_name") || "";
    if (queryTable) setTableName(queryTable);

    fetchMenuAndTables();
    // Auto-refresh ស្ថានភាពតុរៀងរាល់ 6 វិនាទី
    const timer = setInterval(fetchMenuAndTables, 6000);
    return () => clearInterval(timer);
}, []);

// 2. កែ handleCustomerSendOrder ឱ្យបាញ់ទៅ Server API (/public/tg-orders)
const handleCustomerSendOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const matchedTable = selectableTables.find(
        (t) => String(t.name).toLowerCase() === String(tableName).toLowerCase(),
    );

    if (!matchedTable || matchedTable.isBusy) {
        alert("សូមជ្រើសរើសតុទំនេរជាមុនសិន! (Please select an available table)");
        return;
    }

    setSubmitting(true);
    try {
        const orderNo = makeOrderNo();
        const apiPayload = {
            order_number: orderNo,
            table_id: typeof matchedTable.id === "number" ? matchedTable.id : null,
            table_name: matchedTable.name,
            customer_name: customerName.trim() || "Telegram Customer",
            customer_phone: customerPhone.trim() || "000000000",
            note: note.trim() ? `[Telegram] ${note.trim()}` : "Ordered via Telegram Mini App",
            subtotal: Number(subtotal.toFixed(2)),
            total_amount: Number(subtotal.toFixed(2)),
            items: cart.map((it) => ({
                product_id: it.id,
                product_name: it.name,
                unit_price: Number(it.price || 0),
                quantity: Number(it.qty || 1),
                total_price: Number((Number(it.price || 0) * Number(it.qty || 1)).toFixed(2)),
            })),
        };

        await api.post("/public/tg-orders", apiPayload);

        const localReceipt = {
            order_no: orderNo,
            order_type: "pos_hold",
            table_name: matchedTable.name,
            status: "pending",
            customer_name: customerName.trim() || "Telegram Customer",
            customer_phone: customerPhone.trim(),
            subtotal,
            total: subtotal,
            items: cart,
            created_at: new Date().toISOString(),
        };

        const nextHistory = [localReceipt, ...myOrders];
        setMyOrders(nextHistory);
        localStorage.setItem(CUSTOMER_HISTORY_KEY, JSON.stringify(nextHistory));

        await fetchMenuAndTables(); // Refresh តុភ្លាមៗឱ្យឃើញជាប់ Hold
        setSentReceipt(localReceipt);
        setCart([]);
        setNote("");
        setSheetOpen(false);
    } catch (err) {
        alert(err?.response?.data?.message || "មិនអាចផ្ញើ Order បានទេ សូមព្យាយាមម្តងទៀត!");
        fetchMenuAndTables();
    } finally {
        setSubmitting(false);
    }
};