import { Link } from "react-router-dom";
import { LegalLinks } from "../components/shared/LegalLinks";

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  return <main className="legal-page">
    <Link className="back-link" to="/">Back to MedSync</Link>
    <h1>{kind === "privacy" ? "Privacy policy" : "Terms and conditions"}</h1>
    <p className="demo-notice">Development draft. These pages describe the current local demo, not a launched healthcare service. Owner contact details and legal review are required before launch.</p>
    <p>Last updated: 11 October 2026.</p>
    {kind === "privacy" ? <>
      <h2>Information in this demo</h2><p>The frontend stores demo account details, preferences, health records, cart contents, and other workflow changes in your browser's localStorage. It also loads sample records. Do not enter real health information, real passwords, or other sensitive details.</p>
      <h2>Storage and access</h2><p>Browser storage persists across visits until removed. It is not an encrypted medical-record vault and is not isolated securely between demo accounts. People with access to this browser may access the stored data. The frontend does not currently send these records to the FastAPI backend.</p>
      <h2>Network requests</h2><p>This interface does not intentionally include advertising or analytics scripts. Your browser requests application files from whichever server runs the demo. That server may keep request logs; retention and hosting details must be documented before public launch. External sites opened through links have their own policies.</p>
      <h2>Removing local records</h2><p>Use your browser's site-data settings to clear storage for the address running MedSync. This removes local records and preferences and signs you out. The built-in sample records may appear again on the next visit. Signing out alone does not clear all stored records.</p>
      <h2>Contact and launch status</h2><p>A responsible operator, privacy contact, hosting providers, retention schedule, and applicable rights process have not yet been confirmed. Public launch is blocked until these details and the final policy are reviewed and supplied.</p>
    </> : <>
      <h2>Purpose</h2><p>MedSync is currently a development demo for testing workflows with fictional data. Accounts, orders, notifications, and sharing controls in the frontend are simulations.</p>
      <h2>No healthcare or emergency service</h2><p>The demo does not diagnose, prescribe, assess urgency, or replace qualified professional advice. Do not rely on reminders or this website in an emergency. Contact a qualified healthcare professional or local emergency services when needed.</p>
      <h2>No purchases or invitations</h2><p>Catalogue entries and order totals are sample data, not offers for sale. Checkout does not charge you or arrange delivery. Care Circle actions do not send real invitations. Passport sharing does not create a verified public sharing service in this frontend.</p>
      <h2>Acceptable use</h2><p>Use fictional details. Do not upload sensitive records, impersonate others, post harmful material, or attempt unauthorized access. Local records may be reset during development and are not backed up as a production service.</p>
      <h2>Before public use</h2><p>The operator's identity, contact information, jurisdiction, service terms, and any payment or cancellation rules must be confirmed and professionally reviewed before launch. This draft does not establish production terms or a claim of regulatory compliance.</p>
    </>}
    <LegalLinks/>
  </main>;
}
