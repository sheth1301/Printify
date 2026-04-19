const formatCurrency = (value = 0) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
}).format(Number(value) || 0);

function PaymentSummary({ orders = [] }) {
  const paidOrders = orders.filter((order) => order.paymentStatus === "paid");
  const pendingOrders = orders.filter((order) => order.paymentStatus !== "paid");
  const totalReceived = paidOrders.reduce((sum, order) => sum + (Number(order.amount) || 0), 0);
  const pendingAmount = pendingOrders.reduce((sum, order) => sum + (Number(order.amount) || 0), 0);
  const averageTicket = paidOrders.length ? Math.round(totalReceived / paidOrders.length) : 0;

  const cards = [
    { label: "Payments received", value: formatCurrency(totalReceived), tone: "success" },
    { label: "Pending payments", value: formatCurrency(pendingAmount), tone: "warning" },
    { label: "Paid orders", value: String(paidOrders.length), tone: "primary" },
    { label: "Average ticket", value: formatCurrency(averageTicket), tone: "neutral" },
  ];

  return (
    <div className="dashboard-card anim-fade-up">
      <div className="dashboard-section-head">
        <div>
          <p className="eyebrow">Payments</p>
          <h2>Payment Summary</h2>
        </div>
      </div>

      <div className="summary-metrics-grid">
        {cards.map((card) => (
          <div key={card.label} className={`summary-metric summary-${card.tone}`}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PaymentSummary;
