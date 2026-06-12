import { useMemo } from "react";
import Footer from "../components/Footer";
import DashboardSkeleton from "../components/DashboardSkeleton";
import OwnerSetupPrompt from "../components/OwnerSetupPrompt";
import OrderHistoryList from "../components/OrderHistoryList";
import useOwnerDashboardData from "../hooks/useOwnerDashboardData";
import { normalizeStatus } from "../utils/orderStatus";
import "./Dashboard.css";

function OwnerHistory() {
  const {
    error,
    loading,
    orders,
    shopMissing,
  } = useOwnerDashboardData();

  const completedOrders = useMemo(
    () => orders.filter((order) => normalizeStatus(order.status) === "completed"),
    [orders]
  );

  return (
    <div className="page dashboard-page owner-dashboard-page">
      <section className="dashboard-hero owner-hero">
        <div className="container">
          <span className="section-tag">Owner History</span>
          <h1>Review completed work.</h1>
          <p>See completed orders in one place for quick reference.</p>
        </div>
      </section>

      <section className="section">
        <div className="container dashboard-stack">
          {error && <div className="dashboard-alert error">{error}</div>}

          {loading ? (
            <DashboardSkeleton cards={3} />
          ) : shopMissing ? (
            <OwnerSetupPrompt description="Add your shop details to start building your completed order history." />
          ) : (
            <OrderHistoryList
              eyebrow="History"
              title="Completed Orders"
              orders={completedOrders}
              emptyMessage="Completed orders will appear here once jobs are finished."
            />
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default OwnerHistory;
