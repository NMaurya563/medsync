import { useState } from "react";
import { Check, CreditCard, MapPin } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { FeaturePage, Button, Card } from "./_shared";
import { useCart, usePlaceOrder } from "../services/hooks";
import { formatINR } from "../lib/utils";
import { useAuth } from "../app/auth";
export function CheckoutPage() {
  const navigate = useNavigate();
  const cart = useCart();
  const placeOrder = usePlaceOrder();
  const { user } = useAuth();
  const [address, setAddress] = useState(
    "Flat 4B, Cedar Residency, Kalyani Nagar, Pune 411006",
  );
  const [error, setError] = useState("");
  const items = cart.data ?? [];
  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const submit = async () => {
    if (address.trim().length < 10) {
      setError("Please enter a complete delivery address.");
      return;
    }
    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }
    const order = await placeOrder.mutateAsync({ items, total });
    navigate("/order-confirmation", { state: { orderId: order.id } });
  };
  return (
    <>
      <FeaturePage
        eyebrow="CHECKOUT"
        title="Almost there."
        description="Test the checkout workflow. No payment or delivery takes place."
      />
      <div className="checkout-layout">
        <Card>
          <h2>Delivery details</h2>
          <label>
            Address
            <textarea
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              aria-invalid={Boolean(error)}
              rows={3}
            />
          </label>
          <h2 className="form-section-title">Payment method</h2>
          <button type="button" className="payment-choice">
            <CreditCard size={18} />
            <span>
              <strong>Cash on delivery</strong>
              <small>Pay when your order arrives</small>
            </span>
            <Check size={17} />
          </button>
          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          <Button
            type="button"
            className="full-button"
            onClick={() => void submit()}
            disabled={placeOrder.isPending}
          >
            {placeOrder.isPending ? "Placing order..." : "Place order"}
          </Button>
        </Card>
        <Card className="order-summary">
          <span className="eyebrow">DELIVERING TO</span>
          <MapPin size={19} />
          <strong>{user?.name ?? "Your profile"}</strong>
          <p>{address || "Add a delivery address"} </p>
          <div className="total">
            <span>Total</span>
            <strong>{formatINR(total)}</strong>
          </div>
          <Link to="/cart" className="text-button">
            Back to cart
          </Link>
        </Card>
      </div>
    </>
  );
}
