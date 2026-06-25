import { Link } from "react-router-dom";
import { useAuth } from "../app/auth";
import { PageHeader } from "../components/shared/PageHeader";
import { Card } from "../components/ui/Card";

export function DashboardPage() {
  const { user } = useAuth();
  return <>
    <PageHeader eyebrow={new Intl.DateTimeFormat("en-IN", {dateStyle:"full"}).format(new Date())}
      title={`Hello, ${user?.name.trim().split(/\s+/)[0] || "there"}.`}
      description="Open a workflow to view or update its local records."/>
    <div className="two-column">
      <Card><h2>Medication records</h2><p>Review reminders and update dose status. Long-term adherence is not measured in this demo.</p><Link className="button button-primary" to="/medications">Open medication plan</Link></Card>
      <Card><h2>Nutrition log</h2><p>Record meals and review the values you entered.</p><Link className="button button-secondary" to="/nutrition">Open meal log</Link></Card>
      <Card><h2>Vaccination records</h2><p>View and edit recorded vaccination dates. No alerts are sent.</p><Link className="button button-secondary" to="/vaccinations">Open vaccination records</Link></Card>
      <Card><h2>Care contacts</h2><p>Try contact and permission controls. No invitations are delivered.</p><Link className="button button-secondary" to="/care-circle">Open Care Circle</Link></Card>
    </div>
  </>;
}
