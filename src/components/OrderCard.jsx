import { useEffect, useState } from "react";
import { getStatusMeta } from "../utils/orderStatus";
import { downloadOrderFile, fetchOrderFileBlob, getOrderFileUrl, isImageFile } from "../utils/orderFiles";

function OrderCard({ order, onViewReceipt, showReceiptAction = false }) {
  const status = getStatusMeta(order.status);
  const previewUrl = getOrderFileUrl(order);
  const hasReceipt = showReceiptAction && order.paymentStatus === "paid";
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [fileBusy, setFileBusy] = useState(false);

  useEffect(() => {
    if (!previewUrl || !isImageFile(order.fileName)) {
      setImagePreviewUrl("");
      return undefined;
    }

    const controller = new AbortController();
    let objectUrl = "";

    fetchOrderFileBlob(order, { signal: controller.signal })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setImagePreviewUrl(objectUrl);
      })
      .catch(() => setImagePreviewUrl(""));

    return () => {
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [order, previewUrl]);

  const handleDownload = async () => {
    try {
      setFileBusy(true);
      await downloadOrderFile(order);
    } finally {
      setFileBusy(false);
    }
  };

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
        {imagePreviewUrl ? (
          <img src={imagePreviewUrl} alt={order.fileName} className="order-preview-image" />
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
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleDownload} disabled={fileBusy}>
              {fileBusy ? "Downloading..." : "Download File"}
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export default OrderCard;
