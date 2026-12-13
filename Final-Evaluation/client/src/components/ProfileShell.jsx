import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getRoleName } from "../utils/format";

const sidebarLinks = [
  { to: "/dashboard", icon: "🏠", label: "Dashboard" },
  { to: "/resources", icon: "📚", label: "Browse Resources" },
  { to: "/reservations", icon: "🗓️", label: "My Reservations" },
  { to: "/queue", icon: "⏳", label: "My Queue" },
  { to: "/history", icon: "🕘", label: "History" },
  { to: "/notifications", icon: "🔔", label: "Notifications" },
  { to: "/profile", icon: "👤", label: "Profile" },
  { to: "/help", icon: "❓", label: "Help & Support" }
];

export default function ProfileShell({ profileUser, children }) {
  const { user, unreadCount, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuWrapRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    navigate("/login");
  };

  const activeUser = profileUser || user;
  const displayName = activeUser?.name || "User";
  const initial = displayName.trim().charAt(0).toUpperCase() || "U";

  return (
    <div className="page-profile">
      <header className="profile-top-header">
        <div className="profile-brand">
          <Link to="/" className="profile-brand-link">
            <div className="profile-brand-icon">📖</div>
            <div className="profile-brand-text">
              <h1>Library</h1>
              <p>Seat &amp; Resource Reservation</p>
            </div>
          </Link>
        </div>

        <div className="profile-header-right" ref={menuWrapRef}>
          <Link to="/notifications">
            <div className="profile-notification">
              <span>🔔</span>
              {unreadCount > 0 && (
                <span className="profile-notification-count">{unreadCount}</span>
              )}
            </div>
          </Link>

          <div
            className="profile-user"
            onClick={() => setMenuOpen((prev) => !prev)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setMenuOpen((prev) => !prev);
            }}
          >
            <div className="profile-user-avatar" id="userAvatar">
              {initial}
            </div>
            <div className="profile-user-info">
              <strong id="navUserName">{displayName}</strong>
              <span id="navUserRole">{getRoleName(activeUser?.role)}</span>
            </div>
            <span className="profile-dropdown-arrow">▼</span>
          </div>

          <div className={`profile-user-menu${menuOpen ? " show" : ""}`} id="userMenu">
            <Link to="/profile" onClick={() => setMenuOpen(false)}>
              👤 Profile
            </Link>
            <a href="#logout" onClick={handleLogout}>
              ↪ Logout
            </a>
          </div>
        </div>
      </header>

      <div className="profile-page-layout">
        <aside className="profile-sidebar">
          <nav className="profile-sidebar-nav">
            {sidebarLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                <span className="profile-nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="profile-sidebar-bottom">
            <a href="#logout" onClick={handleLogout}>
              <span className="profile-nav-icon">↪</span>
              <span>Logout</span>
            </a>
          </div>
        </aside>

        <main className="profile-page">{children}</main>
      </div>
    </div>
  );
}
