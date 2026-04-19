import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

const ROLES = [
  { value: "user", label: "User", hint: "Place orders, track jobs, and manage receipts." },
  { value: "shopOwner", label: "Shop Owner", hint: "Manage orders, payments, and daily shop activity." },
];

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login, user } = useAuth();
  const [role, setRole] = useState("user");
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

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const session = await login({
        ...form,
        email: form.email.trim(),
        role,
      });

      toast.success("Signed in successfully");
      const fallbackPath = session.user.role === "shopOwner" ? "/dashboard/owner" : "/dashboard/user";

      const canUseRequestedPath = location.state?.from
        && location.state.from.startsWith("/dashboard");

      const nextPath = canUseRequestedPath
        ? location.state.from
        : fallbackPath;

      navigate(nextPath, { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in");
      toast.error(err.message || "Unable to sign in");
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
              Choose the right role for your account and we will take you straight to the correct dashboard.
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
              <p>Use your existing Printify account credentials.</p>
            </div>

            <div className="auth-role-switch">
              {ROLES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`auth-role-button ${role === item.value ? "active" : ""}`}
                  onClick={() => setRole(item.value)}
                >
                  <strong>{item.label}</strong>
                  <span>{item.hint}</span>
                </button>
              ))}
            </div>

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
              New to Printify? <Link to="/signup">Create an account</Link>
            </p>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Login;
