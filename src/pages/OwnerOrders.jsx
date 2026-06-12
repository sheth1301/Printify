import { useMemo } from "react";
import Footer from "../components/Footer";
import DashboardSkeleton from "../components/DashboardSkeleton";
import OwnerSetupPrompt from "../components/OwnerSetupPrompt";
import OrderManagement from "../components/OrderManagement";
import useOwnerDashboardData from "../hooks/useOwnerDashboardData";
import { normalizeStatus } from "../utils/orderStatus";
import "./Dashboard.css";

function OwnerOrders() {
  const {
    error,
    loading,
    orders,
    shopMissing,
    updateOrderStatus,
    updatingOrderId,
  } = useOwnerDashboardData();

  const incomingOrders = useMemo(
    () => orders.filter((order) => normalizeStatus(order.status) === "pending"),
    [orders]
  );

  return (
    <div className="page dashboard-page owner-dashboard-page">
      <section className="dashboard-hero owner-hero">
        <div className="container">
          <span className="section-tag">Owner Orders</span>
          <h1>Review new print requests.</h1>
          <p>Review new requests and accept them when you are ready to begin.</p>
        </div>
      </section>

      <section className="section">
        <div className="container dashboard-stack">
          {error && <div className="dashboard-alert error">{error}</div>}

          {loading ? (
            <DashboardSkeleton cards={3} />
          ) : shopMissing ? (
            <OwnerSetupPrompt description="Add your shop details to start receiving new customer requests." />
          ) : (
            <OrderManagement
              eyebrow="Incoming Orders"
              title="New Requests"
              description="Accept new requests here before they move into active work."
              orders={incomingOrders}
              emptyMessage="No new orders are waiting for approval."
              updatingOrderId={updatingOrderId}
              onStatusChange={updateOrderStatus}
            />
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default OwnerOrders;
