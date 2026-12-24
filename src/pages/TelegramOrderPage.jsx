import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
import {
  ShoppingBag,
  Search,
  Utensils,
  X,
  History,
  BellRing,
  Home,
  LayoutGrid,
  ChevronDown,
} from "lucide-react";
import MiniInvoiceModal from "../components/MiniInvoiceModal";
import { listproduct } from "../services/productService";
import { listTables } from "../services/tableService";
import api, { resolveProductImage } from "../services/api";
import { miniAppCss } from "./mini_app/miniApp.css";
import {
  CUSTOMER_HISTORY_KEY,
  DEFAULT_TABLES,
  SHOP_INFO,
  brandImageOf,
  brandOf,
  categoryImageOf,
  categoryOf,
  extractList,
  getClientSessionId,
  loadCustomerHistory,
  makeOrderNo,
  priceOf,
  qtyText,
  supportsTgFeature,
} from "./mini_app/miniAppHelpers";
import { CircleAvatar } from "./mini_app/MiniAppMedia";
import TableSelectPage from "./mini_app/TableSelectPage";
import MenuHomePage from "./mini_app/MenuHomePage";
import CartSheet from "./mini_app/CartSheet";
import OrdersHistorySheet from "./mini_app/OrdersHistorySheet";
import SentReceiptPage from "./mini_app/SentReceiptPage";

export default function TelegramOrderPage() {
  const sessionIdRef = useRef(getClientSessionId());
  const prevLockedTableRef = useRef("");
  const autoSelectedOnceRef = useRef(false);
  const searchInputRef = useRef(null);
  const productsSectionRef = useRef(null);

  const [view, setView] = useState("table");
  const [activeNav, setActiveNav] = useState("home");
  const [tables, setTables] = useState(DEFAULT_TABLES);
  const [tableName, setTableName] = useState("");
  const [lockingTable, setLockingTable] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedBrand, setSelectedBrand] = useState("ALL");
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [note, setNote] = useState("");

  const [cart, setCart] = useState([]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cancellingOrderNo, setCancellingOrderNo] = useState(null);
  const [sentReceipt, setSentReceipt] = useState(null);

  const [readyAlert, setReadyAlert] = useState(null);
  const notifiedOrdersRef = useRef(new Set());

  const [myOrders, setMyOrders] = useState(() => loadCustomerHistory());
  const [historyOpen, setHistoryOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [receiptSlipData, setReceiptSlipData] = useState(null);

  useEffect(() => {
    const wa = window.Telegram?.WebApp;
    if (wa) {
      wa.ready();
      wa.expand();
      const u = wa.initDataUnsafe?.user;
      if (u) {
        const full = [u.first_name, u.last_name].filter(Boolean).join(" ");
        if (full) setCustomerName((prev) => prev || full);
      }
    }
  }, []);

  useEffect(() => {
    const vv = window.visualViewport;
    const isTextInput = (el) => {
      if (!el) return false;
      const tag = el.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || el.isContentEditable;
    };

    const syncKeyboard = () => {
      if (isTextInput(document.activeElement)) {
        setKeyboardOpen(true);
        return;
      }
      if (vv) {
        const diff = (window.outerHeight || window.innerHeight) - vv.height;
        setKeyboardOpen(diff > 140);
      } else {
        setKeyboardOpen(false);
      }
    };

    const onFocusIn = (e) => {
      if (isTextInput(e.target)) {
        setKeyboardOpen(true);
      }
    };

    const onFocusOut = () => {
      setTimeout(() => {
        if (!isTextInput(document.activeElement)) {
          setKeyboardOpen(false);
          setActiveNav((prev) => (prev === "search" ? "home" : prev));
        }
      }, 140);
    };

    vv?.addEventListener("resize", syncKeyboard);
    vv?.addEventListener("scroll", syncKeyboard);
    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("focusout", onFocusOut, true);

    return () => {
      vv?.removeEventListener("resize", syncKeyboard);
      vv?.removeEventListener("scroll", syncKeyboard);
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("focusout", onFocusOut, true);
    };
  }, []);

  useEffect(() => {
    if (!sentReceipt) return;
    const wa = window.Telegram?.WebApp;
    const canUseBackButton = supportsTgFeature(wa, "6.1", wa?.BackButton);
    const onTgBack = () => {
      try {
        wa?.BackButton?.show?.();
      } catch {
        // ignore
      }
    };
    if (canUseBackButton) {
      try {
        wa.BackButton.show();
        wa.BackButton.onClick(onTgBack);
      } catch {
        // ignore
      }
    }
    window.history.pushState({ tgSentReceipt: true }, "", window.location.href);
    const onPopState = () => {
      window.history.pushState(
        { tgSentReceipt: true },
        "",
        window.location.href,
      );
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
      if (canUseBackButton) {
        try {
          wa.BackButton.offClick(onTgBack);
          wa.BackButton.hide();
        } catch {
          // ignore
        }
      }
    };
  }, [sentReceipt]);

  const fetchMenuAndTables = useCallback(async () => {
    try {
      const res = await api.get("/public/tg-orders/menu", {
        params: { session_id: sessionIdRef.current },
      });
      const tblList = res?.data?.tables || [];
      const prodList = res?.data?.products || [];
      if (tblList.length > 0) setTables(tblList);
      if (prodList.length > 0) setProducts(prodList);
      return tblList;
    } catch {
      const [tblRes, prodRes] = await Promise.all([
        listTables({ active_only: true }).catch(() => []),
        listproduct().catch(() => []),
      ]);
      const tblList = extractList(tblRes);
      const prodList = extractList(prodRes);
      if (tblList.length > 0) setTables(tblList);
      setProducts(prodList);
      return tblList;
    } finally {
      setLoading(false);
    }
  }, []);

  const releaseTableLock = useCallback(async (targetName) => {
    if (!targetName) return;
    try {
      await api.post("/public/tg-orders/unlock-table", {
        table_name: targetName,
        session_id: sessionIdRef.current,
      });
    } catch {
      // ignore
    }
  }, []);

  const ownedPendingTables = useMemo(
    () =>
      new Set(
        myOrders
          .filter((o) => o.status === "pending" && o.table_name)
          .map((o) => String(o.table_name).toLowerCase()),
      ),
    [myOrders],
  );

  const handleSelectTable = useCallback(
    async (tb, isAuto = false) => {
      if (!tb || lockingTable) return;
      const isOwned = ownedPendingTables.has(String(tb.name).toLowerCase());
      if (tb.isBusy && !isOwned) return;

      const prevTable = tableName;
      setTableName(tb.name);
      if (isOwned) return;

      setLockingTable(true);
      try {
        if (
          prevLockedTableRef.current &&
          prevLockedTableRef.current !== tb.name
        ) {
          await releaseTableLock(prevLockedTableRef.current);
        }
        await api.post("/public/tg-orders/lock-table", {
          table_name: tb.name,
          session_id: sessionIdRef.current,
        });
        prevLockedTableRef.current = tb.name;
      } catch (err) {
        if (!isAuto) {
          alert(
            err?.response?.data?.message ||
              `តុ ${tb.name} ទើបត្រូវបានភ្ញៀវផ្សេងជ្រើសរើសមុនបន្តិច!`,
          );
        }
        setTableName(prevTable === tb.name ? "" : prevTable);
        await fetchMenuAndTables();
      } finally {
        setLockingTable(false);
      }
    },
    [
      lockingTable,
      ownedPendingTables,
      tableName,
      releaseTableLock,
      fetchMenuAndTables,
    ],
  );

  useEffect(() => {
    const onUnload = () => {
      const locked = prevLockedTableRef.current;
      if (!locked) return;
      const base = String(api?.defaults?.baseURL || "").replace(/\/+$/, "");
      if (!base) return;
      try {
        navigator.sendBeacon?.(
          `${base}/public/tg-orders/unlock-table`,
          new Blob(
            [
              JSON.stringify({
                table_name: locked,
                session_id: sessionIdRef.current,
              }),
            ],
            { type: "application/json" },
          ),
        );
      } catch {
        // ignore
      }
    };
    window.addEventListener("pagehide", onUnload);
    return () => window.removeEventListener("pagehide", onUnload);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryTable = params.get("table") || params.get("table_name") || "";
    if (queryTable) setTableName(queryTable);

    fetchMenuAndTables();
    const timer = setInterval(fetchMenuAndTables, 4000);
    return () => clearInterval(timer);
  }, [fetchMenuAndTables]);

  const categoryOptions = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      const cat = categoryOf(p);
      if (!cat) return;
      const prev = map.get(cat) || { name: cat, count: 0, image: "" };
      prev.count += 1;
      if (!prev.image)
        prev.image = categoryImageOf(p) || resolveProductImage(p) || "";
      map.set(cat, prev);
    });
    return Array.from(map.values());
  }, [products]);

  const brandOptions = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      const br = brandOf(p);
      if (!br) return;
      const prev = map.get(br) || { name: br, count: 0, image: "" };
      prev.count += 1;
      if (!prev.image)
        prev.image = brandImageOf(p) || resolveProductImage(p) || "";
      map.set(br, prev);
    });
    return Array.from(map.values());
  }, [products]);

  const selectableTables = useMemo(
    () =>
      tables.map((tb) => {
        const nameStr = typeof tb === "string" ? tb : tb?.name || "";
        const rawStatus = String(tb?.status || "available").toLowerCase();
        const isHeld = rawStatus === "hold";
        const isOccupied = rawStatus === "occupied" || rawStatus === "reserved";
        const isLockedByOther = Boolean(tb?.locked_by_other);
        const isOwnedPending = ownedPendingTables.has(nameStr.toLowerCase());
        const isBusy = isHeld || isOccupied || isLockedByOther;

        let busyLabel = "ទំនេរ";
        if (isOwnedPending && isHeld) busyLabel = "តុអ្នក";
        else if (isLockedByOther) busyLabel = "កំពុងរើស";
        else if (isHeld) busyLabel = "Hold";
        else if (isOccupied) busyLabel = "ជាប់ភ្ញៀវ";

        return {
          ...(typeof tb === "object" ? tb : { id: nameStr, name: nameStr }),
          name: nameStr,
          isBusy,
          isOwnedPending,
          busyKind: isOwnedPending
            ? "owned"
            : isOccupied
              ? "occupied"
              : isHeld || isLockedByOther
                ? "hold"
                : "free",
          busyLabel,
        };
      }),
    [tables, ownedPendingTables],
  );

  useEffect(() => {
    if (!myOrders.length || !selectableTables.length) return;
    const completedList = [];
    const remainingOrders = [];
    myOrders.forEach((ord) => {
      if (ord.status !== "pending") return;
      const matchedTbl = selectableTables.find(
        (t) =>
          String(t.name).toLowerCase() ===
          String(ord.table_name || "").toLowerCase(),
      );
      const createdMs = new Date(ord.created_at || 0).getTime();
      if (matchedTbl && !matchedTbl.isBusy && Date.now() - createdMs > 4000) {
        completedList.push(ord);
      } else {
        remainingOrders.push(ord);
      }
    });

    if (completedList.length > 0) {
      setMyOrders(remainingOrders);
      localStorage.setItem(
        CUSTOMER_HISTORY_KEY,
        JSON.stringify(remainingOrders),
      );
      const latestDone = completedList[0];
      if (
        sentReceipt &&
        completedList.some((o) => o.order_no === sentReceipt.order_no)
      ) {
        setSentReceipt(null);
      }
      if (!notifiedOrdersRef.current.has(latestDone.order_no)) {
        notifiedOrdersRef.current.add(latestDone.order_no);
        setReadyAlert({
          order_no: latestDone.order_no,
          table_name: latestDone.table_name,
          total: latestDone.total,
        });
        const wa = window.Telegram?.WebApp;
        if (supportsTgFeature(wa, "6.1", wa?.HapticFeedback)) {
          try {
            wa.HapticFeedback.notificationOccurred("success");
          } catch {
            // ignore
          }
        }
      }
    }
  }, [selectableTables, myOrders, sentReceipt]);

  useEffect(() => {
    if (!readyAlert) return;
    const t = setTimeout(() => setReadyAlert(null), 8000);
    return () => clearTimeout(t);
  }, [readyAlert]);

  useEffect(() => {
    if (loading || lockingTable || !selectableTables.length) return;
    const current = selectableTables.find(
      (tb) => String(tb.name).toLowerCase() === String(tableName).toLowerCase(),
    );
    const isMyPendingTable =
      tableName && ownedPendingTables.has(String(tableName).toLowerCase());

    if ((!current || current.isBusy) && !isMyPendingTable) {
      if (tableName) {
        setTableName("");
        prevLockedTableRef.current = "";
      }
      if (!autoSelectedOnceRef.current) {
        const firstFree = selectableTables.find((tb) => !tb.isBusy);
        if (firstFree) {
          autoSelectedOnceRef.current = true;
          handleSelectTable(firstFree, true);
        }
      }
    }
  }, [
    selectableTables,
    tableName,
    loading,
    lockingTable,
    handleSelectTable,
    ownedPendingTables,
  ]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const cat = categoryOf(p);
      const br = brandOf(p);
      if (selectedCategory !== "ALL" && cat !== selectedCategory) return false;
      if (selectedBrand !== "ALL" && br !== selectedBrand) return false;
      if (!q) return true;
      return [p.name, p.title, p.sku, p.barcode, cat, br].some((v) =>
        String(v ?? "")
          .toLowerCase()
          .includes(q),
      );
    });
  }, [products, search, selectedCategory, selectedBrand]);

  const cartQty = useMemo(() => {
    const m = {};
    cart.forEach((it) => {
      m[String(it.id)] = it.qty;
    });
    return m;
  }, [cart]);

  const addToOrder = (p) => {
    const unitPrice = priceOf(p);
    const name = p.name || p.title || `Product #${p.id}`;
    const sku = p.sku || p.barcode || `ID #${p.id}`;
    const image = resolveProductImage(p);
    setCart((prev) => {
      const idx = prev.findIndex((it) => String(it.id) === String(p.id));
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          qty: next[idx].qty + 1,
          image: next[idx].image || image,
        };
        return next;
      }
      return [
        ...prev,
        { id: p.id, name, sku, image, price: unitPrice, qty: 1 },
      ];
    });
  };

  const changeQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((it) =>
          String(it.id) === String(id) ? { ...it, qty: it.qty + delta } : it,
        )
        .filter((it) => it.qty > 0),
    );
  };

  const totalQty = useMemo(
    () => cart.reduce((s, it) => s + Number(it.qty || 1), 0),
    [cart],
  );
  const subtotal = useMemo(
    () =>
      cart.reduce(
        (s, it) => s + Number(it.price || 0) * Number(it.qty || 1),
        0,
      ),
    [cart],
  );

  const openReceiptForOrder = (ord) => {
    if (!ord) return;
    const rawItems = Array.isArray(ord.items) ? ord.items : [];
    const mappedItems = rawItems.map((it, idx) => {
      const qty = Number(it.qty ?? it.quantity ?? 1);
      const unitPrice = Number(it.price ?? it.unit_price ?? 0);
      return {
        product_id: it.id ?? idx + 1,
        product_name: it.name || `Item #${idx + 1}`,
        unit_price: Number(unitPrice.toFixed(2)),
        quantity: qty,
        total_price: Number((unitPrice * qty).toFixed(2)),
      };
    });
    const sub = Number(
      ord.subtotal ?? mappedItems.reduce((s, i) => s + i.total_price, 0),
    );
    const tot = Number(ord.total ?? sub);

    setReceiptSlipData({
      is_check_bill: true,
      order_number: ord.order_no,
      invoice_number: `RCP-${ord.order_no}`,
      created_at: ord.created_at || new Date().toISOString(),
      customer_name: ord.customer_name || "Telegram Customer",
      customer_phone: ord.customer_phone || "",
      order_type: "pos_hold",
      table_name: ord.table_name || null,
      subtotal: Number(sub.toFixed(2)),
      discount_amount: 0,
      tax_amount: 0,
      delivery_fee: 0,
      total_amount: Number(tot.toFixed(2)),
      payment_method: "HOLD / PAY AT COUNTER",
      amount_paid: 0,
      change_amount: 0,
      items: mappedItems,
    });
    setHistoryOpen(false);
    setActiveNav("home");
    setReceiptModalOpen(true);
  };

  const handleCustomerSendOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const matchedTable =
      selectableTables.find(
        (t) => String(t.name).toLowerCase() === String(tableName).toLowerCase(),
      ) || (tableName ? { id: null, name: tableName, isBusy: false } : null);

    const isMyPendingTable =
      matchedTable &&
      ownedPendingTables.has(String(matchedTable.name).toLowerCase());

    if (!matchedTable || (matchedTable.isBusy && !isMyPendingTable)) {
      alert("សូមជ្រើសរើសតុទំនេរជាមុនសិន!");
      setView("table");
      setActiveNav("table");
      return;
    }

    const existingPending = myOrders.find(
      (o) =>
        o.status === "pending" &&
        String(o.table_name).toLowerCase() ===
          String(matchedTable.name).toLowerCase(),
    );

    setSubmitting(true);
    try {
      const orderNo = existingPending?.order_no || makeOrderNo();
      const isAppend = Boolean(existingPending);

      await api.post("/public/tg-orders", {
        session_id: sessionIdRef.current,
        order_number: orderNo,
        is_append: isAppend,
        table_id: typeof matchedTable.id === "number" ? matchedTable.id : null,
        table_name: matchedTable.name,
        customer_name: customerName.trim() || "Telegram Customer",
        customer_phone: customerPhone.trim() || "000000000",
        note: note.trim()
          ? `[Telegram] ${note.trim()}`
          : isAppend
            ? "Added more items via Telegram Mini App"
            : "Ordered via Telegram Mini App",
        subtotal: Number(subtotal.toFixed(2)),
        total_amount: Number(subtotal.toFixed(2)),
        items: cart.map((it) => ({
          product_id: it.id,
          product_name: it.name,
          unit_price: Number(it.price || 0),
          quantity: Number(it.qty || 1),
          total_price: Number(
            (Number(it.price || 0) * Number(it.qty || 1)).toFixed(2),
          ),
        })),
      });

      const mergedItems = isAppend
        ? [...(existingPending.items || []), ...cart]
        : cart;
      const mergedSubtotal = isAppend
        ? Number(existingPending.subtotal || 0) + subtotal
        : subtotal;

      const localReceipt = {
        order_no: orderNo,
        order_type: "pos_hold",
        table_name: matchedTable.name,
        status: "pending",
        customer_name: customerName.trim() || "Telegram Customer",
        customer_phone: customerPhone.trim(),
        subtotal: mergedSubtotal,
        total: mergedSubtotal,
        items: mergedItems,
        created_at: existingPending?.created_at || new Date().toISOString(),
      };

      const nextHistory = [
        localReceipt,
        ...myOrders.filter(
          (o) =>
            o.status === "pending" &&
            String(o.table_name).toLowerCase() !==
              String(matchedTable.name).toLowerCase(),
        ),
      ];
      setMyOrders(nextHistory);
      localStorage.setItem(CUSTOMER_HISTORY_KEY, JSON.stringify(nextHistory));
      setTables((prev) =>
        prev.map((tb) =>
          String(tb.name).toLowerCase() ===
          String(matchedTable.name).toLowerCase()
            ? { ...tb, status: "hold" }
            : tb,
        ),
      );
      prevLockedTableRef.current = "";
      setSentReceipt(localReceipt);
      setCart([]);
      setNote("");
      setSheetOpen(false);
      setActiveNav("home");
    } catch (err) {
      alert(
        err?.response?.data?.message ||
          "មិនអាចផ្ញើ Order បានទេ សូមព្យាយាមម្តងទៀត!",
      );
      fetchMenuAndTables();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelOrder = async (ord) => {
    if (!ord?.order_no) return;
    if (
      !window.confirm(
        `តើអ្នកពិតជាចង់បោះបង់ការកម្ម៉ង់ ${ord.order_no} (${ord.table_name}) មែនទេ?`,
      )
    )
      return;
    setCancellingOrderNo(ord.order_no);
    try {
      await api.post(`/public/tg-orders/${ord.order_no}/complete-hold`);
      const nextHistory = myOrders.filter(
        (item) => item.order_no !== ord.order_no,
      );
      setMyOrders(nextHistory);
      localStorage.setItem(CUSTOMER_HISTORY_KEY, JSON.stringify(nextHistory));
      if (sentReceipt?.order_no === ord.order_no) setSentReceipt(null);
      const freshTables = await fetchMenuAndTables();
      const targetTbl = freshTables.find(
        (t) =>
          String(t.name).toLowerCase() ===
          String(ord.table_name || "").toLowerCase(),
      );
      if (targetTbl) {
        const isHeld = String(targetTbl.status || "").toLowerCase() === "hold";
        const isOcc = ["occupied", "reserved"].includes(
          String(targetTbl.status || "").toLowerCase(),
        );
        if (!isHeld && !isOcc && !targetTbl.locked_by_other) {
          await handleSelectTable({ ...targetTbl, isBusy: false }, true);
        }
      }
    } catch (err) {
      alert(
        err?.response?.data?.message ||
          "មិនអាចបោះបង់ Order បានទេ សូមព្យាយាមម្តងទៀត!",
      );
    } finally {
      setCancellingOrderNo(null);
    }
  };

  const handleClearHistory = () => {
    if (!window.confirm("តើអ្នកពិតជាចង់លុបប្រវត្តិការកម្ម៉ង់ទាំងអស់មែនទេ?"))
      return;
    setMyOrders([]);
    localStorage.removeItem(CUSTOMER_HISTORY_KEY);
  };

  const getItemImage = (it) => {
    if (it?.image) return it.image;
    const found = products.find((p) => String(p.id) === String(it?.id));
    return found ? resolveProductImage(found) : "";
  };

  const initials = (customerName || "Guest").trim().charAt(0).toUpperCase();

  if (sentReceipt) {
    return (
      <>
        <style>{miniAppCss}</style>
        <SentReceiptPage
          receipt={sentReceipt}
          isCancelling={cancellingOrderNo === sentReceipt.order_no}
          shopInfo={SHOP_INFO}
          receiptModalOpen={receiptModalOpen}
          receiptSlipData={receiptSlipData}
          onCloseReceiptModal={() => setReceiptModalOpen(false)}
          onOpenReceipt={openReceiptForOrder}
          onOrderMore={(tbl) => {
            setTableName(tbl);
            setSentReceipt(null);
            setView("home");
            setActiveNav("home");
          }}
          onCancelOrder={handleCancelOrder}
        />
      </>
    );
  }

  if (view === "table") {
    return (
      <div className="tgo" style={{ paddingBottom: 32 }}>
        <style>{miniAppCss}</style>
        <TableSelectPage
          selectableTables={selectableTables}
          tableName={tableName}
          lockingTable={lockingTable}
          customerName={customerName}
          customerPhone={customerPhone}
          onCustomerNameChange={setCustomerName}
          onCustomerPhoneChange={setCustomerPhone}
          onSelectTable={handleSelectTable}
          onEnterMenu={() => {
            setView("home");
            setActiveNav("home");
          }}
        />
      </div>
    );
  }

  return (
    <div className={`tgo${keyboardOpen ? " kb-open" : ""}`}>
      <style>{miniAppCss}</style>

      {readyAlert && (
        <div className="tgo-toast" role="alert">
          <BellRing size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 13.5 }}>
              បានរៀបចំ និងគិតលុយរួចរាល់!
            </div>
            <div style={{ fontSize: 12, opacity: 0.95 }}>
              {readyAlert.order_no} ({readyAlert.table_name}) · $
              {Number(readyAlert.total || 0).toFixed(2)}
            </div>
          </div>
          <button
            type="button"
            style={{ all: "unset", cursor: "pointer" }}
            onClick={() => setReadyAlert(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}

      <header className="tgo-app-head">
        <div className="tgo-app-head-in">
          <div className="tgo-profile">
            <div className="tgo-avatar">{initials}</div>
            <div style={{ minWidth: 0 }}>
              <div className="tgo-uname">{customerName || "ភ្ញៀវកិត្តិយស"}</div>
              <button
                type="button"
                className="tgo-uloc"
                onClick={() => {
                  setView("table");
                  setActiveNav("table");
                }}
              >
                <span>
                  តុ: <strong>{tableName || "ជ្រើសតុ"}</strong>
                </span>
                <ChevronDown size={13} />
              </button>
            </div>
          </div>

          <div className="tgo-head-icons">
            <button
              type="button"
              className="tgo-ico-btn"
              onClick={() => {
                if (totalQty > 0) {
                  setActiveNav("cart");
                  setSheetOpen(true);
                }
              }}
              aria-label="Cart"
            >
              <ShoppingBag size={18} />
              {totalQty > 0 && (
                <span className="tgo-ico-badge is-cart">
                  {qtyText(totalQty)}
                </span>
              )}
            </button>
            <button
              type="button"
              className="tgo-ico-btn"
              onClick={() => {
                setActiveNav("activity");
                setHistoryOpen(true);
              }}
              aria-label="Orders"
            >
              <History size={18} />
              {myOrders.length > 0 && (
                <span className="tgo-ico-badge">{myOrders.length}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      <MenuHomePage
        searchInputRef={searchInputRef}
        productsSectionRef={productsSectionRef}
        tableName={tableName}
        search={search}
        onSearchChange={setSearch}
        loading={loading}
        categoryOptions={categoryOptions}
        brandOptions={brandOptions}
        selectedCategory={selectedCategory}
        selectedBrand={selectedBrand}
        onSelectCategory={setSelectedCategory}
        onSelectBrand={setSelectedBrand}
        onOpenCategoryModal={() => setCategoryModalOpen(true)}
        onClearFilters={() => {
          setSearch("");
          setSelectedCategory("ALL");
          setSelectedBrand("ALL");
        }}
        filteredProducts={filteredProducts}
        cartQty={cartQty}
        onAddToOrder={addToOrder}
        onChangeQty={changeQty}
      />

      {/* <nav className="tgo-bnav">
        <button
          type="button"
          className={`tgo-bnav-btn${activeNav === "home" ? " on" : ""}`}
          onClick={() => {
            setActiveNav("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <Home size={20} />
          <span>Home</span>
        </button>
        <button
          type="button"
          className={`tgo-bnav-btn${activeNav === "table" ? " on" : ""}`}
          onClick={() => {
            setActiveNav("table");
            setView("table");
          }}
        >
          <Utensils size={20} />
          <span>តុ</span>
        </button>
        <button
          type="button"
          className={`tgo-bnav-btn${activeNav === "search" ? " on" : ""}`}
          onClick={() => {
            setActiveNav("search");
            setKeyboardOpen(true);
            searchInputRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
            setTimeout(() => searchInputRef.current?.focus(), 120);
          }}
        >
          <Search size={20} />
          <span>Search</span>
        </button>
        <button
          type="button"
          className={`tgo-bnav-btn${activeNav === "activity" ? " on" : ""}`}
          onClick={() => {
            setActiveNav("activity");
            setHistoryOpen(true);
          }}
        >
          <History size={20} />
          {myOrders.length > 0 && <span className="tgo-bnav-dot" />}
          <span>Activity</span>
        </button>
        <button
          type="button"
          className={`tgo-bnav-btn${activeNav === "cart" ? " on" : ""}`}
          onClick={() => {
            if (totalQty > 0) {
              setActiveNav("cart");
              setSheetOpen(true);
            } else {
              setActiveNav("table");
              setView("table");
            }
          }}
        >
          <ShoppingBag size={20} />
          {totalQty > 0 && (
            <span className="tgo-bnav-dot" style={{ background: "#16a34a" }} />
          )}
          <span>Cart {totalQty > 0 ? `(${qtyText(totalQty)})` : ""}</span>
        </button>
      </nav> */}
      <nav className="tgo-bnav">
        <button
          type="button"
          className={`tgo-bnav-btn${activeNav === "home" ? " on" : ""}`}
          onClick={() => {
            setActiveNav("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <Home size={20} />
          <span>Home</span>
        </button>

        <button
          type="button"
          className={`tgo-bnav-btn${activeNav === "menu" ? " on" : ""}`}
          onClick={() => {
            setActiveNav("menu");
            productsSectionRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }}
        >
          <LayoutGrid size={20} />
          <span>Menu</span>
        </button>

        <button
          type="button"
          className={`tgo-bnav-btn${activeNav === "search" ? " on" : ""}`}
          onClick={() => {
            setActiveNav("search");
            setKeyboardOpen(true);
            searchInputRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
            setTimeout(() => searchInputRef.current?.focus(), 120);
          }}
        >
          <Search size={20} />
          <span>Search</span>
        </button>

        <button
          type="button"
          className={`tgo-bnav-btn${activeNav === "activity" ? " on" : ""}`}
          onClick={() => {
            setActiveNav("activity");
            setHistoryOpen(true);
          }}
        >
          <History size={20} />
          {myOrders.length > 0 && <span className="tgo-bnav-dot" />}
          <span>Activity</span>
        </button>

        <button
          type="button"
          className={`tgo-bnav-btn${activeNav === "cart" ? " on" : ""}`}
          onClick={() => {
            if (totalQty > 0) {
              setActiveNav("cart");
              setSheetOpen(true);
            } else {
              setActiveNav("home");
              productsSectionRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }
          }}
        >
          <ShoppingBag size={20} />
          {totalQty > 0 && (
            <span className="tgo-bnav-dot" style={{ background: "#16a34a" }} />
          )}
          <span>Cart {totalQty > 0 ? `(${qtyText(totalQty)})` : ""}</span>
        </button>
      </nav>

      {categoryModalOpen && (
        <div className="tgo-ovl" onClick={() => setCategoryModalOpen(false)}>
          <div className="tgo-sheet" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800 }}>
                ប្រភេទទាំងអស់ ({categoryOptions.length})
              </h3>
              <button
                type="button"
                style={{ all: "unset", cursor: "pointer" }}
                onClick={() => setCategoryModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="tgo-cat-grid">
              <button
                type="button"
                className={`tgo-cat-tile${selectedCategory === "ALL" ? " on" : ""}`}
                onClick={() => {
                  setSelectedCategory("ALL");
                  setSelectedBrand("ALL");
                  setCategoryModalOpen(false);
                  productsSectionRef.current?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
              >
                <div className="tgo-cat-tile-ico">
                  <LayoutGrid size={16} />
                </div>
                <div className="tgo-cat-tile-txt">
                  <b>ទាំងអស់</b>
                  <small>{products.length} មុខ</small>
                </div>
              </button>

              {categoryOptions.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  className={`tgo-cat-tile${selectedCategory === cat.name ? " on" : ""}`}
                  onClick={() => {
                    setSelectedCategory(cat.name);
                    setSelectedBrand("ALL");
                    setCategoryModalOpen(false);
                    productsSectionRef.current?.scrollIntoView({
                      behavior: "smooth",
                    });
                  }}
                >
                  <div className="tgo-cat-tile-ico">
                    <CircleAvatar
                      src={cat.image}
                      fallback={cat.name.slice(0, 2)}
                    />
                  </div>
                  <div className="tgo-cat-tile-txt">
                    <b>{cat.name}</b>
                    <small>{cat.count} មុខ</small>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <CartSheet
        isOpen={sheetOpen}
        onClose={() => {
          setSheetOpen(false);
          setActiveNav("home");
        }}
        tableName={tableName}
        cart={cart}
        note={note}
        onNoteChange={setNote}
        subtotal={subtotal}
        submitting={submitting}
        isOwnedPendingTable={ownedPendingTables.has(
          String(tableName).toLowerCase(),
        )}
        getItemImage={getItemImage}
        onChangeQty={changeQty}
        onSubmit={handleCustomerSendOrder}
      />

      <OrdersHistorySheet
        isOpen={historyOpen}
        onClose={() => {
          setHistoryOpen(false);
          setActiveNav("home");
        }}
        orders={myOrders}
        cancellingOrderNo={cancellingOrderNo}
        onClearHistory={handleClearHistory}
        onCancelOrder={handleCancelOrder}
        onOpenReceipt={openReceiptForOrder}
      />

      <MiniInvoiceModal
        isOpen={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        invoiceData={receiptSlipData}
        shopInfo={SHOP_INFO}
      />
    </div>
  );
}
