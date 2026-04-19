import { Link } from "react-router-dom";

function OwnerSetupPrompt({
  title = "Complete your shop profile",
  description = "Add your shop details once to start receiving and managing orders.",
}) {
  return (
    <div className="dashboard-card anim-fade-up">
      <div className="dashboard-section-head">
        <div>
          <p className="eyebrow">Shop setup</p>
          <h2>{title}</h2>
          <p className="muted-text">{description}</p>
        </div>
      </div>

      <div className="card-actions-row">
        <Link
          to="/setup-shop"
          state={{ allowSetup: true }}
          className="btn btn-primary btn-sm"
        >
          Complete Shop Setup
        </Link>
      </div>
    </div>
  );
}

export default OwnerSetupPrompt;
