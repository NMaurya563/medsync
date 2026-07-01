import { Check, PackageCheck } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { FeaturePage, Card } from "./_shared";
export function OrderConfirmationPage() {
  const location = useLocation();
  const orderId =
    typeof location.state === "object" &&
    location.state &&
    "orderId" in location.state
      ? String(location.state.orderId)
      : "MS-24091";
  return (
    <>
      <FeaturePage
        eyebrow="ORDER CONFIRMED"
        title="Sample order saved."
        description="The order was saved locally. No pharmacy received it and no delivery is scheduled."
      />
      <Card className="confirmation-card">
        <div className="confirmation-icon">
          <Check size={30} />
        </div>
        <span className="eyebrow">ORDER {orderId}</span>
        <h2>Thank you, Alex.</h2>
        <p>
          We'll send an update when your order leaves the pharmacy. Expected
          delivery: 15 September.
        </p>
        <div className="confirmation-track">
          <span>
            <PackageCheck size={17} />
            <strong>Order received</strong>
          </span>
          <span>
            <Check size={17} />
            <strong>Payment confirmed</strong>
          </span>
          <span>
            <Check size={17} />
            <strong>Delivery details saved</strong>
          </span>
        </div>
        <div className="confirmation-actions">
          <Link to="/orders" className="button button-primary">
            Track order
          </Link>
          <Link to="/marketplace" className="button button-secondary">
            Continue shopping
          </Link>
        </div>
      </Card>
    </>
  );
}
