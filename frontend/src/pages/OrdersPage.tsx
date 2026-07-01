import { ArrowRight, PackageCheck, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { FeaturePage, Badge, Card } from "./_shared";
import { useOrders } from "../services/hooks";
import { formatINR } from "../lib/utils";
export function OrdersPage() {
  const orders = useOrders();
  return (
    <>
      <FeaturePage
        eyebrow="MEDICINE STORE"
        title="Your orders"
        description="Review locally saved sample orders. Live delivery tracking is not connected."
      />
      {orders.isLoading ? (
        <div className="loading-state">Loading order history...</div>
      ) : orders.data?.length ? (
        <Card>
          {orders.data.map((order) => (
            <div className="order-row" key={order.id}>
              <div className="order-icon">
                <Truck size={20} />
              </div>
              <div>
                <span className="eyebrow">ORDER #{order.id}</span>
                <h3>
                  {order.status === "processing"
                    ? "Order received"
                    : order.status}
                </h3>
                <p>
                  {order.items
                    .map((item) => `${item.product.name} x${item.quantity}`)
                    .join(" · ")}{" "}
                  · {formatINR(order.total)}
                </p>
              </div>
              <Badge tone={order.status === "delivered" ? "sage" : "amber"}>
                {order.status}
              </Badge>
            </div>
          ))}
        </Card>
      ) : (
        <Card className="empty-state">
          <PackageCheck size={28} />
          <strong>No orders yet.</strong>
          <span>Your completed orders will appear here.</span>
        </Card>
      )}
      <Link to="/marketplace" className="button button-secondary">
        <ArrowRight size={16} /> Browse medicines
      </Link>
    </>
  );
}
