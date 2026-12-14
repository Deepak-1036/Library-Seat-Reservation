import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { capitalize } from "../utils/format";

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

export default function TopHeaderShell({ pageClass, mainClassName, children }) {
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

  const displayName = user?.name || "User";
  const initial = displayName.trim().charAt(0).toUpperCase() || "U";
  const roleLabel = capitalize(user?.role || "student");

  return (
    <div className={pageClass}>
      <header className="top-header">
        <div className="brand">
          <Link to="/" className="brand-link">
            <div className="brand-icon">📖</div>
            <div className="brand-text">
              <h1>Library</h1>
              <p>Seat &amp; Resource Reservation</p>
            </div>
          </Link>
        </div>

        <div className="header-right" ref={menuWrapRef}>
          <Link to="/notifications">
            <div className="notification-icon">
              🔔
              {unreadCount > 0 && (
                <span className="notification-count" id="headerNotificationCount">
                  {unreadCount}
                </span>
              )}
            </div>
          </Link>

          <div
            className="user-profile"
            onClick={() => setMenuOpen((prev) => !prev)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setMenuOpen((prev) => !prev);
            }}
          >
            <div className="user-avatar" id="userAvatar">
              {initial}
            </div>

            <div className="user-info">
              <strong id="navUserName">{displayName}</strong>
              <span id="navUserRole">{roleLabel}</span>
            </div>

            <span className="dropdown-arrow">▼</span>
          </div>

          <div className={`user-menu${menuOpen ? " show" : ""}`} id="userMenu">
            <Link to="/profile" onClick={() => setMenuOpen(false)}>
              👤 Profile
            </Link>
            <a href="#logout" onClick={handleLogout}>
              ↪ Logout
            </a>
          </div>
        </div>
      </header>

      <div className="page-layout">
        <aside className="sidebar">
          <nav>
            {sidebarLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <a href="#logout" onClick={handleLogout} className="logout-link">
              ↪ Logout
            </a>
          </div>
        </aside>

        <main className={mainClassName}>{children}</main>
      </div>
    </div>
  );
}
