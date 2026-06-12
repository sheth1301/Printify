function DashboardSkeleton({ cards = 3 }) {
  return (
    <div className="dashboard-skeleton-grid" aria-label="Loading dashboard content">
      {Array.from({ length: cards }, (_, index) => (
        <div key={index} className="dashboard-skeleton-card" />
      ))}
    </div>
  );
}

export default DashboardSkeleton;
