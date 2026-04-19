import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../utils/api";
import { normalizeStatus } from "../utils/orderStatus";
import "./OrderTrackerBubble.css";

const STORAGE_KEY = "activeOrderTracker";
const EVENT_NAME = "active-order-tracker-updated";

const STATUS_META = {
  pending: { label: "Pending", tone: "queued" },
  accepted: { label: "Accepted", tone: "queued" },
  printing: { label: "Printing", tone: "printing" },
  ready: { label: "Ready", tone: "ready" },
  completed: { label: "Completed", tone: "ready" },
};

function normalizeOrder(data) {
  return {
    orderId: data.orderId || data.id,
    shopName: data.shopName || data.shop?.name || "Selected Shop",
    status: normalizeStatus(data.status),
    printType: data.printType || "print",
    colorMode: data.colorMode || "bw",
    copies: data.copies || 1,
    updatedAt: new Date().toISOString(),
  };
}

function OrderTrackerBubble() {
  const [tracker, setTracker] = useState(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const syncFromStorage = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        setTracker(stored ? JSON.parse(stored) : null);
      } catch {
        setTracker(null);
      }
    };

    const handleStorage = (event) => {
      if (!event.key || event.key === STORAGE_KEY) {
        syncFromStorage();
      }
    };

    syncFromStorage();
    window.addEventListener("storage", handleStorage);
    window.addEventListener(EVENT_NAME, syncFromStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(EVENT_NAME, syncFromStorage);
    };
  }, []);

  useEffect(() => {
    if (!tracker) {
      setExpanded(false);
    }
  }, [tracker]);

  useEffect(() => {
    if (!tracker?.orderId) return undefined;

    const syncTracker = () => {
      apiRequest(`/api/orders/track/${tracker.orderId}`)
        .then((data) => {
          const nextTracker = normalizeOrder(data);
          setTracker(nextTracker);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTracker));
        })
        .catch(() => undefined);
    };

    syncTracker();
    const interval = setInterval(syncTracker, 7000);
    return () => clearInterval(interval);
  }, [tracker?.orderId]);

  const statusMeta = useMemo(
    () => STATUS_META[tracker?.status] || STATUS_META.pending,
    [tracker?.status]
  );

  const clearTracker = () => {
    setExpanded(false);
    setTracker(null);
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(EVENT_NAME));
  };

  if (!tracker?.orderId) {
    return null;
  }

  return (
    <div className={`tracker-bubble tracker-${statusMeta.tone} ${expanded ? "expanded" : ""}`}>
      <button
        type="button"
        className="tracker-pill"
        onClick={() => setExpanded((current) => !current)}
        aria-label="Toggle order tracking"
      >
        <span className={`tracker-icon ${statusMeta.tone === "printing" ? "printing" : ""}`}>
          <span className="printer-top"></span>
          <span className="printer-body"></span>
          <span className="printer-paper"></span>
        </span>
        <span className="tracker-text">
          <strong>{statusMeta.label}</strong>
          <small>{tracker.orderId}</small>
        </span>
        <span className={`tracker-pulse ${statusMeta.tone}`}></span>
      </button>

      {expanded && (
        <div className="tracker-panel">
          <div className="tracker-panel-top">
            <div>
              <span className="tracker-label">Order update</span>
              <h4>{tracker.shopName}</h4>
            </div>
            <button type="button" className="tracker-close" onClick={clearTracker}>Close</button>
          </div>
          <div className="tracker-mini-grid">
            <div>
              <span className="tracker-label">Status</span>
              <strong>{statusMeta.label}</strong>
            </div>
            <div>
              <span className="tracker-label">Service</span>
              <strong>{tracker.printType === "print" ? "Print" : "Xerox"}</strong>
            </div>
            <div>
              <span className="tracker-label">Color</span>
              <strong>{tracker.colorMode === "bw" ? "B&W" : "Color"}</strong>
            </div>
            <div>
              <span className="tracker-label">Copies</span>
              <strong>{tracker.copies}</strong>
            </div>
          </div>
          <div className="tracker-progress">
            <span className={`tracker-dot ${["ready", "completed"].includes(tracker.status) ? "done" : ""}`}></span>
            <span className={`tracker-bar ${["printing", "ready", "completed"].includes(tracker.status) ? "active" : ""}`}></span>
            <span className={`tracker-dot ${["printing", "ready", "completed"].includes(tracker.status) ? "active" : ""}`}></span>
            <span className={`tracker-bar ${["ready", "completed"].includes(tracker.status) ? "done" : ""}`}></span>
            <span className={`tracker-dot ${["ready", "completed"].includes(tracker.status) ? "done" : ""}`}></span>
          </div>
        </div>
      )}
    </div>
  );
}

export default OrderTrackerBubble;
