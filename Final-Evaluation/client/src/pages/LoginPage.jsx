import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import ForgotPasswordModal from "../components/ForgotPasswordModal";
import GoogleAuthModal from "../components/GoogleAuthModal";
import PublicFooter from "../components/PublicFooter";
import PublicNavbar from "../components/PublicNavbar";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const redirectTarget = (() => {
    const raw = location.state?.from;
    if (!raw?.pathname || raw.pathname === "/login" || raw.pathname === "/register") {
      return "/dashboard";
    }
    return `${raw.pathname}${raw.search || ""}`;
  })();
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const [email, setEmail] = useState(() => localStorage.getItem("rememberedEmail") || "");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem("rememberedEmail")));
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);

  useEffect(() => {
    const isExplicitLogout = searchParams.get("logout") === "true";
    if (isAuthenticated && !isExplicitLogout) {
      navigate(redirectTarget, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTarget, searchParams]);

  const fillDemoLogin = (role) => {
    if (role === "admin") {
      setEmail("admin@library.com");
      setPassword("admin123");
    } else if (role === "faculty") {
      setEmail("faculty@library.com");
      setPassword("faculty123");
    } else {
      setEmail("student@library.com");
      setPassword("password123");
    }
    setMessage({
      text: `Demo ${role} credentials filled. Click "Login" to continue.`,
      type: "success"
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password) {
      setMessage({ text: "Please fill in all fields.", type: "error" });
      return;
    }

    setSubmitting(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await login({ email: trimmedEmail, password });
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", trimmedEmail);
      } else {
        localStorage.removeItem("rememberedEmail");
      }
      setMessage({
        text: `Welcome ${res.user.name}! Login successful, redirecting...`,
        type: "success"
      });
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        navigate(redirectTarget, { replace: true });
      }, 500);
    } catch (error) {
      setMessage({
        text: error.message || "Invalid email or password. Please check your credentials.",
        type: "error"
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-auth">
      <PublicNavbar activeAuthPage="login" showMenuToggle />

      <main className="auth-section">
        <div className="auth-intro">
          <p className="auth-label">WELCOME BACK!</p>
          <h1>
            Login to Your <span>Account</span>
          </h1>
          <p className="auth-description">
            Access your account to reserve seats, manage your reservations, and enjoy a smarter
            library experience.
          </p>

          <div className="study-illustration">
            <div className="mini-shelf">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="mini-table">
              <div className="mini-laptop" />
            </div>
            <div className="mini-chair" />
          </div>

          <div className="security-box">
            <div className="security-icon">🔒</div>
            <div>
              <h3>Your data is safe with us.</h3>
              <p>
                Your account information is protected and used only for library services.
              </p>
            </div>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-card-icon">🔐</div>
          <h2>Login</h2>
          <p className="auth-card-subtitle">Enter your credentials to continue</p>

          <div
            id="loginMessage"
            className={`auth-message${message.type ? ` ${message.type}` : ""}`}
          >
            {message.text}
          </div>

          <form id="loginForm" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-container">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="remember-me">
                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </label>

              <a
                href="#forgot-password"
                onClick={(e) => {
                  e.preventDefault();
                  setForgotOpen(true);
                }}
              >
                Forgot Password?
              </a>
            </div>

            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting ? "Authenticating..." : "Login →"}
            </button>
          </form>

          <div className="demo-accounts-box">
            <p className="demo-title">💡 Quick Demo Logins (Click to Fill):</p>
            <div className="demo-buttons">
              <button
                type="button"
                className="demo-chip"
                onClick={() => fillDemoLogin("student")}
              >
                Student
              </button>
              <button
                type="button"
                className="demo-chip"
                onClick={() => fillDemoLogin("admin")}
              >
                Admin
              </button>
              <button
                type="button"
                className="demo-chip"
                onClick={() => fillDemoLogin("faculty")}
              >
                Faculty
              </button>
            </div>
          </div>

          <div className="divider">
            <span>or continue with</span>
          </div>

          <button className="google-btn" type="button" onClick={() => setGoogleOpen(true)}>
            <span>G</span>
            Login with Google
          </button>

          <p className="account-question">
            Don&apos;t have an account? <Link to="/register">Register Now</Link>
          </p>
        </div>
      </main>

      <PublicFooter />

      <ForgotPasswordModal
        isOpen={forgotOpen}
        initialEmail={email}
        onClose={() => setForgotOpen(false)}
        onSuccess={(resetEmail, newPass) => {
          setEmail(resetEmail);
          setPassword(newPass);
          setForgotOpen(false);
          setMessage({
            text: "Password updated successfully! Click Login to continue.",
            type: "success"
          });
        }}
      />

      <GoogleAuthModal
        isOpen={googleOpen}
        onClose={() => setGoogleOpen(false)}
        onSuccess={() => {
          setGoogleOpen(false);
          navigate(redirectTarget, { replace: true });
        }}
      />
    </div>
  );
}
