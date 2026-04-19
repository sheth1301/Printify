import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import { apiRequest, authHeaders } from "../utils/api";
import "./Auth.css";

function ShopSetup() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [checking, setChecking] = useState(true);
  const [shopExists, setShopExists] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkError, setCheckError] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    hours: "",
  });
  const allowSetup = Boolean(location.state?.fromSignup || location.state?.allowSetup);

  useEffect(() => {
    let isMounted = true;

    apiRequest("/api/shops/me", {
      headers: {
        ...authHeaders(),
      },
    })
      .then(() => {
        if (isMounted) {
          setShopExists(true);
          setCheckError("");
        }
      })
      .catch((err) => {
        if (isMounted) {
          if ((err.message || "").toLowerCase().includes("shop setup incomplete")) {
            setShopExists(false);
            setCheckError("");
          } else {
            setCheckError(err.message || "Unable to verify shop setup");
          }
        }
      })
      .finally(() => {
        if (isMounted) {
          setChecking(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (user?.role !== "shopOwner") {
    return <Navigate to="/dashboard/user" replace />;
  }

  if (checking) {
    return <div className="page dashboard-loading">Preparing your shop setup...</div>;
  }

  if (shopExists) {
    return <Navigate to="/dashboard/owner" replace />;
  }

  if (!allowSetup) {
    return <Navigate to="/dashboard/owner" replace />;
  }

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await apiRequest("/api/shops", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify({
          name: form.name.trim(),
          address: form.address.trim(),
          phone: form.phone.trim(),
          hours: form.hours.trim(),
        }),
      });

      toast.success("Shop created successfully");
      navigate("/dashboard/owner", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to create shop");
      toast.error(err.message || "Unable to create shop");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page auth-page">
      <section className="auth-shell">
        <div className="container auth-layout">
          <div className="auth-copy">
            <span className="section-tag">Shop setup</span>
            <h1>Set up your shop and start receiving print orders.</h1>
            <p>
              Add your shop details once so customers can find you and your owner dashboard is ready for daily use.
            </p>

            <div className="auth-points">
              <div className="auth-point">Help customers find the right location quickly</div>
              <div className="auth-point">Keep your hours and contact details clear</div>
              <div className="auth-point">Start managing orders as soon as setup is complete</div>
            </div>
          </div>

          <form className="auth-card card anim-fade-up" onSubmit={handleSubmit}>
            <div className="auth-head">
              <div>
                <span className="eyebrow">Setup Shop</span>
                <h2>Create your shop profile</h2>
              </div>
              <p>These details help customers choose your shop with confidence.</p>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="shop-name">Shop Name</label>
              <input
                id="shop-name"
                className="form-input"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="Print Hub"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="shop-address">Address</label>
              <textarea
                id="shop-address"
                className="form-textarea"
                value={form.address}
                onChange={(event) => updateField("address", event.target.value)}
                placeholder="Full shop address"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="shop-phone">Phone</label>
              <input
                id="shop-phone"
                className="form-input"
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                placeholder="Contact number"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="shop-hours">Working Hours</label>
              <input
                id="shop-hours"
                className="form-input"
                value={form.hours}
                onChange={(event) => updateField("hours", event.target.value)}
                placeholder="9:00 AM - 8:00 PM"
              />
            </div>

            {checkError && <div className="auth-alert auth-alert-error">{checkError}</div>}
            {error && <div className="auth-alert auth-alert-error">{error}</div>}

            <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
              {submitting ? "Saving shop..." : "Create Shop"}
            </button>

            <p className="auth-meta">
              Want to come back later? <Link to="/dashboard/owner">Go to dashboard</Link>
            </p>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default ShopSetup;
