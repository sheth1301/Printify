import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  canPreviewFile,
  downloadOrderFile,
  fetchOrderFileBlob,
  formatFileSize,
  isImageFile,
  isPdfFile,
} from "../utils/orderFiles";

const escapeHtml = (value = "") => String(value)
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
      @page { margin: 0; size: auto; }
      html, body { margin: 0; width: 100%; height: 100%; background: #fff; }
      body { font-family: Arial, sans-serif; }
      .print-frame, .print-image { width: 100%; height: 100%; border: 0; }
      .print-image { object-fit: contain; }
    </style>
  </head>
  <body>
    ${body}
    <script>${script}</script>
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
      image.addEventListener('load', () => setTimeout(() => window.print(), 250));
    `,
  })
);

const printPdfFile = (fileUrl, fileName) => openPrintWindow(
  buildPrintWindow({
    title: fileName,
    body: `<iframe class="print-frame" src="${fileUrl}#toolbar=0&navpanes=0&view=Fit"></iframe>`,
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
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const autoPrintTriggeredRef = useRef(false);

  const previewable = canPreviewFile(order?.fileName);
  const pdfFile = isPdfFile(order?.fileName);
  const totalPages = Math.max(Number(order?.filePageCount || order?.pages || 1), 1);

  useEffect(() => {
    autoPrintTriggeredRef.current = false;
    setPage(1);
    setZoom(100);
    setFullscreen(false);
  }, [order?._id, autoPrint]);

  useEffect(() => {
    if (!order || !previewable) {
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

    fetchOrderFileBlob(order, { signal: controller.signal })
      .then((fileBlob) => {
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
  }, [order, previewable]);

  const pdfPreviewUrl = useMemo(() => {
    if (!previewUrl || !pdfFile) {
      return "";
    }

    return `${previewUrl}#toolbar=0&navpanes=0&page=${page}&zoom=${zoom}`;
  }, [page, pdfFile, previewUrl, zoom]);

  const handlePrint = useCallback(() => {
    if (!previewUrl) {
      return;
    }

    const printWindow = isImageFile(order?.fileName)
      ? printImageFile(previewUrl, order?.fileName || "Document")
      : printPdfFile(previewUrl, order?.fileName || "Document");

    if (!printWindow) {
      window.open(previewUrl, "_blank", "noreferrer");
    }
  }, [order?.fileName, previewUrl]);

  const handleDownload = useCallback(async () => {
    if (!order) {
      return;
    }

    try {
      setDownloading(true);
      setPreviewError("");
      await downloadOrderFile(order);
    } catch (error) {
      setPreviewError(error.message || "Unable to download this file.");
    } finally {
      setDownloading(false);
    }
  }, [order]);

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
    <div className={`receipt-modal document-modal ${fullscreen ? "document-modal-fullscreen" : ""}`} role="dialog" aria-modal="true">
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

        {pdfFile ? (
          <div className="document-toolbar" aria-label="PDF preview controls">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1}>
              Prev
            </button>
            <span>Page {page} / {totalPages}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages}>
              Next
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setZoom((current) => Math.max(50, current - 25))}>
              Zoom Out
            </button>
            <span>{zoom}%</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setZoom((current) => Math.min(200, current + 25))}>
              Zoom In
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFullscreen((current) => !current)}>
              {fullscreen ? "Exit Full Screen" : "Full Screen"}
            </button>
          </div>
        ) : null}

        <div className="document-preview-shell">
          {loading ? (
            <div className="dashboard-loading document-loader">Loading secure preview...</div>
          ) : previewError ? (
            <div className="dashboard-alert error">{previewError}</div>
          ) : previewable && previewUrl ? (
            pdfFile ? (
              <iframe
                key={pdfPreviewUrl}
                title={order.fileName || "Document preview"}
                src={pdfPreviewUrl}
                className="document-preview-frame"
              />
            ) : (
              <img src={previewUrl} alt={order.fileName || "Document preview"} className="document-preview-image" />
            )
          ) : (
            <div className="dashboard-empty">
              This file cannot be previewed in the browser. Download it to view locally.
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
            <span>File Size</span>
            <strong>{formatFileSize(order.fileSize)}</strong>
          </div>
          <div className="receipt-field">
            <span>Integrity</span>
            <strong>{order.fileChecksum ? `${order.fileChecksum.slice(0, 12)}...` : "Validated"}</strong>
          </div>
        </div>

        <div className="receipt-actions">
          {previewUrl ? (
            <button type="button" className="btn btn-outline" onClick={() => window.open(previewUrl, "_blank", "noreferrer")}>
              Open full screen
            </button>
          ) : null}
          <button type="button" className="btn btn-outline" onClick={handleDownload} disabled={downloading}>
            {downloading ? "Downloading..." : "Download"}
          </button>
          {previewable ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handlePrint}
              disabled={loading || !previewUrl}
            >
              Print
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default DocumentPreviewModal;
