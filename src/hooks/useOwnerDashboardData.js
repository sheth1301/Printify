import { useCallback, useEffect, useState } from "react";
import { apiRequest, authHeaders } from "../utils/api";

function useOwnerDashboardData() {
  const [shop, setShop] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shopMissing, setShopMissing] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState("");
  const [savingShopStatus, setSavingShopStatus] = useState(false);

  const fetchDashboard = useCallback(async ({ silent = false, isMounted = () => true } = {}) => {
    try {
      if (!silent && isMounted()) {
        setLoading(true);
      }

      const data = await apiRequest("/api/orders/shop", {
        headers: {
          ...authHeaders(),
        },
      });

      if (isMounted()) {
        setShop(data.shop);
        setOrders(data.orders);
        setError("");
        setShopMissing(false);
      }
    } catch (err) {
      if (isMounted()) {
        if ((err.message || "").toLowerCase().includes("no shop found")) {
          setShopMissing(true);
          setError("");
          setShop(null);
          setOrders([]);
        } else {
          setError(err.message || "Unable to load your dashboard");
        }
      }
    } finally {
      if (isMounted()) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const isMounted = () => mounted;

    fetchDashboard({ isMounted });
    const intervalId = window.setInterval(() => fetchDashboard({ silent: true, isMounted }), 5000);

    return () => {
      mounted = false;
      window.clearInterval(intervalId);
    };
  }, [fetchDashboard]);

  const updateOrderStatus = useCallback(async (orderId, status) => {
    try {
      setUpdatingOrderId(orderId);
      const updatedOrder = await apiRequest(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify({ status }),
      });

      setOrders((current) => current.map((order) => (
        order._id === orderId ? { ...order, ...updatedOrder } : order
      )));
      setShop((current) => current ? { ...current, queueTime: updatedOrder.queueTime ?? current.queueTime } : current);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to update order");
    } finally {
      setUpdatingOrderId("");
    }
  }, []);

  const updateShopStatus = useCallback(async (status) => {
    if (!shop?._id) {
      return;
    }

    try {
      setSavingShopStatus(true);
      const updatedShop = await apiRequest(`/api/shops/${shop._id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify({ status }),
      });

      setShop(updatedShop);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to update shop status");
    } finally {
      setSavingShopStatus(false);
    }
  }, [shop?._id]);

  return {
    error,
    loading,
    orders,
    savingShopStatus,
    shop,
    shopMissing,
    updateOrderStatus,
    updateShopStatus,
    updatingOrderId,
  };
}

export default useOwnerDashboardData;
