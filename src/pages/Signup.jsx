import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

function Signup() {
  const navigate = useNavigate();
  const { isAuthenticated, register, user } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "user",
  });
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
      const session = await register({
        ...form,
        email: form.email.trim(),
        name: form.name.trim(),
        phone: form.phone.trim(),
      });

      toast.success("Account created successfully");
      navigate(
        session.user.role === "shopOwner" ? "/setup-shop" : "/dashboard/user",
        {
          replace: true,
          state: session.user.role === "shopOwner" ? { fromSignup: true } : null,
        }
      );
    } catch (err) {
      setError(err.message || "Unable to create account");
      toast.error(err.message || "Unable to create account");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page auth-page">
      <section className="auth-shell">
        <div className="container auth-layout">
          <div className="auth-copy">
            <span className="section-tag">Create account</span>
            <h1>Create your account and get started with smooth, reliable printing.</h1>
            <p>
              Sign up as a customer or shop owner and start with a clear experience built for the way you work.
            </p>

            <div className="auth-points">
              <div className="auth-point">Customers can browse shops, place orders, and keep receipts handy</div>
              <div className="auth-point">Shop owners can manage incoming requests, active jobs, and completed work</div>
              <div className="auth-point">Your contact details stay ready for updates and support</div>
            </div>
          </div>

          <form className="auth-card card anim-fade-up" onSubmit={handleSubmit}>
            <div className="auth-head">
              <div>
                <span className="eyebrow">Register</span>
                <h2>Create your account</h2>
              </div>
              <p>Choose your role and add the details you want to use for your account.</p>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-role">Role</label>
              <select
                id="signup-role"
                className="form-select"
                value={form.role}
                onChange={(event) => updateField("role", event.target.value)}
              >
                <option value="user">User</option>
                <option value="shopOwner">Shop Owner</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-name">Name</label>
              <input
                id="signup-name"
                className="form-input"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="Full name"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-email">Email</label>
              <input
                id="signup-email"
                className="form-input"
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="name@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-phone">Phone</label>
              <input
                id="signup-phone"
                className="form-input"
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                placeholder="Mobile number"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                className="form-input"
                type="password"
                minLength="6"
                value={form.password}
                onChange={(event) => updateField("password", event.target.value)}
                placeholder="At least 6 characters"
                required
              />
            </div>

            {error && <div className="auth-alert auth-alert-error">{error}</div>}

            <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
              {submitting ? "Creating account..." : "Sign Up"}
            </button>

            <p className="auth-meta">
              Already have an account? <Link to="/login">Login here</Link>
            </p>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Signup;
