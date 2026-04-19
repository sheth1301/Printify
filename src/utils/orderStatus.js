const STATUS_META = {
  pending: { label: "Pending", colorClass: "status-pending", group: "active" },
  accepted: { label: "Accepted", colorClass: "status-accepted", group: "active" },
  printing: { label: "Printing", colorClass: "status-printing", group: "active" },
  ready: { label: "Ready", colorClass: "status-ready", group: "active" },
  completed: { label: "Completed", colorClass: "status-completed", group: "completed" },
  cancelled: { label: "Cancelled", colorClass: "status-cancelled", group: "completed" },
  uploaded: { label: "Pending", colorClass: "status-pending", group: "active" },
  collected: { label: "Completed", colorClass: "status-completed", group: "completed" },
};

export const normalizeStatus = (status) => {
  if (status === "uploaded") {
    return "pending";
  }

  if (status === "collected") {
    return "completed";
  }

  return STATUS_META[status] ? status : "pending";
};

export const getStatusMeta = (status) => STATUS_META[normalizeStatus(status)] || STATUS_META.pending;

export const isCompletedOrder = (status) => getStatusMeta(status).group === "completed";

export const isImageFile = (fileName = "") => /\.(png|jpe?g|gif|webp)$/i.test(fileName);
