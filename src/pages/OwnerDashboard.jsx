import { useMemo } from "react";
import Footer from "../components/Footer";
import DashboardSkeleton from "../components/DashboardSkeleton";
import OwnerSetupPrompt from "../components/OwnerSetupPrompt";
import OrderManagement from "../components/OrderManagement";
import PaymentSummary from "../components/PaymentSummary";
import QueueStatus from "../components/QueueStatus";
import { useAuth } from "../context/AuthContext";
import useOwnerDashboardData from "../hooks/useOwnerDashboardData";
import { normalizeStatus } from "../utils/orderStatus";
import "./Dashboard.css";

function OwnerDashboard() {
  const { user } = useAuth();
  const {
    error,
    loading,
    orders,
    savingShopStatus,
    shop,
    shopMissing,
    updateOrderStatus,
    updateShopStatus,
    updatingOrderId,
  } = useOwnerDashboardData();

  const liveOrders = useMemo(
    () => orders.filter((order) => ["accepted", "printing"].includes(normalizeStatus(order.status))),
    [orders]
  );

  return (
    <div className="page dashboard-page owner-dashboard-page">
      <section className="dashboard-hero owner-hero">
        <div className="container">
          <span className="section-tag">Owner Dashboard</span>
          <h1>Run your print shop with confidence, {user?.name?.split(" ")[0] || "owner"}.</h1>
          <p>See active work, payment performance, and your current shop status from one clean overview.</p>
        </div>
      </section>

      <section className="section">
        <div className="container dashboard-stack">
          {error && <div className="dashboard-alert error">{error}</div>}

          {loading ? (
            <DashboardSkeleton cards={4} />
          ) : shopMissing ? (
            <OwnerSetupPrompt description="Add your shop details to start receiving orders and unlock your full owner workspace." />
          ) : (
            <>
              <div className="dashboard-sidebar-grid">
                <QueueStatus
                  shop={shop}
                  orders={orders}
                  saving={savingShopStatus}
                  onStatusChange={updateShopStatus}
                />
                <PaymentSummary orders={orders} />
              </div>

              <OrderManagement
                eyebrow="Live Orders"
                title="Orders in Progress"
                description="These orders are already accepted and currently in progress."
                orders={liveOrders}
                emptyMessage="No live orders are in progress right now."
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

export default OwnerDashboard;
