import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Navbar       from "./components/Navbar";
import PrivateRoute from "./components/PrivateRoute";
import { AuthProvider } from "./context/AuthContext";

const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const ShopSetup = lazy(() => import("./pages/ShopSetup"));
const Shops = lazy(() => import("./pages/Shops"));
const ShopDetail = lazy(() => import("./pages/ShopDetail"));
const Upload = lazy(() => import("./pages/Upload"));
const Payment = lazy(() => import("./pages/Payment"));
const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
const TrackOrder = lazy(() => import("./pages/TrackOrder"));
const DashboardHome = lazy(() => import("./pages/DashboardHome"));
const UserDashboard = lazy(() => import("./pages/UserDashboard"));
const OwnerDashboard = lazy(() => import("./pages/OwnerDashboard"));
const OwnerOrders = lazy(() => import("./pages/OwnerOrders"));
const OwnerQueue = lazy(() => import("./pages/OwnerQueue"));
const OwnerHistory = lazy(() => import("./pages/OwnerHistory"));
const AdminPortal = lazy(() => import("./pages/AdminPortal"));

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: "#fff",
              color: "#0f172a",
              borderRadius: "10px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
              fontSize: "0.9rem",
              fontWeight: "500",
            },
            success: { iconTheme: { primary: "#059669", secondary: "#fff" } },
            error:   { iconTheme: { primary: "#dc2626", secondary: "#fff" } },
          }}
        />
        <Navbar />
        <Suspense fallback={<div className="page dashboard-loading">Loading...</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/shops" element={<Shops />} />
            <Route path="/shop/:id" element={<ShopDetail />} />
            <Route path="/upload/:id" element={<Upload />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/success" element={<OrderSuccess />} />
            <Route path="/track" element={<TrackOrder />} />

            <Route element={<PrivateRoute />}>
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/dashboard" element={<DashboardHome />} />
              <Route path="/admin" element={<AdminPortal />} />
            </Route>

            <Route element={<PrivateRoute allowedRoles={["user"]} />}>
              <Route path="/dashboard/user" element={<UserDashboard />} />
            </Route>

            <Route element={<PrivateRoute allowedRoles={["shopOwner"]} />}>
              <Route path="/setup-shop" element={<ShopSetup />} />
              <Route path="/dashboard/owner" element={<OwnerDashboard />} />
              <Route path="/dashboard/owner/orders" element={<OwnerOrders />} />
              <Route path="/dashboard/owner/queue" element={<OwnerQueue />} />
              <Route path="/dashboard/owner/history" element={<OwnerHistory />} />
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
