import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PublicNavbar({
  variant = "default",
  activeAuthPage = null,
  showMenuToggle = false
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (variant === "about") {
    return (
      <header className="public-navbar">
        <Link to="/">
          <div className="logo">
            <div className="logo-icon">📖</div>
            <div className="logo-text">
              <h2>Library</h2>
              <p>Seat &amp; Resource Reservation</p>
            </div>
          </div>
        </Link>

        <nav className="public-nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
            Home
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => (isActive ? "active" : "")}>
            About Us
          </NavLink>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <button
                type="button"
                onClick={handleLogout}
                className="register-link"
                style={{ border: "none", cursor: "pointer" }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="register-link">
                Register
              </Link>
            </>
          )}
        </nav>
      </header>
    );
  }

  return (
    <header className="navbar">
      <div className="logo">
        <div className="logo-icon">📖</div>
        <div className="logo-text">
          <h2>Library</h2>
          <p>Seat &amp; Resource Reservation</p>
        </div>
      </div>

      <nav className={`nav-links${menuOpen ? " show" : ""}`}>
        <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
          Home
        </NavLink>
        <NavLink to="/resources" className={({ isActive }) => (isActive ? "active" : "")}>
          Browse Resources
        </NavLink>
        <NavLink to="/about" className={({ isActive }) => (isActive ? "active" : "")}>
          About Us
        </NavLink>
      </nav>

      <div className="nav-buttons" id="navAuthButtons">
        {isAuthenticated ? (
          <>
            <Link to="/dashboard" className="login-btn">
              Dashboard
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="register-btn"
              style={{
                background: "#5736e8",
                color: "white",
                border: "none",
                padding: "8px 16px",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className={`login-btn${activeAuthPage === "login" ? " active-button" : ""}`}
            >
              Login
            </Link>
            <Link
              to="/register"
              className={`register-btn${activeAuthPage === "register" ? " active-button" : ""}`}
            >
              Register
            </Link>
          </>
        )}
      </div>

      {showMenuToggle && (
        <button type="button" className="menu-btn" onClick={() => setMenuOpen((o) => !o)}>
          ☰
        </button>
      )}
    </header>
  );
}
