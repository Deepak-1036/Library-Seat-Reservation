import { useEffect, useRef, useState } from "react";
import api from "../services/api";

export default function ForgotPasswordModal({ isOpen, initialEmail = "", onClose, onSuccess }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState(initialEmail);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [alert, setAlert] = useState({ message: "", type: "" });
  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (isOpen) {
      clearTimeout(timerRef.current);
      setStep(1);
      setEmail(initialEmail || "");
      setGeneratedOtp("");
      setOtp("");
      setNewPassword("");
      setConfirmNewPassword("");
      setAlert({ message: "", type: "" });
    }
  }, [isOpen, initialEmail]);

  if (!isOpen) return null;

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      setAlert({ message: "Please enter your registered email address.", type: "error" });
      return;
    }

    setLoading(true);
    setAlert({ message: "", type: "" });
    try {
      const res = await api.auth.forgotPassword(normalized);
      const code = res.otp || "";
      setEmail(normalized);
      setGeneratedOtp(code);
      setAlert({
        message: `OTP generated for ${normalized}! Valid for 15 minutes.`,
        type: "success"
      });
      setStep(2);
    } catch (err) {
      setAlert({
        message: err.message || "Failed to generate OTP. Make sure your email is registered.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    const trimmedOtp = otp.trim();

    if (!trimmedOtp || trimmedOtp.length !== 6) {
      setAlert({ message: "Please enter the 6-digit verification OTP code.", type: "error" });
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setAlert({ message: "New password must be at least 6 characters.", type: "error" });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setAlert({ message: "Passwords do not match.", type: "error" });
      return;
    }

    setLoading(true);
    setAlert({ message: "", type: "" });
    try {
      const res = await api.auth.resetPassword({
        email,
        otp: trimmedOtp,
        newPassword
      });
      setAlert({ message: res.message || "Password reset successfully!", type: "success" });
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onSuccess(email, newPassword);
      }, 900);
    } catch (err) {
      setAlert({
        message: err.message || "Invalid or expired OTP. Please check the code.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="forgotPasswordModal" className="auth-modal-overlay show">
      <div className="auth-modal-card">
        <button type="button" className="auth-modal-close" onClick={onClose}>
          ✕
        </button>
        <div className="auth-modal-header">
          <span className="modal-icon">🔑</span>
          <h2>Reset Your Password</h2>
          <p>Verify via OTP &amp; update your credentials</p>
        </div>

        {alert.message && (
          <div id="forgotModalAlert" className={`auth-modal-alert ${alert.type}`}>
            {alert.message}
          </div>
        )}

        {step === 1 ? (
          <form id="forgotStep1Form" onSubmit={handleSendOtp}>
            <div className="form-group">
              <label htmlFor="forgotEmail">Registered Email</label>
              <input
                type="email"
                id="forgotEmail"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" id="sendOtpBtn" className="auth-modal-btn" disabled={loading}>
              {loading ? "Sending OTP..." : "Send Verification OTP →"}
            </button>
          </form>
        ) : (
          <form id="forgotStep2Form" onSubmit={handleResetPassword}>
            <div id="otpHiglightBox" className="otp-highlight-box">
              <p>Testing OTP Code (From Server):</p>
              <div id="generatedOtpDisplay" className="otp-number">
                {generatedOtp || "------"}
              </div>
              <button
                type="button"
                className="otp-copy-btn"
                onClick={() => {
                  if (generatedOtp) {
                    setOtp(generatedOtp);
                    setAlert({ message: "OTP filled automatically!", type: "info" });
                  }
                }}
              >
                📋 Fill OTP
              </button>
            </div>

            <div className="form-group">
              <label htmlFor="resetOtp">Enter 6-Digit OTP</label>
              <input
                type="text"
                id="resetOtp"
                placeholder="6-digit code"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input
                type="password"
                id="newPassword"
                placeholder="Minimum 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmNewPassword">Confirm New Password</label>
              <input
                type="password"
                id="confirmNewPassword"
                placeholder="Repeat new password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" id="resetPassBtn" className="auth-modal-btn" disabled={loading}>
              {loading ? "Updating Password..." : "Confirm & Reset Password →"}
            </button>
            <p style={{ textAlign: "center", marginTop: "12px", fontSize: "12px" }}>
              <a
                href="#back"
                onClick={(e) => {
                  e.preventDefault();
                  setStep(1);
                  setAlert({ message: "", type: "" });
                }}
                style={{ color: "#5736e8" }}
              >
                ← Back to enter email
              </a>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
