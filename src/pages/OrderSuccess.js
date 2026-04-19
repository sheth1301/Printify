import { useLocation, Link } from "react-router-dom";
import Footer from "../components/Footer";
import "./OrderSuccess.css";

function OrderSuccess() {
  const location = useLocation();
  const {
    orderId = "PRT12345",
    shopName = "PrintMaster Hub",
    copies = 1,
    colorMode = "bw",
    printType = "print",
  } = location.state || {};

  const steps = [
    { icon: "1", text: "Show your order ID at the shop counter." },
    { icon: "2", text: "Staff verify the order and hand over your prints." },
    { icon: "3", text: "Collect within 24 hours after the order is placed." },
  ];

  return (
    <div className="page success-page">
      <div className="container success-wrap">
        <div className="success-check anim-scale">
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <div className="success-tag">Order Placed Successfully</div>

        <h1 className="success-title anim-fade-up">Your print order is ready to track.</h1>
        <p className="success-sub anim-fade-up">Your document was uploaded to <strong>{shopName}</strong>.</p>

        <div className="success-id-card anim-fade-up">
          <div className="sid-label">Your Order ID</div>
          <div className="sid-value-row">
            <span className="sid-value">{orderId}</span>
            <button
              id="copy-id-btn"
              className="sid-copy"
              onClick={() => navigator.clipboard?.writeText(orderId)}
              title="Copy"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              Copy
            </button>
          </div>
          <div className="sid-hint">Use this ID to watch live updates and collect your prints</div>
        </div>

        <div className="success-chips anim-fade-up">
          <span className="schip">{printType === "print" ? "Print" : "Xerox"}</span>
          <span className="schip">{colorMode === "bw" ? "B&W" : "Color"}</span>
          <span className="schip">x {copies} cop{copies === 1 ? "y" : "ies"}</span>
        </div>

        <div className="success-steps anim-fade-up">
          <h3>What to do next</h3>
          {steps.map((step, index) => (
            <div key={index} className="ss-item">
              <span className="ss-icon">{step.icon}</span>
              <span>{step.text}</span>
            </div>
          ))}
        </div>

        <div className="success-actions anim-fade-up">
          <Link to="/track" className="btn btn-primary">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            Open Full Tracking
          </Link>
          <Link to="/shops" className="btn btn-outline">Print Another</Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default OrderSuccess;
