import { getStatusMeta } from "../utils/orderStatus";

function OrderHistoryList({
  eyebrow = "History",
  title = "Completed Orders",
  orders = [],
  emptyMessage = "No completed orders yet.",
}) {
  return (
    <div className="dashboard-card anim-fade-up">
      <div className="dashboard-section-head">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
          <p className="muted-text">Finished work stays here for quick review.</p>
        </div>
      </div>

      <div className="dashboard-grid">
        {orders.length ? orders.map((order) => {
          const status = getStatusMeta(order.status);

          return (
            <article key={order._id} className="history-card">
              <div className="order-card-top">
                <div>
                  <p className="eyebrow">Order ID</p>
                  <h3>{order.orderId}</h3>
                </div>
                <span className={`status-badge ${status.colorClass}`}>{status.label}</span>
              </div>
              <p className="muted-text">{order.fileName}</p>
              <div className="history-meta">
                <span>{order.user?.name || order.customerName || "Customer"}</span>
                <strong>Rs. {order.amount}</strong>
              </div>
            </article>
          );
        }) : <div className="dashboard-empty">{emptyMessage}</div>}
      </div>
    </div>
  );
}

export default OrderHistoryList;
