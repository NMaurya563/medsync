import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { routeForRole, useAuth } from "../app/auth";
import { LegalLinks } from "../components/shared/LegalLinks";

type LocationState = { from?: string };

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const requestedDestination = (location.state as LocationState | null)?.from;

  const signIn = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Enter your email address and password to continue.");
      return;
    }
    const next = await login(email.trim(), password);
    navigate(requestedDestination ?? routeForRole(next.role), { replace: true });
  };

  return (
    <div className="auth-page">
      <div className="auth-aside">
        <Link to="/" className="logo">Med<span>Sync</span><small>your health space</small></Link>
        <div><span className="eyebrow">DEVELOPMENT DEMO</span><h1>Open a demo workspace.</h1><p>Use fictional details. Authentication is simulated in this frontend.</p></div>
      </div>
      <main className="auth-main">
        <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to home</Link>
        <div className="auth-form">
          <span className="eyebrow">SIGN IN TO MEDSYNC</span>
          <h2>Welcome back.</h2>
          <p className="auth-muted">This form does not verify passwords with a server. Do not enter a real password.</p>
          <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" /></label>
          <label>Password<div className="input-icon"><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete="current-password" onKeyDown={(event) => { if (event.key === "Enter") void signIn(); }} /><LockKeyhole size={17} /></div></label>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <p className="auth-muted">The demo session persists in this browser. Password recovery is not available.</p>
          <Button type="button" onClick={() => void signIn()} className="full-button">Sign in <ArrowRight size={17} /></Button>
          <div className="or"><span />or<span /></div>
          <Button type="button" variant="secondary" className="full-button" onClick={() => { setEmail("alex@example.com"); setPassword("demo-password"); }}>Use patient demo details</Button>
          <p className="auth-footer">New to MedSync? <Link to="/signup" state={{ from: requestedDestination }}>Create an account</Link></p>
          <LegalLinks/>
        </div>
      </main>
    </div>
  );
}
