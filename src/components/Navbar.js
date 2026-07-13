import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import ProfileMenu from "./ProfileMenu";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const USER_LINKS = [
  { to: "/dashboard/user", label: "Home" },
  { to: "/shops", label: "Shops" },
  { to: "/track", label: "Track Order" },
];

const OWNER_LINKS = [
  { to: "/dashboard/owner", label: "Dashboard" },
  { to: "/dashboard/owner/orders", label: "Orders" },
  { to: "/dashboard/owner/queue", label: "Queue" },
  { to: "/dashboard/owner/history", label: "History" },
];

const PUBLIC_LINKS = [
  { to: "/", label: "Home" },
  { to: "/shops", label: "Browse Shops" },
  { to: "/track", label: "Track Orders" },
];

function Navbar() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  // 🔥 NEW: Detect auth pages
  const isAuthPage = ["/login", "/signup"].includes(location.pathname);

  const links = user?.role === "shopOwner"
    ? OWNER_LINKS
    : user?.role === "user"
      ? USER_LINKS
      : isAuthPage
        ? []                // 🔥 Hide links on login/signup
        : location.pathname === "/"
          ? []
          : PUBLIC_LINKS;

  const isLinkActive = (to) => `${location.pathname}${location.search}` === to;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo" onClick={() => setMenuOpen(false)}>
          <span className="navbar-logo-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
          </span>
          <span>
            PrintTech
            <small>Local print made simple</small>
          </span>
        </Link>

        <div className="navbar-links">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={`navbar-link ${isLinkActive(link.to) ? "active" : ""}`}
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <ProfileMenu />
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>

        <button
          className={`hamburger ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-menu">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={`mobile-link ${isLinkActive(link.to) ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
          <div className="mobile-actions">
            {isAuthenticated ? (
              <Link to="/profile" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
                Profile
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link to="/signup" className="btn btn-primary" onClick={() => setMenuOpen(false)}>Sign Up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;