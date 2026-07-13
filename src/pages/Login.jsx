import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login, loginWithGoogle, user } = useAuth();
  
  const [form, setForm] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated && user) {
    const destination = user.role === "shopOwner" ? "/dashboard/owner" : "/dashboard/user";
    return <Navigate to={destination} replace />;
  }

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSuccess = (profile) => {
    toast.success("Signed in successfully");
    const fallbackPath = profile.role === "shopOwner" ? "/dashboard/owner" : "/dashboard/user";
    const canUseRequestedPath = location.state?.from && location.state.from.startsWith("/dashboard");
    const nextPath = canUseRequestedPath ? location.state.from : fallbackPath;
    navigate(nextPath, { replace: true });
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const profile = await login({
        email: form.email.trim(),
        password: form.password
      });
      
      handleSuccess(profile);
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to sign in");
      toast.error("Unable to sign in");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    setError("");
    try {
      const profile = await loginWithGoogle(); // Automatically uses existing role from DB
      handleSuccess(profile);
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to sign in with Google");
      toast.error("Unable to sign in with Google");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page auth-page">
      <section className="auth-shell">
        <div className="container auth-layout">
          <div className="auth-copy">
            <span className="section-tag">Secure access</span>
            <h1>Sign in and continue with a smooth printing experience.</h1>
            <p>
              We'll automatically route you to your customer or shop owner dashboard based on your account.
            </p>

            <div className="auth-points">
              <div className="auth-point">Track orders, payments, and pickup updates in one place</div>
              <div className="auth-point">Shop owners can review requests and manage active work</div>
              <div className="auth-point">Update your profile anytime after signing in</div>
            </div>
          </div>

          <form className="auth-card card anim-fade-up" onSubmit={handleSubmit}>
            <div className="auth-head">
              <div>
                <span className="eyebrow">Login</span>
                <h2>Welcome back</h2>
              </div>
              <p>Use your existing PrintTech account credentials.</p>
            </div>

            <button type="button" className="btn btn-outline" style={{width: '100%', marginBottom: '1rem', display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center'}} onClick={handleGoogleLogin} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="18" height="18"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
              Continue with Google
            </button>

            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email</label>
              <input
                id="login-email"
                className="form-input"
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="name@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                className="form-input"
                type="password"
                value={form.password}
                onChange={(event) => updateField("password", event.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            {error && <div className="auth-alert auth-alert-error">{error}</div>}

            <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
              {submitting ? "Signing in..." : "Login"}
            </button>

            <p className="auth-meta">
              New to PrintTech? <Link to="/signup">Create an account</Link>
            </p>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Login;
