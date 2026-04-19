import { normalizeStatus } from "../utils/orderStatus";

function QueueStatus({
  shop,
  orders = [],
  onStatusChange,
  saving = false,
}) {
  const queueTime = shop?.queueTime || 0;
  const activeOrders = orders.filter((order) => ["pending", "accepted", "printing"].includes(normalizeStatus(order.status))).length;
  const readyOrders = orders.filter((order) => normalizeStatus(order.status) === "ready").length;
  const shopName = shop?.name || "Your Shop";

  return (
    <div className="dashboard-card queue-card anim-fade-up">
      <p className="eyebrow">Queue Status</p>
      <h3>{shopName}</h3>
      <div className="queue-metric">{queueTime} mins</div>
      <p className="muted-text">See your current workload at a glance and keep customers informed.</p>
      <div className="queue-chip-row">
        <span className="metric-chip">{activeOrders} active orders</span>
        <span className="metric-chip">{readyOrders} ready for pickup</span>
        <span className="metric-chip">Updated regularly</span>
      </div>

      <div className="queue-status-switch">
        {["open", "busy", "closed"].map((status) => (
          <button
            key={status}
            type="button"
            className={`queue-status-button ${shop?.status === status ? "active" : ""}`}
            onClick={() => onStatusChange(status)}
            disabled={saving}
          >
            {saving && shop?.status === status
              ? "Saving..."
              : status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}

export default QueueStatus;
