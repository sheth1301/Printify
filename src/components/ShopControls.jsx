const OPTIONS = [
  { value: "open", label: "Open" },
  { value: "busy", label: "Busy" },
  { value: "closed", label: "Closed" },
];

function ShopControls({ shop, updating, onStatusChange }) {
  return (
    <div className="dashboard-card anim-fade-up">
      <div className="dashboard-section-head">
        <div>
          <p className="eyebrow">Shop Controls</p>
          <h3>{shop?.name || "Shop"}</h3>
        </div>
        <span className={`status-badge shop-${shop?.status || "open"}`}>{shop?.status || "open"}</span>
      </div>

      <div className="shop-control-grid">
        {OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`btn ${shop?.status === option.value ? "btn-primary" : "btn-outline"} btn-sm`}
            onClick={() => onStatusChange(option.value)}
            disabled={updating || shop?.status === option.value}
          >
            {updating && shop?.status !== option.value ? "Saving..." : option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default ShopControls;
