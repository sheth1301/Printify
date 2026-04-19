import { getStatusMeta, normalizeStatus } from "../utils/orderStatus";

const ACTIONS = {
  pending: [{ label: "Accept Order", value: "accepted" }],
  accepted: [{ label: "Start Printing", value: "printing" }],
  printing: [{ label: "Mark Ready", value: "ready" }],
  ready: [{ label: "Complete Order", value: "completed" }],
  completed: [],
  cancelled: [],
};

function OrderManagement({
  eyebrow = "Orders",
  title = "Orders",
  description = "",
  orders = [],
  emptyMessage = "No orders to show right now.",
  updatingOrderId = "",
  onStatusChange,
}) {
  return (
    <div className="dashboard-card anim-fade-up">
      <div className="dashboard-section-head">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
          {description ? <p className="muted-text">{description}</p> : null}
        </div>
      </div>

      <div className="order-table-wrap">
        <table className="order-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>File</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Placed</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.length ? orders.map((order) => {
              const status = getStatusMeta(order.status);
              const nextActions = ACTIONS[normalizeStatus(order.status)] || [];

              return (
                <tr key={order._id}>
                  <td>
                    <strong>{order.user?.name || order.customerName || "Customer"}</strong>
                    <span>{order.user?.email || order.customerEmail || "No email"}</span>
                  </td>
                  <td>
                    <strong>{order.fileName}</strong>
                    <span>{order.pages} pages / {order.copies} copies</span>
                  </td>
                  <td>
                    <strong>Rs. {order.amount}</strong>
                    <span>{order.paymentStatus === "paid" ? "Paid" : "Payment pending"}</span>
                  </td>
                  <td>
                    <span className={`status-badge ${status.colorClass}`}>{status.label}</span>
                  </td>
                  <td>
                    <strong>{new Date(order.createdAt).toLocaleDateString()}</strong>
                    <span>{new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                  </td>
                  <td>
                    <div className="table-actions">
                      {nextActions.length ? nextActions.map((action) => (
                        <button
                          key={action.value}
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => onStatusChange?.(order._id, action.value)}
                          disabled={updatingOrderId === order._id}
                        >
                          {updatingOrderId === order._id ? "Updating..." : action.label}
                        </button>
                      )) : (
                        <span className="muted-text">No action</span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td colSpan="6">
                  <div className="dashboard-empty">{emptyMessage}</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default OrderManagement;
