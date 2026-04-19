import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Footer from "../components/Footer";
import "./ShopDetail.css";

function ShopDetail() {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    fetch(`/api/shops/${id}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Shop not found");
        }
        return data;
      })
      .then((data) => setShop(data))
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message || "Shop not found");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="page">
        <div className="container sd-state-wrap">
          <h2>Loading shop details...</h2>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="page">
        <div className="container sd-state-wrap">
          <div style={{ fontSize: "3rem" }}>Search</div>
          <h2>{error || "Shop not found"}</h2>
          <Link to="/shops" className="btn btn-primary">Back to Shops</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const queue = shop.queueTime ?? 0;
  const distance = shop.distance ?? 0;
  const sc = shop.status === "open" ? "open" : shop.status === "busy" ? "busy" : "closed";
  const dot = shop.status === "open" ? "live-dot-green" : shop.status === "busy" ? "live-dot-yellow" : "live-dot-red";

  return (
    <div className="page">
      <div className="sd-breadcrumb">
        <div className="container">
          <Link to="/shops" className="bc-link">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6" /></svg>
            All Shops
          </Link>
          <span className="bc-sep">/</span>
          <span className="bc-current">{shop.name}</span>
        </div>
      </div>

      <div className="container sd-layout">
        <div className="sd-main">
          <div className="card sd-header-card">
            <div className="sdh-row">
              <div className="sdh-icon">Print</div>
              <div className="sdh-meta">
                <span className={`badge badge-${sc}`}>
                  <span className={`live-dot ${dot}`}></span>
                  {shop.status === "open" ? "Open Now" : shop.status === "busy" ? "Busy" : "Closed"}
                </span>
                <span className="sdh-rating">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="#d97706"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
                  {shop.rating ?? 0} <span>({shop.reviews ?? 0} reviews)</span>
                </span>
              </div>
            </div>
            <h1 className="sdh-name">{shop.name}</h1>
            <div className="sdh-info-grid">
              <div className="sdh-info-item">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                {shop.address}
              </div>
              <div className="sdh-info-item">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                {shop.hours}
              </div>
              <div className="sdh-info-item">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
                {distance} km away
              </div>
              {shop.phone && (
                <div className="sdh-info-item">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.34 1.79.65 2.64a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.44-1.22a2 2 0 0 1 2.11-.45c.85.31 1.74.53 2.64.65A2 2 0 0 1 22 16.92z" /></svg>
                  {shop.phone}
                </div>
              )}
            </div>
          </div>

          <div className="card queue-card">
            <div className="queue-header">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
              <h3>Current Wait Time</h3>
            </div>
            {shop.status !== "closed" ? (
              <div className="queue-body">
                <div className="queue-time">
                  <span className="qt-val">{queue}</span>
                  <span className="qt-unit">min</span>
                </div>
                <div>
                  <div className="qt-label">Estimated wait time</div>
                  <div className="qt-note">Updated regularly so you can choose the best time to place your order</div>
                  <div className="queue-bar-wrap">
                    <div className="queue-bar-track">
                      <div className="queue-bar-fill" style={{ width: `${Math.min(queue * 3, 100)}%` }}></div>
                    </div>
                    <span className="queue-bar-label">{queue < 10 ? "Low" : queue < 20 ? "Moderate" : "High"}</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="queue-closed">Currently closed. Check back during working hours.</p>
            )}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: "16px" }}>Available Services</h3>
            <div className="services-wrap">
              {(shop.services || []).map((service, index) => (
                <span className="service-chip" key={`${service}-${index}`}>{service}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="sd-sidebar">
          <div className="card upload-cta">
            <div className="ucta-icon">Upload</div>
            <h3>Ready to Print?</h3>
            <p>Upload your document and continue with print confirmation for this shop.</p>
            {shop.status !== "closed" ? (
              <Link to={`/upload/${id}`} className="btn btn-primary ucta-btn">
                Upload and Print
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
              </Link>
            ) : (
              <button className="btn btn-ghost ucta-btn" disabled style={{ opacity: 0.5, cursor: "not-allowed" }}>Shop is Closed</button>
            )}
            <div className="ucta-secure">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
              Secure file handling for a dependable print experience
            </div>
          </div>

          <div className="card directions-cta">
            <h3>Directions</h3>
            <p>{shop.address}</p>
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(shop.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
              style={{ width: "100%", justifyContent: "center", marginTop: "8px" }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
              Open in Maps
            </a>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default ShopDetail;
