import { getStatusMeta } from "../utils/orderStatus";
import { getOrderFileUrl, isImageFile } from "../utils/orderFiles";

function OrderCard({ order, onViewReceipt, showReceiptAction = false }) {
  const status = getStatusMeta(order.status);
  const previewUrl = getOrderFileUrl(order);
  const hasReceipt = showReceiptAction && order.paymentStatus === "paid";

  return (
    <article className="dashboard-card order-card anim-fade-up">
      <div className="order-card-top">
        <div>
          <p className="eyebrow">Order ID</p>
          <h3>{order.orderId}</h3>
        </div>
        <span className={`status-badge ${status.colorClass}`}>{status.label}</span>
      </div>

      <div className="order-preview">
        {previewUrl && isImageFile(order.fileName) ? (
          <img src={previewUrl} alt={order.fileName} className="order-preview-image" />
        ) : (
          <div className="order-preview-file">
            <span>{order.fileName?.split(".").pop()?.toUpperCase() || "FILE"}</span>
          </div>
        )}
        <div>
          <p className="eyebrow">File</p>
          <strong>{order.fileName}</strong>
          <p className="muted-text">Pages: {order.pages} / Copies: {order.copies}</p>
        </div>
      </div>

      <div>
        <p className="eyebrow">Shop</p>
        <strong>{order.shopName || order.shop?.name || "Print Shop"}</strong>
        <p className="muted-text">Amount: Rs. {order.amount} / Payment: {order.paymentStatus || "pending"}</p>
      </div>

      <div className="order-card-grid">
        <div>
          <p className="eyebrow">Estimated Wait</p>
          <strong>{order.shop?.queueTime ?? order.queueTime ?? 0} mins</strong>
        </div>
        <div>
          <p className="eyebrow">Created</p>
          <strong>{new Date(order.createdAt).toLocaleString()}</strong>
        </div>
      </div>

      {(hasReceipt || previewUrl) && (
        <div className="card-actions-row">
          {hasReceipt && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onViewReceipt?.(order)}>
              View Receipt
            </button>
          )}
          {previewUrl && (
            <a href={previewUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
              View File
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export default OrderCard;
