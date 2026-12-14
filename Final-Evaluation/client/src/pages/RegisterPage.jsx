import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import PublicFooter from "../components/PublicFooter";
import PublicNavbar from "../components/PublicNavbar";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [terms, setTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    const isExplicitLogout = searchParams.get("logout") === "true";
    if (isAuthenticated && !isExplicitLogout) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate, searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedStudentId = studentId.trim();

    if (!trimmedName || trimmedName.length < 2) {
      setMessage({ text: "Please enter your full name (at least 2 characters).", type: "error" });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setMessage({ text: "Please enter a valid email address.", type: "error" });
      return;
    }

    if (!trimmedStudentId || trimmedStudentId.length < 2) {
      setMessage({ text: "Please enter a valid Student ID.", type: "error" });
      return;
    }

    if (!password || password.length < 6) {
      setMessage({ text: "Password must contain at least 6 characters.", type: "error" });
      return;
    }

    if (password !== confirmPassword) {
      setMessage({ text: "Passwords do not match.", type: "error" });
      return;
    }

    if (!terms) {
      setMessage({ text: "Please accept the terms and conditions.", type: "error" });
      return;
    }

    setSubmitting(true);
    setMessage({ text: "", type: "" });
    try {
      await register({
        name: trimmedName,
        email: trimmedEmail,
        studentId: trimmedStudentId,
        password
      });
      localStorage.setItem("rememberedEmail", trimmedEmail);
      setMessage({
        text: "Account created successfully in MongoDB! Redirecting to login...",
        type: "success"
      });
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        navigate("/login");
      }, 900);
    } catch (error) {
      setMessage({
        text: error.message || "Failed to create account. Please try again.",
        type: "error"
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-auth">
      <PublicNavbar activeAuthPage="register" showMenuToggle />

      <main className="auth-section">
        <div className="auth-intro">
          <p className="auth-label">JOIN OUR LIBRARY</p>
          <h1>
            Create Your <span>Account</span>
          </h1>
          <p className="auth-description">
            Create an account to reserve library seats, access resources, manage your reservations,
            and join the priority queue.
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
            <div className="security-icon">✓</div>
            <div>
              <h3>Quick &amp; Easy Registration</h3>
              <p>Create your library account in just a few simple steps.</p>
            </div>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-card-icon">📝</div>
          <h2>Create Account</h2>
          <p className="auth-card-subtitle">Fill in your details to get started</p>

          <div
            id="registerMessage"
            className={`auth-message${message.type ? ` ${message.type}` : ""}`}
          >
            {message.text}
          </div>

          <form id="registerForm" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="registerEmail">Email Address</label>
              <input
                type="email"
                id="registerEmail"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="studentId">Student ID</label>
              <input
                type="text"
                id="studentId"
                placeholder="Enter your student ID"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="registerPassword">Password</label>
              <div className="password-container">
                <input
                  type={showPassword ? "text" : "password"}
                  id="registerPassword"
                  placeholder="Create a password (min. 6 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="show-password"
                  id="toggleRegPassBtn"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="password-container">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="show-password"
                  id="toggleConfirmPassBtn"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                >
                  {showConfirmPassword ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            <label className="remember-me terms">
              <input
                type="checkbox"
                id="terms"
                checked={terms}
                onChange={(e) => setTerms(e.target.checked)}
                required
              />
              <span>I agree to the library&apos;s terms and conditions.</span>
            </label>

            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting ? "Creating Account..." : "Create Account →"}
            </button>
          </form>

          <p className="account-question">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
