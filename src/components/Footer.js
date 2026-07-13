import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-inner">
          <div>
            <div className="footer-logo">
              <span className="footer-logo-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
              </span>
              PrintTech
            </div>
            <p className="footer-desc">
              Print documents faster with a smooth online experience for upload, payment, and easy tracking.
            </p>
          </div>

          <div className="footer-col">
            <div className="footer-col-title">Explore</div>
            <Link to="/" className="footer-link">Home</Link>
            <Link to="/shops" className="footer-link">Browse shops</Link>
            <Link to="/track" className="footer-link">Track order</Link>
          </div>

          <div className="footer-col">
            <div className="footer-col-title">Support</div>
            <a href="#help" className="footer-link">Help center</a>
            <a href="#privacy" className="footer-link">Privacy</a>
            <a href="#terms" className="footer-link">Terms</a>
          </div>

          <div className="footer-col">
            <div className="footer-col-title">Live Status</div>
            <div className="footer-status">
              <span className="live-dot live-dot-green"></span>
              Tracking and order services active
            </div>
            <div className="footer-note">Fast service, clear updates, and a smooth pickup experience.</div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} PrintTech. All rights reserved.</span>
          <span>Built for students, offices, and quick local print pickup.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
