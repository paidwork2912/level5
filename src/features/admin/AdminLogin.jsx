import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, LockKeyhole, ShieldCheck } from "lucide-react";
import { TranslateTree, useLanguage } from "../../i18n/LanguageContext";
import { adminApi } from "../../services/api/backend";
import "./AdminLogin.css";

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { language, setLanguage } = useLanguage();
  const [credentials, setCredentials] = useState({ username: "", password: "", totpCode: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const signIn = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await adminApi.login(credentials);
      setCredentials({ username: "", password: "", totpCode: "" });
      navigate(location.state?.from || "/admin", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  return <TranslateTree><main className="admin-auth-page">
    <section className="admin-auth-card">
      <div className="admin-auth-brand"><span><ShieldCheck size={23}/></span><div><small>BAJIRAO PATIL SOCIETY</small><strong>Administrator sign-in</strong></div><div className="admin-auth-languages" role="group" aria-label="Admin language"><button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>EN</button><button type="button" aria-pressed={language === "mr"} onClick={() => setLanguage("mr")}>मराठी</button></div></div>
      <div className="admin-auth-step"><span><LockKeyhole size={19}/></span><div><small>ADMIN ACCESS</small><h1>Sign in to continue</h1><p>Enter your administrator credentials and authenticator code.</p></div></div>
      <form className="admin-auth-form" onSubmit={signIn}>
        <label>Username<input autoComplete="username" value={credentials.username} onChange={(event) => setCredentials((current) => ({ ...current, username: event.target.value }))} required /></label>
        <label>Password<input type="password" autoComplete="current-password" value={credentials.password} onChange={(event) => setCredentials((current) => ({ ...current, password: event.target.value }))} required /></label>
        <label>Authenticator code<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} minLength={6} value={credentials.totpCode} onChange={(event) => setCredentials((current) => ({ ...current, totpCode: event.target.value.replace(/\D/g, "").slice(0, 6) }))} required /></label>
        {error && <p className="admin-auth-error" role="alert">{error}</p>}
        <button className="admin-auth-submit" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}<ArrowRight size={16}/></button>
      </form>
      <p className="admin-auth-foot"><LockKeyhole size={13}/> Admin access requires a password and a time-based authenticator code.</p>
    </section>
  </main></TranslateTree>;
}
