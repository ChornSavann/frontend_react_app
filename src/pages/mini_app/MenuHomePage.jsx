import React from "react";
import {
  Search,
  Plus,
  Minus,
  Loader2,
  X,
  Layers,
  Tag,
  LayoutGrid,
  SlidersHorizontal,
} from "lucide-react";
import { CircleAvatar, ProductImage } from "./MiniAppMedia";
import { priceOf, qtyText, stockOf } from "./miniAppHelpers";
import { resolveProductImage } from "../../services/api";

export default function MenuHomePage({
  searchInputRef,
  productsSectionRef,
  tableName,
  search,
  onSearchChange,
  loading,
  categoryOptions,
  brandOptions,
  selectedCategory,
  selectedBrand,
  onSelectCategory,
  onSelectBrand,
  onOpenCategoryModal,
  onClearFilters,
  filteredProducts,
  cartQty,
  onAddToOrder,
  onChangeQty,
}) {
  return (
    <main className="tgo-feed">
      <div className="tgo-search-sticky">
        <div className="tgo-search-pill">
          <Search size={18} color="#6b7280" />
          <input
            ref={searchInputRef}
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="តើអ្នកចង់ញ៉ាំ ឬទិញអ្វីដែរ?"
          />
          {search ? (
            <button
              type="button"
              style={{ all: "unset", cursor: "pointer", color: "#6b7280" }}
              onClick={() => onSearchChange("")}
            >
              <X size={16} />
            </button>
          ) : (
            <SlidersHorizontal size={16} color="#16a34a" />
          )}
        </div>
      </div>

      <div className="tgo-banner">
        <div>
          <h2>
            Welcome to
            <br />
            {tableName}
          </h2>
          <p>កម្ម៉ង់ភ្លាម ទទួលបានភ្លាមនៅតុរបស់អ្នក</p>
          <button
            type="button"
            className="tgo-banner-btn"
            onClick={() => searchInputRef.current?.focus()}
          >
            កម្ម៉ង់ឥឡូវនេះ
          </button>
        </div>
        <div className="tgo-banner-art">🥗</div>
      </div>

      {categoryOptions.length > 0 && (
        <div className="tgo-cat-card">
          <div className="tgo-cat-row">
            <button
              type="button"
              className={`tgo-cat-item${selectedCategory === "ALL" ? " on" : ""}`}
              onClick={() => onSelectCategory("ALL")}
            >
              <div className="tgo-cat-circle">
                <LayoutGrid size={20} />
              </div>
              <span>ទាំងអស់</span>
            </button>
            {categoryOptions.map((cat) => (
              <button
                key={cat.name}
                type="button"
                className={`tgo-cat-item${selectedCategory === cat.name ? " on" : ""}`}
                onClick={() =>
                  onSelectCategory((prev) =>
                    prev === cat.name ? "ALL" : cat.name,
                  )
                }
              >
                <div className="tgo-cat-circle">
                  <CircleAvatar
                    src={cat.image}
                    fallback={cat.name.slice(0, 2)}
                  />
                </div>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="tgo-more-btn"
            onClick={onOpenCategoryModal}
          >
            <Layers size={14} color="#16a34a" /> មើលប្រភេទទាំងអស់ (
            {categoryOptions.length})
          </button>
        </div>
      )}

      {brandOptions.length > 0 && (
        <section>
          <div className="tgo-sec-h">
            <h3>ម៉ាកពេញនិយម (Brands)</h3>
            {selectedBrand !== "ALL" && (
              <button type="button" onClick={() => onSelectBrand("ALL")}>
                ទាំងអស់
              </button>
            )}
          </div>
          <div className="tgo-brand-row">
            {brandOptions.map((br) => (
              <button
                key={br.name}
                type="button"
                className={`tgo-brand-item${selectedBrand === br.name ? " on" : ""}`}
                onClick={() =>
                  onSelectBrand((prev) => (prev === br.name ? "ALL" : br.name))
                }
              >
                <div className="tgo-brand-circle">
                  <CircleAvatar src={br.image} fallback={<Tag size={16} />} />
                </div>
                <span>{br.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section ref={productsSectionRef}>
        <div className="tgo-sec-h">
          <h3>មុខទំនិញ ({filteredProducts.length})</h3>
          {(search ||
            selectedCategory !== "ALL" ||
            selectedBrand !== "ALL") && (
            <button type="button" onClick={onClearFilters}>
              សម្អាត Filter
            </button>
          )}
        </div>

        {loading ? (
          <div
            style={{ textAlign: "center", padding: 36, color: "var(--muted)" }}
          >
            <Loader2
              size={24}
              className="tgo-spin"
              style={{ margin: "0 auto 6px" }}
            />
            កំពុងទាញយកមុខទំនិញ...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: 28,
              color: "var(--muted)",
              fontSize: 13,
            }}
          >
            មិនមានមុខទំនិញត្រូវនឹងការស្វែងរកទេ
          </div>
        ) : (
          <div className="tgo-grid">
            {filteredProducts.map((p) => {
              const pr = priceOf(p);
              const name = p.name || p.title || `#${p.id}`;
              const inCart = cartQty[String(p.id)] || 0;
              const stock = stockOf(p);
              return (
                <div
                  key={p.id}
                  className={`tgo-pcard${inCart > 0 ? " in" : ""}`}
                >
                  <div className="tgo-pimg" onClick={() => onAddToOrder(p)}>
                    <ProductImage src={resolveProductImage(p)} name={name} />
                    <span className={`tgo-pstock${stock <= 0 ? " out" : ""}`}>
                      ស្តុក {qtyText(stock)}
                    </span>
                    {inCart > 0 && (
                      <span className="tgo-pqty">{qtyText(inCart)}</span>
                    )}
                  </div>
                  <div className="tgo-pinfo">
                    <div className="tgo-pname">{name}</div>
                    <div className="tgo-prow">
                      <span className="tgo-price">${pr.toFixed(2)}</span>
                      {inCart > 0 ? (
                        <div className="tgo-stepper">
                          <button
                            type="button"
                            onClick={() => onChangeQty(p.id, -1)}
                          >
                            <Minus size={12} />
                          </button>
                          <span>{qtyText(inCart)}</span>
                          <button
                            type="button"
                            onClick={() => onChangeQty(p.id, 1)}
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="tgo-add"
                          onClick={() => onAddToOrder(p)}
                        >
                          <Plus size={16} strokeWidth={2.5} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
