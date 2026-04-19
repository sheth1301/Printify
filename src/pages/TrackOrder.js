import { useState } from "react";
import Footer from "../components/Footer";
import { apiRequest } from "../utils/api";
import { getStatusMeta, normalizeStatus } from "../utils/orderStatus";
import "./TrackOrder.css";

const STEPS = ["pending", "accepted", "printing", "ready", "completed"];
const STEP_INFO = {
  pending: { label: "Pending", note: "Your document has been received and is waiting to be started." },
  accepted: { label: "Accepted", note: "The shop has reviewed the order and accepted it." },
  printing: { label: "Printing", note: "Your files are being printed now." },
  ready: { label: "Ready for Pickup", note: "Your order is complete and waiting for collection." },
  completed: { label: "Completed", note: "The order has been collected or fully completed." },
};

function TrackOrder() {
  const [input, setInput] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [liveStep, setLiveStep] = useState(0);
  const [lastUpdated, setLastUpdated] = useState("Waiting for order search");

  const handleTrack = (event) => {
    event.preventDefault();
    const orderId = input.trim().toUpperCase();
    setSearched(true);

    apiRequest(`/api/orders/track/${orderId}`)
      .then((data) => {
        const normalizedStatus = normalizeStatus(data.status);
        const nextOrder = {
          id: data.orderId,
          shop: data.shopName || data.shop?.name || "Selected Shop",
          status: normalizedStatus,
          copies: data.copies,
          colorMode: data.colorMode,
          printType: data.printType,
          amount: data.amount,
          placedAt: new Date(data.createdAt).toLocaleString(),
          eta: normalizedStatus === "ready" ? "Ready now" : `${data.shop?.queueTime || 0} mins estimated wait`,
          updates: [
            `Current status: ${getStatusMeta(normalizedStatus).label}`,
            data.paymentStatus === "paid" ? "Payment verified" : "Payment pending",
            `Print mode: ${data.printType} / ${data.colorMode}`,
            data.notes || "No extra instructions added",
          ],
        };
        setOrder(nextOrder);
        setError("");
        setLiveStep(STEPS.indexOf(nextOrder.status));
        setLastUpdated(`Last updated at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
      })
      .catch(() => {
        setOrder(null);
        setLiveStep(0);
        setError("No order found with this ID. Please check the value and try again.");
        setLastUpdated("No recent update available");
      });
  };

  return (
    <div className="page track-page">
      <section className="track-hero">
        <div className="container track-hero-inner">
          <div className="track-copy">
            <span className="section-tag">Order tracking</span>
            <h1>Track every print step in real time.</h1>
            <p>
              Use your order ID to check progress, confirm payment status, and see when your print job is ready for pickup.
            </p>
          </div>

          <form className="track-search card" onSubmit={handleTrack}>
            <label className="form-label" htmlFor="order-id-input">Order ID</label>
            <div className="track-search-row">
              <input
                id="order-id-input"
                className="form-input"
                type="text"
                placeholder="Enter order ID like PRT54321"
                value={input}
                onChange={(event) => setInput(event.target.value)}
              />
              <button type="submit" className="btn btn-primary">Track Order</button>
            </div>
          </form>
        </div>
      </section>

      <section className="section track-content">
        <div className="container track-layout">
          <div className="track-main">
            {searched && error && <div className="track-error">{error}</div>}

            {order && (
              <>
                <div className="track-summary card anim-fade-up">
                  <div className="track-summary-top">
                    <div>
                      <span className="track-label">Order ID</span>
                      <h2>{order.id}</h2>
                    </div>
                    <div className={`track-status status-${order.status}`}>
                      <span className="live-dot live-dot-green"></span>
                      {STEP_INFO[order.status]?.label || "Pending"}
                    </div>
                  </div>

                  <div className="track-summary-grid">
                    <div>
                      <span className="track-label">Shop</span>
                      <strong>{order.shop}</strong>
                    </div>
                    <div>
                      <span className="track-label">Placed at</span>
                      <strong>{order.placedAt}</strong>
                    </div>
                    <div>
                      <span className="track-label">Service</span>
                      <strong>{order.printType === "print" ? "Print" : "Xerox"} / {order.colorMode === "bw" ? "B&W" : "Color"}</strong>
                    </div>
                    <div>
                      <span className="track-label">Estimated status</span>
                      <strong>{order.eta}</strong>
                    </div>
                  </div>

                  <div className="track-live-bar">
                    <div>
                      <span className="live-dot live-dot-green"></span>
                      Order updates available
                    </div>
                    <span>{lastUpdated}</span>
                  </div>
                </div>

                <div className="track-progress card anim-fade-up">
                  <div className="track-section-head">
                    <h3>Progress timeline</h3>
                    <p>{STEP_INFO[order.status]?.note || STEP_INFO.pending.note}</p>
                  </div>

                  <div className="timeline">
                    {STEPS.map((step, index) => {
                      const isDone = index < liveStep;
                      const isCurrent = index === liveStep;
                      return (
                        <div className="timeline-item" key={step}>
                          <div className={`timeline-marker ${isDone ? "done" : ""} ${isCurrent ? "current" : ""}`}>
                            {isDone ? "?" : index + 1}
                          </div>
                          <div className="timeline-content">
                            <strong>{STEP_INFO[step].label}</strong>
                            <p>{STEP_INFO[step].note}</p>
                          </div>
                          {index < STEPS.length - 1 && (
                            <div className={`timeline-line ${index < liveStep ? "done" : ""}`}></div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="track-updates card anim-fade-up">
                  <div className="track-section-head">
                    <h3>Latest updates</h3>
                    <p>Follow the latest order highlights in one simple timeline.</p>
                  </div>
                  <div className="update-list">
                    {order.updates.map((item, index) => (
                      <div className="update-item" key={`${item}-${index}`}>
                        <span></span>
                        <div>
                          <strong>{item}</strong>
                          <p>{index === 0 ? order.placedAt : `Update ${index}`}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <aside className="track-side">
            <div className="card track-side-card">
              <span className="section-tag">Tracking features</span>
              <h3>Stay informed at every step</h3>
              <ul className="track-side-list">
                <li>Check whether your order is pending, printing, or ready</li>
                <li>See payment progress alongside order updates</li>
                <li>Know when it is time to collect your documents</li>
                <li>Keep your order details in one easy view</li>
              </ul>
            </div>

            <div className="card track-side-card warm-card">
              <span className="section-tag">Pickup note</span>
              <h3>Show order ID at the counter</h3>
              <p>When your order shows as ready, you can collect the printed file directly from the selected shop.</p>
            </div>
          </aside>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default TrackOrder;
