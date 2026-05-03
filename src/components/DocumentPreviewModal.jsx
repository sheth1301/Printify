import { useCallback, useEffect, useRef, useState } from "react";
import { canPreviewFile, getOrderFileUrl, isImageFile, isPdfFile } from "../utils/orderFiles";

const escapeHtml = (value = "") => value
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

const buildPrintWindow = ({ title, body, script = "" }) => `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(title)}</title>
    <style>
      html, body { margin: 0; height: 100%; background: #0f172a; }
      body { font-family: Arial, sans-serif; }
      .print-frame, .print-image { width: 100%; height: 100%; border: 0; }
      .print-image {
        object-fit: contain;
        background: #fff;
      }
    </style>
  </head>
  <body>
    ${body}
    <script>
      ${script}
    </script>
  </body>
</html>`;

const openPrintWindow = (markup) => {
  const previewWindow = window.open("", "_blank", "width=1080,height=860");
  if (!previewWindow) {
    return null;
  }

  previewWindow.document.write(markup);
  previewWindow.document.close();
  previewWindow.focus();
  return previewWindow;
};

const printImageFile = (fileUrl, fileName) => openPrintWindow(
  buildPrintWindow({
    title: fileName,
    body: `<img class="print-image" src="${fileUrl}" alt="${escapeHtml(fileName)}" />`,
    script: `
      const image = document.querySelector('.print-image');
      image.addEventListener('load', () => {
        setTimeout(() => {
          window.print();
        }, 250);
      });
    `,
  })
);

const printPdfFile = (fileUrl, fileName) => openPrintWindow(
  buildPrintWindow({
    title: fileName,
    body: `<iframe class="print-frame" src="${fileUrl}#toolbar=0&navpanes=0"></iframe>`,
    script: `
      const frame = document.querySelector('.print-frame');
      frame.addEventListener('load', () => {
        setTimeout(() => {
          try {
            frame.contentWindow.focus();
            frame.contentWindow.print();
          } catch (error) {
            window.print();
          }
        }, 700);
      });
    `,
  })
);

function DocumentPreviewModal({ order, onClose, autoPrint = false }) {
  const [loading, setLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const autoPrintTriggeredRef = useRef(false);

  const fileUrl = order ? getOrderFileUrl(order) : "";
  const previewable = canPreviewFile(order?.fileName);
  const pdfFile = isPdfFile(order?.fileName);

  useEffect(() => {
    autoPrintTriggeredRef.current = false;
  }, [order?._id, autoPrint]);

  useEffect(() => {
    if (!order || !fileUrl || !previewable) {
      setPreviewUrl("");
      setPreviewError("");
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    let nextPreviewUrl = "";

    setLoading(true);
    setPreviewError("");
    setPreviewUrl("");

    fetch(fileUrl, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load the document preview.");
        }

        const fileBlob = await response.blob();
        nextPreviewUrl = URL.createObjectURL(fileBlob);
        setPreviewUrl(nextPreviewUrl);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setPreviewError(error.message || "Unable to load the document preview.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
      if (nextPreviewUrl) {
        URL.revokeObjectURL(nextPreviewUrl);
      }
    };
  }, [fileUrl, order, previewable]);

  const handlePrint = useCallback(() => {
    const sourceUrl = previewUrl || fileUrl;
    if (!sourceUrl) {
      return;
    }

    const printWindow = isImageFile(order?.fileName)
      ? printImageFile(sourceUrl, order?.fileName || "Document")
      : printPdfFile(sourceUrl, order?.fileName || "Document");

    if (!printWindow) {
      window.open(sourceUrl, "_blank", "noreferrer");
    }
  }, [fileUrl, order?.fileName, previewUrl]);

  useEffect(() => {
    if (!order || !autoPrint || autoPrintTriggeredRef.current || loading || previewError || !previewUrl) {
      return;
    }

    autoPrintTriggeredRef.current = true;
    handlePrint();
  }, [autoPrint, handlePrint, loading, order, previewError, previewUrl]);

  if (!order) {
    return null;
  }

  return (
    <div className="receipt-modal document-modal" role="dialog" aria-modal="true">
      <div className="receipt-backdrop" onClick={onClose} />
      <div className="receipt-card document-card card anim-scale">
        <div className="receipt-head">
          <div>
            <span className="section-tag">Document Preview</span>
            <h2>{order.fileName || "Uploaded file"}</h2>
            <p className="muted-text">
              Order {order.orderId} for {order.user?.name || order.customerName || "customer"}
            </p>
          </div>
          <button type="button" className="receipt-close" onClick={onClose} aria-label="Close preview">
            x
          </button>
        </div>

        <div className="document-preview-shell">
          {loading ? (
            <div className="dashboard-loading">Loading preview...</div>
          ) : previewError ? (
            <div className="dashboard-alert error">{previewError}</div>
          ) : previewable && previewUrl ? (
            pdfFile ? (
              <iframe
                title={order.fileName || "Document preview"}
                src={`${previewUrl}#toolbar=0&navpanes=0`}
                className="document-preview-frame"
              />
            ) : (
              <img src={previewUrl} alt={order.fileName || "Document preview"} className="document-preview-image" />
            )
          ) : (
            <div className="dashboard-empty">
              This file can't be previewed in the browser. Use the open button below to view it in a new tab.
            </div>
          )}
        </div>

        <div className="receipt-grid document-meta-grid">
          <div className="receipt-field">
            <span>Customer</span>
            <strong>{order.user?.name || order.customerName || "Customer"}</strong>
          </div>
          <div className="receipt-field">
            <span>Pages / Copies</span>
            <strong>{order.pages} pages / {order.copies} copies</strong>
          </div>
          <div className="receipt-field">
            <span>Amount</span>
            <strong>Rs. {order.amount}</strong>
          </div>
          <div className="receipt-field">
            <span>Status</span>
            <strong>{order.status}</strong>
          </div>
        </div>

        <div className="receipt-actions">
          {fileUrl ? (
            <a href={fileUrl} target="_blank" rel="noreferrer" className="btn btn-outline">
              Open full screen
            </a>
          ) : null}
          {previewable ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handlePrint}
              disabled={loading || (!previewUrl && !fileUrl)}
            >
              Print file
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default DocumentPreviewModal;
