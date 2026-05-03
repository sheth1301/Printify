import { useState } from "react";
import DocumentPreviewModal from "./DocumentPreviewModal";
import { getFileExtension, getOrderFileUrl, canPreviewFile } from "../utils/orderFiles";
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

        <div className="order-management-grid">
          {orders.length ? orders.map((order) => {
            const status = getStatusMeta(order.status);
            const nextActions = ACTIONS[normalizeStatus(order.status)] || [];
            const fileUrl = getOrderFileUrl(order);
            const previewable = fileUrl && canPreviewFile(order.fileName);
            const fileExtension = getFileExtension(order.fileName) || "file";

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
                    <p className="muted-text">{order.pages} pages / {order.copies} copies</p>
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
                        Print File
                      </button>
                    </>
                  ) : fileUrl ? (
                    <a href={fileUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                      Open File
                    </a>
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
