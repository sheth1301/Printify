import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import Select from "react-select";
import { State, City } from "country-state-city";
import "./Auth.css";

const AVAILABLE_SERVICES = [
  "Black & White Printing",
  "Color Printing",
  "Xerox / Photocopy",
  "Spiral Binding",
  "Hard Binding",
  "Lamination",
  "Scanning",
  "Poster Printing",
  "ID Card Printing",
  "Passport Size Photos",
  "Photo Printing",
  "Custom Apparel (T-Shirts)"
];

const customSelectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: '46px',
    borderRadius: '12px',
    borderColor: state.isFocused ? '#1f6f78' : '#cbd5e1',
    boxShadow: state.isFocused ? '0 0 0 3px rgba(31, 111, 120, 0.15)' : 'none',
    '&:hover': {
      borderColor: '#1f6f78',
      backgroundColor: '#f8fafc'
    },
    fontFamily: 'inherit',
    fontSize: '1rem',
    backgroundColor: state.isFocused ? '#fff' : '#fff'
  }),
  valueContainer: (base) => ({
    ...base,
    padding: '0 14px',
  }),
  input: (base) => ({
    ...base,
    margin: 0,
    padding: 0,
  }),
};

function ShopSetup() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [checking, setChecking] = useState(true);
  const [shopExists, setShopExists] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  const [form, setForm] = useState({
    name: "",
    ownerName: "",
    phone: "",
    email: "",
    openTime: "09:00",
    closeTime: "18:00",
    shopNo: "",
    street: "",
    locality: "",
    state: null,
    city: null,
    pincode: "",
    services: [],
    photoUrl: ""
  });
  
  const allowSetup = Boolean(location.state?.fromSignup || location.state?.allowSetup);

  // Load States
  useEffect(() => {
    const indianStates = State.getStatesOfCountry("IN").map(state => ({
      value: state.isoCode,
      label: state.name
    }));
    setStates(indianStates);
  }, []);

  // Load Cities based on State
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

  useEffect(() => {
    let isMounted = true;
    
    if (!user || user.role !== "shopOwner") {
      setChecking(false);
      return;
    }

    const checkShop = async () => {
      try {
        const shopDoc = await getDoc(doc(db, "shops", user.uid));
        if (isMounted) {
          if (shopDoc.exists()) {
            setShopExists(true);
          }
        }
      } catch (err) {
        console.error("Error checking shop:", err);
      } finally {
        if (isMounted) {
          setChecking(false);
        }
      }
    };
    
    checkShop();

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Pre-fill user data
  useEffect(() => {
    setForm(prev => {
      // For older accounts created before shopName was a separate field, 
      // user.name actually holds their Shop Name.
      const isLegacyShopName = user?.role === 'shopOwner' && !user?.shopName && user?.name;

      return {
        ...prev, 
        phone: prev.phone || user?.phone || "",
        name: prev.name || user?.shopName || (isLegacyShopName ? user?.name : "") || "",
        ownerName: prev.ownerName || (!isLegacyShopName ? user?.name : "") || "",
        email: prev.email || user?.email || ""
      };
    });
  }, [user]);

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

  const handleServiceToggle = (service) => {
    setForm((prev) => {
      const services = prev.services.includes(service)
        ? prev.services.filter((s) => s !== service)
        : [...prev.services, service];
      return { ...prev, services };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (form.services.length === 0) {
      setError("Please select at least one service.");
      return;
    }

    if (!form.state || !form.city) {
      setError("Please select a state and city.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const formatTime = (timeStr) => {
        const [h, m] = timeStr.split(':');
        const hour = parseInt(h, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const formattedHour = hour % 12 || 12;
        return `${formattedHour}:${m} ${ampm}`;
      };
      
      const hoursString = `${formatTime(form.openTime)} - ${formatTime(form.closeTime)}`;

      const addressParts = [
        form.shopNo,
        form.street,
        form.locality,
        form.city?.label,
        form.state?.label,
        form.pincode
      ].filter(Boolean);
      const fullAddress = addressParts.join(", ");

      await setDoc(doc(db, "shops", user.uid), {
        ownerId: user.uid,
        name: form.name.trim(),
        ownerName: form.ownerName.trim(),
        email: form.email.trim(),
        address: fullAddress,
        phone: form.phone.trim(),
        hours: hoursString,
        services: form.services,
        photoUrl: form.photoUrl.trim(),
        googleDriveLinked: false,
        createdAt: new Date().toISOString(),
        locationDetails: {
          shopNo: form.shopNo,
          street: form.street,
          locality: form.locality,
          city: form.city?.label,
          state: form.state?.label,
          pincode: form.pincode
        }
      });

      toast.success("Shop created successfully");
      navigate("/dashboard/owner", { replace: true });
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to create shop");
      toast.error("Unable to create shop");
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
              <div className="auth-point">List the services you offer (e.g. Color Print, Binding)</div>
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

            <div className="auth-form-container">
              {/* Row 1: Shop & Owner */}
              <div className="auth-form-row">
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
                  <label className="form-label" htmlFor="owner-name">Owner's Name</label>
                  <input
                    id="owner-name"
                    className="form-input"
                    value={form.ownerName}
                    onChange={(event) => updateField("ownerName", event.target.value)}
                    placeholder="Your full name"
                    required
                  />
                </div>
              </div>

              {/* Row 2: Phone & Email */}
              <div className="auth-form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="shop-phone">Phone Number</label>
                  <input
                    id="shop-phone"
                    className="form-input"
                    type="tel"
                    value={form.phone}
                    onChange={(event) => updateField("phone", event.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    minLength={10}
                    pattern="\d{10}"
                    title="Please enter exactly 10 digits"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="shop-email">Email ID</label>
                  <input
                    id="shop-email"
                    className="form-input"
                    type="email"
                    value={form.email}
                    onChange={(event) => updateField("email", event.target.value)}
                    placeholder="name@example.com"
                    required
                  />
                </div>
              </div>

              {/* Row 3: Timings */}
              <div className="auth-form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="shop-open">Opens at</label>
                  <input
                    id="shop-open"
                    type="time"
                    className="form-input"
                    value={form.openTime}
                    onChange={(event) => updateField("openTime", event.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="shop-close">Closes at</label>
                  <input
                    id="shop-close"
                    type="time"
                    className="form-input"
                    value={form.closeTime}
                    onChange={(event) => updateField("closeTime", event.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Address Header */}
              <div style={{ marginTop: '1rem' }}>
                <h3 style={{ fontSize: '1.1rem', color: '#1e293b', marginBottom: '16px' }}>Shop Address</h3>
                
                {/* Row 4: Shop No & Locality */}
                <div className="auth-form-row" style={{ marginBottom: '20px' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="shop-no">Shop Number / Building</label>
                    <input
                      id="shop-no"
                      className="form-input"
                      value={form.shopNo}
                      onChange={(event) => updateField("shopNo", event.target.value)}
                      placeholder="e.g. Shop No. 42"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="shop-locality">Area / Locality</label>
                    <input
                      id="shop-locality"
                      className="form-input"
                      value={form.locality}
                      onChange={(event) => updateField("locality", event.target.value)}
                      placeholder="e.g. Andheri West"
                      required
                    />
                  </div>
                </div>

                {/* Row 5: Street */}
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label className="form-label" htmlFor="shop-street">Street Address</label>
                  <input
                    id="shop-street"
                    className="form-input"
                    value={form.street}
                    onChange={(event) => updateField("street", event.target.value)}
                    placeholder="e.g. Link Road, Opposite Metro Station"
                    required
                  />
                </div>

                {/* Row 6: State, City, Pincode */}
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
                      placeholder="Select State"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <Select
                      options={cities}
                      value={form.city}
                      onChange={(val) => updateField("city", val)}
                      styles={customSelectStyles}
                      placeholder="Select City"
                      isDisabled={!form.state}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="shop-pincode">Pincode</label>
                    <input
                      id="shop-pincode"
                      className="form-input"
                      value={form.pincode}
                      onChange={(event) => updateField("pincode", event.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 400053"
                      maxLength={6}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Services Checkboxes */}
              <div className="form-group" style={{marginTop: '1.5rem'}}>
                <label className="form-label">Services Offered</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '0.5rem' }}>
                  {AVAILABLE_SERVICES.map((service) => (
                    <label key={service} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', userSelect: 'none' }}>
                      <input
                        type="checkbox"
                        style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#2563eb' }}
                        checked={form.services.includes(service)}
                        onChange={() => handleServiceToggle(service)}
                      />
                      <span style={{ fontSize: '0.9rem', color: '#334155' }}>{service}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group" style={{marginTop: '1rem'}}>
                <label className="form-label" htmlFor="shop-photo">Shop Photo URL (Optional)</label>
                <input
                  id="shop-photo"
                  className="form-input"
                  value={form.photoUrl}
                  onChange={(event) => updateField("photoUrl", event.target.value)}
                  placeholder="https://example.com/photo.jpg"
                />
              </div>
            </div>

            {error && <div className="auth-alert auth-alert-error" style={{marginTop: '1rem'}}>{error}</div>}

            <button type="submit" className="btn btn-primary auth-submit" style={{marginTop: '1rem'}} disabled={submitting}>
              {submitting ? "Saving shop..." : "Save Shop Profile"}
            </button>
            <p style={{fontSize: '0.85rem', color: '#64748b', textAlign: 'center', marginTop: '1rem'}}>
              Note: You will connect your Google Drive on the next screen (Owner Dashboard).
            </p>

          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default ShopSetup;
