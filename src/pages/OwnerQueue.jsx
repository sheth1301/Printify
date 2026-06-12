import { useMemo } from "react";
import Footer from "../components/Footer";
import DashboardSkeleton from "../components/DashboardSkeleton";
import OwnerSetupPrompt from "../components/OwnerSetupPrompt";
import OrderManagement from "../components/OrderManagement";
import useOwnerDashboardData from "../hooks/useOwnerDashboardData";
import { normalizeStatus } from "../utils/orderStatus";
import "./Dashboard.css";

function OwnerQueue() {
  const {
    error,
    loading,
    orders,
    shopMissing,
    updateOrderStatus,
    updatingOrderId,
  } = useOwnerDashboardData();

  const activeQueueOrders = useMemo(
    () => orders.filter((order) => ["accepted", "printing"].includes(normalizeStatus(order.status))),
    [orders]
  );
  const readyOrders = useMemo(
    () => orders.filter((order) => normalizeStatus(order.status) === "ready"),
    [orders]
  );

  return (
    <div className="page dashboard-page owner-dashboard-page">
      <section className="dashboard-hero owner-hero">
        <div className="container">
          <span className="section-tag">Owner Queue</span>
          <h1>Keep active work moving smoothly.</h1>
          <p>Manage accepted orders, update printing progress, and keep pickup-ready work moving.</p>
        </div>
      </section>

      <section className="section">
        <div className="container dashboard-stack">
          {error && <div className="dashboard-alert error">{error}</div>}

          {loading ? (
            <DashboardSkeleton cards={4} />
          ) : shopMissing ? (
            <OwnerSetupPrompt description="Add your shop details to start managing active customer orders." />
          ) : (
            <>
              <OrderManagement
                eyebrow="Queue"
                title="Accepted and Printing Orders"
                description="Keep active work moving with quick status updates."
                orders={activeQueueOrders}
                emptyMessage="No accepted or printing orders are active right now."
                updatingOrderId={updatingOrderId}
                onStatusChange={updateOrderStatus}
              />

              <OrderManagement
                eyebrow="Ready for Pickup"
                title="Ready Orders"
                description="Orders marked ready stay here until the final handoff is complete."
                orders={readyOrders}
                emptyMessage="No pickup-ready orders are waiting right now."
                updatingOrderId={updatingOrderId}
                onStatusChange={updateOrderStatus}
              />
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default OwnerQueue;
