import { useEffect, useRef, useState } from "react";
import api from "../services/api";

export default function ChangePasswordModal({ isOpen, onClose }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [message, setMessage] = useState({ text: "", type: "" });
  const [saving, setSaving] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (isOpen) {
      clearTimeout(timerRef.current);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setMessage({ text: "", type: "" });
      setSaving(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setMessage({ text: "Please fill in all fields.", type: "error" });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({ text: "New password must be at least 6 characters.", type: "error" });
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setMessage({ text: "New password and confirmation do not match.", type: "error" });
      return;
    }

    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await api.users.changePassword({ currentPassword, newPassword });
      setMessage({ text: res.message || "Password updated successfully.", type: "success" });
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onClose();
      }, 900);
    } catch (err) {
      setMessage({ text: err.message || "Failed to update password.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal show" id="passwordModal">
      <div className="modal-content">
        <div className="modal-header">
          <div>
            <span className="card-label">SECURITY</span>
            <h2>Change Password</h2>
          </div>
          <button type="button" className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <form id="passwordForm" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="currentPassword">Current Password</label>
            <input
              type="password"
              id="currentPassword"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="newPassword">New Password</label>
            <input
              type="password"
              id="newPassword"
              minLength={6}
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
              minLength={6}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              required
            />
          </div>

          <div
            className={`form-message${message.type ? ` ${message.type}` : ""}`}
            id="passwordMessage"
          >
            {message.text}
          </div>

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={saving}>
              {saving ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
