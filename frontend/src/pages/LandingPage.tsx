import { ArrowRight, ClipboardList, Pill, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import { LegalLinks } from "../components/shared/LegalLinks";

export function LandingPage() {
  return <div className="landing">
    <header className="landing-nav">
      <Link to="/" className="logo dark">Med<span>Sync</span><small>Health records and routines</small></Link>
      <nav aria-label="Main navigation"><a href="#features">Features</a><Link to="/login">Sign in</Link><Link to="/signup" className="button button-primary">Open demo <ArrowRight size={16}/></Link></nav>
    </header>
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">LOCAL DEVELOPMENT DEMO</span>
          <h1>Manage medication records, meals, and care contacts.</h1>
          <p>Try the MedSync workflows using sample data. Changes are stored in this browser. The frontend is not connected to the backend yet.</p>
          <div className="hero-actions"><Link to="/login" className="button button-primary">Explore the demo <ArrowRight size={17}/></Link><a href="#features" className="button button-secondary">View features</a></div>
          <p>Use fictional details only. This demo does not provide medical advice, send reminders, or place real orders.</p>
        </div>
        <aside className="product-outline" aria-label="What you can try">
          <h2>Available workflows</h2>
          <ol><li><strong>Record medication status</strong><p>Add a reminder and mark a dose as taken, skipped, or snoozed.</p></li><li><strong>Organize a health profile</strong><p>Edit emergency details and download a text copy.</p></li><li><strong>Test pharmacy operations</strong><p>Change sample order statuses and inventory quantities.</p></li></ol>
          <p>Care Circle invitations and sharing controls are local simulations, not live connections.</p>
        </aside>
      </section>
      <section className="landing-section" id="features">
        <div className="section-intro"><span className="eyebrow">FEATURES</span><h2>Records you can work with.</h2><p>Each workflow is available for testing. No clinical outcomes are measured.</p></div>
        <div className="landing-features">
          <article><Pill aria-hidden="true"/><h3>Medication records</h3><p>Edit medicine names, reminder times, and recorded dose statuses.</p></article>
          <article><ClipboardList aria-hidden="true"/><h3>Health Passport</h3><p>Maintain allergies, conditions, medicines, and an emergency contact.</p></article>
          <article><UsersRound aria-hidden="true"/><h3>Care Circle</h3><p>Explore contact and permission controls with fictional profiles.</p></article>
        </div>
      </section>
      <section className="roles-section" id="roles"><div><span className="eyebrow">DEMO ROLES</span><h2>Choose a workflow to test.</h2></div><div className="role-grid">
        {([["patient", "Patient", "Medication records, nutrition logs, and the sample catalogue."], ["caregiver", "Caregiver", "Local contact and permission workflows."], ["seller", "Pharmacy", "Sample inventory and order management."]] as const).map(([role,title,description],index)=><Link key={role} to={`/signup?role=${role}`}><span>0{index+1}</span><h3>{title}</h3><p>{description}</p><ArrowRight aria-hidden="true"/></Link>)}
      </div></section>
    </main>
    <footer><Link to="/" className="logo dark">Med<span>Sync</span></Link><LegalLinks/></footer>
  </div>;
}
