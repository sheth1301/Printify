import { apiUrl } from "./api";

export const getFileExtension = (fileName = "") => {
  const parts = String(fileName).split(".");
  return parts.length > 1 ? parts.pop().toLowerCase() : "";
};

export const isImageFile = (fileName = "") => /\.(png|jpe?g|gif|webp)$/i.test(fileName);

export const isPdfFile = (fileName = "") => /\.pdf$/i.test(fileName);

export const canPreviewFile = (fileName = "") => isImageFile(fileName) || isPdfFile(fileName);

export const getOrderFileUrl = (order = {}) => {
  if (order.fileUrl) {
    return order.fileUrl;
  }

  if (!order.filePath) {
    return "";
  }

  return apiUrl(`/uploads/${encodeURIComponent(order.filePath)}`);
};
