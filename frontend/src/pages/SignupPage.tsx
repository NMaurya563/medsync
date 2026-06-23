import { ArrowLeft, ArrowRight, BriefcaseMedical, HeartPulse, ShieldCheck, UsersRound } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import type { UserRole } from "../types";
import { routeForRole, useAuth } from "../app/auth";
import { Button } from "../components/ui/Button";
import { LegalLinks } from "../components/shared/LegalLinks";

type LocationState = { from?: string };

const roles: Array<{ role: UserRole; title: string; text: string; icon: typeof HeartPulse }> = [
  { role: "patient", title: "Patient", text: "Manage your everyday health", icon: HeartPulse },
  { role: "caregiver", title: "Caregiver", text: "Support someone you care about", icon: UsersRound },
  { role: "seller", title: "Pharmacy / seller", text: "Manage your health store", icon: BriefcaseMedical },
  { role: "admin", title: "Administrator", text: "Oversee a care network", icon: ShieldCheck },
];

export function SignupPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const { signup } = useAuth();
  const initialRole = params.get("role");
  const [role, setRole] = useState<UserRole>(roles.some((item) => item.role === initialRole) ? initialRole as UserRole : "patient");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const requestedDestination = (location.state as LocationState | null)?.from;

  const createAccount = async () => {
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError("Enter your name, email, and a password with at least 6 characters.");
      return;
    }
    const next = await signup(name.trim(), email.trim(), password, role);
    navigate(requestedDestination ?? routeForRole(next.role), { replace: true });
  };

  return (
    <div className="auth-page signup-page">
      <div className="auth-aside">
        <Link to="/" className="logo">Med<span>Sync</span><small>your health space</small></Link>
        <div><span className="eyebrow">DEVELOPMENT DEMO</span><h1>Choose a demo role.</h1><p>Use fictional details only. No server account is created.</p></div>
      </div>
      <main className="auth-main">
        <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to home</Link>
        <div className="auth-form wide">
          <span className="eyebrow">LOCAL PROFILE</span>
          <h2>Create a demo profile.</h2>
          <p className="auth-muted">Profile details are stored in this browser. Do not enter a real password or health information.</p>
          <label>Full name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" autoComplete="name" /></label>
          <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" autoComplete="new-password" /></label>
          <div className="role-select">
            {roles.map(({ role: option, title, text, icon: Icon }) => <button type="button" key={option} className={role === option ? "role-choice selected" : "role-choice"} onClick={() => setRole(option)}><span className="role-icon"><Icon size={20} /></span><span><strong>{title}</strong><small>{text}</small></span><ArrowRight size={16} /></button>)}
          </div>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <Button type="button" onClick={() => void createAccount()} className="full-button">Create account <ArrowRight size={17} /></Button>
          <p className="auth-footer">Already have an account? <Link to="/login" state={{ from: requestedDestination }}>Sign in</Link></p>
          <LegalLinks/>
        </div>
      </main>
    </div>
  );
}
