import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Navbar       from "./components/Navbar";
import PrivateRoute from "./components/PrivateRoute";
import OrderTrackerBubble from "./components/OrderTrackerBubble";
import { AuthProvider } from "./context/AuthContext";
import Home         from "./pages/Home";
import Login        from "./pages/Login";
import Signup       from "./pages/Signup";
import ProfilePage  from "./pages/ProfilePage";
import ShopSetup    from "./pages/ShopSetup";
import Shops        from "./pages/Shops";
import ShopDetail   from "./pages/ShopDetail";
import Upload       from "./pages/Upload";
import Payment      from "./pages/Payment";
import OrderSuccess from "./pages/OrderSuccess";
import TrackOrder   from "./pages/TrackOrder";
import DashboardHome from "./pages/DashboardHome";
import UserDashboard from "./pages/UserDashboard";
import OwnerDashboard from "./pages/OwnerDashboard";
import OwnerOrders  from "./pages/OwnerOrders";
import OwnerQueue   from "./pages/OwnerQueue";
import OwnerHistory from "./pages/OwnerHistory";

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
        <OrderTrackerBubble />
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
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
