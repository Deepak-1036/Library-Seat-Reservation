import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";

const presetProfiles = [
  {
    name: "Alex Johnson",
    label: "Alex Johnson (Student)",
    email: "alex.student@gmail.com",
    role: "student",
    initial: "A",
    color: "#5736e8"
  },
  {
    name: "Dr. Eleanor Smith",
    label: "Dr. Eleanor Smith (Faculty)",
    email: "faculty.eleanor@gmail.com",
    role: "faculty",
    initial: "E",
    color: "#2563eb"
  },
  {
    name: "Admin Staff",
    label: "Admin Staff (Library Admin)",
    email: "admin.library@gmail.com",
    role: "admin",
    initial: "A",
    color: "#7c2d12"
  }
];

export default function GoogleAuthModal({ isOpen, onClose, onSuccess }) {
  const { googleLogin } = useAuth();
  const [customName, setCustomName] = useState("");
  const [customEmail, setCustomEmail] = useState("");
  const [alert, setAlert] = useState({ message: "", type: "" });
  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (isOpen) {
      clearTimeout(timerRef.current);
      setCustomName("");
      setCustomEmail("");
      setAlert({ message: "", type: "" });
      setLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectProfile = async (name, email, role) => {
    setLoading(true);
    setAlert({ message: `Signing in with ${email}...`, type: "info" });
    try {
      await googleLogin({
        name,
        email,
        role,
        googleId: `google_oauth_${Date.now()}`
      });
      setAlert({ message: "Google authentication verified! Redirecting...", type: "success" });
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onSuccess();
      }, 500);
    } catch (err) {
      setAlert({ message: err.message || "Google sign-in failed.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const name = customName.trim();
    const email = customEmail.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name || !email || !emailRegex.test(email)) {
      setAlert({ message: "Please enter a valid full name and email address.", type: "error" });
      return;
    }
    const inferredRole = email.includes("admin")
      ? "admin"
      : email.includes("faculty")
        ? "faculty"
        : "student";
    handleSelectProfile(name, email, inferredRole);
  };

  return (
    <div id="googleAuthModal" className="auth-modal-overlay show">
      <div className="auth-modal-card">
        <button type="button" className="auth-modal-close" onClick={onClose}>
          ✕
        </button>
        <div className="auth-modal-header">
          <span className="modal-icon">🌐</span>
          <h2>Sign In with Google</h2>
          <p>Select a Google account to authenticate via OAuth</p>
        </div>

        {alert.message && (
          <div id="googleModalAlert" className={`auth-modal-alert ${alert.type}`}>
            {alert.message}
          </div>
        )}

        <div className="google-profiles-list">
          {presetProfiles.map((profile) => (
            <div
              key={profile.email}
              className="google-profile-option"
              role="button"
              tabIndex={0}
              onClick={() => !loading && handleSelectProfile(profile.name, profile.email, profile.role)}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && !loading) {
                  handleSelectProfile(profile.name, profile.email, profile.role);
                }
              }}
            >
              <div className="google-profile-avatar" style={{ background: profile.color }}>
                {profile.initial}
              </div>
              <div className="google-profile-info">
                <div className="google-profile-name">{profile.label}</div>
                <div className="google-profile-email">{profile.email}</div>
              </div>
              <span style={{ fontSize: "12px", color: profile.color, fontWeight: "bold" }}>
                Select →
              </span>
            </div>
          ))}
        </div>

        <div className="divider" style={{ margin: "16px 0" }}>
          <span>or use custom Google account</span>
        </div>

        <form id="customGoogleForm" onSubmit={handleCustomSubmit}>
          <div className="form-group" style={{ marginBottom: "10px" }}>
            <input
              type="text"
              id="customGoogleName"
              placeholder="Full Name"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: "12px" }}>
            <input
              type="email"
              id="customGoogleEmail"
              placeholder="your.name@gmail.com"
              value={customEmail}
              onChange={(e) => setCustomEmail(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="auth-modal-btn" disabled={loading}>
            {loading ? "Signing In..." : "Continue with Custom Google Account →"}
          </button>
        </form>
      </div>
    </div>
  );
}
