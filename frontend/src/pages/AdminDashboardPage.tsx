import { FeaturePage, Button, Card } from "./_shared";
import { useAdminReviews, useUpdateAdminReview } from "../services/hooks";
export function AdminDashboardPage() {
  const reviews = useAdminReviews();
  const update = useUpdateAdminReview();
  const open = (reviews.data ?? []).filter(item => item.status === "open");
  return <>
    <FeaturePage eyebrow="ADMIN DEMO" title="Review queue" description="Try review actions on sample records. No real prescriptions are verified."/>
    <Card><h2>Service monitoring</h2><p>Live API performance, availability, member counts, and revenue are not connected. No estimates are shown.</p></Card>
    <Card><h2>Sample reviews</h2>
      {reviews.isLoading ? <p role="status">Loading reviews...</p> : reviews.isError ? <p role="alert">Reviews could not be loaded.</p> : open.length === 0 ? <p>No open sample reviews.</p> : open.map(review => <div className="admin-alert" key={review.id}>
        <strong>{review.kind === "prescription" ? "Sample prescription review" : "Sample community report"}</strong>
        <div className="review-actions"><Button disabled={update.isPending} onClick={() => update.mutate({id:review.id,status:review.kind === "prescription" ? "approved" : "resolved"})}>{review.kind === "prescription" ? "Approve sample" : "Resolve sample"}</Button>
        {review.kind === "prescription" && <Button variant="secondary" disabled={update.isPending} onClick={() => update.mutate({id:review.id,status:"rejected"})}>Reject sample</Button>}</div>
      </div>)}
      {update.isSuccess && <p role="status">Local review updated.</p>}
      {update.isError && <p role="alert">The review could not be updated.</p>}
    </Card>
  </>;
}
