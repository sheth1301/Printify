import { apiUrl, authHeaders } from "./api";

export const getFileExtension = (fileName = "") => {
  const parts = String(fileName).split(".");
  return parts.length > 1 ? parts.pop().toLowerCase() : "";
};

export const isImageFile = (fileName = "") => /\.(png|jpe?g|gif|webp)$/i.test(fileName);

export const isPdfFile = (fileName = "") => /\.pdf$/i.test(fileName);

export const canPreviewFile = (fileName = "") => isImageFile(fileName) || isPdfFile(fileName);

export const formatFileSize = (bytes = 0) => {
  const size = Number(bytes) || 0;
  if (!size) {
    return "Unknown size";
  }

  return size < 1024 * 1024
    ? `${(size / 1024).toFixed(1)} KB`
    : `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

export const getOrderFileUrl = (order = {}) => {
  if (order.fileUrl) {
    return order.fileUrl;
  }

  if (!order._id || !order.hasFile) {
    return "";
  }

  return apiUrl(`/api/orders/${order._id}/file`);
};

export const getOrderDownloadUrl = (order = {}) => {
  if (order.fileDownloadUrl) {
    return order.fileDownloadUrl;
  }

  if (!order._id || !order.hasFile) {
    return "";
  }

  return apiUrl(`/api/orders/${order._id}/file/download`);
};

export const fetchOrderFileBlob = async (order = {}, { download = false, signal } = {}) => {
  const url = download ? getOrderDownloadUrl(order) : getOrderFileUrl(order);
  if (!url) {
    throw new Error("No uploaded file is linked to this order.");
  }

  const response = await fetch(url, {
    headers: authHeaders(),
    signal,
  });

  if (!response.ok) {
    let message = `Unable to load file (${response.status})`;
    try {
      const payload = await response.json();
      message = payload?.message || message;
    } catch {
      // The file endpoint normally returns binary content on success.
    }
    throw new Error(message);
  }

  return response.blob();
};

export const downloadOrderFile = async (order = {}) => {
  const blob = await fetchOrderFileBlob(order, { download: true });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = order.fileName || "document";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
};
