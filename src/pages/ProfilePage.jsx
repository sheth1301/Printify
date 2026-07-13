import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import "./ProfilePage.css";

function ProfilePage() {
  const { refreshProfile, updateProfile, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const isEditMode = searchParams.get("mode") === "edit";
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  useEffect(() => {
    refreshProfile().catch(() => {});
  }, [refreshProfile]);

  useEffect(() => {
    setForm({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      password: "",
    });
  }, [user]);

  const profileStats = useMemo(() => ([
    { label: "Role", value: user?.role === "shopOwner" ? "Shop Owner" : "User" },
    { label: "Email", value: user?.email || "Not available" },
    { label: "Phone", value: user?.phone || "Add a phone number" },
  ]), [user]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const toggleMode = (mode) => {
    if (mode === "edit") {
      setSearchParams({ mode: "edit" });
      return;
    }

    setSearchParams({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await updateProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password.trim(),
      });

      toast.success("Profile updated");
      setForm((current) => ({ ...current, password: "" }));
      toggleMode("view");
    } catch (err) {
      setError(err.message || "Unable to update profile");
      toast.error(err.message || "Unable to update profile");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page profile-page">
      <section className="profile-hero">
        <div className="container">
          <span className="section-tag">Profile</span>
          <h1>Manage your account details.</h1>
          <p>Update contact information, keep your login email current, and change your password when needed.</p>
        </div>
      </section>

      <section className="section">
        <div className="container profile-layout">
          <aside className="profile-side card anim-fade-up">
            <div className="profile-badge">{(user?.name || "P").charAt(0).toUpperCase()}</div>
            <h3>{user?.name || "PrintTech User"}</h3>
            <p>{user?.role === "shopOwner" ? "Owner access is enabled for this account." : "Customer access is enabled for this account."}</p>

            <div className="profile-stat-list">
              {profileStats.map((item) => (
                <div key={item.label} className="profile-stat">
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </aside>

          <form className="profile-main card anim-fade-up" onSubmit={handleSubmit}>
            <div className="profile-head">
              <div>
                <span className="eyebrow">Account settings</span>
                <h2>{isEditMode ? "Edit profile" : "View profile"}</h2>
              </div>
              <div className="profile-mode-switch">
                <button type="button" className={`btn btn-sm ${!isEditMode ? "btn-primary" : "btn-outline"}`} onClick={() => toggleMode("view")}>
                  View profile
                </button>
                <button type="button" className={`btn btn-sm ${isEditMode ? "btn-primary" : "btn-outline"}`} onClick={() => toggleMode("edit")}>
                  Edit profile
                </button>
              </div>
            </div>

            <div className="profile-form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="profile-name">Name</label>
                <input
                  id="profile-name"
                  className="form-input"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  disabled={!isEditMode}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-email">Email</label>
                <input
                  id="profile-email"
                  className="form-input"
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  disabled={!isEditMode}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-phone">Phone</label>
                <input
                  id="profile-phone"
                  className="form-input"
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  disabled={!isEditMode}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-password">Password</label>
                <input
                  id="profile-password"
                  className="form-input"
                  type="password"
                  value={form.password}
                  onChange={(event) => updateField("password", event.target.value)}
                  disabled={!isEditMode}
                  placeholder={isEditMode ? "Leave blank to keep current password" : "Hidden"}
                />
              </div>
            </div>

            {error && <div className="auth-alert auth-alert-error">{error}</div>}

            {isEditMode && (
              <div className="profile-actions">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Saving..." : "Save changes"}
                </button>
              </div>
            )}
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default ProfilePage;
