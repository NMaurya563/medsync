import { Link } from "react-router-dom";
export function LegalLinks() {
  return <nav className="legal-links" aria-label="Legal information"><Link to="/privacy">Privacy policy</Link><Link to="/terms">Terms and conditions</Link></nav>;
}
