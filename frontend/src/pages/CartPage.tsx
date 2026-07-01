import { ArrowRight, Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { FeaturePage, Card } from "./_shared";
import { useCart, useSetCartQuantity } from "../services/hooks";
import { formatINR } from "../lib/utils";
export function CartPage() {
  const cart = useCart();
  const setQuantity = useSetCartQuantity();
  const items = cart.data ?? [];
  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  return (
    <>
      <FeaturePage
        eyebrow="MEDICINE STORE"
        title="Your cart"
        description="Review your essentials before checkout."
      />
      {cart.isLoading ? (
        <div className="loading-state">Loading your cart...</div>
      ) : items.length === 0 ? (
        <Card className="empty-state">
          <strong>Your cart is ready for something useful.</strong>
          <span>Add medicines from the store to begin.</span>
          <Link to="/marketplace" className="button button-secondary">
            Browse medicines
          </Link>
        </Card>
      ) : (
        <div className="checkout-layout">
          <Card>
            <div className="section-heading">
              <h2>{items.length} items</h2>
              <span className="muted">Verified pharmacy partner</span>
            </div>
            {items.map((item) => (
              <div className="cart-row" key={item.product.id}>
                <div className="product-thumb">
                  {item.product.name.slice(0, 1)}
                </div>
                <div>
                  <strong>{item.product.name}</strong>
                  <p>
                    {item.product.unit} · {formatINR(item.product.price)}
                  </p>
                </div>
                <div className="quantity">
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() =>
                      setQuantity.mutate({
                        productId: item.product.id,
                        quantity: item.quantity - 1,
                      })
                    }
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} />
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() =>
                      setQuantity.mutate({
                        productId: item.product.id,
                        quantity: item.quantity + 1,
                      })
                    }
                    aria-label="Increase quantity"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() =>
                    setQuantity.mutate({
                      productId: item.product.id,
                      quantity: 0,
                    })
                  }
                  aria-label={`Remove ${item.product.name}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </Card>
          <Card className="order-summary">
            <span className="eyebrow">SUMMARY</span>
            <h2>Order total</h2>
            <div>
              <span>Items</span>
              <strong>{formatINR(total)}</strong>
            </div>
            <div>
              <span>Delivery</span>
              <strong>Free</strong>
            </div>
            <div className="total">
              <span>Total</span>
              <strong>{formatINR(total)}</strong>
            </div>
            <Link to="/checkout" className="button button-primary full-button">
              Continue to checkout <ArrowRight size={16} />
            </Link>
          </Card>
        </div>
      )}
    </>
  );
}
