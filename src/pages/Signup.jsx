import { useState, useEffect } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import { Eye, EyeOff, Check, X } from "lucide-react";
import Select from "react-select";
import { State, City } from "country-state-city";
import "./Auth.css";

function Signup() {
  const navigate = useNavigate();
  const { isAuthenticated, register, loginWithGoogle, user } = useAuth();
  
  const [form, setForm] = useState({
    role: "user",
    name: "",
    shopName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    birthday: "",
    gender: "",
    state: null,
    city: null,
    locality: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  useEffect(() => {
    const indianStates = State.getStatesOfCountry("IN").map(state => ({
      value: state.isoCode,
      label: state.name
    }));
    setStates(indianStates);
  }, []);

  useEffect(() => {
    if (form.state) {
      const stateCities = City.getCitiesOfState("IN", form.state.value).map(city => ({
        value: city.name,
        label: city.name
      }));
      setCities(stateCities);
    } else {
      setCities([]);
    }
  }, [form.state]);

  if (isAuthenticated && user) {
    const destination = user.role === "shopOwner" ? "/dashboard/owner" : "/dashboard/user";
    return <Navigate to={destination} replace />;
  }

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const hasLower = /[a-z]/.test(form.password);
  const hasUpper = /[A-Z]/.test(form.password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(form.password);
  const isLongEnough = form.password.length >= 8;
  const passwordValid = hasLower && hasUpper && hasSpecial && isLongEnough;
  const passwordsMatch = form.password && form.password === form.confirmPassword;

  let strengthScore = 0;
  if (hasLower) strengthScore++;
  if (hasUpper) strengthScore++;
  if (hasSpecial) strengthScore++;
  if (isLongEnough) strengthScore++;

  const handleSuccess = (profile) => {
    toast.success("Account created successfully");
    navigate(
      profile.role === "shopOwner" ? "/setup-shop" : "/dashboard/user",
      {
        replace: true,
        state: profile.role === "shopOwner" ? { fromSignup: true } : null,
      }
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(form.phone.trim())) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!passwordValid) {
      setError("Please ensure your password meets all requirements.");
      return;
    }
    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const payload = {
        role: form.role,
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
      };

      if (form.role === "shopOwner") {
        payload.name = form.shopName.trim() || form.email.split('@')[0];
        payload.shopName = form.shopName.trim();
      } else {
        payload.name = form.name.trim();
        payload.birthday = form.birthday;
        payload.gender = form.gender;
        payload.state = form.state?.label || "";
        payload.city = form.city?.label || "";
        payload.locality = form.locality.trim();
      }

      const profile = await register(payload);
      handleSuccess(profile);
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to create account");
      toast.error("Unable to create account");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignup = async () => {
    setSubmitting(true);
    setError("");
    try {
      const profile = await loginWithGoogle(form.role);
      handleSuccess(profile);
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to sign up with Google");
      toast.error("Unable to sign up with Google");
    } finally {
      setSubmitting(false);
    }
  };

  const customSelectStyles = {
    control: (base, state) => ({
      ...base,
      padding: "2px",
      borderRadius: "12px",
      borderColor: state.isFocused ? "#1f6f78" : "#cbd5e1",
      boxShadow: state.isFocused ? "0 0 0 1px #1f6f78" : "none",
      "&:hover": { borderColor: "#1f6f78" },
      minHeight: "46px"
    })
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
          </div>

          <form className="auth-card card anim-fade-up" onSubmit={handleSubmit}>
            <div className="auth-head">
              <div>
                <span className="eyebrow">Register</span>
                <h2>Create your account</h2>
              </div>
            </div>

            <div className="auth-role-switch">
              <div 
                className={`auth-role-button ${form.role === "user" ? "active" : ""}`}
                onClick={() => updateField("role", "user")}
              >
                <strong>User Account</strong>
                <span>For placing print orders</span>
              </div>
              <div 
                className={`auth-role-button ${form.role === "shopOwner" ? "active" : ""}`}
                onClick={() => updateField("role", "shopOwner")}
              >
                <strong>Shop Owner</strong>
                <span>For managing a print shop</span>
              </div>
            </div>

            <button 
              type="button" 
              className="btn btn-outline auth-form-full" 
              style={{ marginBottom: '20px', display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center' }} 
              onClick={handleGoogleSignup} 
              disabled={submitting}
            >
              <svg viewBox="0 0 24 24" width="18" height="18"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
              Continue with Google
            </button>

            <div className="auth-form-container">
              {form.role === "shopOwner" ? (
                <div className="form-group">
                  <label className="form-label" htmlFor="shopName">Shop Name</label>
                  <input
                    id="shopName"
                    className="form-input"
                    value={form.shopName}
                    onChange={(e) => updateField("shopName", e.target.value)}
                    placeholder="e.g. PrintMaster Hub"
                    required
                  />
                </div>
              ) : (
                <>
                  <div className="form-group">
                    <label className="form-label" htmlFor="name">Full Name</label>
                    <input
                      id="name"
                      className="form-input"
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="e.g. Shreyash"
                      required
                    />
                  </div>
                  
                  <div className="auth-form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="birthday">Date of Birth</label>
                      <input
                        id="birthday"
                        type="date"
                        className="form-input"
                        value={form.birthday}
                        onChange={(e) => updateField("birthday", e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="gender">Gender</label>
                      <select
                        id="gender"
                        className="form-select"
                        value={form.gender}
                        onChange={(e) => updateField("gender", e.target.value)}
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div className="auth-form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    className="form-input"
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="name@example.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="phone">Mobile Number</label>
                  <input
                    id="phone"
                    className="form-input"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    minLength={10}
                    pattern="\d{10}"
                    title="Please enter exactly 10 digits"
                    required
                  />
                </div>
              </div>

              {form.role === "user" && (
                <div className="auth-form-row-3">
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <Select
                      options={states}
                      value={form.state}
                      onChange={(val) => {
                        updateField("state", val);
                        updateField("city", null);
                      }}
                      styles={customSelectStyles}
                      placeholder="Select State..."
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">City</label>
                    <Select
                      options={cities}
                      value={form.city}
                      onChange={(val) => updateField("city", val)}
                      styles={customSelectStyles}
                      placeholder="Select City..."
                      isDisabled={!form.state}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="locality">Locality / Area</label>
                    <input
                      id="locality"
                      className="form-input"
                      value={form.locality}
                      onChange={(e) => updateField("locality", e.target.value)}
                      placeholder="e.g. Andheri West"
                    />
                  </div>
                </div>
              )}

              <div className="auth-form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="password">Password</label>
                  <div className="password-input-wrapper">
                    <input
                      id="password"
                      className="form-input"
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={(e) => updateField("password", e.target.value)}
                      placeholder="Create a strong password"
                      required
                    />
                    <button 
                      type="button" 
                      className="password-toggle-btn"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  
                  {form.password && (
                    <div className="password-strength-container">
                      <div className="password-strength-bars">
                        <div className={`strength-bar ${strengthScore >= 1 ? 'active-weak' : ''}`} />
                        <div className={`strength-bar ${strengthScore >= 2 ? 'active-fair' : ''}`} />
                        <div className={`strength-bar ${strengthScore >= 3 ? 'active-good' : ''}`} />
                        <div className={`strength-bar ${strengthScore >= 4 ? 'active-strong' : ''}`} />
                      </div>
                      <div className="password-requirements">
                        <span className={`requirement ${isLongEnough ? 'met' : ''}`}>
                          {isLongEnough ? <Check size={14}/> : <X size={14}/>} 8+ chars
                        </span>
                        <span className={`requirement ${hasLower ? 'met' : ''}`}>
                          {hasLower ? <Check size={14}/> : <X size={14}/>} lowercase
                        </span>
                        <span className={`requirement ${hasUpper ? 'met' : ''}`}>
                          {hasUpper ? <Check size={14}/> : <X size={14}/>} uppercase
                        </span>
                        <span className={`requirement ${hasSpecial ? 'met' : ''}`}>
                          {hasSpecial ? <Check size={14}/> : <X size={14}/>} special char
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
                  <div className="password-input-wrapper">
                    <input
                      id="confirmPassword"
                      className="form-input"
                      type={showConfirmPassword ? "text" : "password"}
                      value={form.confirmPassword}
                      onChange={(e) => updateField("confirmPassword", e.target.value)}
                      placeholder="Re-enter your password"
                      required
                    />
                    <button 
                      type="button" 
                      className="password-toggle-btn"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {error && <div className="auth-alert auth-alert-error">{error}</div>}

            <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
              {submitting ? "Creating account..." : "Create Account"}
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
