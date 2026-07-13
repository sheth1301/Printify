import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProfileMenu() {
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const { logout, user } = useAuth();

  const initials = useMemo(() => {
    const parts = user?.name?.trim().split(/\s+/).filter(Boolean) || [];
    return parts.slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "P";
  }, [user?.name]);

  useEffect(() => {
    const handleClick = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/login");
  };

  return (
    <div className="profile-menu" ref={menuRef}>
      <button
        type="button"
        className={`profile-trigger ${open ? "open" : ""}`}
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label="Profile menu"
      >
        <span className="profile-avatar">{initials}</span>
      </button>

      {open && (
        <div className="profile-dropdown anim-scale">
          <div className="profile-summary">
            <strong>{user?.name || "PrintTech User"}</strong>
            <span>{user?.email}</span>
            <small>{user?.role === "shopOwner" ? "Shop Owner" : "User"}</small>
          </div>

          <Link to="/profile" className="profile-link" onClick={() => setOpen(false)}>
            View profile
          </Link>
          <Link to="/profile?mode=edit" className="profile-link" onClick={() => setOpen(false)}>
            Edit profile
          </Link>
          <button type="button" className="profile-link profile-logout" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export default ProfileMenu;
