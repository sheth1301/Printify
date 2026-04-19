const formatCurrency = (value = 0) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
}).format(Number(value) || 0);

const buildReceiptHtml = (order) => `
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Receipt ${order.orderId}</title>
    <style>
      body { font-family: Arial, sans-serif; margin: 32px; color: #0f172a; }
      .card { border: 1px solid #d9cec2; border-radius: 18px; padding: 24px; max-width: 720px; }
      h1 { margin: 0 0 12px; font-size: 28px; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; }
      .item { padding: 12px; border-radius: 12px; background: #f8fafc; }
      .label { display: block; color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; }
      .value { display: block; margin-top: 6px; font-weight: 700; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Payment Receipt</h1>
      <p>Receipt for order ${order.orderId}</p>
      <div class="grid">
        <div class="item"><span class="label">Shop</span><span class="value">${order.shopName || order.shop?.name || "Print Shop"}</span></div>
        <div class="item"><span class="label">Amount</span><span class="value">${formatCurrency(order.amount)}</span></div>
        <div class="item"><span class="label">File</span><span class="value">${order.fileName || "Document"}</span></div>
        <div class="item"><span class="label">Payment status</span><span class="value">${order.paymentStatus || "paid"}</span></div>
        <div class="item"><span class="label">Pages / Copies</span><span class="value">${order.pages} pages / ${order.copies} copies</span></div>
        <div class="item"><span class="label">Created</span><span class="value">${new Date(order.createdAt).toLocaleString()}</span></div>
      </div>
    </div>
  </body>
</html>`;

const downloadReceipt = (order) => {
  const receiptBlob = new Blob([buildReceiptHtml(order)], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(receiptBlob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${order.orderId || "receipt"}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
};

const printReceipt = (order) => {
  const preview = window.open("", "_blank", "noopener,noreferrer");
  if (!preview) {
    return;
  }

  preview.document.write(buildReceiptHtml(order));
  preview.document.close();
  preview.focus();
  preview.print();
};

function ReceiptView({ order, onClose }) {
  if (!order) {
    return null;
  }

  return (
    <div className="receipt-modal" role="dialog" aria-modal="true">
      <div className="receipt-backdrop" onClick={onClose} />
      <div className="receipt-card card anim-scale">
        <div className="receipt-head">
          <div>
            <span className="section-tag">Receipt</span>
            <h2>{order.orderId}</h2>
          </div>
          <button type="button" className="receipt-close" onClick={onClose} aria-label="Close receipt">
            x
          </button>
        </div>

        <div className="receipt-grid">
          <div className="receipt-field">
            <span>Shop</span>
            <strong>{order.shopName || order.shop?.name || "Print Shop"}</strong>
          </div>
          <div className="receipt-field">
            <span>Amount</span>
            <strong>{formatCurrency(order.amount)}</strong>
          </div>
          <div className="receipt-field">
            <span>File</span>
            <strong>{order.fileName}</strong>
          </div>
          <div className="receipt-field">
            <span>Payment</span>
            <strong>{order.paymentStatus || "paid"}</strong>
          </div>
          <div className="receipt-field">
            <span>Pages / Copies</span>
            <strong>{order.pages} pages / {order.copies} copies</strong>
          </div>
          <div className="receipt-field">
            <span>Created</span>
            <strong>{new Date(order.createdAt).toLocaleString()}</strong>
          </div>
        </div>

        <div className="receipt-actions">
          <button type="button" className="btn btn-outline" onClick={() => downloadReceipt(order)}>
            Download receipt
          </button>
          <button type="button" className="btn btn-primary" onClick={() => printReceipt(order)}>
            Print receipt
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReceiptView;
