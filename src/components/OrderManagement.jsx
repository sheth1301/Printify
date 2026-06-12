import { useState } from "react";
import DocumentPreviewModal from "./DocumentPreviewModal";
import {
  canPreviewFile,
  downloadOrderFile,
  formatFileSize,
  getFileExtension,
  getOrderFileUrl,
  isPdfFile,
} from "../utils/orderFiles";
import { getStatusMeta, normalizeStatus } from "../utils/orderStatus";

const ACTIONS = {
  pending: [{ label: "Accept Order", value: "accepted" }],
  accepted: [{ label: "Start Printing", value: "printing" }],
  printing: [{ label: "Mark Ready", value: "ready" }],
  ready: [{ label: "Complete Order", value: "completed" }],
  completed: [],
  cancelled: [],
};

function OrderManagement({
  eyebrow = "Orders",
  title = "Orders",
  description = "",
  orders = [],
  emptyMessage = "No orders to show right now.",
  updatingOrderId = "",
  onStatusChange,
}) {
  const [documentState, setDocumentState] = useState({ order: null, autoPrint: false });
  const [downloadingOrderId, setDownloadingOrderId] = useState("");
  const [fileError, setFileError] = useState("");

  const handleDownload = async (order) => {
    try {
      setDownloadingOrderId(order._id);
      setFileError("");
      await downloadOrderFile(order);
    } catch (error) {
      setFileError(error.message || "Unable to download file");
    } finally {
      setDownloadingOrderId("");
    }
  };

  return (
    <>
      <div className="dashboard-card anim-fade-up">
        <div className="dashboard-section-head">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2>{title}</h2>
            {description ? <p className="muted-text">{description}</p> : null}
          </div>
        </div>

        {fileError ? <div className="dashboard-alert error">{fileError}</div> : null}

        <div className="order-management-grid">
          {orders.length ? orders.map((order) => {
            const status = getStatusMeta(order.status);
            const nextActions = ACTIONS[normalizeStatus(order.status)] || [];
            const fileUrl = getOrderFileUrl(order);
            const previewable = fileUrl && canPreviewFile(order.fileName);
            const fileExtension = getFileExtension(order.fileName) || "file";
            const pdfFile = isPdfFile(order.fileName);

            return (
              <article key={order._id} className="owner-order-card">
                <div className="owner-order-head">
                  <div>
                    <p className="eyebrow">Customer</p>
                    <h3>{order.user?.name || order.customerName || "Customer"}</h3>
                    <p className="muted-text">{order.user?.email || order.customerEmail || "No email added"}</p>
                  </div>
                  <span className={`status-badge ${status.colorClass}`}>{status.label}</span>
                </div>

                <div className="owner-order-file-row">
                  <div className="owner-order-file-badge">{fileExtension.toUpperCase()}</div>
                  <div className="owner-order-file-copy">
                    <p className="eyebrow">File</p>
                    <strong>{order.fileName}</strong>
                    <p className="muted-text">
                      {order.pageOption === "all"
                        ? "All Pages"
                        : order.customPages || "Custom Pages"}
                      {" / "}
                      {order.copies} copies
                      {order.fileSize ? ` / ${formatFileSize(order.fileSize)}` : ""}
                    </p>
                  </div>
                </div>

                <div className="owner-order-detail-grid">
                  <div>
                    <span className="eyebrow">Amount</span>
                    <strong>Rs. {order.amount}</strong>
                    <span>{order.paymentStatus === "paid" ? "Paid" : "Payment pending"}</span>
                  </div>
                  <div>
                    <span className="eyebrow">Placed</span>
                    <strong>{new Date(order.createdAt).toLocaleDateString()}</strong>
                    <span>{new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                  <div>
                    <span className="eyebrow">Document</span>
                    <strong>
                      {pdfFile
                        ? `${order.filePageCount || 1} PDF page${(order.filePageCount || 1) > 1 ? "s" : ""
                        }`
                        : fileExtension.toUpperCase()}
                    </strong>                    <span>{order.fileChecksum ? `SHA-256 ${order.fileChecksum.slice(0, 10)}...` : "Validated upload"}</span>
                  </div>
                </div>

                <div className="card-actions-row">
                  {previewable ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setDocumentState({ order, autoPrint: false })}
                      >
                        View File
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setDocumentState({ order, autoPrint: true })}
                      >
                        Print
                      </button>
                    </>
                  ) : null}

                  {fileUrl ? (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleDownload(order)}
                      disabled={downloadingOrderId === order._id}
                    >
                      {downloadingOrderId === order._id ? "Downloading..." : "Download"}
                    </button>
                  ) : null}

                  {nextActions.length ? nextActions.map((action) => (
                    <button
                      key={action.value}
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onStatusChange?.(order._id, action.value)}
                      disabled={updatingOrderId === order._id}
                    >
                      {updatingOrderId === order._id ? "Updating..." : action.label}
                    </button>
                  )) : (
                    <span className="muted-text">No action</span>
                  )}
                </div>
              </article>
            );
          }) : (
            <div className="dashboard-empty">{emptyMessage}</div>
          )}
        </div>
      </div>
      <DocumentPreviewModal
        order={documentState.order}
        autoPrint={documentState.autoPrint}
        onClose={() => setDocumentState({ order: null, autoPrint: false })}
      />
    </>
  );
}

export default OrderManagement;
