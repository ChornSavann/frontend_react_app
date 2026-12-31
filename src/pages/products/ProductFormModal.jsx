import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  X,
  Upload,
  Sparkles,
  Save,
  Plus,
  Pencil,
  AlertCircle,
  Loader2,
  TrendingUp,
  Search,
  ChevronDown,
  Check,
} from "lucide-react";
import {
  createProduct,
  updateProduct,
  getCategories,
  getBrands,
  getUnits,
} from "../../services/productService";

// Helper សម្រាប់ទាញយក Array ចេញពីគ្រប់ទម្រង់ JSON របស់ Laravel
const extractArray = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.categories)) return res.categories;
  if (Array.isArray(res?.brands)) return res.brands;
  if (Array.isArray(res?.units)) return res.units;
  return [];
};

// បញ្ចូលទិន្នន័យពី API និងទិន្នន័យដែលមានស្រាប់ (មិនឱ្យជាន់ ID គ្នា)
const mergeById = (arr1 = [], arr2 = []) => {
  const map = new Map();
  [...arr1, ...arr2].forEach((item) => {
    if (item && item.id) map.set(item.id, item);
  });
  return Array.from(map.values());
};

const modernModalCss = `
/* ---------- Compact Modern Product Modal ---------- */
.pm-overlay {
  position: fixed; inset: 0; z-index: 1500;
  background: rgba(11, 38, 34, 0.52);
  backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px);
  display: grid; place-items: center; padding: 12px;
  animation: pm-fade .16s ease-out both;
}
@keyframes pm-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes pm-pop {
  from { opacity: 0; transform: translateY(8px) scale(.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.pm {
  width: 100%; max-width: 620px; max-height: 90vh;
  background: #ffffff; border-radius: 18px;
  display: flex; flex-direction: column; overflow: hidden;
  border: 1px solid rgba(23, 111, 101, 0.14);
  box-shadow: 0 24px 60px -18px rgba(9, 43, 39, 0.45);
  font-family: 'Plus Jakarta Sans', 'Noto Sans Khmer', -apple-system, sans-serif;
  animation: pm-pop .2s cubic-bezier(.16, 1, .3, 1) both;
}
.pm *, .pm *::before, .pm *::after { box-sizing: border-box; }

/* Header */
.pm-head {
  padding: 13px 18px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  background: linear-gradient(135deg, #167a6c 0%, #0d4f47 100%);
  color: #fff;
}
.pm-head-l { display: flex; align-items: center; gap: 11px; min-width: 0; }
.pm-ico {
  width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
  display: grid; place-items: center;
  background: #c8f169; color: #0f3733;
  box-shadow: 0 4px 10px -4px rgba(0, 0, 0, 0.25);
}
.pm-head h3 { margin: 0; font-size: 15.5px; font-weight: 700; color: #fff; line-height: 1.25; }
.pm-head p {
  margin: 1px 0 0; font-size: 11.5px; color: rgba(255, 255, 255, 0.8);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.pm-close {
  width: 30px; height: 30px; border-radius: 8px; border: none;
  background: rgba(255, 255, 255, 0.14); color: #fff;
  display: grid; place-items: center; cursor: pointer; flex-shrink: 0;
  transition: background .16s, transform .15s;
}
.pm-close:hover { background: rgba(255, 255, 255, 0.26); transform: rotate(90deg); }

/* Body & Slim Scrollbar */
.pm-body {
  padding: 12px 16px; overflow-y: auto; flex: 1;
  display: flex; flex-direction: column; gap: 10px;
  background: #f6faf8;
}
.pm-body::-webkit-scrollbar { width: 5px; }
.pm-body::-webkit-scrollbar-track { background: transparent; }
.pm-body::-webkit-scrollbar-thumb { background: #c3dbd4; border-radius: 99px; }
.pm-body::-webkit-scrollbar-thumb:hover { background: #98bdb3; }

/* Section Cards */
.pm-sec {
  background: #fff; border: 1px solid #e2eeea; border-radius: 12px;
  padding: 11px 14px;
}
.pm-sec h4 {
  margin: 0 0 8px; font-size: 12.5px; font-weight: 700; color: #0f3733;
  display: flex; align-items: center; gap: 7px;
}
.pm-sec h4::before {
  content: ""; width: 3px; height: 12px; border-radius: 99px;
  background: #1f8a7d;
}

.pm-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
.pm-grid.c3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.pm-full { grid-column: 1 / -1; }

.pm-lab {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 4px; font-size: 12px; font-weight: 600; color: #2b504a;
}
.pm-lab em { color: #d92d20; font-style: normal; margin-left: 2px; }
.pm-link {
  all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 3px;
  font-size: 11px; font-weight: 700; color: #176f65;
  padding: 1px 6px; border-radius: 5px; background: #e8f5f1;
  transition: background .15s;
}
.pm-link:hover { background: #d4ebe4; }

/* Inputs */
.pm-in {
  width: 100%; height: 35px; padding: 0 10px;
  border: 1px solid #d0e2dc; border-radius: 9px;
  background: #fbfdfd; color: #0f3733; font-size: 13px;
  font-family: inherit; outline: none;
  transition: border-color .15s, box-shadow .15s, background .15s;
}
textarea.pm-in { height: auto; padding: 7px 10px; resize: vertical; min-height: 48px; }
.pm-in::placeholder { color: #8aa39e; }
.pm-in:hover { border-color: #b2d1c7; }
.pm-in:focus, .ss-trigger[aria-expanded="true"] {
  background: #fff; border-color: #1f8a7d;
  box-shadow: 0 0 0 2.5px rgba(31, 138, 125, 0.14);
}

.pm-money { position: relative; }
.pm-money span {
  position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
  font-weight: 700; font-size: 12.5px; color: #5b7873;
}
.pm-money .pm-in { padding-left: 23px; }

/* Searchable Select */
.ss-wrap { position: relative; width: 100%; }
.ss-trigger {
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
  cursor: pointer; text-align: left; width: 100%; user-select: none;
}
.ss-trigger-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
.ss-trigger-placeholder { color: #8aa39e; }
.ss-chev { flex-shrink: 0; color: #5f7d77; transition: transform .18s ease; }
.ss-chev.open { transform: rotate(180deg); }
.ss-menu {
  position: absolute; left: 0; right: 0; top: calc(100% + 4px); z-index: 60;
  background: #fff; border: 1px solid #cce0da; border-radius: 10px;
  box-shadow: 0 14px 28px -10px rgba(15, 55, 51, 0.25);
  overflow: hidden; animation: pm-pop .14s ease-out both;
}
.ss-search-box {
  display: flex; align-items: center; gap: 6px; padding: 6px 9px;
  border-bottom: 1px solid #e6f0ed; background: #f6faf8;
}
.ss-search-in {
  border: none; outline: none; background: transparent; width: 100%;
  font-size: 12.5px; color: #0f3733; font-family: inherit;
}
.ss-list { max-height: 180px; overflow-y: auto; padding: 3px; }
.ss-list::-webkit-scrollbar { width: 4px; }
.ss-list::-webkit-scrollbar-thumb { background: #cfe2dc; border-radius: 99px; }
.ss-opt {
  width: 100%; display: flex; align-items: center; justify-content: space-between;
  gap: 6px; padding: 6px 9px; border: none; background: transparent;
  border-radius: 7px; font-size: 12.5px; color: #26514b; text-align: left;
  cursor: pointer; font-family: inherit; transition: background .12s ease;
}
.ss-opt:hover { background: #eef6f3; color: #0f3733; }
.ss-opt.selected { background: #dff1ea; color: #176f65; font-weight: 600; }
.ss-empty { padding: 10px; text-align: center; font-size: 12px; color: #6c8782; }

/* Margin Note */
.pm-note {
  margin-top: 8px; display: flex; align-items: center; gap: 7px;
  font-size: 11.5px; color: #5b7873;
}
.pm-chip {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 2px 9px; border-radius: 99px; font-weight: 700;
}
.pm-chip.good { background: #e8f5d6; color: #3f6212; }
.pm-chip.bad { background: #fdeceb; color: #b42318; }

/* Image Upload */
.pm-drop {
  display: flex; align-items: center; gap: 12px;
  padding: 9px 11px; border: 1.5px dashed #c4ddd6; border-radius: 11px;
  background: #f9fcfb;
}
.pm-thumb {
  width: 56px; height: 56px; border-radius: 10px; overflow: hidden;
  background: #e9f3f0; color: #5d7e78; flex-shrink: 0;
  display: grid; place-items: center;
}
.pm-thumb img { width: 100%; height: 100%; object-fit: cover; }
.pm-drop-t { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.pm-drop-t b { font-size: 12.5px; color: #0f3733; }
.pm-drop-t small { font-size: 11.5px; color: #64827d; }
.pm-drop-b { display: flex; gap: 6px; margin-top: 4px; }
.pm-file { position: absolute; inset: 0; opacity: 0; cursor: pointer; }

/* Switch */
.pm-switch {
  display: flex; align-items: center; gap: 10px; cursor: pointer;
  padding: 9px 13px; background: #fff; border: 1px solid #e2eeea;
  border-radius: 12px;
}
.pm-switch input { display: none; }
.pm-track {
  width: 38px; height: 21px; border-radius: 99px; background: #c9d9d4;
  position: relative; flex-shrink: 0; transition: background .2s ease;
}
.pm-track::after {
  content: ""; width: 15px; height: 15px; border-radius: 50%;
  background: #fff; position: absolute; top: 3px; left: 3px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.18);
  transition: transform .2s ease;
}
.pm-switch input:checked + .pm-track { background: #1f8a7d; }
.pm-switch input:checked + .pm-track::after { transform: translateX(17px); }
.pm-switch b { display: block; font-size: 12.5px; color: #0f3733; }
.pm-switch small { font-size: 11.5px; color: #64827d; }

/* Footer */
.pm-foot {
  padding: 11px 18px; background: #fff; border-top: 1px solid #e2eeea;
  display: flex; justify-content: flex-end; gap: 8px;
}
.pm-btn {
  height: 35px; padding: 0 15px; border-radius: 9px;
  border: 1px solid #cfe3dd; background: #fff; color: #26514b;
  font-size: 12.5px; font-weight: 700; font-family: inherit;
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  cursor: pointer; transition: background .15s, transform .12s;
}
.pm-btn.sm { height: 28px; padding: 0 10px; font-size: 11.5px; border-radius: 7px; }
.pm-btn:hover:not(:disabled) { background: #f2f8f6; }
.pm-btn:active:not(:disabled) { transform: scale(.97); }
.pm-btn.primary {
  border: none; color: #fff;
  background: linear-gradient(135deg, #219687 0%, #146a60 100%);
  box-shadow: 0 6px 14px -5px rgba(20, 106, 96, 0.45);
}
.pm-btn.primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #26a494 0%, #115a52 100%);
}
.pm-btn:disabled { opacity: .65; cursor: not-allowed; }
.pm-err {
  display: flex; align-items: center; gap: 7px; padding: 8px 11px;
  border-radius: 9px; background: #fff1f0; border: 1px solid #fcd5cf;
  color: #b42318; font-size: 12.5px; font-weight: 600;
}
.pm-spin { animation: pm-rot .75s linear infinite; }
@keyframes pm-rot { to { transform: rotate(360deg); } }

@media (max-width: 600px) {
  .pm-grid, .pm-grid.c3 { grid-template-columns: 1fr; }
}
`;

function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder = "-- ជ្រើសរើស --",
  searchPlaceholder = "ស្វែងរក...",
  required = false,
  getLabel = (o) => o.name,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef(null);
  const searchRef = useRef(null);

  const selected = useMemo(
    () => options.find((o) => String(o.id) === String(value)),
    [options, value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) =>
      String(getLabel(o) || "")
        .toLowerCase()
        .includes(q),
    );
  }, [options, query, getLabel]);

  useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(() => searchRef.current?.focus(), 20);
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    const onEsc = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc, true);
    };
  }, [open]);

  const selectValue = (val) => {
    onChange(val);
    setOpen(false);
    setQuery("");
  };

  return (
    <div className="ss-wrap" ref={wrapRef}>
      {required && (
        <input
          tabIndex={-1}
          value={value || ""}
          onChange={() => {}}
          required
          style={{
            position: "absolute",
            opacity: 0,
            pointerEvents: "none",
            width: 0,
            height: 0,
          }}
        />
      )}

      <button
        type="button"
        className="pm-in ss-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span
          className={`ss-trigger-text${selected ? "" : " ss-trigger-placeholder"}`}
        >
          {selected ? getLabel(selected) : placeholder}
        </span>
        <ChevronDown
          size={15}
          className={`ss-chev${open ? " open" : ""}`}
        />
      </button>

      {open && (
        <div className="ss-menu">
          <div className="ss-search-box">
            <Search size={13} color="#5f7d77" style={{ flexShrink: 0 }} />
            <input
              ref={searchRef}
              type="text"
              className="ss-search-in"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
            />
          </div>
          <div className="ss-list">
            <button
              type="button"
              className={`ss-opt${!value ? " selected" : ""}`}
              onClick={() => selectValue("")}
            >
              <span>{placeholder}</span>
              {!value && <Check size={13} />}
            </button>

            {filtered.length === 0 ? (
              <div className="ss-empty">រកមិនឃើញទិន្នន័យ</div>
            ) : (
              filtered.map((item) => {
                const isSel = String(item.id) === String(value);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`ss-opt${isSel ? " selected" : ""}`}
                    onClick={() => selectValue(item.id)}
                  >
                    <span>{getLabel(item)}</span>
                    {isSel && <Check size={13} />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const NONE = [];
const EMPTY = {
  name: "",
  description: "",
  category_id: "",
  brand_id: "",
  unit_id: "",
  sku: "",
  barcode: "",
  cost_price: "",
  selling_price: "",
  alert_quantity: "10",
  is_active: 1,
};
const makeSku = () => {
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `SKU-${d}-${Math.floor(1000 + Math.random() * 9000)}`;
};
const makeBarcode = () =>
  `P-${Math.floor(10000000 + Math.random() * 90000000)}`;

export default function ProductFormModal({
  mode = "create",
  isOpen,
  product,
  onClose,
  onSuccess,
  existingCategories = NONE,
  existingBrands = NONE,
  existingUnits = NONE,
}) {
  const isEdit = mode === "edit";
  const [form, setForm] = useState(EMPTY);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [units, setUnits] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg("");
    setImageFile(null);
    if (isEdit && product) {
      setForm({
        name: product.name || "",
        description: product.description || "",
        category_id: product.category_id ?? product.category?.id ?? "",
        brand_id: product.brand_id ?? product.brand?.id ?? "",
        unit_id: product.unit_id ?? product.unit?.id ?? "",
        sku: product.sku || "",
        barcode: product.barcode || "",
        cost_price: product.cost_price ?? "",
        selling_price: product.selling_price ?? "",
        alert_quantity: product.alert_quantity ?? "10",
        is_active: Number(product.is_active ?? 1) === 1 ? 1 : 0,
      });
      setImagePreview(product.image_url || null);
    } else {
      setForm({ ...EMPTY, sku: makeSku(), barcode: makeBarcode() });
      setImagePreview(null);
    }
  }, [isOpen, isEdit, product]);

  useEffect(() => {
    if (!isOpen) return undefined;
    setCategories(existingCategories);
    setBrands(existingBrands);
    setUnits(existingUnits);
    let cancelled = false;
    (async () => {
      try {
        const [c, b, u] = await Promise.all([
          getCategories(),
          getBrands(),
          getUnits(),
        ]);
        if (cancelled) return;
        setCategories(mergeById(extractArray(c), existingCategories));
        setBrands(mergeById(extractArray(b), existingBrands));
        setUnits(mergeById(extractArray(u), existingUnits));
      } catch (err) {
        console.error("Error loading dropdown data:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOpen, existingCategories, existingBrands, existingUnits]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (checked ? 1 : 0) : value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const undoImage = () => {
    setImageFile(null);
    setImagePreview(isEdit ? product?.image_url || null : null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEdit && !product?.id) return;
    setSubmitting(true);
    setErrorMsg("");
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("description", form.description || "");
      fd.append("category_id", form.category_id);
      if (form.brand_id) fd.append("brand_id", form.brand_id);
      if (form.unit_id) fd.append("unit_id", form.unit_id);
      fd.append("sku", form.sku);
      fd.append("barcode", form.barcode || "");
      fd.append("cost_price", form.cost_price);
      fd.append("selling_price", form.selling_price);
      fd.append("alert_quantity", form.alert_quantity || 0);
      fd.append("is_active", form.is_active ? 1 : 0);
      if (isEdit) {
        if (
          product.stock_quantity !== undefined &&
          product.stock_quantity !== null
        )
          fd.append("stock_quantity", product.stock_quantity);
      } else {
        fd.append("stock_quantity", 0);
      }
      if (imageFile) fd.append("image", imageFile);

      if (isEdit) await updateProduct(product.id, fd);
      else await createProduct(fd);

      onSuccess?.();
      onClose?.();
    } catch (err) {
      if (err?.errors) {
        const first = Object.values(err.errors)[0];
        setErrorMsg(Array.isArray(first) ? first[0] : String(first));
      } else {
        setErrorMsg(
          err?.message ||
            (isEdit
              ? "បរាជ័យក្នុងការកែប្រែទំនិញ"
              : "បរាជ័យក្នុងការបង្កើតទំនិញថ្មី"),
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || (isEdit && !product)) return null;

  const cost = parseFloat(form.cost_price);
  const sell = parseFloat(form.selling_price);
  const showMargin = Number.isFinite(cost) && Number.isFinite(sell) && sell > 0;
  const profit = sell - cost;
  const margin = showMargin ? (profit / sell) * 100 : 0;
  const Icon = isEdit ? Pencil : Plus;

  return (
    <div className="pm-overlay">
      <style>{modernModalCss}</style>
      <form
        className="pm"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? "Edit product" : "Create product"}
      >
        <div className="pm-head">
          <div className="pm-head-l">
            <div className="pm-ico">
              <Icon size={18} strokeWidth={2.2} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3>{isEdit ? "កែប្រែព័ត៌មានទំនិញ" : "បន្ថែមទំនិញថ្មី"}</h3>
              <p>
                {isEdit
                  ? `${product.name} · ស្តុកបច្ចុប្បន្ន ${product.stock_quantity ?? 0} ${product.unit?.short_name || ""}`
                  : "បំពេញព័ត៌មានទំនិញ (ស្តុកត្រូវបន្ថែមតាមរយៈការទិញចូល Purchase)"}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="pm-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <div className="pm-body">
          {errorMsg && (
            <div className="pm-err" role="alert">
              <AlertCircle size={15} />
              <span>{errorMsg}</span>
            </div>
          )}

          <section className="pm-sec">
            <h4>ព័ត៌មានទូទៅ</h4>
            <div className="pm-grid">
              <div className="pm-full">
                <div className="pm-lab">
                  <span>
                    ឈ្មោះទំនិញ (Product Name)<em>*</em>
                  </span>
                </div>
                <input
                  className="pm-in"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="ឧ. Coca Cola 330ml"
                  autoFocus
                />
              </div>
              <div className="pm-full">
                <div className="pm-lab">
                  <span>ការពិពណ៌នា (Description)</span>
                </div>
                <textarea
                  className="pm-in"
                  name="description"
                  rows={2}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="បញ្ចូលព័ត៌មានលម្អិតអំពីទំនិញ..."
                />
              </div>
            </div>
          </section>

          <section className="pm-sec">
            <h4>ចាត់ថ្នាក់</h4>
            <div className="pm-grid c3">
              <div>
                <div className="pm-lab">
                  <span>
                    ប្រភេទ (Category)<em>*</em>
                  </span>
                </div>
                <SearchableSelect
                  options={categories}
                  value={form.category_id}
                  onChange={(val) =>
                    setForm((prev) => ({ ...prev, category_id: val }))
                  }
                  placeholder="-- ជ្រើសរើស --"
                  searchPlaceholder="ស្វែងរកប្រភេទ..."
                  required
                />
              </div>
              <div>
                <div className="pm-lab">
                  <span>ម៉ាក (Brand)</span>
                </div>
                <SearchableSelect
                  options={brands}
                  value={form.brand_id}
                  onChange={(val) =>
                    setForm((prev) => ({ ...prev, brand_id: val }))
                  }
                  placeholder="-- ជ្រើសរើស --"
                  searchPlaceholder="ស្វែងរកម៉ាក..."
                />
              </div>
              <div>
                <div className="pm-lab">
                  <span>
                    ឯកតា (Unit)<em>*</em>
                  </span>
                </div>
                <SearchableSelect
                  options={units}
                  value={form.unit_id}
                  onChange={(val) =>
                    setForm((prev) => ({ ...prev, unit_id: val }))
                  }
                  placeholder="-- ជ្រើសរើស --"
                  searchPlaceholder="ស្វែងរកឯកតា..."
                  required
                  getLabel={(u) =>
                    `${u.name}${
                      u.short_name && u.short_name !== u.name
                        ? ` (${u.short_name})`
                        : ""
                    }`
                  }
                />
              </div>
            </div>
          </section>

          <section className="pm-sec">
            <h4>លេខកូដ</h4>
            <div className="pm-grid">
              <div>
                <div className="pm-lab">
                  <span>
                    SKU<em>*</em>
                  </span>
                  <button
                    type="button"
                    className="pm-link"
                    onClick={() => setForm((p) => ({ ...p, sku: makeSku() }))}
                  >
                    <Sparkles size={12} /> បង្កើតថ្មី
                  </button>
                </div>
                <input
                  className="pm-in"
                  type="text"
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  required
                  placeholder="SKU-20261113-1161"
                />
              </div>
              <div>
                <div className="pm-lab">
                  <span>Barcode</span>
                  <button
                    type="button"
                    className="pm-link"
                    onClick={() =>
                      setForm((p) => ({ ...p, barcode: makeBarcode() }))
                    }
                  >
                    <Sparkles size={12} /> បង្កើតថ្មី
                  </button>
                </div>
                <input
                  className="pm-in"
                  type="text"
                  name="barcode"
                  value={form.barcode}
                  onChange={handleChange}
                  placeholder="P-68513963"
                />
              </div>
            </div>
          </section>

          <section className="pm-sec">
            <h4>តម្លៃ និងស្តុក</h4>
            <div className="pm-grid c3">
              <div>
                <div className="pm-lab">
                  <span>
                    តម្លៃដើម (Cost)<em>*</em>
                  </span>
                </div>
                <div className="pm-money">
                  <span>$</span>
                  <input
                    className="pm-in"
                    type="number"
                    step="0.01"
                    min="0"
                    name="cost_price"
                    value={form.cost_price}
                    onChange={handleChange}
                    required
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div>
                <div className="pm-lab">
                  <span>
                    តម្លៃលក់ (Selling)<em>*</em>
                  </span>
                </div>
                <div className="pm-money">
                  <span>$</span>
                  <input
                    className="pm-in"
                    type="number"
                    step="0.01"
                    min="0"
                    name="selling_price"
                    value={form.selling_price}
                    onChange={handleChange}
                    required
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div>
                <div className="pm-lab">
                  <span>កម្រិតព្រមានស្តុក (Alert)</span>
                </div>
                <input
                  className="pm-in"
                  type="number"
                  step="0.01"
                  min="0"
                  name="alert_quantity"
                  value={form.alert_quantity}
                  onChange={handleChange}
                />
              </div>
            </div>
            {showMargin && (
              <div className="pm-note">
                <span className={`pm-chip ${profit >= 0 ? "good" : "bad"}`}>
                  <TrendingUp size={12} /> {profit >= 0 ? "+" : "-"}$
                  {Math.abs(profit).toFixed(2)} ចំណេញ · {margin.toFixed(0)}%
                </span>
                <span>ក្នុងមួយឯកតា</span>
              </div>
            )}
          </section>

          <section className="pm-sec">
            <h4>រូបភាពទំនិញ</h4>
            <div className="pm-drop">
              <div className="pm-thumb">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <Upload size={20} />
                )}
              </div>
              <div className="pm-drop-t">
                <b>
                  {imageFile
                    ? imageFile.name
                    : isEdit
                      ? "ជ្រើសរើសរូបថ្មីបើចង់ប្តូរ"
                      : "ផ្ទុករូបភាពឡើង"}
                </b>
                <small>
                  {isEdit
                    ? "ទុកដដែលប្រសិនបើមិនចង់ប្តូររូបភាពចាស់"
                    : "JPG, PNG, WEBP (មិនលើស 2MB)"}
                </small>
                <div className="pm-drop-b">
                  <label
                    className="pm-btn sm"
                    style={{ cursor: "pointer", position: "relative" }}
                  >
                    <Upload size={13} /> ជ្រើសរើសរូបភាព
                    <input
                      className="pm-file"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </label>
                  {imageFile && (
                    <button
                      type="button"
                      className="pm-btn sm"
                      onClick={undoImage}
                    >
                      មិនយក
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          <label className="pm-switch">
            <input
              type="checkbox"
              name="is_active"
              checked={Number(form.is_active) === 1}
              onChange={handleChange}
            />
            <span className="pm-track" />
            <span>
              <b>ដាក់ឱ្យដំណើរការលក់ (Active)</b>
              <small>ទំនិញនឹងបង្ហាញក្នុង POS និង Catalog</small>
            </span>
          </label>
        </div>

        <div className="pm-foot">
          <button type="button" className="pm-btn" onClick={onClose}>
            បោះបង់
          </button>
          <button
            type="submit"
            className="pm-btn primary"
            disabled={submitting}
          >
            {submitting ? (
              <Loader2 size={14} className="pm-spin" />
            ) : (
              <Save size={14} />
            )}
            {submitting
              ? "កំពុងរក្សាទុក..."
              : isEdit
                ? "រក្សាទុកការកែប្រែ"
                : "រក្សាទុកទំនិញ"}
          </button>
        </div>
      </form>
    </div>
  );
}