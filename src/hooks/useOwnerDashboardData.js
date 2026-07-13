import { useCallback, useEffect, useState } from "react";
import { doc, getDoc, collection, query, where, getDocs, updateDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import { useAuth } from "../context/AuthContext";

function useOwnerDashboardData() {
  const { user } = useAuth();
  const [shop, setShop] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shopMissing, setShopMissing] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState("");
  const [savingShopStatus, setSavingShopStatus] = useState(false);

  const fetchDashboard = useCallback(async ({ silent = false, isMounted = () => true } = {}) => {
    if (!user || user.role !== "shopOwner") return;
    
    try {
      if (!silent && isMounted()) {
        setLoading(true);
      }

      const shopDocRef = doc(db, "shops", user.uid);
      const shopDoc = await getDoc(shopDocRef);

      if (isMounted()) {
        if (!shopDoc.exists()) {
          setShopMissing(true);
          setShop(null);
          setOrders([]);
          setLoading(false);
          return;
        }

        const shopData = { _id: shopDoc.id, id: shopDoc.id, ...shopDoc.data() };
        setShop(shopData);
        setShopMissing(false);

        // Fetch Orders
        const q = query(collection(db, "orders"), where("shopId", "==", user.uid));
        const ordersSnap = await getDocs(q);
        const fetchedOrders = ordersSnap.docs.map(d => ({ _id: d.id, id: d.id, ...d.data() }));
        
        setOrders(fetchedOrders);
        setError("");
      }
    } catch (err) {
      if (isMounted()) {
        console.error(err);
        setError(err.message || "Unable to load your dashboard");
      }
    } finally {
      if (isMounted()) {
        setLoading(false);
      }
    }
  }, [user]);

  useEffect(() => {
    let mounted = true;
    const isMounted = () => mounted;

    fetchDashboard({ isMounted });

    return () => {
      mounted = false;
    };
  }, [fetchDashboard]);

  const updateOrderStatus = useCallback(async (orderId, status) => {
    try {
      setUpdatingOrderId(orderId);
      const orderRef = doc(db, "orders", orderId);
      await updateDoc(orderRef, { status });

      setOrders((current) => current.map((order) => (
        order._id === orderId ? { ...order, status } : order
      )));
      setError("");
    } catch (err) {
      console.error(err);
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
      const shopRef = doc(db, "shops", shop._id);
      await updateDoc(shopRef, { status });

      setShop(current => ({ ...current, status }));
      setError("");
    } catch (err) {
      console.error(err);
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
    refresh: () => fetchDashboard({ silent: true }),
    updateOrderStatus,
    updateShopStatus,
    updatingOrderId,
  };
}

export default useOwnerDashboardData;
