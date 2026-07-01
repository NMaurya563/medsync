import { ArrowLeft, ShieldCheck, ShoppingCart } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Badge, Button, Card } from "./_shared";
import { useAddToCart, useProducts } from "../services/hooks";
import { formatINR } from "../lib/utils";
export function MedicineDetailPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const products = useProducts();
  const add = useAddToCart();
  const product = products.data?.find((item) => item.id === productId);
  if (products.isLoading)
    return <div className="loading-state">Loading medicine details...</div>;
  if (!product)
    return (
      <div className="empty-state">
        <strong>Medicine not found</strong>
        <Link to="/marketplace" className="text-button">
          Back to store
        </Link>
      </div>
    );
  return (
    <>
      <Link to="/marketplace" className="back-link">
        <ArrowLeft size={16} /> Back to store
      </Link>
      <div className="medicine-detail">
        <Card className="detail-image">
          <span>{product.name.slice(0, 2).toUpperCase()}</span>
          <Badge tone={product.prescription ? "coral" : "sage"}>
            {product.prescription
              ? "Prescription required"
              : "No prescription required"}
          </Badge>
        </Card>
        <Card className="detail-copy">
          <span className="eyebrow">{product.category}</span>
          <h1>{product.name}</h1>
          <p>
            Sample catalogue entry for testing cart behavior. No pharmacy verification,
            clinical recommendation, or real purchase is provided by this demo.
          </p>
          <div className="detail-price">
            <strong>{formatINR(product.price)}</strong>
            <span>{product.unit}</span>
          </div>
          <div className="detail-safety">
            <ShieldCheck size={17} />
            <span>Demo only. No payment or delivery takes place.</span>
          </div>
          <Button
            className="full-button"
            onClick={() => {
              add.mutate(product.id);
              navigate("/cart");
            }}
            disabled={add.isPending}
          >
            <ShoppingCart size={17} />{" "}
            {add.isPending ? "Adding..." : "Add to cart"}
          </Button>
        </Card>
      </div>
    </>
  );
}
