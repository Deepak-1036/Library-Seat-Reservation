import { useEffect, useRef, useState } from "react";
import api from "../services/api";

export default function EditProfileModal({ isOpen, profileUser, onClose, onSaved }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [message, setMessage] = useState({ text: "", type: "" });
  const [saving, setSaving] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (isOpen && profileUser) {
      clearTimeout(timerRef.current);
      setName(profileUser.name || "");
      setEmail(profileUser.email || "");
      setStudentId(profileUser.studentId || "");
      setMessage({ text: "", type: "" });
      setSaving(false);
    }
  }, [isOpen, profileUser]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedStudentId = studentId.trim();

    if (!trimmedName || !trimmedEmail) {
      setMessage({ text: "Please provide your name and email address.", type: "error" });
      return;
    }

    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await api.users.updateProfile({
        name: trimmedName,
        email: trimmedEmail,
        studentId: trimmedStudentId
      });
      setMessage({ text: "Profile updated successfully in MongoDB!", type: "success" });
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onSaved(res.data);
      }, 600);
    } catch (err) {
      setMessage({ text: err.message || "Failed to update profile.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal show" id="editProfileModal">
      <div className="modal-content">
        <div className="modal-header">
          <div>
            <span className="card-label">PROFILE</span>
            <h2>Edit Profile</h2>
          </div>
          <button type="button" className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <form id="editProfileForm" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="editName">Full Name</label>
            <input
              type="text"
              id="editName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="editEmail">Email Address</label>
            <input
              type="email"
              id="editEmail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="editStudentId">Student ID</label>
            <input
              type="text"
              id="editStudentId"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
            />
          </div>

          <div className={`form-message${message.type ? ` ${message.type}` : ""}`} id="editMessage">
            {message.text}
          </div>

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
