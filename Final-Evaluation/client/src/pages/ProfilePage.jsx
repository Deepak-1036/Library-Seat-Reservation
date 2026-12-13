import { useCallback, useEffect, useState } from "react";
import ChangePasswordModal from "../components/ChangePasswordModal";
import EditProfileModal from "../components/EditProfileModal";
import ProfileShell from "../components/ProfileShell";
import { ErrorBanner, LoadingState, SuccessBanner } from "../components/StatusFeedback";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { formatDate, getRoleName } from "../utils/format";
import "../styles/profile.css";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();

  const [profileData, setProfileData] = useState(user);
  const [stats, setStats] = useState({
    totalReservations: 0,
    activeReservations: 0,
    completedReservations: 0,
    queueCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.users.getProfile();
      if (res.data?.user) {
        setProfileData(res.data.user);
        updateUser(res.data.user);
      }
      if (res.data?.stats) {
        setStats(res.data.stats);
      }
    } catch (err) {
      setError(err.message || "Failed to load profile from server.");
    } finally {
      setLoading(false);
    }
  }, [updateUser]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const activeUser = profileData || user || {};
  const initial = (activeUser.name || "U").charAt(0).toUpperCase();

  return (
    <ProfileShell profileUser={activeUser}>
      <div className="profile-page-header">
        <div>
          <span className="profile-page-label">ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and account settings.</p>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadProfile} />
      <SuccessBanner message={successMsg} onClose={() => setSuccessMsg("")} />

      {loading && !profileData ? (
        <LoadingState message="Loading profile..." />
      ) : (
        <>
          <section className="profile-overview">
            <div className="profile-avatar-large" id="profileAvatar">
              {initial}
            </div>

            <div className="profile-main-info">
              <h2 id="profileName">{activeUser.name || "User Name"}</h2>
              <p id="profileEmail">{activeUser.email || "-"}</p>
              <span className="role-badge" id="profileRole">
                {getRoleName(activeUser.role)}
              </span>
            </div>

            <button
              type="button"
              className="edit-profile-btn"
              onClick={() => setEditModalOpen(true)}
            >
              ✏️ Edit Profile
            </button>
          </section>

          <div className="profile-grid">
            <section className="profile-card">
              <div className="profile-card-header">
                <div>
                  <span className="card-label">PERSONAL INFORMATION</span>
                  <h2>Account Details</h2>
                </div>
                <span className="card-icon">👤</span>
              </div>

              <div className="details-list">
                <div className="detail-row">
                  <span className="detail-label">Full Name</span>
                  <span className="detail-value" id="detailName">
                    {activeUser.name || "-"}
                  </span>
                </div>

                <div className="detail-row">
                  <span className="detail-label">Email Address</span>
                  <span className="detail-value" id="detailEmail">
                    {activeUser.email || "-"}
                  </span>
                </div>

                <div className="detail-row">
                  <span className="detail-label">Student ID</span>
                  <span className="detail-value" id="detailStudentId">
                    {activeUser.studentId || "-"}
                  </span>
                </div>

                <div className="detail-row">
                  <span className="detail-label">Account Role</span>
                  <span className="detail-value" id="detailRole">
                    {getRoleName(activeUser.role)}
                  </span>
                </div>

                <div className="detail-row">
                  <span className="detail-label">Member Since</span>
                  <span className="detail-value" id="detailCreated">
                    {formatDate(activeUser.createdAt)}
                  </span>
                </div>
              </div>
            </section>

            <section className="profile-card">
              <div className="profile-card-header">
                <div>
                  <span className="card-label">ACTIVITY</span>
                  <h2>My Statistics</h2>
                </div>
                <span className="card-icon">📊</span>
              </div>

              <div className="statistics-grid">
                <div className="stat-box">
                  <span className="stat-icon">📅</span>
                  <strong id="totalReservations">
                    {loading ? "..." : stats.totalReservations}
                  </strong>
                  <p>Total Reservations</p>
                </div>

                <div className="stat-box">
                  <span className="stat-icon">✅</span>
                  <strong id="activeReservations">
                    {loading ? "..." : stats.activeReservations}
                  </strong>
                  <p>Active Reservations</p>
                </div>

                <div className="stat-box">
                  <span className="stat-icon">⏳</span>
                  <strong id="queueCount">{loading ? "..." : stats.queueCount}</strong>
                  <p>Queue Requests</p>
                </div>

                <div className="stat-box">
                  <span className="stat-icon">🕘</span>
                  <strong id="completedReservations">
                    {loading ? "..." : stats.completedReservations}
                  </strong>
                  <p>Completed</p>
                </div>
              </div>
            </section>
          </div>

          <section className="security-card">
            <div className="security-info">
              <span className="security-icon">🔐</span>
              <div>
                <span className="card-label">SECURITY</span>
                <h2>Password &amp; Security</h2>
                <p>Keep your account secure by regularly updating your password.</p>
              </div>
            </div>

            <button
              type="button"
              className="change-password-btn"
              onClick={() => setPasswordModalOpen(true)}
            >
              Change Password
            </button>
          </section>
        </>
      )}

      <footer className="profile-footer">
        <span>Library Seat &amp; Resource Reservation</span>
        <strong>•</strong>
        <span>Profile Management</span>
      </footer>

      <EditProfileModal
        isOpen={editModalOpen}
        profileUser={activeUser}
        onClose={() => setEditModalOpen(false)}
        onSaved={(updatedUser) => {
          setEditModalOpen(false);
          if (updatedUser) {
            setProfileData(updatedUser);
            updateUser(updatedUser);
          }
          setSuccessMsg("Profile updated successfully.");
          loadProfile();
        }}
      />

      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
    </ProfileShell>
  );
}
