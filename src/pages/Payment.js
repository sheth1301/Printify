import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import { apiRequest } from "../utils/api";
import "./Payment.css";

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    orderId = "PRT00000",
    shopName = "PrintMaster Hub",
    amount = 120,
    copies = 1,
    colorMode = "bw",
    printType = "print",
    fileName = "document.pdf",
    shopId = "",
    sides = "single",
    pages = 1,
    notes = "",
    file = null,
  } = location.state || {};

  const [method, setMethod] = useState("card");
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [error, setError] = useState("");
  const [savedOrder, setSavedOrder] = useState(null);
  const [form, setForm] = useState({
    cardNum: "",
    cardName: "",
    expiry: "",
    cvv: "",
    upiId: "",
    wallet: "paytm",
    payerName: "",
    email: "",
    phone: "",
    billingNote: "",
  });
  const timerRef = useRef(null);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const formatCard = (value) =>
    value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

  const formatExpiry = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  };

  const handlePay = (event) => {
    event.preventDefault();
    setError("");
    setPaying(true);

    const formData = new FormData();
    formData.append("shopId", shopId);
    formData.append("shopName", shopName);
    formData.append("printType", printType);
    formData.append("colorMode", colorMode);
    formData.append("sides", sides);
    formData.append("copies", copies);
    formData.append("pages", pages);
    formData.append("notes", notes);
    formData.append("amount", amount);
    formData.append("paymentStatus", "paid");
    formData.append("fileName", fileName);
    formData.append("customerName", form.payerName);
    formData.append("customerEmail", form.email);
    formData.append("customerPhone", form.phone);

    if (file instanceof File) {
      formData.append("file", file);
    }

    const token = localStorage.getItem("token");
    apiRequest("/api/orders", {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: formData,
    })
      .then((data) => {
        const trackerData = {
          orderId: data.orderId,
          shopName: data.shopName || shopName,
          status: data.status,
          printType: data.printType,
          colorMode: data.colorMode,
          copies: data.copies,
          updatedAt: new Date().toISOString(),
        };
        localStorage.setItem("activeOrderTracker", JSON.stringify(trackerData));
        window.dispatchEvent(new Event("active-order-tracker-updated"));
        setSavedOrder(data);
        setPaid(true);
      })
      .catch((err) => {
        setError(err.message || "Unable to place order");
      })
      .finally(() => {
        setPaying(false);
      });
  };

  useEffect(() => {
    if (!paid) {
      return undefined;
    }

    timerRef.current = setInterval(() => {
      setCountdown((current) => {
        if (current <= 1) {
          clearInterval(timerRef.current);
          navigate("/success", {
            state: {
              orderId: savedOrder?.orderId || orderId,
              shopName,
              copies,
              colorMode,
              printType,
            },
          });
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [paid, navigate, orderId, savedOrder, shopName, copies, colorMode, printType]);

  if (paid) {
    return (
      <div className="page payment-success-page">
        <div className="container payment-success-wrap">
          <div className="payment-success-badge anim-scale">Payment Complete</div>
          <h1>Online payment received successfully.</h1>
          <p>
            Your order is confirmed and linked to <strong>{shopName}</strong>.
          </p>
          <div className="payment-success-card card anim-fade-up">
            <div>
              <span className="track-label">Order ID</span>
              <strong>{savedOrder?.orderId || orderId}</strong>
            </div>
            <div>
              <span className="track-label">Amount paid</span>
              <strong>Rs. {amount}</strong>
            </div>
          </div>
          <p className="payment-redirect">
            Redirecting to the order confirmation page in <strong>{countdown}s</strong>.
          </p>
          <Link
            to="/success"
            state={{ orderId: savedOrder?.orderId || orderId, shopName, copies, colorMode, printType }}
            className="btn btn-primary"
          >
            View Order Summary
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="page payment-page">
      <section className="payment-hero">
        <div className="container payment-hero-inner">
          <div className="payment-copy">
            <span className="section-tag">Online payment</span>
            <h1>Complete your payment and confirm your print order.</h1>
            <p>
              Choose the payment method you prefer, review your details, and finish checkout with confidence.
            </p>
          </div>
        </div>
      </section>

      <section className="section payment-section">
        <div className="container payment-layout">
          <form className="payment-main" onSubmit={handlePay}>
            <div className="card payment-method-card">
              <div className="payment-card-head">
                <div>
                  <span className="track-label">Choose method</span>
                  <h3>Pay online</h3>
                </div>
                <div className="payment-method-tabs">
                  {[
                    { key: "card", label: "Card" },
                    { key: "upi", label: "UPI" },
                    { key: "wallet", label: "Wallet" },
                  ].map((item) => (
                    <button
                      type="button"
                      key={item.key}
                      className={`payment-method-tab ${method === item.key ? "active" : ""}`}
                      onClick={() => setMethod(item.key)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="payment-preview">
                <div>
                  <span className="track-label">Secure checkout</span>
                  <strong>{shopName}</strong>
                </div>
                <div>
                  <span className="track-label">Amount</span>
                  <strong>Rs. {amount}</strong>
                </div>
              </div>

              {method === "card" && (
                <div className="payment-grid anim-fade-up">
                  <div className="form-group payment-grid-full">
                    <label className="form-label" htmlFor="card-number">
                      Card number
                    </label>
                    <input
                      id="card-number"
                      className="form-input"
                      placeholder="1234 5678 9012 3456"
                      value={form.cardNum}
                      onChange={(event) => updateField("cardNum", formatCard(event.target.value))}
                      maxLength={19}
                    />
                  </div>
                  <div className="form-group payment-grid-full">
                    <label className="form-label" htmlFor="card-name">
                      Name on card
                    </label>
                    <input
                      id="card-name"
                      className="form-input"
                      placeholder="Full name"
                      value={form.cardName}
                      onChange={(event) => updateField("cardName", event.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="card-expiry">
                      Expiry
                    </label>
                    <input
                      id="card-expiry"
                      className="form-input"
                      placeholder="MM/YY"
                      value={form.expiry}
                      onChange={(event) => updateField("expiry", formatExpiry(event.target.value))}
                      maxLength={5}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="card-cvv">
                      CVV
                    </label>
                    <input
                      id="card-cvv"
                      className="form-input"
                      type="password"
                      placeholder="123"
                      value={form.cvv}
                      onChange={(event) =>
                        updateField("cvv", event.target.value.replace(/\D/g, "").slice(0, 3))
                      }
                      maxLength={3}
                    />
                  </div>
                </div>
              )}

              {method === "upi" && (
                <div className="payment-stack anim-fade-up">
                  <div className="upi-brand-row">
                    {["GPay", "PhonePe", "Paytm", "BHIM"].map((item) => (
                      <span key={item} className="upi-chip">
                        {item}
                      </span>
                    ))}
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="upi-id">
                      UPI ID
                    </label>
                    <input
                      id="upi-id"
                      className="form-input"
                      placeholder="name@upi"
                      value={form.upiId}
                      onChange={(event) => updateField("upiId", event.target.value)}
                    />
                  </div>
                  <p className="helper-copy">
                    Enter the UPI ID you want to use for quick and easy payment.
                  </p>
                </div>
              )}

              {method === "wallet" && (
                <div className="payment-stack anim-fade-up">
                  <div className="wallet-grid">
                    {["paytm", "phonepe", "amazonpay", "mobikwik"].map((wallet) => (
                      <label
                        key={wallet}
                        className={`wallet-option ${form.wallet === wallet ? "active" : ""}`}
                      >
                        <input
                          type="radio"
                          name="wallet"
                          checked={form.wallet === wallet}
                          onChange={() => updateField("wallet", wallet)}
                        />
                        <span>{wallet}</span>
                      </label>
                    ))}
                  </div>
                  <p className="helper-copy">
                    Pick the wallet you want to use and continue to payment.
                  </p>
                </div>
              )}
            </div>

            <div className="card payment-details-card">
            <div className="payment-section-title">
              <span className="track-label">Payer details</span>
              <h3>Information for your receipt and order updates</h3>
            </div>

              <div className="payment-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="payer-name">
                    Full name
                  </label>
                  <input
                    id="payer-name"
                    className="form-input"
                    placeholder="Customer name"
                    value={form.payerName}
                    onChange={(event) => updateField("payerName", event.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="payer-phone">
                    Phone number
                  </label>
                  <input
                    id="payer-phone"
                    className="form-input"
                    placeholder="Mobile number"
                    value={form.phone}
                    onChange={(event) => updateField("phone", event.target.value)}
                  />
                </div>
                <div className="form-group payment-grid-full">
                  <label className="form-label" htmlFor="payer-email">
                    Email address
                  </label>
                  <input
                    id="payer-email"
                    className="form-input"
                    placeholder="name@example.com"
                    value={form.email}
                    onChange={(event) => updateField("email", event.target.value)}
                  />
                </div>
                <div className="form-group payment-grid-full">
                  <label className="form-label" htmlFor="billing-note">
                    Billing note
                  </label>
                  <textarea
                    id="billing-note"
                    className="form-textarea"
                    placeholder="Optional note for invoice, GST details, or delivery instructions"
                    value={form.billingNote}
                    onChange={(event) => updateField("billingNote", event.target.value)}
                  />
                </div>
              </div>
            </div>

            {error && <div className="payment-error">{error}</div>}

            <button type="submit" className={`btn btn-primary btn-lg payment-submit ${paying ? "loading" : ""}`}>
              {paying ? "Processing payment..." : `Pay Rs. ${amount}`}
            </button>

            <div className="payment-security-note">
              <span className="live-dot live-dot-green"></span>
              Secure payment options for a smooth checkout experience.
            </div>
          </form>

          <aside className="payment-side">
            <div className="card payment-summary-card">
              <span className="track-label">Order summary</span>
              <h3>{shopName}</h3>
              <div className="summary-list">
                <div><span>Order ID</span><strong>{orderId}</strong></div>
                <div><span>File</span><strong>{fileName}</strong></div>
                <div><span>Service</span><strong>{printType === "print" ? "Print" : "Xerox"}</strong></div>
                <div><span>Color mode</span><strong>{colorMode === "bw" ? "Black and White" : "Color"}</strong></div>
                <div><span>Copies</span><strong>{copies}</strong></div>
              </div>
              <div className="summary-total">
                <span>Total</span>
                <strong>Rs. {amount}</strong>
              </div>
            </div>

            <div className="card payment-summary-card warm-surface">
              <span className="track-label">Need to know</span>
              <h3>What happens after payment</h3>
              <ul className="summary-points">
                <li>Your order is confirmed as soon as payment is successful</li>
                <li>You can track progress from the tracking page</li>
                <li>The shop will update your order as work moves forward</li>
                <li>You can collect your documents once they are ready</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Payment;
