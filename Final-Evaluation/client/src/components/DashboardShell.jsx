import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { capitalize } from "../utils/format";

const sidebarLinks = [
  { to: "/dashboard", icon: "⌂", label: "Dashboard" },
  { to: "/resources", icon: "📚", label: "Browse Resources" },
  { to: "/reservations", icon: "📅", label: "My Reservations" },
  { to: "/queue", icon: "⏳", label: "My Queue" },
  { to: "/history", icon: "🕘", label: "History" },
  { to: "/notifications", icon: "🔔", label: "Notifications" },
  { to: "/profile", icon: "👤", label: "Profile" },
  { to: "/help", icon: "❓", label: "Help & Support" }
];

export default function DashboardShell({ pageClass, showRoleBadge = false, children }) {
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

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const displayName = user?.name || "Student";
  const initial = displayName.trim().charAt(0).toUpperCase() || "U";
  const roleLabel = showRoleBadge
    ? (user?.role || "student").toUpperCase()
    : capitalize(user?.role || "student");

  return (
    <div className={pageClass}>
      <header className="dashboard-navbar">
        <div className="logo">
          <div className="logo-icon">📖</div>
          <div className="logo-text">
            <h2>Library</h2>
            <p>Seat &amp; Resource Reservation</p>
          </div>
        </div>

        <div className="dashboard-user" ref={menuWrapRef}>
          <Link to="/notifications" className="notification-icon-link">
            <div className="notification-icon">
              🔔
              {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
            </div>
          </Link>

          <div className="user-info">
            <div className="user-avatar" id="userAvatar">
              {initial}
            </div>
            <div>
              <strong id="navUserName">{displayName}</strong>
              <small id="navUserRole">{roleLabel}</small>
            </div>
          </div>

          <button
            type="button"
            className="dropdown-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            ▼
          </button>

          <div className={`user-menu${menuOpen ? " show" : ""}`} id="userMenu">
            <Link to="/profile" onClick={() => setMenuOpen(false)}>
              Profile
            </Link>
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="dashboard-layout">
        <aside className="sidebar">
          <div className="sidebar-menu">
            {sidebarLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
              >
                <span>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="sidebar-bottom">
            <button type="button" onClick={handleLogout}>
              <span>↪</span>
              Logout
            </button>
          </div>
        </aside>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
