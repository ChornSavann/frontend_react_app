import React, { useState, useEffect, useMemo, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  Search,
  Trash2,
  Printer,
  ShoppingCart,
  Plus,
  Minus,
  CheckCircle2,
  RefreshCw,
  UserPlus,
  X,
  Truck,
  Utensils,
  ChevronDown,
  User,
  Check,
  ScanBarcode,
  PauseCircle,
  ArrowLeft,
  Store,
} from "lucide-react";

import Layout from "../components/Layout";
import PosInvoiceModal from "../components/PosInvoiceModal";
import ToastrContainer, { toastr } from "../components/Toastr";
import { useTranslation } from "../utils/translations";
import api, { resolveProductImage } from "../services/api";
import noneImage from "../assets/none_image.jpg";
import {
  getPosProducts,
  getPosCategories,
  createPosOrder,
  getCustomer,
  createCustomer,
  getExpense,
} from "../services/posService";
import { listTables } from "../services/tableService";
import "../components/pos/posStyles.css";
import {
  POS_TRANSFER_KEY,
  POS_TABLE_HOLDS_KEY,
  DEFAULT_EXCHANGE_RATE,
  DEFAULT_TABLES,
  SHOP,
  readPosSettings,
  generateOrderNumber,
  getCurrentUserId,
  resolvePosTranslate,
  loadHeldTables,
  findHeldEntryForTable,
  isTableHeldEntry,
} from "../components/pos/posHelpers";
import PosTableGrid from "../components/pos/PosTableGrid";
import DeliveryMapPicker from "../components/pos/DeliveryMapPicker";
import PosPaymentModal from "../components/pos/PosPaymentModal";
import {
  CancelConfirmModal,
  AddCustomerModal,
} from "../components/pos/PosCustomerModals";

const loadingSpinnerCss = `
.pos-loader-wrap {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 320px;
  padding: 40px 20px;
  gap: 18px;
}

.pos-radial-spinner {
  position: relative;
  width: 68px;
  height: 68px;
}

.pos-radial-spinner .bar {
  position: absolute;
  left: 31px;
  top: 2px;
  width: 6px;
  height: 18px;
  border-radius: 3px;
  background-color: #1f8a7d;
  transform-origin: 3px 32px;
  animation: pos-fade-bar 1.2s linear infinite;
}

.pos-radial-center {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pos-radial-center span {
  position: absolute;
  width: 4px;
  height: 6px;
  border-radius: 99px;
  background-color: #1f8a7d;
  opacity: 0.75;
}
.pos-radial-center span:nth-child(1) { transform: translateY(-7px); }
.pos-radial-center span:nth-child(2) { transform: rotate(90deg) translateY(-7px); }
.pos-radial-center span:nth-child(3) { transform: rotate(180deg) translateY(-7px); }
.pos-radial-center span:nth-child(4) { transform: rotate(270deg) translateY(-7px); }

@keyframes pos-fade-bar {
  0% { opacity: 1; }
  100% { opacity: 0.12; }
}

.pos-loader-text {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 3px;
  color: #14685e;
  text-transform: uppercase;
}

.pos-loader-sub {
  font-size: 12.5px;
  color: #5f7f79;
  margin-top: -10px;
}

.pos-spin-icon {
  animation: pos-rot 0.8s linear infinite;
}
@keyframes pos-rot {
  to { transform: rotate(360deg); }
}
`;

function ProductLoadingIndicator({
  text = "LOADING...",
  subText = "កំពុងទាញយកទិន្នន័យទំនិញ សូមរង់ចាំបន្តិច...",
}) {
  const bars = Array.from({ length: 12 });
  return (
    <div className="pos-loader-wrap">
      <style>{loadingSpinnerCss}</style>
      <div className="pos-radial-spinner">
        {bars.map((_, idx) => (
          <div
            key={idx}
            className="bar"
            style={{
              transform: `rotate(${idx * 30}deg)`,
              animationDelay: `${-1.2 + idx * 0.1}s`,
            }}
          />
        ))}
        <div className="pos-radial-center">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="pos-loader-text">{text}</div>
      {subText && <div className="pos-loader-sub">{subText}</div>}
    </div>
  );
}

export default function POSPage() {
  const { t } = useTranslation();
  const tr = (key, fb) => resolvePosTranslate(t, key, fb);
  const location = useLocation();

  const [posSettings, setPosSettings] = useState(() => readPosSettings());
  const isTableEnabled = posSettings.enable_table_management !== false;
  const [autoPrintNext, setAutoPrintNext] = useState(false);
  const exchangeRate = useMemo(() => {
    const r = Number(posSettings.exchange_rate);
    return r > 0 ? r : DEFAULT_EXCHANGE_RATE;
  }, [posSettings.exchange_rate]);

  const effectiveShopInfo = useMemo(
    () => ({
      ...SHOP,
      tagline: posSettings.receipt_header_note || SHOP.tagline,
      footerNote: posSettings.receipt_footer_note || "",
      paperSize: posSettings.paper_size || "80mm",
      primaryCurrency: posSettings.primary_currency || "USD",
      showDualCurrency: posSettings.show_dual_currency ?? true,
      showKhqrOnReceipt: posSettings.show_khqr_on_receipt ?? true,
      bakongAccountId: posSettings.bakong_account_id || "",
      exchangeRate,
    }),
    [posSettings, exchangeRate],
  );

  // Tables & Hold States
  const [tables, setTables] = useState(DEFAULT_TABLES);
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [isTableStep, setIsTableStep] = useState(() => isTableEnabled);
  const [heldByTable, setHeldByTable] = useState(() => loadHeldTables());

  // Catalog & Cart States
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [barcodeInput, setBarcodeInput] = useState("");
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [orderType, setOrderType] = useState(() =>
    isTableEnabled ? "dine_in" : "takeaway",
  );

  // Searchable Customer Dropdown State
  const [isCustMenuOpen, setIsCustMenuOpen] = useState(false);
  const [custSearchQuery, setCustSearchQuery] = useState("");
  const custDropdownRef = useRef(null);
  const custSearchInputRef = useRef(null);
  const releasedTablesRef = useRef(new Set());

  // Modals State
  const [isAddCustOpen, setIsAddCustOpen] = useState(false);
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastReceipt, setLastReceipt] = useState(null);

  // Forms State
  const [newCust, setNewCust] = useState({
    name: "",
    email: "",
    phone: "",
    points: 0,
    address: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [discountPct, setDiscountPct] = useState("");
  const [discountAmt, setDiscountAmt] = useState("");
  const [taxPct, setTaxPct] = useState(() => {
    const initialTax = Number(readPosSettings().tax_percent || 0);
    return initialTax > 0 ? String(initialTax) : "";
  });
  const [receivedUsd, setReceivedUsd] = useState("");
  const [receivedRiel, setReceivedRiel] = useState("");
  const [allowDebt, setAllowDebt] = useState(false);

  const [deliveryInfo, setDeliveryInfo] = useState({
    pickup_address: SHOP.address,
    delivery_address: "",
    delivery_fee: "0",
    delivery_partner: "Grab Express",
    receiver_name: "",
    receiver_phone: "",
    note: "",
    store_lat: SHOP.lat,
    store_lng: SHOP.lng,
    customer_lat: 11.565,
    customer_lng: 104.915,
  });

  // Sync Settings Changes
  useEffect(() => {
    const syncSettings = () => {
      const latest = readPosSettings();
      setPosSettings(latest);
      const defaultTax = Number(latest.tax_percent || 0);
      setTaxPct(defaultTax > 0 ? String(defaultTax) : "");

      const tableOn = latest.enable_table_management !== false;
      if (!tableOn) {
        setIsTableStep(false);
        setSelectedTableId(null);
        setOrderType((prev) => (prev === "delivery" ? "delivery" : "takeaway"));
      } else {
        setOrderType((prev) => (prev === "delivery" ? "delivery" : "dine_in"));
      }
    };

    window.addEventListener("pos-settings-updated", syncSettings);
    window.addEventListener("storage", syncSettings);
    return () => {
      window.removeEventListener("pos-settings-updated", syncSettings);
      window.removeEventListener("storage", syncSettings);
    };
  }, []);

  const selectedTableObj = useMemo(
    () =>
      isTableEnabled
        ? tables.find((tb) => String(tb.id) === String(selectedTableId)) || null
        : null,
    [isTableEnabled, tables, selectedTableId],
  );

  const needsTableSelection = isTableEnabled && orderType !== "delivery";
  const isWaitingForTable =
    needsTableSelection && (isTableStep || !selectedTableObj);

  const saveHeldMap = (nextMap) => {
    setHeldByTable(nextMap);
    try {
      localStorage.setItem(POS_TABLE_HOLDS_KEY, JSON.stringify(nextMap));
    } catch {
      // ignore storage quota errors
    }
  };

  const normalizeServerHoldOrder = (ord, tablePool) => {
    const rawItems =
      ord?.items || ord?.order_items || ord?.orderItems || ord?.details || [];

    const mappedItems = (Array.isArray(rawItems) ? rawItems : []).map(
      (it, idx) => ({
        id: it.product_id ?? it.id ?? idx + 1,
        name:
          it.product_name || it.name || it.product?.name || `Item #${idx + 1}`,
        sku: it.sku || it.product?.sku || "",
        price: Number(it.unit_price ?? it.price ?? it.product?.price ?? 0),
        quantity: Number(it.quantity ?? it.qty ?? 1),
        discount_pct: Number(it.discount_pct ?? 0),
      }),
    );

    const matchedTb = tablePool.find(
      (tb) =>
        (ord?.table_id !== undefined &&
          ord?.table_id !== null &&
          String(tb.id) === String(ord.table_id)) ||
        String(tb.name || "")
          .trim()
          .toLowerCase() ===
          String(ord?.table_name || "")
            .trim()
            .toLowerCase(),
    );

    return {
      key: String(matchedTb?.id ?? ord?.table_id ?? ord?.table_name),
      entry: {
        from_telegram: true,
        order_no: ord?.order_number || ord?.order_no,
        table_id: matchedTb?.id ?? ord?.table_id ?? ord?.table_name,
        table_name: matchedTb?.name || ord?.table_name,
        customer_name: ord?.customer_name || "Telegram Customer",
        customer_phone: ord?.customer_phone || "",
        items: mappedItems,
        customerId: "",
        discountPct: "",
        discountAmt: Number(ord?.discount_amount ?? ord?.discount ?? 0) || "",
        taxPct: "",
        savedAt: ord?.created_at || new Date().toISOString(),
      },
    };
  };

  const syncTelegramHoldsFromServer = async () => {
    if (!isTableEnabled) return heldByTable;
    try {
      const [holdsRes, menuRes, tblRes] = await Promise.all([
        api.get("/public/tg-orders/holds").catch(() => null),
        api.get("/public/tg-orders/menu").catch(() => null),
        listTables({ active_only: true }).catch(() => null),
      ]);

      const menuTables = menuRes?.data?.tables;
      const rawTblList =
        Array.isArray(menuTables) && menuTables.length > 0
          ? menuTables
          : Array.isArray(tblRes)
            ? tblRes
            : tblRes?.data || tblRes?.data?.data || [];

      const tblList = (Array.isArray(rawTblList) ? rawTblList : []).map(
        (tb) => {
          if (
            releasedTablesRef.current.has(String(tb.id)) ||
            releasedTablesRef.current.has(
              String(tb.name || "")
                .trim()
                .toLowerCase(),
            )
          ) {
            return { ...tb, status: "available" };
          }
          return tb;
        },
      );

      const activeTables = tblList.length > 0 ? tblList : tables;
      if (tblList.length > 0) setTables(tblList);

      const rawHolds = Array.isArray(holdsRes?.data?.data)
        ? holdsRes.data.data
        : Array.isArray(holdsRes?.data)
          ? holdsRes.data
          : [];

      const occupiedTables = activeTables.filter((tb) =>
        ["occupied", "hold", "reserved"].includes(
          String(tb.status || "").toLowerCase(),
        ),
      );
      let fallbackIdx = 0;

      const builtMap = {};
      setHeldByTable((prev) => {
        const next = {};
        Object.entries(prev).forEach(([k, val]) => {
          if (val && !val.from_telegram) next[k] = val;
        });

        rawHolds.forEach((ord) => {
          let resolvedOrd = { ...ord };
          if (!resolvedOrd.table_name && !resolvedOrd.table_id) {
            const fbTable = occupiedTables[fallbackIdx++] || activeTables[0];
            if (!fbTable) return;
            resolvedOrd.table_id = fbTable.id;
            resolvedOrd.table_name = fbTable.name;
          }

          const { key, entry } = normalizeServerHoldOrder(
            resolvedOrd,
            activeTables,
          );

          if (
            releasedTablesRef.current.has(String(key)) ||
            releasedTablesRef.current.has(
              String(entry.table_name || "")
                .trim()
                .toLowerCase(),
            )
          ) {
            return;
          }

          next[key] = entry;
        });

        Object.assign(builtMap, next);
        try {
          localStorage.setItem(POS_TABLE_HOLDS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });

      return builtMap;
    } catch (err) {
      console.warn("Telegram hold sync warning:", err);
      return heldByTable;
    }
  };

  useEffect(() => {
    if (!isTableEnabled) return;
    syncTelegramHoldsFromServer();
    const timer = setInterval(syncTelegramHoldsFromServer, 5000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTableEnabled]);

  const clearCart = () => {
    const defaultTax = Number(readPosSettings().tax_percent || 0);
    setCart([]);
    setDiscountPct("");
    setDiscountAmt("");
    setTaxPct(defaultTax > 0 ? String(defaultTax) : "");
  };

  const handleCancelHoldForTable = async (targetTable = selectedTableObj) => {
    if (!isTableEnabled || !targetTable) {
      clearCart();
      setSelectedCustomer("");
      return;
    }

    const existingHold = findHeldEntryForTable(heldByTable, targetTable);
    const tIdStr = String(targetTable.id);
    const tNameLower = String(targetTable.name || "")
      .trim()
      .toLowerCase();

    releasedTablesRef.current.add(tIdStr);
    if (tNameLower) releasedTablesRef.current.add(tNameLower);

    clearCart();
    setSelectedCustomer("");

    setHeldByTable((prev) => {
      const next = { ...prev };
      delete next[tIdStr];
      Object.keys(next).forEach((k) => {
        const entry = next[k];
        const sameId =
          entry?.table_id !== undefined && String(entry.table_id) === tIdStr;
        const sameName =
          tNameLower &&
          String(entry?.table_name || k)
            .trim()
            .toLowerCase() === tNameLower;
        if (sameId || sameName) delete next[k];
      });
      try {
        localStorage.setItem(POS_TABLE_HOLDS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });

    setTables((prev) =>
      prev.map((tb) =>
        String(tb.id) === tIdStr ? { ...tb, status: "available" } : tb,
      ),
    );

    setSelectedTableId(null);
    setIsTableStep(true);

    try {
      const requests = [];
      if (existingHold?.order_no) {
        requests.push(
          api
            .post(`/public/tg-orders/${existingHold.order_no}/complete-hold`)
            .catch(() =>
              api.delete(`/public/tg-orders/${existingHold.order_no}`),
            ),
        );
      }
      if (typeof targetTable.id === "number") {
        requests.push(
          api
            .put(`/tables/${targetTable.id}`, { status: "available" })
            .catch(() =>
              api.patch(`/tables/${targetTable.id}`, { status: "available" }),
            ),
        );
      }
      await Promise.allSettled(requests);
    } catch (err) {
      console.warn("Could not release server hold:", err);
    } finally {
      setTimeout(() => {
        releasedTablesRef.current.delete(tIdStr);
        if (tNameLower) releasedTablesRef.current.delete(tNameLower);
      }, 10000);
    }

    toastr.info(tr("pos_msg_notice"), "បាន Cancel hold និងដោះតុទៅជាទំនេរ");
  };

  const currentTableIsHeld =
    needsTableSelection && isTableHeldEntry(heldByTable, selectedTableObj);

  const handleRequestCancel = () => {
    if (isWaitingForTable || (!currentTableIsHeld && cart.length === 0)) return;
    setIsCancelConfirmOpen(true);
  };

  const handleConfirmCancel = () => {
    setIsCancelConfirmOpen(false);
    handleCancelHoldForTable(selectedTableObj);
  };

  const handleSelectTableForOrder = async (tb) => {
    setSelectedTableId(tb.id);
    setOrderType("dine_in");
    setIsTableStep(false);

    let heldOrder = findHeldEntryForTable(heldByTable, tb);
    if (!heldOrder || !heldOrder.items?.length) {
      const freshMap = await syncTelegramHoldsFromServer();
      heldOrder = findHeldEntryForTable(freshMap, tb);
    }

    if (
      heldOrder &&
      Array.isArray(heldOrder.items) &&
      heldOrder.items.length > 0
    ) {
      setCart(heldOrder.items);
      setSelectedCustomer(heldOrder.customerId || "");
      setDiscountPct(heldOrder.discountPct || "");
      setDiscountAmt(heldOrder.discountAmt || "");
      setTaxPct(heldOrder.taxPct || "");
      if (heldOrder.customer_name) {
        setDeliveryInfo((prev) => ({
          ...prev,
          receiver_name: heldOrder.customer_name,
          receiver_phone: heldOrder.customer_phone || prev.receiver_phone,
        }));
      }
      toastr.info(
        tb.name,
        heldOrder.from_telegram
          ? `Telegram Order (${heldOrder.order_no}) loaded`
          : "Loaded held order for this table",
      );
    } else {
      clearCart();
    }
  };

  const handleHoldTable = () => {
    if (!isTableEnabled) return;
    if (!selectedTableObj) {
      toastr.error(tr("pos_msg_notice"), "សូមជ្រើសរើសតុជាមុនសិន");
      setIsTableStep(true);
      return;
    }
    if (cart.length === 0) {
      toastr.error(tr("pos_msg_notice"), tr("pos_msg_empty_cart_warn"));
      return;
    }

    const key = String(selectedTableObj.id);
    releasedTablesRef.current.delete(key);
    releasedTablesRef.current.delete(
      String(selectedTableObj.name || "")
        .trim()
        .toLowerCase(),
    );

    const existing = findHeldEntryForTable(heldByTable, selectedTableObj);
    const nextMap = {
      ...heldByTable,
      [key]: {
        ...(existing || {}),
        table_id: selectedTableObj.id,
        table_name: selectedTableObj.name,
        items: cart,
        customerId: selectedCustomer,
        discountPct,
        discountAmt,
        taxPct,
        savedAt: new Date().toISOString(),
      },
    };
    saveHeldMap(nextMap);
    clearCart();
    setSelectedTableId(null);
    setIsTableStep(true);
    toastr.success(selectedTableObj.name, "Hold Table saved");
  };

  const applyTransferOrderToState = (rawOrder, sourceTables = []) => {
    if (
      !rawOrder ||
      !Array.isArray(rawOrder.items) ||
      rawOrder.items.length === 0
    ) {
      return false;
    }

    const mappedItems = rawOrder.items.map((it) => ({
      id: it.id,
      name: it.name,
      sku: it.sku || "",
      price: Number(it.price ?? it.selling_price ?? 0),
      quantity: Number(it.qty ?? it.quantity ?? 1),
      discount_pct: Number(it.discount_pct ?? 0),
    }));

    const discVal = Number(rawOrder.discount ?? rawOrder.discount_amount ?? 0);
    const defaultTax = Number(readPosSettings().tax_percent || 0);

    setDiscountAmt(discVal > 0 ? String(discVal) : "");
    setDiscountPct("");
    setTaxPct(defaultTax > 0 ? String(defaultTax) : "");

    if (!isTableEnabled) {
      setOrderType(
        rawOrder.order_type === "delivery" ? "delivery" : "takeaway",
      );
      setSelectedTableId(null);
      setCart(mappedItems);
      setIsTableStep(false);
    } else if (rawOrder.order_type === "delivery") {
      setOrderType("delivery");
      setSelectedTableId(null);
      setCart(mappedItems);
      setIsTableStep(false);
    } else {
      setOrderType("dine_in");
      const targetName = String(rawOrder.table_name || "").trim();

      if (targetName) {
        const pool = sourceTables.length > 0 ? sourceTables : tables;
        const existingTable = pool.find(
          (tb) =>
            String(tb.name || "")
              .trim()
              .toLowerCase() === targetName.toLowerCase(),
        );

        const resolvedTable = existingTable || {
          id: `table-${targetName.toLowerCase().replace(/\s+/g, "-")}`,
          name: targetName,
          status: "occupied",
        };

        if (!existingTable) {
          setTables((prev) => {
            const alreadyThere = prev.some(
              (tb) =>
                String(tb.name || "")
                  .trim()
                  .toLowerCase() === targetName.toLowerCase(),
            );
            return alreadyThere ? prev : [...prev, resolvedTable];
          });
        }

        setSelectedTableId(resolvedTable.id);
        setCart([]);
        setIsTableStep(true);

        setHeldByTable((prev) => {
          const nextMap = { ...prev };
          const key = String(resolvedTable.id);
          nextMap[key] = {
            order_no: rawOrder.order_no,
            table_id: resolvedTable.id,
            table_name: resolvedTable.name,
            items: mappedItems,
            customerId: "",
            discountPct: "",
            discountAmt: discVal > 0 ? String(discVal) : "",
            taxPct: defaultTax > 0 ? String(defaultTax) : "",
            savedAt: rawOrder.created_at || new Date().toISOString(),
          };
          try {
            localStorage.setItem(POS_TABLE_HOLDS_KEY, JSON.stringify(nextMap));
          } catch {
            // ignore
          }
          return nextMap;
        });
      } else {
        setCart(mappedItems);
        setIsTableStep(true);
      }
    }

    setDeliveryInfo((prev) => ({
      ...prev,
      receiver_name: rawOrder.customer_name || prev.receiver_name,
      receiver_phone: rawOrder.customer_phone || prev.receiver_phone,
      delivery_address: rawOrder.address || prev.delivery_address,
      note: rawOrder.note || rawOrder.order_no || prev.note,
    }));

    return true;
  };

  const fetchTables = async () => {
    await syncTelegramHoldsFromServer();
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        getPosProducts(),
        getPosCategories(),
      ]);
      const pList = prodRes?.data?.data || prodRes?.data || prodRes || [];
      const cList = catRes?.data?.data || catRes?.data || catRes || [];

      const allProducts = Array.isArray(pList) ? pList : [];
      const allCategories = Array.isArray(cList) ? cList : [];

      const inStockProducts = allProducts.filter((p) => {
        const stock = Number(p.stock_quantity ?? p.stock ?? p.qty ?? 0);
        return stock > 0;
      });

      const activeCategoryIds = new Set(
        inStockProducts
          .map((p) => String(p.category_id ?? p.category?.id ?? ""))
          .filter(Boolean),
      );

      const availableCategories = allCategories.filter((cat) =>
        activeCategoryIds.has(String(cat.id)),
      );

      setProducts(inStockProducts);
      setCategories(availableCategories);
      setSelectedCategory((prev) =>
        prev !== "all" && !activeCategoryIds.has(String(prev)) ? "all" : prev,
      );
    } catch (err) {
      console.error("Error loading POS data:", err);
      toastr.error(tr("pos_msg_error"), tr("pos_msg_load_fail"));
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await getCustomer();
      const list = res?.data?.data || res?.data || res || [];
      setCustomers(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Error fetching customers:", err);
    }
  };

  const fetchExpenses = async () => {
    try {
      const res = await getExpense();
      const list = res?.data?.data || res?.data || res || [];
      setExpenses(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Error fetching expenses:", err);
    }
  };

  useEffect(() => {
    let active = true;

    const initPos = async () => {
      let loadedTables = DEFAULT_TABLES;
      if (isTableEnabled) {
        try {
          const res = await listTables({ active_only: true });
          const list = Array.isArray(res)
            ? res
            : res?.data || res?.data?.data || [];
          if (Array.isArray(list) && list.length > 0 && active) {
            loadedTables = list;
            setTables(list);
          }
        } catch (err) {
          console.warn("Using default tables in POSPage:", err);
        }
      }

      let rawOrder = location.state?.transferOrder || null;
      if (!rawOrder) {
        try {
          const saved = localStorage.getItem(POS_TRANSFER_KEY);
          if (saved) rawOrder = JSON.parse(saved);
        } catch {
          rawOrder = null;
        }
      }

      if (rawOrder && active) {
        const applied = applyTransferOrderToState(rawOrder, loadedTables);
        if (applied) {
          try {
            localStorage.removeItem(POS_TRANSFER_KEY);
          } catch {
            // ignore
          }
        }
      }

      if (active) {
        await Promise.all([
          fetchData(),
          fetchCustomers(),
          fetchExpenses(),
          isTableEnabled ? syncTelegramHoldsFromServer() : Promise.resolve(),
        ]);
      }
    };

    initPos();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        custDropdownRef.current &&
        !custDropdownRef.current.contains(e.target)
      ) {
        setIsCustMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isCustMenuOpen) {
      setTimeout(() => custSearchInputRef.current?.focus(), 60);
    } else {
      setCustSearchQuery("");
    }
  }, [isCustMenuOpen]);

  const selectedCustomerObj = useMemo(
    () =>
      customers.find((c) => String(c.id) === String(selectedCustomer)) || null,
    [customers, selectedCustomer],
  );

  const filteredCustomers = useMemo(() => {
    const q = custSearchQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        String(c.phone || "")
          .toLowerCase()
          .includes(q) ||
        c.email?.toLowerCase().includes(q),
    );
  }, [customers, custSearchQuery]);

  const totals = useMemo(() => {
    const grossSubtotal = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const itemDiscountTotal = cart.reduce((sum, item) => {
      const lineGross = item.price * item.quantity;
      const pct = Number(item.discount_pct || 0);
      return sum + (lineGross * pct) / 100;
    }, 0);

    const netAfterItemDisc = Math.max(grossSubtotal - itemDiscountTotal, 0);
    const orderLevelDisc =
      Number(discountAmt || 0) +
      (netAfterItemDisc * Number(discountPct || 0)) / 100;
    const totalDiscount = Math.min(
      grossSubtotal,
      itemDiscountTotal + orderLevelDisc,
    );

    const taxableAmount = Math.max(grossSubtotal - totalDiscount, 0);
    const serviceChargePct = Math.max(
      0,
      Number(posSettings.service_charge_percent || 0),
    );
    const serviceChargeAmount = (taxableAmount * serviceChargePct) / 100;
    const taxAmount = (taxableAmount * Number(taxPct || 0)) / 100;

    const delFee =
      orderType === "delivery" ? Number(deliveryInfo.delivery_fee || 0) : 0;

    const total = Math.max(
      taxableAmount + serviceChargeAmount + taxAmount + delFee,
      0,
    );
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalRiel = Math.round((total * exchangeRate) / 100) * 100;

    return {
      subtotal: grossSubtotal,
      itemDiscount: itemDiscountTotal,
      orderDiscount: orderLevelDisc,
      discount: totalDiscount,
      serviceChargePct,
      serviceChargeAmount,
      tax: taxAmount,
      deliveryFee: delFee,
      total,
      totalItems,
      totalRiel,
    };
  }, [
    cart,
    discountAmt,
    discountPct,
    taxPct,
    orderType,
    deliveryInfo.delivery_fee,
    exchangeRate,
    posSettings.service_charge_percent,
  ]);

  const handlePrintCheckBill = () => {
    if (cart.length === 0) {
      toastr.error(tr("pos_msg_notice"), tr("pos_msg_empty_cart_warn"));
      return;
    }

    const custObj = selectedCustomerObj;
    const checkOrderNo = `CHK-${String(Date.now()).slice(-6)}`;

    setLastReceipt({
      is_check_bill: true,
      order_number: checkOrderNo,
      invoice_number: checkOrderNo,
      created_at: new Date().toISOString(),
      customer_name:
        custObj?.name || deliveryInfo.receiver_name || tr("pos_walk_in"),
      customer_phone: custObj?.phone || deliveryInfo.receiver_phone || "",
      order_type: orderType,
      table_name:
        isTableEnabled && orderType === "dine_in"
          ? selectedTableObj?.name
          : null,
      subtotal: Number(totals.subtotal.toFixed(2)),
      discount_amount: Number(totals.discount.toFixed(2)),
      service_charge_pct: totals.serviceChargePct,
      service_charge_amount: Number(totals.serviceChargeAmount.toFixed(2)),
      tax_amount: Number(totals.tax.toFixed(2)),
      delivery_fee: Number(totals.deliveryFee.toFixed(2)),
      total_amount: Number(totals.total.toFixed(2)),
      total_riel: totals.totalRiel,
      exchange_rate: exchangeRate,
      footer_note: posSettings.receipt_footer_note || "",
      paper_size: posSettings.paper_size || "80mm",
      payment_method: "UNPAID (CHECK BILL)",
      amount_paid: 0,
      change_amount: 0,
      delivery: orderType === "delivery" ? deliveryInfo : null,
      items: cart.map((i) => {
        const lineGross = i.price * i.quantity;
        const lineDisc = (lineGross * Number(i.discount_pct || 0)) / 100;
        const lineNet = Math.max(lineGross - lineDisc, 0);
        return {
          product_id: i.id,
          product_name:
            Number(i.discount_pct || 0) > 0
              ? `${i.name} (-${i.discount_pct}%)`
              : i.name,
          unit_price: Number(i.price.toFixed(2)),
          quantity: Number(i.quantity),
          discount_pct: Number(i.discount_pct || 0),
          total_price: Number(lineNet.toFixed(2)),
        };
      }),
    });

    setIsInvoiceOpen(true);
  };

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: newCust.name.trim(),
        email: newCust.email.trim(),
        phone: newCust.phone.trim() || null,
        points: newCust.points !== "" ? Number(newCust.points) : 0,
        address: newCust.address.trim() || null,
      };
      const res = await createCustomer(payload);
      const created = res?.data?.data || res?.data || res;

      toastr.success(tr("pos_msg_success"), tr("pos_msg_cust_added"));
      await fetchCustomers();
      if (created?.id) setSelectedCustomer(String(created.id));
      setIsAddCustOpen(false);
      setNewCust({ name: "", email: "", phone: "", points: 0, address: "" });
    } catch (err) {
      const errData = err?.response?.data;
      if (errData?.errors) {
        const msg = Object.values(errData.errors).flat().join(" | ");
        toastr.error(tr("pos_msg_data_err"), msg);
      } else {
        toastr.error(
          tr("pos_msg_error"),
          errData?.message || tr("pos_msg_cust_fail"),
        );
      }
    }
  };

  const addToCart = (product) => {
    if (isWaitingForTable) {
      toastr.error(tr("pos_msg_notice"), "សូមជ្រើសរើសតុជាមុនសិន");
      setIsTableStep(true);
      return;
    }

    const maxStock = Number(product.stock_quantity ?? product.stock ?? 0);
    if (maxStock <= 0) {
      toastr.error(tr("pos_msg_out_stock_title"), `${product.name}`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity + 1 > maxStock) {
          toastr.error(
            tr("pos_msg_low_stock_title"),
            `${product.name} (${tr("pos_stock_badge")} ${maxStock})`,
          );
          return prev;
        }
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [
        ...prev,
        {
          ...product,
          quantity: 1,
          stock_quantity: maxStock,
          price: Number(product.selling_price || product.price || 0),
          discount_pct: 0,
        },
      ];
    });
  };

  const handleBarcodeKeyDown = (e) => {
    if (e.key === "Enter" && barcodeInput.trim()) {
      e.preventDefault();
      if (isWaitingForTable) {
        toastr.error(tr("pos_msg_notice"), "សូមជ្រើសរើសតុជាមុនសិន");
        return;
      }
      const q = barcodeInput.trim().toLowerCase();
      const found = products.find(
        (p) =>
          String(p.barcode || "").toLowerCase() === q ||
          String(p.sku || "").toLowerCase() === q ||
          String(p.name || "").toLowerCase() === q,
      );
      if (found) {
        addToCart(found);
        setBarcodeInput("");
      } else {
        toastr.error(tr("pos_msg_not_found_title"), `"${barcodeInput}"`);
      }
    }
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const maxStock = Number(
              item.stock_quantity ?? item.stock ?? Infinity,
            );
            const newQty = item.quantity + delta;
            if (delta > 0 && newQty > maxStock) {
              toastr.error(
                tr("pos_msg_low_stock_title"),
                `${item.name} (${tr("pos_stock_badge")} ${maxStock})`,
              );
              return item;
            }
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean),
    );
  };

  const updateItemDiscount = (id, pctVal) => {
    const cleanPct = Math.min(Math.max(Number(pctVal || 0), 0), 100);
    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, discount_pct: cleanPct } : item,
      ),
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const cartQtyMap = useMemo(() => {
    const map = {};
    cart.forEach((item) => {
      map[item.id] = item.quantity;
    });
    return map;
  }, [cart]);

  const paymentCalc = useMemo(() => {
    const usd = Number(receivedUsd || 0);
    const riel = Number(receivedRiel || 0);
    const amountPaidUsd = Number((usd + riel / exchangeRate).toFixed(2));
    const changeUsd = Number(
      Math.max(amountPaidUsd - totals.total, 0).toFixed(2),
    );
    const debtUsd = Number(
      Math.max(totals.total - amountPaidUsd, 0).toFixed(2),
    );
    return { amountPaidUsd, changeUsd, debtUsd };
  }, [receivedUsd, receivedRiel, totals.total, exchangeRate]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat =
        selectedCategory === "all" ||
        String(p.category_id) === String(selectedCategory);
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.barcode?.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleOpenPay = () => {
    if (cart.length === 0) {
      toastr.error(tr("pos_msg_notice"), tr("pos_msg_empty_cart_warn"));
      return;
    }
    if (selectedCustomerObj) {
      setDeliveryInfo((prev) => ({
        ...prev,
        receiver_name: prev.receiver_name || selectedCustomerObj.name || "",
        receiver_phone: prev.receiver_phone || selectedCustomerObj.phone || "",
        delivery_address:
          prev.delivery_address || selectedCustomerObj.address || "",
      }));
    }
    setReceivedUsd(totals.total.toFixed(2));
    setReceivedRiel("0");
    setAllowDebt(false);
    setIsPayOpen(true);
  };

  const handleQuickCash = (amt) => setReceivedUsd(String(amt));

  const handleCheckout = async (bakongData = null) => {
    const isBakongAutoPaid = Boolean(bakongData);
    setAutoPrintNext(
      isBakongAutoPaid || Boolean(posSettings.auto_print_receipt),
    );
    if (!paymentMethod) {
      toastr.error(tr("pos_msg_notice"), tr("pos_msg_select_pay_warn"));
      return;
    }

    if (
      !isBakongAutoPaid &&
      orderType !== "delivery" &&
      !allowDebt &&
      paymentCalc.amountPaidUsd < totals.total
    ) {
      toastr.error(
        tr("pos_msg_insufficient_title"),
        tr("pos_msg_insufficient_body"),
      );
      return;
    }

    try {
      setSubmitting(true);
      const custObj = selectedCustomerObj;
      const orderNumber = generateOrderNumber();
      const userId = getCurrentUserId();

      const resolvedOrderType =
        orderType === "delivery"
          ? "delivery"
          : isTableEnabled
            ? "dine_in"
            : "takeaway";

      const payload = {
        order_number: orderNumber,
        user_id: userId,
        customer_id: custObj ? Number(custObj.id) : null,
        customer_name: custObj?.name || deliveryInfo.receiver_name || "Guest",
        customer_phone:
          custObj?.phone || deliveryInfo.receiver_phone || "000000000",
        customer_email: custObj?.email || undefined,
        customer_address:
          custObj?.address || deliveryInfo.delivery_address || null,
        customer_point: custObj?.points ?? 1,

        table_id:
          isTableEnabled &&
          resolvedOrderType === "dine_in" &&
          typeof selectedTableObj?.id === "number"
            ? selectedTableObj.id
            : null,
        table_name:
          isTableEnabled && resolvedOrderType === "dine_in"
            ? selectedTableObj?.name || null
            : null,

        subtotal: Number(totals.subtotal.toFixed(2)),
        discount_amount: Number(totals.discount.toFixed(2)),
        service_charge_pct: totals.serviceChargePct,
        service_charge_amount: Number(totals.serviceChargeAmount.toFixed(2)),
        tax_amount: Number(totals.tax.toFixed(2)),
        total_amount: Number(totals.total.toFixed(2)),

        order_type: resolvedOrderType,
        payment_method: isBakongAutoPaid
          ? bakongData.payment_method || paymentMethod
          : paymentMethod,
        amount_paid: isBakongAutoPaid
          ? Number(totals.total.toFixed(2))
          : paymentCalc.amountPaidUsd,
        change_amount: isBakongAutoPaid ? 0 : paymentCalc.changeUsd,

        ...(isBakongAutoPaid
          ? {
              status: "completed",
              transaction_id: bakongData.md5 || null,
              bank_ref:
                bakongData?.data?.hash || bakongData?.data?.externalRef || null,
            }
          : {}),

        ...(resolvedOrderType === "delivery"
          ? {
              pickup_address: deliveryInfo.pickup_address || "Store Address",
              delivery_address:
                deliveryInfo.delivery_address ||
                custObj?.address ||
                "Phnom Penh, Cambodia",
              delivery_fee: Number(deliveryInfo.delivery_fee || 0),
              delivery_partner: deliveryInfo.delivery_partner || "Grab Express",
              receiver_name:
                deliveryInfo.receiver_name || custObj?.name || "Guest",
              receiver_phone:
                deliveryInfo.receiver_phone || custObj?.phone || "000000000",
              note: deliveryInfo.note || null,
              store_lat: Number(deliveryInfo.store_lat ?? 11.5564),
              store_lng: Number(deliveryInfo.store_lng ?? 104.9282),
              customer_lat: Number(deliveryInfo.customer_lat ?? 11.565),
              customer_lng: Number(deliveryInfo.customer_lng ?? 104.915),
            }
          : {}),

        items: cart.map((i) => {
          const lineGross = i.price * i.quantity;
          const lineDisc = (lineGross * Number(i.discount_pct || 0)) / 100;
          const lineNet = Math.max(lineGross - lineDisc, 0);
          return {
            product_id: i.id,
            product_name:
              Number(i.discount_pct || 0) > 0
                ? `${i.name} (-${i.discount_pct}%)`
                : i.name,
            unit_price: Number(i.price.toFixed(2)),
            quantity: Number(i.quantity),
            discount_pct: Number(i.discount_pct || 0),
            total_price: Number(lineNet.toFixed(2)),
          };
        }),
      };

      const res = await createPosOrder(payload);
      const savedOrder = res?.data || payload;

      if (isTableEnabled && selectedTableObj) {
        const existingHold = findHeldEntryForTable(
          heldByTable,
          selectedTableObj,
        );
        const tIdStr = String(selectedTableObj.id);
        const tNameLower = String(selectedTableObj.name || "")
          .trim()
          .toLowerCase();

        releasedTablesRef.current.add(tIdStr);
        if (tNameLower) releasedTablesRef.current.add(tNameLower);

        if (existingHold?.order_no) {
          await api
            .post(`/public/tg-orders/${existingHold.order_no}/complete-hold`)
            .catch(() =>
              api
                .delete(`/public/tg-orders/${existingHold.order_no}`)
                .catch(() => null),
            );
        }

        if (typeof selectedTableObj.id === "number") {
          await api
            .put(`/tables/${selectedTableObj.id}`, { status: "available" })
            .catch(() =>
              api
                .patch(`/tables/${selectedTableObj.id}`, {
                  status: "available",
                })
                .catch(() => null),
            );
        }

        const nextMap = { ...heldByTable };
        Object.keys(nextMap).forEach((k) => {
          const entry = nextMap[k];
          if (
            String(k) === tIdStr ||
            String(entry?.table_id) === tIdStr ||
            (tNameLower &&
              String(entry?.table_name || "")
                .trim()
                .toLowerCase() === tNameLower)
          ) {
            delete nextMap[k];
          }
        });
        saveHeldMap(nextMap);

        setTables((prev) =>
          prev.map((tb) =>
            String(tb.id) === tIdStr ? { ...tb, status: "available" } : tb,
          ),
        );

        setTimeout(() => {
          releasedTablesRef.current.delete(tIdStr);
          if (tNameLower) releasedTablesRef.current.delete(tNameLower);
        }, 10000);
      }

      toastr.success(
        tr("pos_msg_success"),
        res?.message || tr("pos_msg_order_success"),
      );

      setLastReceipt({
        ...payload,
        id: savedOrder?.id,
        order_number: savedOrder?.order_number || orderNumber,
        created_at: savedOrder?.created_at || new Date().toISOString(),
        customer_name:
          savedOrder?.customer?.name ||
          custObj?.name ||
          deliveryInfo.receiver_name ||
          tr("pos_walk_in"),
        customer_phone:
          savedOrder?.customer?.phone ||
          custObj?.phone ||
          deliveryInfo.receiver_phone ||
          "",
        delivery_fee: totals.deliveryFee,
        total_riel: totals.totalRiel,
        exchange_rate: exchangeRate,
        footer_note: posSettings.receipt_footer_note || "",
        paper_size: posSettings.paper_size || "80mm",
        delivery:
          savedOrder?.delivery ||
          (resolvedOrderType === "delivery" ? deliveryInfo : null),
      });

      clearCart();
      setIsPayOpen(false);
      setIsInvoiceOpen(true);
      setSelectedTableId(null);
      setIsTableStep(isTableEnabled);
      await Promise.all([
        fetchData(),
        isTableEnabled ? syncTelegramHoldsFromServer() : Promise.resolve(),
      ]);
    } catch (err) {
      console.error("Checkout error:", err);
      const errData = err?.response?.data;
      if (errData?.errors) {
        const msg = Object.values(errData.errors).flat().join(" | ");
        toastr.error(tr("pos_msg_data_err"), msg);
      } else {
        toastr.error(
          tr("pos_msg_error"),
          errData?.message || tr("pos_msg_order_fail"),
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <ToastrContainer />
      <div className="pos">
        <div className="pos-layout">
          {/* LEFT: Table Indicator, Customer & Cart */}
          <div className="pos-left">
            <div className="pos-cart-top">
              {orderType === "delivery" ? (
                <button
                  type="button"
                  className="pos-table-badge-btn selected"
                  onClick={() => {
                    if (isTableEnabled) {
                      setOrderType("dine_in");
                      setIsTableStep(true);
                    } else {
                      setOrderType("takeaway");
                    }
                  }}
                  title="Delivery Order (No Table Required)"
                >
                  <Truck size={13} />
                  <span>Delivery</span>
                </button>
              ) : isTableEnabled ? (
                <button
                  type="button"
                  className={`pos-table-badge-btn${
                    selectedTableObj ? " selected" : ""
                  }`}
                  onClick={() => setIsTableStep(true)}
                >
                  <Utensils size={13} />
                  <span>
                    {selectedTableObj ? selectedTableObj.name : "សូមជ្រើសរើសតុ"}
                  </span>
                </button>
              ) : (
                <span className="pos-table-badge-btn selected static">
                  <Store size={13} />
                  <span>លក់នៅបញ្ជរ (Counter)</span>
                </span>
              )}

              {/* CUSTOM SEARCHABLE CUSTOMER DROPDOWN */}
              <div className="pos-cust-box" ref={custDropdownRef}>
                <div className="pos-cust-picker">
                  <button
                    type="button"
                    className={`pos-cust-trigger${
                      isCustMenuOpen ? " open" : ""
                    }`}
                    onClick={() => setIsCustMenuOpen((prev) => !prev)}
                  >
                    <div className="pos-cust-trig-left">
                      <span className="pos-cust-mini-ava">
                        {selectedCustomerObj ? (
                          (selectedCustomerObj.name || "C")
                            .charAt(0)
                            .toUpperCase()
                        ) : (
                          <User size={12} />
                        )}
                      </span>
                      <span className="pos-cust-trig-text">
                        {selectedCustomerObj
                          ? `${selectedCustomerObj.name}${
                              selectedCustomerObj.phone
                                ? ` (${selectedCustomerObj.phone})`
                                : ""
                            }`
                          : tr("pos_walk_in")}
                      </span>
                    </div>
                    <ChevronDown size={14} className="pos-cust-trig-chev" />
                  </button>

                  {isCustMenuOpen && (
                    <div className="pos-cust-menu">
                      <div className="pos-cust-search-wrap">
                        <Search size={13} className="s-ico" />
                        <input
                          ref={custSearchInputRef}
                          type="text"
                          className="pos-cust-search-inp"
                          placeholder={tr(
                            "pos_search_cust_ph",
                            "ស្វែងរកឈ្មោះ ឬលេខទូរស័ព្ទ...",
                          )}
                          value={custSearchQuery}
                          onChange={(e) => setCustSearchQuery(e.target.value)}
                        />
                        {custSearchQuery && (
                          <button
                            type="button"
                            className="pos-cust-clear-s"
                            onClick={() => setCustSearchQuery("")}
                          >
                            <X size={12} />
                          </button>
                        )}
                      </div>

                      <div className="pos-cust-list">
                        <button
                          type="button"
                          className={`pos-cust-opt${
                            !selectedCustomer ? " active" : ""
                          }`}
                          onClick={() => {
                            setSelectedCustomer("");
                            setIsCustMenuOpen(false);
                          }}
                        >
                          <div className="pos-cust-opt-left">
                            <span className="pos-cust-ava">
                              <User size={14} />
                            </span>
                            <div className="pos-cust-meta">
                              <div className="pos-cust-opt-name">
                                {tr("pos_walk_in")}
                              </div>
                              <div className="pos-cust-opt-sub">
                                Default Guest
                              </div>
                            </div>
                          </div>
                          {!selectedCustomer && (
                            <Check
                              size={14}
                              style={{ color: "var(--teal-d)", flexShrink: 0 }}
                            />
                          )}
                        </button>

                        {filteredCustomers.length === 0 ? (
                          <div className="pos-cust-empty">
                            {tr("pos_no_cust_found", "រកមិនឃើញអតិថិជនទេ")}
                          </div>
                        ) : (
                          filteredCustomers.map((c) => {
                            const isSelected =
                              String(selectedCustomer) === String(c.id);
                            return (
                              <button
                                key={c.id}
                                type="button"
                                className={`pos-cust-opt${
                                  isSelected ? " active" : ""
                                }`}
                                onClick={() => {
                                  setSelectedCustomer(String(c.id));
                                  setIsCustMenuOpen(false);
                                }}
                              >
                                <div className="pos-cust-opt-left">
                                  <span className="pos-cust-ava">
                                    {(c.name || "C").charAt(0).toUpperCase()}
                                  </span>
                                  <div className="pos-cust-meta">
                                    <div className="pos-cust-opt-name">
                                      {c.name}
                                    </div>
                                    <div className="pos-cust-opt-sub">
                                      <span>
                                        {c.phone || c.email || "No phone"}
                                      </span>
                                      {c.points !== undefined &&
                                        c.points !== null && (
                                          <span className="pos-cust-pts">
                                            ★ {c.points} pts
                                          </span>
                                        )}
                                    </div>
                                  </div>
                                </div>
                                {isSelected && (
                                  <Check
                                    size={14}
                                    style={{
                                      color: "var(--teal-d)",
                                      flexShrink: 0,
                                    }}
                                  />
                                )}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="pos-add-cust-btn"
                  onClick={() => setIsAddCustOpen(true)}
                  title={tr("pos_add_cust_title")}
                >
                  <UserPlus size={16} />
                </button>
              </div>
            </div>

            <div className="pos-barcode-box">
              <span className="pos-barcode-ico-left">
                <Search size={16} />
              </span>
              <input
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                onKeyDown={handleBarcodeKeyDown}
                disabled={isWaitingForTable}
                placeholder={tr("pos_barcode_ph")}
              />
              <span className="pos-barcode-ico-right">
                <ScanBarcode size={16} />
              </span>
            </div>

            <div className="pos-cart-headers">
              <span>{tr("pos_col_item")}</span>
              <span style={{ textAlign: "right" }}>{tr("pos_col_price")}</span>
              <span style={{ textAlign: "center" }}>{tr("pos_col_disc")}</span>
              <span style={{ textAlign: "center" }}>{tr("pos_col_qty")}</span>
              <span style={{ textAlign: "right" }}>{tr("pos_col_total")}</span>
              <span />
            </div>

            <div className="pos-items-list">
              {isWaitingForTable ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "64px 20px",
                    color: "var(--muted)",
                    fontSize: 13,
                  }}
                >
                  សូមជ្រើសរើសតុដើម្បីចាប់ផ្ដើម
                </div>
              ) : cart.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "46px 20px",
                    color: "var(--muted)",
                  }}
                >
                  <ShoppingCart
                    size={36}
                    style={{ margin: "0 auto 10px", opacity: 0.35 }}
                  />
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                    {selectedTableObj
                      ? `${selectedTableObj.name} · `
                      : orderType === "delivery"
                        ? "Delivery · "
                        : ""}
                    {tr("pos_empty_cart")}
                  </div>
                  <div style={{ fontSize: 11.5, marginTop: 3, opacity: 0.8 }}>
                    {tr("pos_empty_cart_sub")}
                  </div>
                </div>
              ) : (
                cart.map((item) => {
                  const gross = item.price * item.quantity;
                  const discAmt =
                    (gross * Number(item.discount_pct || 0)) / 100;
                  const netLine = Math.max(gross - discAmt, 0);

                  return (
                    <div className="pos-item-row" key={item.id}>
                      <div style={{ minWidth: 0 }}>
                        <div className="pos-item-name" title={item.name}>
                          {item.name}
                        </div>
                        {discAmt > 0 && (
                          <div className="pos-item-sub">
                            {tr("pos_disc_badge")} -${discAmt.toFixed(2)}
                          </div>
                        )}
                      </div>

                      <div className="pos-item-price">
                        ${item.price.toFixed(2)}
                      </div>

                      <div>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          className="pos-item-disc-inp"
                          value={item.discount_pct || ""}
                          onChange={(e) =>
                            updateItemDiscount(item.id, e.target.value)
                          }
                          placeholder="0%"
                          title={tr("pos_col_disc")}
                        />
                      </div>

                      <div className="pos-item-qtybox">
                        <button
                          className="pos-qbtn"
                          onClick={() => updateQty(item.id, -1)}
                        >
                          <Minus size={10} />
                        </button>
                        <span
                          style={{
                            width: 22,
                            textAlign: "center",
                            fontWeight: 700,
                            fontSize: 12,
                          }}
                        >
                          {item.quantity}
                        </span>
                        <button
                          className="pos-qbtn"
                          onClick={() => updateQty(item.id, 1)}
                        >
                          <Plus size={10} />
                        </button>
                      </div>

                      <div className="pos-item-total">
                        ${netLine.toFixed(2)}
                      </div>

                      <button
                        className="pos-del-item"
                        onClick={() => removeFromCart(item.id)}
                        title={tr("pos_btn_clear")}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="pos-cart-footer">
              <div className="pos-summary-grid">
                <div className="pos-summary-cell">
                  <span>{tr("pos_total_items")}</span>
                  <b>
                    {totals.totalItems} (${totals.subtotal.toFixed(2)})
                  </b>
                </div>
                <div className="pos-summary-cell">
                  <span>{tr("pos_subtotal")}</span>
                  <b>${totals.subtotal.toFixed(2)}</b>
                </div>
                <div className="pos-summary-cell">
                  <span>{tr("pos_total_disc")}</span>
                  <b style={{ color: "var(--danger)" }}>
                    -${totals.discount.toFixed(2)}
                  </b>
                </div>
                <div className="pos-summary-cell">
                  <span>
                    {tr("pos_vat_label")} {Number(taxPct || 0)}%):
                  </span>
                  <b style={{ color: "var(--price-blue)" }}>
                    +${totals.tax.toFixed(2)}
                  </b>
                </div>
                {totals.serviceChargePct > 0 && (
                  <div
                    className="pos-summary-cell"
                    style={{ gridColumn: "1 / -1" }}
                  >
                    <span>Service Charge ({totals.serviceChargePct}%):</span>
                    <b style={{ color: "var(--teal-d)" }}>
                      +${totals.serviceChargeAmount.toFixed(2)}
                    </b>
                  </div>
                )}
              </div>

              <div className="pos-inline-inputs">
                <div className="pos-mini-fg">
                  <label>{tr("pos_order_disc_pct")}</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="pos-mini-inp"
                    value={discountPct}
                    onChange={(e) => setDiscountPct(e.target.value)}
                    placeholder="0%"
                  />
                </div>
                <div className="pos-mini-fg">
                  <label>{tr("pos_order_disc_usd")}</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="pos-mini-inp"
                    value={discountAmt}
                    onChange={(e) => setDiscountAmt(e.target.value)}
                    placeholder="$0.00"
                  />
                </div>
                <div className="pos-mini-fg">
                  <label>{tr("pos_tax_input")}</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    className="pos-mini-inp"
                    value={taxPct}
                    onChange={(e) => setTaxPct(e.target.value)}
                    placeholder="0%"
                  />
                </div>
              </div>

              <div className="pos-total-due">
                <span>{tr("pos_grand_total_due")}</span>
                <b>${totals.total.toFixed(2)}</b>
              </div>

              <div
                className="pos-action-grid"
                style={
                  !isTableEnabled
                    ? { gridTemplateColumns: "repeat(2, 1fr)" }
                    : undefined
                }
              >
                <button
                  type="button"
                  className="pos-act-btn cancel"
                  onClick={handleRequestCancel}
                  disabled={
                    isWaitingForTable ||
                    (!currentTableIsHeld && cart.length === 0)
                  }
                >
                  <Trash2 size={13} />{" "}
                  {currentTableIsHeld ? "Cancel Hold" : tr("pos_btn_clear")}
                </button>
                {isTableEnabled && (
                  <button
                    type="button"
                    className="pos-act-btn hold"
                    onClick={handleHoldTable}
                    disabled={
                      isWaitingForTable ||
                      !selectedTableObj ||
                      cart.length === 0
                    }
                  >
                    <PauseCircle size={13} /> Hold Table
                  </button>
                )}
                <button
                  type="button"
                  className="pos-act-btn hold"
                  onClick={handlePrintCheckBill}
                  disabled={cart.length === 0}
                >
                  <Printer size={13} /> {tr("pos_btn_print")}
                </button>
                <button
                  type="button"
                  className="pos-act-btn pay"
                  style={!isTableEnabled ? { gridColumn: "span 2" } : undefined}
                  onClick={handleOpenPay}
                  disabled={cart.length === 0}
                >
                  <CheckCircle2 size={15} /> {tr("pos_btn_pay")}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Step 1 = Table Grid; Step 2 = Products Grid */}
          <div className="pos-right">
            {isWaitingForTable ? (
              <PosTableGrid
                tables={tables}
                heldByTable={heldByTable}
                selectedTableId={selectedTableId}
                onSelectTable={handleSelectTableForOrder}
                onRefresh={fetchTables}
                tr={tr}
              />
            ) : (
              <>
                <div className="pos-cats-bar">
                  <button
                    className={`pos-cat-tab${
                      selectedCategory === "all" ? " on" : ""
                    }`}
                    onClick={() => setSelectedCategory("all")}
                  >
                    {tr("pos_all_cats")}
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      className={`pos-cat-tab${
                        String(selectedCategory) === String(cat.id) ? " on" : ""
                      }`}
                      onClick={() => setSelectedCategory(cat.id)}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>

                <div className="pos-prod-toolbar">
                  {orderType === "delivery" ? (
                    <button
                      type="button"
                      className="pos-cat-tab on"
                      style={{ height: 38, padding: "0 13px" }}
                      onClick={() => {
                        if (isTableEnabled) {
                          setOrderType("dine_in");
                          setIsTableStep(true);
                        } else {
                          setOrderType("takeaway");
                        }
                      }}
                    >
                      <Truck size={14} /> Delivery Order
                    </button>
                  ) : (
                    isTableEnabled && (
                      <button
                        type="button"
                        className="pos-cat-tab"
                        style={{ height: 38, padding: "0 13px" }}
                        onClick={() => setIsTableStep(true)}
                      >
                        <ArrowLeft size={14} /> ប្ដូរតុ (
                        {selectedTableObj?.name})
                      </button>
                    )
                  )}

                  <div className="pos-prod-search">
                    <Search size={16} />
                    <input
                      type="text"
                      placeholder={tr("pos_search_prod_ph")}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  <button
                    type="button"
                    className="pos-refresh-btn"
                    onClick={fetchData}
                    disabled={loading}
                    title={tr("pos_refresh")}
                  >
                    <RefreshCw
                      size={15}
                      className={loading ? "pos-spin-icon" : ""}
                    />
                  </button>
                </div>

                <div className="pos-products-grid">
                  {loading ? (
                    <ProductLoadingIndicator
                      text="LOADING..."
                      subText={tr(
                        "pos_loading_prods",
                        "កំពុងទាញយកបញ្ជីមុខទំនិញ...",
                      )}
                    />
                  ) : filteredProducts.length === 0 ? (
                    <div className="pos-empty-products">
                      {tr("pos_no_prods")}
                    </div>
                  ) : (
                    filteredProducts.map((p) => {
                      const img = resolveProductImage(p);
                      const price = Number(p.selling_price || p.price || 0);
                      const stock = Number(p.stock_quantity ?? p.stock ?? 0);
                      const inCartQty = cartQtyMap[p.id] || 0;

                      return (
                        <div
                          className={`pos-prod-card${
                            inCartQty > 0 ? " in-cart" : ""
                          }`}
                          key={p.id}
                          onClick={() => addToCart(p)}
                        >
                          <div className="pos-prod-imgwrap">
                            {inCartQty > 0 && (
                              <span className="pos-prod-qty-badge">
                                {inCartQty}
                              </span>
                            )}
                            <span className="pos-prod-stock-badge">
                              {tr("pos_stock_badge")} {stock}
                            </span>
                            <img
                              src={img || noneImage}
                              alt={p.name}
                              style={
                                !img
                                  ? {
                                      objectFit: "contain",
                                      padding: "16px",
                                      backgroundColor: "#ffffff",
                                    }
                                  : undefined
                              }
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = noneImage;
                                e.currentTarget.style.objectFit = "contain";
                                e.currentTarget.style.padding = "16px";
                                e.currentTarget.style.backgroundColor =
                                  "#ffffff";
                              }}
                            />
                          </div>
                          <div className="pos-prod-info">
                            <div className="pos-prod-name" title={p.name}>
                              {p.name}
                            </div>
                            <div className="pos-prod-price">
                              ${price.toFixed(2)}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* MODALS */}
        <CancelConfirmModal
          isOpen={isCancelConfirmOpen}
          onClose={() => setIsCancelConfirmOpen(false)}
          onConfirm={handleConfirmCancel}
          currentTableIsHeld={currentTableIsHeld}
          selectedTableObj={selectedTableObj}
          isTableEnabled={isTableEnabled}
        />

        <AddCustomerModal
          isOpen={isAddCustOpen}
          onClose={() => setIsAddCustOpen(false)}
          newCust={newCust}
          setNewCust={setNewCust}
          onSubmit={handleAddCustomer}
          tr={tr}
        />

        <PosPaymentModal
          isOpen={isPayOpen}
          onClose={() => setIsPayOpen(false)}
          totals={totals}
          paymentCalc={paymentCalc}
          receivedUsd={receivedUsd}
          setReceivedUsd={setReceivedUsd}
          receivedRiel={receivedRiel}
          setReceivedRiel={setReceivedRiel}
          paymentMethod={paymentMethod}
          setPaymentMethod={setPaymentMethod}
          discountPct={discountPct}
          setDiscountPct={setDiscountPct}
          discountAmt={discountAmt}
          setDiscountAmt={setDiscountAmt}
          taxPct={taxPct}
          setTaxPct={setTaxPct}
          allowDebt={allowDebt}
          setAllowDebt={setAllowDebt}
          orderType={orderType}
          deliveryInfo={deliveryInfo}
          setDeliveryInfo={setDeliveryInfo}
          expenses={expenses}
          onOpenMap={() => setIsMapOpen(true)}
          onQuickCash={handleQuickCash}
          onCheckout={() => handleCheckout(null)}
          onBakongPaid={(txData) => {
            if (!submitting) {
              handleCheckout(txData);
            }
          }}
          submitting={submitting}
          tr={tr}
        />

        <DeliveryMapPicker
          isOpen={isMapOpen}
          onClose={() => setIsMapOpen(false)}
          initialLat={deliveryInfo.customer_lat}
          initialLng={deliveryInfo.customer_lng}
          onSelectLocation={({ lat, lng, address }) => {
            setDeliveryInfo((prev) => ({
              ...prev,
              customer_lat: lat,
              customer_lng: lng,
              delivery_address: address || prev.delivery_address,
            }));
          }}
        />

        {/* <PosInvoiceModal
          isOpen={isInvoiceOpen}
          onClose={() => setIsInvoiceOpen(false)}
          invoiceData={lastReceipt}
          shopInfo={effectiveShopInfo}
          autoPrint={Boolean(posSettings.auto_print_receipt)}
        /> */}
        <PosInvoiceModal
          isOpen={isInvoiceOpen}
          onClose={() => {
            setIsInvoiceOpen(false);
            setAutoPrintNext(false);
          }}
          invoiceData={lastReceipt}
          shopInfo={effectiveShopInfo}
          autoPrint={autoPrintNext}
        />
      </div>
    </Layout>
  );
}
