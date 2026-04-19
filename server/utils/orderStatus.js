const STATUS_ALIASES = {
  uploaded: 'pending',
  collected: 'completed',
};

const ORDER_STATUSES = ['pending', 'accepted', 'printing', 'ready', 'completed', 'cancelled'];
const LEGACY_STATUSES = ['uploaded', 'collected'];
const ACTIVE_QUEUE_STATUSES = ['pending', 'accepted', 'printing', 'uploaded'];

const normalizeOrderStatus = (status = 'pending') => STATUS_ALIASES[status] || status;

const toStoredOrderStatus = (status = 'pending') => {
  const normalized = normalizeOrderStatus(status);
  return ORDER_STATUSES.includes(normalized) ? normalized : null;
};

const isActiveQueueStatus = (status = 'pending') =>
  ACTIVE_QUEUE_STATUSES.includes(status) || ACTIVE_QUEUE_STATUSES.includes(normalizeOrderStatus(status));

const isCompletedDashboardStatus = (status = 'pending') =>
  ['ready', 'completed'].includes(normalizeOrderStatus(status));

const getAllowedStatuses = () => [...ORDER_STATUSES, ...LEGACY_STATUSES];

module.exports = {
  ORDER_STATUSES,
  ACTIVE_QUEUE_STATUSES,
  getAllowedStatuses,
  isActiveQueueStatus,
  isCompletedDashboardStatus,
  normalizeOrderStatus,
  toStoredOrderStatus,
};
