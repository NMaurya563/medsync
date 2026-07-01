import { useState } from "react";
import { ArrowRight, Search, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { FeaturePage, Badge, Button, Card } from "./_shared";
import { useAddToCart, useCart, useProducts } from "../services/hooks";
import { formatINR } from "../lib/utils";
export function MedicineCatalogPage() {
  const products = useProducts();
  const cart = useCart();
  const add = useAddToCart();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All products");
  const data = products.data ?? [];
  const categories = [
    "All products",
    ...Array.from(new Set(data.map((item) => item.category))),
  ];
  const filtered = data.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) &&
      (category === "All products" || item.category === category),
  );
  const cartCount = (cart.data ?? []).reduce(
    (total, item) => total + item.quantity,
    0,
  );
  return (
    <>
      <FeaturePage
        eyebrow="MEDICINE STORE"
        title="Sample medicine catalogue"
        description="Test search and cart controls. Products and prices are sample records, not offers for sale."
        action={
          <Link to="/cart" className="button button-secondary">
            <ShoppingCart size={17} /> Cart{" "}
            <span className="cart-count">{cartCount}</span>
          </Link>
        }
      />
      <div className="catalog-toolbar">
        <div className="large-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search medicines, vitamins, and care essentials"
            aria-label="Search medicines"
          />
        </div>
        <div className="filter-pills">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={category === item ? "selected" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      {products.isLoading ? (
        <div className="loading-state">Loading the medicine store...</div>
      ) : (
        <div className="catalog-grid">
          {filtered.map((product) => (
            <Card className="product-card" key={product.id}>
              <Link to={`/medicine/${product.id}`} className="product-image">
                <span>
                  {product.name.split(" ")[0].slice(0, 2).toUpperCase()}
                </span>
                {product.prescription && (
                  <Badge tone="coral">Prescription</Badge>
                )}
              </Link>
              <span className="eyebrow">{product.category}</span>
              <h3>{product.name}</h3>
              <p>{product.unit}</p>
              <div className="product-meta">
                <strong>{formatINR(product.price)}</strong>
              </div>
              <Button
                type="button"
                className="full-button"
                variant="secondary"
                onClick={() => add.mutate(product.id)}
                disabled={add.isPending}
              >
                Add to cart <ArrowRight size={15} />
              </Button>
            </Card>
          ))}
        </div>
      )}
      {!products.isLoading && filtered.length === 0 ? (
        <div className="empty-state">
          <strong>No medicines match that search.</strong>
          <span>Try another name or category.</span>
        </div>
      ) : null}
    </>
  );
}
