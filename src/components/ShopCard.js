import { Link } from "react-router-dom";
import "./ShopCard.css";

function ShopCard({ shop }) {
  const { id, name, distance, status, queueTime, address, rating } = shop;
  const statusClass = status === "open" ? "open" : status === "busy" ? "busy" : "closed";
  const statusLabel = status === "open" ? "Open" : status === "busy" ? "Busy" : "Closed";
  const dotClass = status === "open" ? "live-dot-green" : status === "busy" ? "live-dot-yellow" : "live-dot-red";

  return (
    <div className="shop-card">
      <div className="sc-header">
        <div className="sc-icon">Print</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
          <span className={`badge badge-${statusClass}`}>
            <span className={`live-dot ${dotClass}`}></span>
            {statusLabel}
          </span>
          {rating && (
            <span className="sc-rating">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="#d97706">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              {rating}
            </span>
          )}
        </div>
      </div>

      <div>
        <div className="sc-name">{name}</div>
        {address && <div className="sc-address">{address}</div>}
      </div>

      <div className="sc-meta">
        <div className="sc-meta-item">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          {queueTime > 0 ? `${queueTime} min wait` : "Ready soon"}
        </div>
        <div className="sc-meta-item">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          {distance} km
        </div>
      </div>

      <Link to={`/shop/${id}`} className="btn btn-primary sc-btn">
        View Details
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      </Link>
    </div>
  );
}

export default ShopCard;
