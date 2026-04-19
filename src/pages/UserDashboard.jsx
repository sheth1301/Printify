import { useEffect, useMemo, useState } from "react";
import Footer from "../components/Footer";
import OrderCard from "../components/OrderCard";
import ReceiptView from "../components/ReceiptView";
import { useAuth } from "../context/AuthContext";
import { apiRequest, authHeaders } from "../utils/api";
import { isCompletedOrder } from "../utils/orderStatus";
import "./Dashboard.css";

function UserDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchOrders = async ({ silent = false } = {}) => {
      try {
        if (!silent && isMounted) {
          setLoading(true);
        }

        const data = await apiRequest("/api/orders/user", {
          headers: {
            ...authHeaders(),
          },
        });

        if (isMounted) {
          setOrders(data);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load your orders");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchOrders();
    const intervalId = window.setInterval(() => fetchOrders({ silent: true }), 5000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const activeOrders = useMemo(
    () => orders.filter((order) => !isCompletedOrder(order.status)),
    [orders]
  );
  const completedOrders = useMemo(
    () => orders.filter((order) => isCompletedOrder(order.status)),
    [orders]
  );
  const paidOrders = useMemo(
    () => orders.filter((order) => order.paymentStatus === "paid"),
    [orders]
  );
  const totalSpent = paidOrders.reduce((sum, order) => sum + (Number(order.amount) || 0), 0);

  return (
    <div className="page dashboard-page">
      <section className="dashboard-hero">
        <div className="container">
          <span className="section-tag">User Dashboard</span>
          <h1>Track every print order from one place, {user?.name?.split(" ")[0] || "there"}.</h1>
          <p>Stay on top of active orders, past jobs, and payment receipts in one clear dashboard.</p>
          <div className="summary-metrics-grid top-metrics">
            <div className="summary-metric summary-primary">
              <span>Active orders</span>
              <strong>{activeOrders.length}</strong>
            </div>
            <div className="summary-metric summary-success">
              <span>Past orders</span>
              <strong>{completedOrders.length}</strong>
            </div>
            <div className="summary-metric summary-neutral">
              <span>Total receipts</span>
              <strong>{paidOrders.length}</strong>
            </div>
            <div className="summary-metric summary-warning">
              <span>Total spent</span>
              <strong>Rs. {totalSpent}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container dashboard-stack">
          {error && (
            <div className="dashboard-alert error">
              {error}
            </div>
          )}

          {loading ? (
            <div className="dashboard-empty">Loading your dashboard...</div>
          ) : (
            <>
              <div className="dashboard-section-head">
                <div>
                  <p className="eyebrow">Active Orders</p>
                  <h2>{activeOrders.length} in progress</h2>
                </div>
              </div>

              <div className="dashboard-grid">
                {activeOrders.length ? activeOrders.map((order) => (
                  <OrderCard
                    key={order._id}
                    order={order}
                    showReceiptAction
                    onViewReceipt={setSelectedReceipt}
                  />
                )) : <div className="dashboard-empty">No active orders right now.</div>}
              </div>

              <div className="dashboard-section-head">
                <div>
                  <p className="eyebrow">Payment Receipts</p>
                  <h2>{paidOrders.length} receipt{paidOrders.length !== 1 ? "s" : ""} available</h2>
                </div>
              </div>

              <div className="dashboard-grid">
                {paidOrders.length ? paidOrders.map((order) => (
                  <article key={`receipt-${order._id}`} className="dashboard-card receipt-preview-card">
                    <div className="order-card-top">
                      <div>
                        <p className="eyebrow">Receipt</p>
                        <h3>{order.orderId}</h3>
                      </div>
                      <span className="status-badge status-ready">Paid</span>
                    </div>
                    <p>{order.shopName || order.shop?.name || "Print Shop"}</p>
                    <div className="history-meta">
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                      <strong>Rs. {order.amount}</strong>
                    </div>
                    <div className="card-actions-row">
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedReceipt(order)}>
                        View
                      </button>
                    </div>
                  </article>
                )) : <div className="dashboard-empty">Your paid orders will show receipt access here.</div>}
              </div>

              <div className="dashboard-section-head">
                <div>
                  <p className="eyebrow">Completed Orders</p>
                  <h2>{completedOrders.length} finished</h2>
                </div>
              </div>

              <div className="dashboard-grid">
                {completedOrders.length ? completedOrders.map((order) => (
                  <OrderCard
                    key={order._id}
                    order={order}
                    showReceiptAction
                    onViewReceipt={setSelectedReceipt}
                  />
                )) : <div className="dashboard-empty">No completed orders yet.</div>}
              </div>
            </>
          )}
        </div>
      </section>

      <ReceiptView order={selectedReceipt} onClose={() => setSelectedReceipt(null)} />
      <Footer />
    </div>
  );
}

export default UserDashboard;
