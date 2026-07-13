import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import Footer from "../components/Footer";
import DashboardSkeleton from "../components/DashboardSkeleton";
import OwnerSetupPrompt from "../components/OwnerSetupPrompt";
import OrderManagement from "../components/OrderManagement";
import PaymentSummary from "../components/PaymentSummary";
import QueueStatus from "../components/QueueStatus";
import { useAuth } from "../context/AuthContext";
import useOwnerDashboardData from "../hooks/useOwnerDashboardData";
import { normalizeStatus } from "../utils/orderStatus";
import { QRCodeSVG } from "qrcode.react";
import "./Dashboard.css";

function OwnerDashboard() {
  const { user } = useAuth();
  const location = useLocation();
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

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    if (searchParams.get('drive') === 'success') {
      toast.success('Google Drive connected successfully!');
      // Remove query param without reload
      window.history.replaceState({}, '', '/dashboard/owner');
    } else if (searchParams.get('drive') === 'error') {
      const errMsg = searchParams.get('message');
      if (errMsg) {
        toast.error(`Drive Error: ${errMsg}`, { duration: 5000 });
      } else {
        toast.error('Failed to connect Google Drive.');
      }
      window.history.replaceState({}, '', '/dashboard/owner');
    }
  }, [location]);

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
              {/* Google Drive Integration Section */}
              <div className="card" style={{ marginBottom: '2rem', padding: '2rem', textAlign: 'center', border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                {!shop?.googleDriveLinked ? (
                  <div>
                    <h2 style={{fontSize: '1.25rem', marginBottom: '0.5rem', fontWeight: 600}}>Connect Google Drive to Receive Uploads</h2>
                    <p style={{marginBottom: '1.5rem', color: '#64748b'}}>
                      Your customers will upload their files directly to a folder in your Google Drive. 
                      You need to authorize PrintTech to create a folder and save files for you.
                    </p>
                    <a 
                      href={`http://localhost:5000/api/auth/google?uid=${user.uid}`}
                      className="btn btn-primary"
                      style={{display: 'inline-flex', alignItems: 'center', gap: '8px'}}
                    >
                      <svg viewBox="0 0 24 24" width="20" height="20"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
                      Connect Google Drive
                    </a>
                  </div>
                ) : (
                  <div>
                    <h2 style={{fontSize: '1.25rem', marginBottom: '0.5rem', fontWeight: 600, color: '#10b981'}}>Google Drive Connected ✓</h2>
                    <p style={{marginBottom: '1.5rem', color: '#64748b'}}>
                      Your shop's print portal is live. Show this QR Code to your customers so they can upload files directly to your Google Drive.
                    </p>
                    <div style={{background: 'white', padding: '1.5rem', borderRadius: '12px', display: 'inline-block', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}>
                      {/* The QR code points to the upload portal for this specific shop */}
                      <QRCodeSVG value={`${window.location.origin}/upload/${shop._id}`} size={200} />
                    </div>
                    <p style={{marginTop: '1rem', fontSize: '0.875rem', fontWeight: 500}}>
                      <a href={`/upload/${shop._id}`} target="_blank" rel="noreferrer" style={{color: '#2563eb'}}>View Portal</a>
                    </p>
                  </div>
                )}
              </div>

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
